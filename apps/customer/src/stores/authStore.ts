import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import { CognitoAuthService, AuthUser } from '../services/cognitoAuth';

// Types
export type User = AuthUser;

export interface AuthState {
  // State
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  accessToken: string | null;
  refreshToken: string | null;
  idToken: string | null;
  expiresIn: number | null;
  // Temporary verification data (not persisted)
  tempVerificationData: { username: string; email: string } | null;

  // Actions
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setUser: (user: User | null) => void;
  setTokens: (tokens: { accessToken: string; refreshToken: string; idToken: string; expiresIn: number }) => void;
  
  // Auth actions
  register: (email: string, password: string, firstName: string, lastName: string, phone?: string) => Promise<boolean>;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
  verifyEmail: (usernameOrEmail: string, confirmationCode: string) => Promise<boolean>;
  resendVerificationCode: (usernameOrEmail: string) => Promise<boolean>;
  forgotPassword: (email: string) => Promise<boolean>;
  resetPasswordWithCode: (email: string, confirmationCode: string, newPassword: string) => Promise<boolean>;
  checkAuthStatus: () => Promise<void>;
  refreshTokens: () => Promise<boolean>;
  clearAuth: () => void;
  getTempVerificationUsername: () => string | null;
}

// Get storage based on platform
const getStorage = () => {
  if (Platform.OS === 'web') {
    return createJSONStorage(() => localStorage);
  }
  return createJSONStorage(() => AsyncStorage);
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      // Initial state
      user: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,
      accessToken: null,
      refreshToken: null,
      idToken: null,
      expiresIn: null,
      tempVerificationData: null,

      // Basic setters
      setLoading: (loading: boolean) => set({ isLoading: loading }),
      setError: (error: string | null) => set({ error }),
      setUser: (user: User | null) => set({ user, isAuthenticated: !!user }),
      setTokens: (tokens) => set({ 
        accessToken: tokens.accessToken,
        refreshToken: tokens.refreshToken,
        idToken: tokens.idToken,
        expiresIn: tokens.expiresIn,
      }),

      // Register new customer
      register: async (email: string, password: string, firstName: string, lastName: string, phone?: string) => {
        try {
          set({ isLoading: true, error: null });
          
          // Clear any old user data before registration
          set({ user: null, isAuthenticated: false });

          const result = await CognitoAuthService.register(email, password, firstName, lastName, phone);

          if (result.success) {
            set({ isLoading: false });
            // Store the username temporarily for verification (not persisted)
            if (result.user) {
              set({ 
                tempVerificationData: {
                  username: (result.user as any).username,
                  email: (result.user as any).email
                }
              });
            }
            return true; // Need to verify email
          } else {
            set({ error: result.error || result.message, isLoading: false });
            return false;
          }
        } catch (error: any) {
          console.error('Registration error:', error);
          set({ error: error.message || 'Registration failed', isLoading: false });
          return false;
        }
      },

      // Login customer
      login: async (email: string, password: string) => {
        try {
          set({ isLoading: true, error: null });

          const result = await CognitoAuthService.login(email, password);

          if (result.success && result.user && result.tokens) {
            set({ 
              user: result.user,
              isAuthenticated: true,
              accessToken: result.tokens.accessToken,
              refreshToken: result.tokens.refreshToken,
              idToken: result.tokens.idToken,
              isLoading: false 
            });

            return true;
          } else {
            set({ error: result.error || result.message, isLoading: false });
            return false;
          }
        } catch (error: any) {
          console.error('Login error:', error);
          set({ error: error.message || 'Login failed', isLoading: false });
          return false;
        }
      },

      // Logout
      logout: async () => {
        try {
          await CognitoAuthService.logout();
          set({
            user: null,
            isAuthenticated: false,
            accessToken: null,
            refreshToken: null,
            idToken: null,
            expiresIn: null,
            error: null,
          });
        } catch (error: any) {
          console.error('Logout error:', error);
          set({ error: error.message || 'Logout failed' });
        }
      },

      // Verify email
      verifyEmail: async (usernameOrEmail: string, confirmationCode: string) => {
        try {
          set({ isLoading: true, error: null });

          const result = await CognitoAuthService.verifyEmail(usernameOrEmail, confirmationCode);

          if (result.success) {
            // Clear the temporary verification data after successful verification
            set({ tempVerificationData: null, isLoading: false });
          } else {
            set({ isLoading: false });
          }
          return result.success;
        } catch (error: any) {
          console.error('Email verification error:', error);
          set({ error: error.message || 'Email verification failed', isLoading: false });
          return false;
        }
      },

      // Resend verification code
      resendVerificationCode: async (usernameOrEmail: string) => {
        try {
          set({ isLoading: true, error: null });

          const result = await CognitoAuthService.resendVerificationCode(usernameOrEmail);

          set({ isLoading: false });
          return result.success;
        } catch (error: any) {
          console.error('Customer resend verification code error:', error);
          set({ error: error.message || 'Failed to resend verification code', isLoading: false });
          return false;
        }
      },



      // Forgot password
      forgotPassword: async (email: string) => {
        try {
          set({ isLoading: true, error: null });

          const result = await CognitoAuthService.forgotPassword(email);

          set({ isLoading: false });
          return result.success;
        } catch (error: any) {
          console.error('Forgot password error:', error);
          set({ error: error.message || 'Failed to send reset code', isLoading: false });
          return false;
        }
      },

      // Reset password with code
      resetPasswordWithCode: async (email: string, confirmationCode: string, newPassword: string) => {
        try {
          set({ isLoading: true, error: null });

          const result = await CognitoAuthService.resetPassword(email, confirmationCode, newPassword);

          set({ isLoading: false });
          return result.success;
        } catch (error: any) {
          console.error('Reset password error:', error);
          set({ error: error.message || 'Password reset failed', isLoading: false });
          return false;
        }
      },

      // Check authentication status
      checkAuthStatus: async () => {
        try {
          const result = await CognitoAuthService.getCurrentUser();

          if (result.success && result.user && result.tokens) {
            set({
              user: result.user,
              isAuthenticated: true,
              accessToken: result.tokens.accessToken,
              refreshToken: result.tokens.refreshToken,
              idToken: result.tokens.idToken,
            });
          }
        } catch (error) {
          // User not authenticated
          set({
            user: null,
            isAuthenticated: false,
            accessToken: null,
            refreshToken: null,
            idToken: null,
          });
        }
      },

      // Refresh tokens
      refreshTokens: async () => {
        try {
          const result = await CognitoAuthService.refreshTokens();
          
          if (result.success && result.tokens) {
            set({
              accessToken: result.tokens.accessToken,
              refreshToken: result.tokens.refreshToken,
              idToken: result.tokens.idToken,
            });
            return true;
          }
          return false;
        } catch (error: any) {
          console.error('Token refresh error:', error);
          return false;
        }
      },

      // Clear authentication
      clearAuth: () => set({
        user: null,
        isAuthenticated: false,
        accessToken: null,
        refreshToken: null,
        idToken: null,
        expiresIn: null,
        error: null,
        tempVerificationData: null,
      }),

      // Get temporary verification username
      getTempVerificationUsername: () => {
        const state = get();
        return state.tempVerificationData?.username || null;
      },
    }),
    {
      name: 'agora-customer-auth',
      storage: getStorage(),
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
        idToken: state.idToken,
        expiresIn: state.expiresIn,
        // tempVerificationData is NOT persisted - intentionally excluded
      }),
    }
  )
); 