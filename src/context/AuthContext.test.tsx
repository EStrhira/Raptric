import React from 'react';
import { act, render, screen } from '@testing-library/react';
import type { User } from 'firebase/auth';
import { onAuthStateChanged } from 'firebase/auth';
import { AuthProvider, useAuth } from './AuthContext';

const mockLoadUserService = jest.fn();
const mockGetUser = jest.fn();

jest.mock('firebase/auth', () => ({
  onAuthStateChanged: jest.fn()
}));

jest.mock('../firebase/config', () => ({
  auth: {},
  firebaseConfigStatus: { isConfigured: true }
}));

jest.mock('../firebase/userService', () => {
  mockLoadUserService();
  return {
    __esModule: true,
    default: {
      getUser: mockGetUser,
      getAddresses: jest.fn().mockResolvedValue([]),
      getOrders: jest.fn().mockResolvedValue([])
    }
  };
});

function AuthProbe() {
  const { loading, userProfile } = useAuth();
  return <p>{loading ? 'Loading session' : userProfile?.name ?? 'Guest'}</p>;
}

test('loads profile data only after Firebase restores a signed-in user', async () => {
  let notifyAuthChange!: (user: User | null) => Promise<void>;
  (onAuthStateChanged as jest.Mock).mockImplementation((_auth, callback) => {
    notifyAuthChange = callback;
    return jest.fn();
  });
  mockGetUser.mockResolvedValue({ name: 'Test Rider' });

  render(<AuthProvider><AuthProbe /></AuthProvider>);
  expect(screen.getByText('Loading session')).toBeInTheDocument();

  await act(async () => { await notifyAuthChange(null); });
  expect(screen.getByText('Guest')).toBeInTheDocument();
  expect(mockLoadUserService).not.toHaveBeenCalled();

  await act(async () => { await notifyAuthChange({ uid: 'test-rider' } as User); });
  expect(mockLoadUserService).toHaveBeenCalledTimes(1);
  expect(mockGetUser).toHaveBeenCalledWith('test-rider');
  expect(screen.getByText('Test Rider')).toBeInTheDocument();

  await act(async () => { await notifyAuthChange(null); });
  expect(screen.getByText('Guest')).toBeInTheDocument();
});
