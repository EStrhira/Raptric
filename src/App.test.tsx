import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import App from './App';
import { client } from './lib/sanity';
import { addToCart, getCart } from './utils/cart';

jest.mock('./lib/sanity', () => ({
  client: { fetch: jest.fn().mockResolvedValue([]) },
  urlFor: jest.fn()
}));
jest.mock('./context/AuthContext', () => ({
  AuthProvider: ({ children }: { children: React.ReactNode }) => children,
  useAuth: () => ({ currentUser: null, userProfile: null, loading: false })
}));
jest.mock('./components/RunningCounter', () => () => null);

beforeEach(() => {
  (client.fetch as jest.Mock).mockResolvedValue([]);
});

afterEach(() => {
  window.history.replaceState({}, '', '/');
  localStorage.clear();
});

test('links the homepage test-ride button directly to the contact form', () => {
  render(<App />);
  expect(screen.getByRole('link', { name: 'Book Test Ride' })).toHaveAttribute(
    'href',
    '/contact?subject=test-ride#test-ride'
  );
});

test('gives both homepage product showcase links descriptive visible text', () => {
  render(<App />);
  expect(screen.getByText('Explore Electric Bikes', { selector: 'a' })).toHaveAttribute('href', '/ebikes');
  expect(screen.getByText('Explore Mechanical Bikes', { selector: 'a' })).toHaveAttribute('href', '/cycles');
});

test('exposes one main landmark and named footer social links', () => {
  render(<App />);
  const main = screen.getByRole('main');
  expect(screen.getByRole('link', { name: 'Skip to main content' })).toHaveAttribute('href', `#${main.id}`);
  for (const service of ['Instagram', 'Facebook', 'YouTube']) {
    expect(screen.getByRole('link', { name: `RAPTRIC on ${service}` })).toBeInTheDocument();
  }
});

test('gives missing pages a noindex directive', () => {
  window.history.replaceState({}, '', '/missing-page');
  render(<App />);
  expect(screen.getByRole('heading', { name: 'Page not found' })).toBeInTheDocument();
  expect(document.querySelector('meta[name="robots"]')).toHaveAttribute('content', 'noindex, follow');
});

test('prevents adding a sold-out product and renders its own canonical', async () => {
  await import('./pages/AccessoryDetail');
  (client.fetch as jest.Mock).mockResolvedValueOnce({
    _id: 'test-lock',
    slug: { current: 'test-lock' },
    name: 'Test bicycle lock',
    description: 'A bicycle lock.',
    price: '500',
    inStock: false
  });
  window.history.replaceState({}, '', '/accessory/test-lock');
  render(<App />);

  const button = await screen.findByRole('button', { name: 'Out of Stock' });
  expect(button).toBeDisabled();
  fireEvent.click(button);
  expect(getCart()).toEqual([]);
  expect(document.querySelectorAll('link[rel="canonical"]')).toHaveLength(1);
  expect(document.querySelector('link[rel="canonical"]')).toHaveAttribute('href', 'https://raptric.in/accessory/test-lock');
});

test('keeps the edited quantity when the cart page is reopened', async () => {
  await import('./pages/Cart');
  addToCart({ id: 'test-lock', name: 'Bicycle lock', category: 'Accessory', price: '500' });
  window.history.replaceState({}, '', '/cart');
  const firstView = render(<App />);

  fireEvent.click(await screen.findByRole('button', { name: 'Increase quantity of Bicycle lock' }));
  firstView.unmount();
  render(<App />);
  await screen.findByRole('heading', { name: 'Bicycle lock' });
  expect(getCart()[0].quantity).toBe(2);
  expect(screen.getAllByText('₹1000.00').length).toBeGreaterThan(0);
});
