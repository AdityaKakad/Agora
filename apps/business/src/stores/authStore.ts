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
  isBusinessSetupComplete: boolean;
  // Temporary verification data (not persisted)
  tempVerificationData: { username: string; email: string } | null;

  // Actions
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setUser: (user: User | null) => void;
  setTokens: (tokens: { accessToken: string; refreshToken: string; idToken: string; expiresIn: number }) => void;
  
  // Auth actions
  register: (email: string, password: string, firstName: string, lastName: string, businessName: string, phone?: string, businessPhone?: string) => Promise<boolean>;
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
  
  // Business setup actions
  completeBusinessSetup: (businessData: any) => Promise<boolean>;
  clearBusinessSetup: () => void;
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
      isBusinessSetupComplete: false,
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

      // Register new business
      register: async (email: string, password: string, firstName: string, lastName: string, businessName: string, phone?: string, businessPhone?: string) => {
        try {
          set({ isLoading: true, error: null });
          
          // Clear any old user data before registration
          set({ user: null, isAuthenticated: false });

          const result = await CognitoAuthService.register(email, password, firstName, lastName, businessName, phone, businessPhone);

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
          console.error('Business registration error:', error);
          set({ error: error.message || 'Registration failed', isLoading: false });
          return false;
        }
      },

      // Login business user
      login: async (email: string, password: string) => {
        try {
          set({ isLoading: true, error: null });

          const result = await CognitoAuthService.login(email, password);

          if (result.success && result.user && result.tokens) {
            // Check if business setup is already complete based on user attributes
            const isSetupComplete = !!(result.user.businessName && 
                                      result.user.businessId);
            
            console.log('🔍 Checking business setup status:', {
              hasBusinessName: !!result.user.businessName,
              hasBusinessId: !!result.user.businessId,
              isSetupComplete
            });

            set({ 
              user: result.user,
              isAuthenticated: true,
              accessToken: result.tokens.accessToken,
              refreshToken: result.tokens.refreshToken,
              idToken: result.tokens.idToken,
              isBusinessSetupComplete: isSetupComplete,
              isLoading: false 
            });

            return true;
          } else {
            set({ error: result.error || result.message, isLoading: false });
            return false;
          }
        } catch (error: any) {
          console.error('Business login error:', error);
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
            isBusinessSetupComplete: false,
            error: null,
          });
        } catch (error: any) {
          console.error('Business logout error:', error);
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
          console.error('Business email verification error:', error);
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
          console.error('Business resend verification code error:', error);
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
          console.error('Business forgot password error:', error);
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
          console.error('Business reset password error:', error);
          set({ error: error.message || 'Password reset failed', isLoading: false });
          return false;
        }
      },

      // Check authentication status
      checkAuthStatus: async () => {
        try {
          console.log('🔍 Checking auth status...');
          const result = await CognitoAuthService.getCurrentUser();

          if (result.success && result.user && result.tokens) {
            console.log('✅ Auth status: Valid session found');
            
            // Check if business setup is already complete
            const isSetupComplete = !!(result.user.businessName && 
                                      result.user.businessId);
            
            console.log('🔍 Business setup check during auth status:', {
              hasBusinessName: !!result.user.businessName,
              hasBusinessId: !!result.user.businessId,
              isSetupComplete
            });
            
            set({
              user: result.user,
              isAuthenticated: true,
              accessToken: result.tokens.accessToken,
              refreshToken: result.tokens.refreshToken,
              idToken: result.tokens.idToken,
              isBusinessSetupComplete: isSetupComplete,
            });
          } else {
            console.log('❌ Auth status: Invalid session, clearing auth state');
            set({
              user: null,
              isAuthenticated: false,
              accessToken: null,
              refreshToken: null,
              idToken: null,
              isBusinessSetupComplete: false,
            });
          }
        } catch (error) {
          console.log('❌ Auth status: Error, clearing auth state:', error);
          // User not authenticated - clear all auth state
          set({
            user: null,
            isAuthenticated: false,
            accessToken: null,
            refreshToken: null,
            idToken: null,
            isBusinessSetupComplete: false,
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
          console.error('Business token refresh error:', error);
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
        isBusinessSetupComplete: false,
        error: null,
        tempVerificationData: null,
      }),

      // Get temporary verification username
      getTempVerificationUsername: () => {
        const state = get();
        return state.tempVerificationData?.username || null;
      },

      // Complete business setup
      completeBusinessSetup: async (businessData: any) => {
        try {
          set({ isLoading: true, error: null });
          
          // TODO: Save business data to backend
          console.log('🔧 Completing business setup:', businessData);
          
          // Simulate API call
          await new Promise(resolve => setTimeout(resolve, 1000));
          
          // Get current state to check authentication
          const currentState = get();
          
          // If user is not authenticated but completing setup, try to get user from Cognito
          if (!currentState.isAuthenticated) {
            console.log('🔐 Getting authenticated user data during business setup');
            
            try {
              // Get the actual user data from Cognito
              const authResult = await CognitoAuthService.getCurrentUser();
              
              if (authResult.success && authResult.user) {
                console.log('✅ Found authenticated user, preserving businessId:', authResult.user.businessId);
                
                // Update the user object with business data while preserving Cognito data
                const updatedUser: User = {
                  ...authResult.user,
                  businessName: businessData.businessName || authResult.user.businessName,
                  setupComplete: true,
                };
                
                set({ 
                  user: updatedUser,
                  isAuthenticated: true,
                  isBusinessSetupComplete: true,
                  isLoading: false 
                });
              } else {
                console.log('❌ No authenticated user found, creating basic user');
                // Fallback: Create a basic user object
                const user: User = {
                  userId: `setup_user_${Date.now()}`,
                  email: businessData.email || 'unknown@example.com',
                  firstName: businessData.businessName?.split(' ')[0] || 'Business',
                  lastName: 'Owner',
                  userType: 'business' as const,
                  businessName: businessData.businessName || 'Business',
                  setupComplete: true,
                  createdAt: new Date().toISOString(),
                };
                
                set({ 
                  user,
                  isAuthenticated: true,
                  isBusinessSetupComplete: true,
                  isLoading: false 
                });
              }
            } catch (error) {
              console.error('❌ Error getting authenticated user during setup:', error);
              
              // Fallback: Create a basic user object
              const user: User = {
                userId: `setup_user_${Date.now()}`,
                email: businessData.email || 'unknown@example.com',
                firstName: businessData.businessName?.split(' ')[0] || 'Business',
                lastName: 'Owner',
                userType: 'business' as const,
                businessName: businessData.businessName || 'Business',
                setupComplete: true,
                createdAt: new Date().toISOString(),
              };
              
              set({ 
                user,
                isAuthenticated: true,
                isBusinessSetupComplete: true,
                isLoading: false 
              });
            }
          } else {
            // User was already authenticated, update user object with business data
            console.log('✅ User already authenticated, updating business data');
            
            const updatedUser: User = {
              ...currentState.user!,
              businessName: businessData.businessName || currentState.user!.businessName,
              setupComplete: true,
            };
            
            set({ 
              user: updatedUser,
              isBusinessSetupComplete: true,
              isLoading: false 
            });
          }
          
          // Debug: Check state after setting
          const state = get();
          console.log('🔍 Auth state after setup:', { 
            isAuthenticated: state.isAuthenticated, 
            isBusinessSetupComplete: state.isBusinessSetupComplete,
            user: state.user ? { email: state.user.email, businessName: state.user.businessName } : null
          });
          
          return true;
        } catch (error: any) {
          console.error('Business setup completion error:', error);
          set({ error: error.message || 'Failed to complete business setup', isLoading: false });
          return false;
        }
      },

      // Clear business setup (for testing)
      clearBusinessSetup: () => {
        set({ isBusinessSetupComplete: false });
      },
    }),
    {
      name: 'agora-business-auth',
      storage: getStorage(),
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
        idToken: state.idToken,
        expiresIn: state.expiresIn,
        isBusinessSetupComplete: state.isBusinessSetupComplete,
        // tempVerificationData is NOT persisted - intentionally excluded
      }),
    }
  )
); 