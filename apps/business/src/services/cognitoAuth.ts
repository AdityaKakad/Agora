import { Amplify } from 'aws-amplify';
import { 
  signUp, 
  confirmSignUp, 
  signIn, 
  signOut, 
  getCurrentUser,
  fetchUserAttributes,
  resetPassword,
  confirmResetPassword,
  autoSignIn,
  fetchAuthSession,
  resendSignUpCode
} from '@aws-amplify/auth';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Configure Amplify with Business User Pool
Amplify.configure({
  Auth: {
    Cognito: {
      userPoolId: 'us-east-1_gBwNe6dy5', // Business User Pool ID from CDK deployment
      userPoolClientId: '44m3unqu1fqu1d58ic1pqmtmqa', // Business client ID from CDK deployment
    }
  }
});

export interface AuthUser {
  userId: string;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string | undefined;
  userType: 'business';
  businessName?: string | undefined;
  businessId?: string | undefined;
  businessCategory?: string | undefined;
  industry?: string | undefined;
  setupComplete: boolean;
  createdAt: string;
  lastLoginAt?: string | undefined;
}

export interface AuthResult {
  success: boolean;
  message: string;
  user?: AuthUser;
  tokens?: {
    accessToken: string;
    idToken: string;
    refreshToken: string;
  };
  error?: string;
}

export class CognitoAuthService {
  /**
   * Register a new business
   */
  static async register(
    email: string,
    password: string,
    firstName: string,
    lastName: string,
    businessName: string,
    phone?: string,
    businessPhone?: string
  ): Promise<AuthResult> {
    try {
      // Use business phone if provided, otherwise fall back to personal phone
      const primaryPhone = businessPhone || phone;
      
      console.log('🚀 Starting business registration for:', email);
      console.log('📱 Phone number:', primaryPhone);
      
      // Set basic attributes
      const userAttributes: any = {
        email: email,
        given_name: firstName,
        family_name: lastName,
      };
      
      // Add phone number if provided
      if (primaryPhone) {
        const formattedPhone = this.formatPhoneNumber(primaryPhone);
        console.log('📞 Formatted phone:', formattedPhone);
        userAttributes.phone_number = formattedPhone;
      }
      
      // Set required custom attributes for business user pool
      const businessId = `business_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      userAttributes['custom:businessId'] = businessId;
      userAttributes['custom:businessName'] = businessName;
      userAttributes['custom:industry'] = 'Unspecified'; // Will be set during business setup
      userAttributes['custom:userType'] = 'business';
      
      console.log('📋 User attributes:', userAttributes);
      
      // Generate non-email username (required by Cognito email alias config)
      // This is completely hidden from the user - they only see email
      const hiddenUsername = `user_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;
      console.log('👤 Generated hidden username (user will only use email):', hiddenUsername);
      
      const { nextStep } = await signUp({
        username: hiddenUsername,
        password: password,
        options: {
          userAttributes,
        },
      });

      console.log('✅ Registration successful, nextStep:', nextStep);
      
      // Check if email verification is required
      if (nextStep.signUpStep === 'CONFIRM_SIGN_UP') {
        const codeDeliveryDetails = nextStep.codeDeliveryDetails;
        if (codeDeliveryDetails?.deliveryMedium === 'EMAIL') {
          console.log('📧 Email verification required, code sent to:', codeDeliveryDetails.destination);
          // Store the actual username for verification (Cognito requires exact username for confirmSignUp)
          return {
            success: true,
            message: 'Registration successful. Please check your email for the verification code.',
            user: { username: hiddenUsername, email } as any, // Store username for verification
          };
        }
      }
      
      return {
        success: true,
        message: 'Registration successful. You can now sign in.',
      };
    } catch (error: any) {
      console.error('❌ Registration error:', error);
      console.error('Error message:', error.message);
      console.error('Error name:', error.name);
      console.error('Error stack:', error.stack);
      
      return {
        success: false,
        message: 'Registration failed',
        error: error.message || 'Unknown error occurred',
      };
    }
  }

  /**
   * Verify email with confirmation code
   */
  static async verifyEmail(usernameOrEmail: string, confirmationCode: string): Promise<AuthResult> {
    try {
      // Use the actual username for verification (required by Cognito confirmSignUp)
      console.log('📧 Verifying with username:', usernameOrEmail);
      
      const { nextStep } = await confirmSignUp({
        username: usernameOrEmail,
        confirmationCode,
      });

      return {
        success: true,
        message: 'Email verified successfully',
      };
    } catch (error: any) {
      console.error('❌ Email verification error:', error);
      return {
        success: false,
        message: 'Email verification failed',
        error: error.message || 'Invalid confirmation code',
      };
    }
  }

  /**
   * Resend verification code
   */
  static async resendVerificationCode(usernameOrEmail: string): Promise<AuthResult> {
    try {
      console.log('📧 Resending verification code for username:', usernameOrEmail);
      
      await resendSignUpCode({
        username: usernameOrEmail,
      });

      return {
        success: true,
        message: 'Verification code sent successfully',
      };
    } catch (error: any) {
      console.error('❌ Resend verification code error:', error);
      return {
        success: false,
        message: 'Failed to resend verification code',
        error: error.message || 'Unable to resend code',
      };
    }
  }

  /**
   * Login user
   */
  static async login(email: string, password: string): Promise<AuthResult> {
    try {
      console.log('🔐 Attempting login with email:', email);
      
      const { isSignedIn, nextStep } = await signIn({
        username: email, // Use email directly for login (works with email alias)
        password: password,
        options: { authFlowType: "USER_PASSWORD_AUTH" },
      });

      console.log('🔐 Login response - isSignedIn:', isSignedIn, 'nextStep:', nextStep);

      if (isSignedIn) {
        const user = await this.getCurrentUserData();
        if (user) {
          // Store auth tokens for API usage
          await this.storeAuthTokens();
          
          return {
            success: true,
            message: 'Login successful',
            user,
            tokens: await this.getTokens(),
          };
        }
      }

      // Handle additional steps if needed
      if (nextStep) {
        return {
          success: false,
          message: `Additional step required: ${nextStep.signInStep}`,
          error: 'ADDITIONAL_STEP_REQUIRED',
        };
      }

      return {
        success: false,
        message: 'Login failed',
        error: 'LOGIN_FAILED',
      };
    } catch (error: any) {
      return {
        success: false,
        message: 'Login failed',
        error: error.message || 'Invalid credentials',
      };
    }
  }

  /**
   * Logout user
   */
  static async logout(): Promise<AuthResult> {
    try {
      await signOut();
      await AsyncStorage.removeItem('authData');
      
      return {
        success: true,
        message: 'Logout successful',
      };
    } catch (error: any) {
      // Still clear storage even if logout fails
      await AsyncStorage.removeItem('authData');
      
      return {
        success: true,
        message: 'Logout successful',
      };
    }
  }

  /**
   * Get current user session
   */
  static async getCurrentUser(): Promise<AuthResult> {
    try {
      const user = await this.getCurrentUserData();
      if (user) {
        return {
          success: true,
          message: 'User session valid',
          user,
          tokens: await this.getTokens(),
        };
      }
      
      return {
        success: false,
        message: 'No user found',
        error: 'NO_USER',
      };
    } catch (error: any) {
      return {
        success: false,
        message: 'Session invalid',
        error: error.message || 'SESSION_EXPIRED',
      };
    }
  }

  /**
   * Get current user data
   */
  private static async getCurrentUserData(): Promise<AuthUser | null> {
    try {
      const cognitoUser = await getCurrentUser();
      const attributes = await fetchUserAttributes();

      console.log('👤 Current user attributes:', attributes);

      const user: AuthUser = {
        userId: cognitoUser.userId,
        email: attributes.email || '',
        firstName: attributes.given_name || '',
        lastName: attributes.family_name || '',
        phone: attributes.phone_number || undefined,
        userType: 'business', // Default to business for this app
        businessName: attributes['custom:businessName'] || undefined,
        businessId: attributes['custom:businessId'] || undefined,
        setupComplete: true,
        createdAt: new Date().toISOString(),
        lastLoginAt: new Date().toISOString(),
        // Add industry for category detection
        industry: attributes['custom:industry'] || undefined,
      } as AuthUser;

      console.log('✅ Mapped user data:', user);
      return user;
    } catch (error) {
      console.error('❌ Error getting current user data:', error);
      return null;
    }
  }

  /**
   * Store authentication tokens for API calls
   */
  private static async storeAuthTokens(): Promise<void> {
    try {
      const session = await fetchAuthSession();
      
      if (session.tokens) {
        const authData = {
          idToken: session.tokens.idToken?.toString() || '',
          accessToken: session.tokens.accessToken?.toString() || '',
          refreshToken: '', // Not available in v6 tokens interface
          expiresAt: '', // Not available in v6 tokens interface
        };
        
        await AsyncStorage.setItem('authData', JSON.stringify(authData));
      }
    } catch (error) {
      console.error('Error storing auth tokens:', error);
    }
  }

  /**
   * Get tokens from session
   */
  private static async getTokens(): Promise<{ accessToken: string; idToken: string; refreshToken: string }> {
    try {
      const session = await fetchAuthSession();
      
      return {
        accessToken: session.tokens?.accessToken?.toString() || '',
        idToken: session.tokens?.idToken?.toString() || '',
        refreshToken: '', // Not available in v6 tokens interface
      };
    } catch (error) {
      return {
        accessToken: '',
        idToken: '',
        refreshToken: '',
      };
    }
  }

  /**
   * Get fresh auth token (refresh if needed)
   */
  static async getValidIdToken(): Promise<string | null> {
    try {
      const session = await fetchAuthSession({ forceRefresh: false });
      
      if (session.tokens?.idToken) {
        // Update stored tokens
        await this.storeAuthTokens();
        return session.tokens.idToken.toString();
      }
      
      return null;
    } catch (error) {
      console.error('Error getting valid token:', error);
      return null;
    }
  }

  /**
   * Check if user is authenticated
   */
  static async isAuthenticated(): Promise<boolean> {
    try {
      await getCurrentUser();
      return true;
    } catch (error) {
      return false;
    }
  }

  /**
   * Forgot password
   */
  static async forgotPassword(email: string): Promise<AuthResult> {
    try {
      const { nextStep } = await resetPassword({
        username: email,
      });

      return {
        success: true,
        message: 'Password reset code sent to your email',
      };
    } catch (error: any) {
      return {
        success: false,
        message: 'Failed to send password reset code',
        error: error.message || 'Unknown error occurred',
      };
    }
  }

  /**
   * Reset password with confirmation code
   */
  static async resetPassword(
    email: string,
    confirmationCode: string,
    newPassword: string
  ): Promise<AuthResult> {
    try {
      await confirmResetPassword({
        username: email,
        confirmationCode,
        newPassword,
      });

      return {
        success: true,
        message: 'Password reset successfully',
      };
    } catch (error: any) {
      return {
        success: false,
        message: 'Password reset failed',
        error: error.message || 'Invalid confirmation code',
      };
    }
  }

  /**
   * Refresh tokens
   */
  static async refreshTokens(): Promise<AuthResult> {
    try {
      const session = await fetchAuthSession({ forceRefresh: true });
      
      if (session.tokens) {
        await this.storeAuthTokens();
        
        return {
          success: true,
          message: 'Tokens refreshed successfully',
          tokens: {
            accessToken: session.tokens.accessToken?.toString() || '',
            idToken: session.tokens.idToken?.toString() || '',
            refreshToken: '', // Not available in v6 tokens interface
          },
        };
      }
      
      return {
        success: false,
        message: 'Failed to refresh tokens',
        error: 'NO_TOKENS',
      };
    } catch (error: any) {
      return {
        success: false,
        message: 'Failed to refresh tokens',
        error: error.message || 'SESSION_EXPIRED',
      };
    }
  }

  /**
   * Auto sign in after successful signup confirmation
   */
  static async autoSignIn(): Promise<AuthResult> {
    try {
      const { isSignedIn } = await autoSignIn();
      
      if (isSignedIn) {
        const user = await this.getCurrentUserData();
        if (user) {
          await this.storeAuthTokens();
          
          return {
            success: true,
            message: 'Auto sign in successful',
            user,
            tokens: await this.getTokens(),
          };
        }
      }
      
      return {
        success: false,
        message: 'Auto sign in failed',
        error: 'AUTO_SIGNIN_FAILED',
      };
    } catch (error: any) {
      return {
        success: false,
        message: 'Auto sign in failed',
        error: error.message || 'AUTO_SIGNIN_FAILED',
      };
    }
  }



  /**
   * Format phone number for AWS Cognito (E.164 format)
   */
  private static formatPhoneNumber(phone: string): string {
    if (!phone) return '';
    
    // Remove all non-digit characters
    const cleaned = phone.replace(/\D/g, '');
    
    // If it already starts with +, return as is (assume it's already formatted)
    if (phone.startsWith('+')) {
      return phone;
    }
    
    // If it's a US number (10 digits), add +1
    if (cleaned.length === 10) {
      return `+1${cleaned}`;
    }
    
    // If it's 11 digits and starts with 1, add +
    if (cleaned.length === 11 && cleaned.startsWith('1')) {
      return `+${cleaned}`;
    }
    
    // For other cases, assume it needs +1 prefix
    return `+1${cleaned}`;
  }
} 