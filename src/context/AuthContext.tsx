import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import type { User } from 'firebase/auth';
import { onAuthStateChanged, signInWithPopup, signOut as firebaseSignOut } from 'firebase/auth';
import { auth, firebaseConfigStatus, googleProvider } from '../firebase/config';
import type { UserProfile, UserAddress, UserOrder } from '../firebase/userService';

interface AuthContextType {
  currentUser: User | null;
  userProfile: UserProfile | null;
  userAddresses: UserAddress[];
  userOrders: UserOrder[];
  loading: boolean;
  firebaseConfigured: boolean;
  signInWithGoogle: () => Promise<User>;
  signInWithEmail: (email: string, password: string) => Promise<User>;
  createAccountWithEmail: (email: string, password: string, displayName?: string) => Promise<User>;
  resetPassword: (email: string) => Promise<void>;
  signOut: () => Promise<void>;
  addAddress: (address: Omit<UserAddress, 'id' | 'createdAt' | 'updatedAt'>) => Promise<UserAddress>;
  updateAddress: (addressId: string, updates: Partial<UserAddress>) => Promise<void>;
  deleteAddress: (addressId: string) => Promise<void>;
  refreshUserData: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [userAddresses, setUserAddresses] = useState<UserAddress[]>([]);
  const [userOrders, setUserOrders] = useState<UserOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Check Firebase configuration before initializing
  useEffect(() => {
    try {
      // Check if Firebase is properly configured
      if (!firebaseConfigStatus.isConfigured) {
        console.warn('⚠️ Firebase is not properly configured');
        setError('Firebase is not properly configured');
        setLoading(false);
        return;
      }
      
      console.log('✅ Firebase is properly configured, initializing auth...');
    } catch (err) {
      console.error('❌ Firebase configuration error:', err);
      setError('Firebase configuration error');
      setLoading(false);
    }
  }, []);

  // Sign in with Google
  const signInWithGoogle = async (): Promise<User> => {
    try {
      const { user } = await signInWithPopup(auth, googleProvider);
      const { default: UserService } = await import('../firebase/userService');
      const profile = await UserService.getUser(user.uid);
      if (!profile) await UserService.createUser(user);
      return user;
    } catch (error) {
      console.error('Error signing in with Google:', error);
      throw error;
    }
  };

  // Sign out
  const signOut = async (): Promise<void> => {
    try {
      await firebaseSignOut(auth);
    } catch (error) {
      console.error('Error signing out:', error);
      throw error;
    }
  };

  // Sign in with email and password
  const signInWithEmail = async (email: string, password: string): Promise<User> => {
    try {
      const { default: EmailAuthService } = await import('../firebase/emailAuth');
      const user = await EmailAuthService.signInWithEmail(email, password);
      return user;
    } catch (error) {
      console.error('Error signing in with email:', error);
      throw error;
    }
  };

  // Create account with email and password
  const createAccountWithEmail = async (email: string, password: string, displayName?: string): Promise<User> => {
    try {
      const { default: EmailAuthService } = await import('../firebase/emailAuth');
      const user = await EmailAuthService.createAccountWithEmail(email, password, displayName);
      return user;
    } catch (error) {
      console.error('Error creating account:', error);
      throw error;
    }
  };

  // Reset password
  const resetPassword = async (email: string): Promise<void> => {
    try {
      const { default: EmailAuthService } = await import('../firebase/emailAuth');
      await EmailAuthService.resetPassword(email);
    } catch (error) {
      console.error('Error resetting password:', error);
      throw error;
    }
  };

  // Add address
  const addAddress = async (address: Omit<UserAddress, 'id' | 'createdAt' | 'updatedAt'>): Promise<UserAddress> => {
    if (!currentUser) throw new Error('User not authenticated');
    
    try {
      const { default: UserService } = await import('../firebase/userService');
      const newAddress = await UserService.addAddress(currentUser.uid, address);
      setUserAddresses(prev => [...prev, newAddress]);
      return newAddress;
    } catch (error) {
      console.error('Error adding address:', error);
      throw error;
    }
  };

  // Update address
  const updateAddress = async (addressId: string, updates: Partial<UserAddress>): Promise<void> => {
    try {
      if (!currentUser) return;
      const { default: UserService } = await import('../firebase/userService');
      await UserService.updateAddress(currentUser.uid, addressId, updates);
      setUserAddresses(prev => 
        prev.map(addr => addr.id === addressId ? { ...addr, ...updates } : addr)
      );
    } catch (error) {
      console.error('Error updating address:', error);
      throw error;
    }
  };

  // Delete address
  const deleteAddress = async (addressId: string): Promise<void> => {
    try {
      if (!currentUser) return;
      const { default: UserService } = await import('../firebase/userService');
      await UserService.deleteAddress(currentUser.uid, addressId);
      setUserAddresses(prev => prev.filter(addr => addr.id !== addressId));
    } catch (error) {
      console.error('Error deleting address:', error);
      throw error;
    }
  };

  // Refresh user data
  const refreshUserData = async (): Promise<void> => {
    if (!currentUser) return;

    try {
      const { default: UserService } = await import('../firebase/userService');
      const [profile, addresses, orders] = await Promise.all([
        UserService.getUser(currentUser.uid),
        UserService.getAddresses(currentUser.uid),
        UserService.getOrders(currentUser.uid)
      ]);

      setUserProfile(profile);
      setUserAddresses(addresses);
      setUserOrders(orders);
    } catch (error) {
      console.error('Error refreshing user data:', error);
    }
  };

  // Listen to auth state changes
  useEffect(() => {
    // Don't initialize auth if Firebase is not configured
    if (!firebaseConfigStatus.isConfigured) {
      console.warn('⚠️ Skipping auth initialization - Firebase not configured');
      return;
    }

    let latestAuthChange = 0;
    try {
      const unsubscribe = onAuthStateChanged(auth, async (user) => {
        const authChange = ++latestAuthChange;
        console.log('🔍 Auth state changed:', user ? `User ${user.uid}` : 'No user');
        setCurrentUser(user);
        setLoading(true);

        if (user) {
          try {
            const { default: UserService } = await import('../firebase/userService');
            // Get or create user profile
            let profile = await UserService.getUser(user.uid);
            if (!profile) {
              profile = await UserService.createUser(user);
            }

            // Get user addresses and orders
            const [addresses, orders] = await Promise.all([
              UserService.getAddresses(user.uid),
              UserService.getOrders(user.uid)
            ]);

            if (authChange !== latestAuthChange) return;
            setUserProfile(profile);
            setUserAddresses(addresses);
            setUserOrders(orders);
            console.log('✅ User data loaded successfully');
          } catch (error) {
            if (authChange !== latestAuthChange) return;
            console.error('❌ Error loading user data:', error);
            setError('Failed to load user data');
          }
        } else {
          // Clear user data when signed out
          setUserProfile(null);
          setUserAddresses([]);
          setUserOrders([]);
          console.log('✅ User signed out, data cleared');
        }

        setLoading(false);
      });

      return () => {
        latestAuthChange++;
        unsubscribe();
      };
    } catch (error) {
      console.error('❌ Error setting up auth listener:', error);
      setError('Failed to initialize authentication');
      setLoading(false);
    }
  }, [firebaseConfigStatus.isConfigured]);

  const value: AuthContextType = {
    currentUser,
    userProfile,
    userAddresses,
    userOrders,
    loading,
    firebaseConfigured: Boolean(firebaseConfigStatus.isConfigured),
    signInWithGoogle,
    signInWithEmail,
    createAccountWithEmail,
    resetPassword,
    signOut,
    addAddress,
    updateAddress,
    deleteAddress,
    refreshUserData
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  try {
    const context = useContext(AuthContext);
    if (context === undefined) {
      console.error('❌ useAuth must be used within an AuthProvider');
      // Return a fallback context to prevent crashes
      return {
        currentUser: null,
        userProfile: null,
        userAddresses: [],
        userOrders: [],
        loading: false,
        firebaseConfigured: false,
        signInWithGoogle: async () => { throw new Error('Auth not initialized'); },
        signInWithEmail: async () => { throw new Error('Auth not initialized'); },
        createAccountWithEmail: async () => { throw new Error('Auth not initialized'); },
        resetPassword: async () => { throw new Error('Auth not initialized'); },
        signOut: async () => { throw new Error('Auth not initialized'); },
        addAddress: async () => { throw new Error('Auth not initialized'); },
        updateAddress: async () => { throw new Error('Auth not initialized'); },
        deleteAddress: async () => { throw new Error('Auth not initialized'); },
        refreshUserData: async () => { throw new Error('Auth not initialized'); }
      };
    }
    return context;
  } catch (error) {
    console.error('❌ Error in useAuth hook:', error);
    // Return a fallback context to prevent crashes
    return {
      currentUser: null,
      userProfile: null,
      userAddresses: [],
      userOrders: [],
      loading: false,
      firebaseConfigured: false,
      signInWithGoogle: async () => { throw new Error('Auth not initialized'); },
      signInWithEmail: async () => { throw new Error('Auth not initialized'); },
      createAccountWithEmail: async () => { throw new Error('Auth not initialized'); },
      resetPassword: async () => { throw new Error('Auth not initialized'); },
      signOut: async () => { throw new Error('Auth not initialized'); },
      addAddress: async () => { throw new Error('Auth not initialized'); },
      updateAddress: async () => { throw new Error('Auth not initialized'); },
      deleteAddress: async () => { throw new Error('Auth not initialized'); },
      refreshUserData: async () => { throw new Error('Auth not initialized'); }
    };
  }
};
