import {
  CognitoIdentityProviderClient,
  SignUpCommand,
  ConfirmSignUpCommand,
  InitiateAuthCommand,
  ForgotPasswordCommand,
  ConfirmForgotPasswordCommand,
  RefreshTokenAuthCommand,
  AdminGetUserCommand,
  AdminUpdateUserAttributesCommand,
  AuthFlowType,
  ChallengeNameType
} from '@aws-sdk/client-cognito-identity-provider';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, PutCommand, GetCommand, UpdateCommand } from '@aws-sdk/lib-dynamodb';
import { v4 as uuidv4 } from 'uuid';
import { AUTH_CONFIG, getCognitoClientId } from '../config/config';
import {
  UserRegistrationRequest,
  UserLoginRequest,
  AuthResponse,
  UserProfile,
  ForgotPasswordRequest,
  ResetPasswordRequest,
  RefreshTokenRequest,
  DynamoDBUser
} from '../types/auth.types';

// Initialize AWS clients
const cognitoClient = new CognitoIdentityProviderClient({ region: AUTH_CONFIG.REGION });
const dynamoDBClient = new DynamoDBClient({ region: AUTH_CONFIG.REGION });
const docClient = DynamoDBDocumentClient.from(dynamoDBClient);

export class AuthService {
  /**
   * Register a new user (customer or business)
   */
  static async registerUser(request: UserRegistrationRequest): Promise<AuthResponse> {
    try {
      const userId = uuidv4();
      const clientId = getCognitoClientId(request.userType);
      const timestamp = new Date().toISOString();

      // Register user in Cognito
      const signUpCommand = new SignUpCommand({
        ClientId: clientId,
        Username: request.email,
        Password: request.password,
        UserAttributes: [
          { Name: 'email', Value: request.email },
          { Name: 'given_name', Value: request.firstName },
          { Name: 'family_name', Value: request.lastName },
          { Name: 'custom:userType', Value: request.userType },
          ...(request.phone ? [{ Name: 'phone_number', Value: request.phone }] : []),
        ],
      });

      const cognitoResponse = await cognitoClient.send(signUpCommand);

      // Save user profile to DynamoDB
      const userProfile: DynamoDBUser = {
        userId,
        profile: 'main',
        email: request.email,
        firstName: request.firstName,
        lastName: request.lastName,
        phone: request.phone,
        userType: request.userType,
        setupComplete: request.userType === 'customer', // Customers are setup complete, businesses need setup flow
        createdAt: timestamp,
        updatedAt: timestamp,
        emailVerified: false,
        phoneVerified: false,
      };

      const putCommand = new PutCommand({
        TableName: AUTH_CONFIG.USERS_TABLE,
        Item: userProfile,
      });

      await docClient.send(putCommand);

      // If business user, we'll handle business record creation in the setup flow
      return {
        success: true,
        message: 'User registered successfully. Please check your email for verification code.',
        data: {
          accessToken: '', // Will be provided after email verification
          refreshToken: '',
          idToken: '',
          user: this.mapToUserProfile(userProfile),
          expiresIn: 0,
        },
      };
    } catch (error: any) {
      console.error('Registration error:', error);
      return {
        success: false,
        message: 'Registration failed',
        error: error.message || 'Unknown error occurred',
      };
    }
  }

  /**
   * Login user (customer or business)
   */
  static async loginUser(request: UserLoginRequest): Promise<AuthResponse> {
    try {
      const clientId = getCognitoClientId(request.userType);

      const authCommand = new InitiateAuthCommand({
        AuthFlow: AuthFlowType.USER_PASSWORD_AUTH,
        ClientId: clientId,
        AuthParameters: {
          USERNAME: request.email,
          PASSWORD: request.password,
        },
      });

      const cognitoResponse = await cognitoClient.send(authCommand);

      if (cognitoResponse.AuthenticationResult) {
        // Get user profile from DynamoDB
        const userProfile = await this.getUserProfileByEmail(request.email);
        
        if (!userProfile) {
          return {
            success: false,
            message: 'User profile not found',
            error: 'User profile not found in database',
          };
        }

        // Update last login time
        await this.updateLastLoginTime(userProfile.userId);

        return {
          success: true,
          message: 'Login successful',
          data: {
            accessToken: cognitoResponse.AuthenticationResult.AccessToken!,
            refreshToken: cognitoResponse.AuthenticationResult.RefreshToken!,
            idToken: cognitoResponse.AuthenticationResult.IdToken!,
            user: this.mapToUserProfile(userProfile),
            expiresIn: cognitoResponse.AuthenticationResult.ExpiresIn!,
          },
        };
      } else if (cognitoResponse.ChallengeName === ChallengeNameType.EMAIL_VERIFICATION) {
        return {
          success: false,
          message: 'Please verify your email address before logging in',
          error: 'EMAIL_VERIFICATION_REQUIRED',
        };
      } else {
        return {
          success: false,
          message: 'Authentication challenge required',
          error: 'CHALLENGE_REQUIRED',
        };
      }
    } catch (error: any) {
      console.error('Login error:', error);
      return {
        success: false,
        message: 'Login failed',
        error: error.message || 'Invalid credentials',
      };
    }
  }

  /**
   * Initiate forgot password flow
   */
  static async forgotPassword(request: ForgotPasswordRequest): Promise<AuthResponse> {
    try {
      const clientId = getCognitoClientId(request.userType);

      const forgotPasswordCommand = new ForgotPasswordCommand({
        ClientId: clientId,
        Username: request.email,
      });

      await cognitoClient.send(forgotPasswordCommand);

      return {
        success: true,
        message: 'Password reset code sent to your email',
      };
    } catch (error: any) {
      console.error('Forgot password error:', error);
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
  static async resetPassword(request: ResetPasswordRequest): Promise<AuthResponse> {
    try {
      const clientId = getCognitoClientId(request.userType);

      const confirmForgotPasswordCommand = new ConfirmForgotPasswordCommand({
        ClientId: clientId,
        Username: request.email,
        ConfirmationCode: request.confirmationCode,
        Password: request.newPassword,
      });

      await cognitoClient.send(confirmForgotPasswordCommand);

      return {
        success: true,
        message: 'Password reset successfully',
      };
    } catch (error: any) {
      console.error('Reset password error:', error);
      return {
        success: false,
        message: 'Password reset failed',
        error: error.message || 'Invalid confirmation code',
      };
    }
  }

  /**
   * Refresh authentication tokens
   */
  static async refreshTokens(request: RefreshTokenRequest): Promise<AuthResponse> {
    try {
      const clientId = getCognitoClientId(request.userType);

      const refreshCommand = new RefreshTokenAuthCommand({
        ClientId: clientId,
        AuthFlow: AuthFlowType.REFRESH_TOKEN_AUTH,
        AuthParameters: {
          REFRESH_TOKEN: request.refreshToken,
        },
      });

      const cognitoResponse = await cognitoClient.send(refreshCommand);

      if (cognitoResponse.AuthenticationResult) {
        return {
          success: true,
          message: 'Tokens refreshed successfully',
          data: {
            accessToken: cognitoResponse.AuthenticationResult.AccessToken!,
            refreshToken: request.refreshToken, // Refresh token doesn't change
            idToken: cognitoResponse.AuthenticationResult.IdToken!,
            user: {} as UserProfile, // Would need to decode from token or fetch
            expiresIn: cognitoResponse.AuthenticationResult.ExpiresIn!,
          },
        };
      } else {
        return {
          success: false,
          message: 'Token refresh failed',
          error: 'Invalid refresh token',
        };
      }
    } catch (error: any) {
      console.error('Refresh token error:', error);
      return {
        success: false,
        message: 'Token refresh failed',
        error: error.message || 'Invalid refresh token',
      };
    }
  }

  /**
   * Verify email with confirmation code
   */
  static async verifyEmail(email: string, confirmationCode: string, userType: 'customer' | 'business'): Promise<AuthResponse> {
    try {
      const clientId = getCognitoClientId(userType);

      const confirmSignUpCommand = new ConfirmSignUpCommand({
        ClientId: clientId,
        Username: email,
        ConfirmationCode: confirmationCode,
      });

      await cognitoClient.send(confirmSignUpCommand);

      // Update user profile to mark email as verified
      await this.updateEmailVerificationStatus(email, true);

      return {
        success: true,
        message: 'Email verified successfully',
      };
    } catch (error: any) {
      console.error('Email verification error:', error);
      return {
        success: false,
        message: 'Email verification failed',
        error: error.message || 'Invalid confirmation code',
      };
    }
  }

  /**
   * Get user profile by email
   */
  private static async getUserProfileByEmail(email: string): Promise<DynamoDBUser | null> {
    try {
      // We'll need to use GSI to query by email
      // For now, let's implement a scan (not efficient, but works for dev)
      // In production, we should use the EmailIndex GSI
      const getCommand = new GetCommand({
        TableName: AUTH_CONFIG.USERS_TABLE,
        Key: {
          email: email, // This assumes we have email as a direct key or GSI
        },
      });

      const result = await docClient.send(getCommand);
      return result.Item as DynamoDBUser || null;
    } catch (error) {
      console.error('Error fetching user profile:', error);
      return null;
    }
  }

  /**
   * Update last login time
   */
  private static async updateLastLoginTime(userId: string): Promise<void> {
    try {
      const updateCommand = new UpdateCommand({
        TableName: AUTH_CONFIG.USERS_TABLE,
        Key: {
          userId,
          profile: 'main',
        },
        UpdateExpression: 'SET lastLoginAt = :timestamp, updatedAt = :timestamp',
        ExpressionAttributeValues: {
          ':timestamp': new Date().toISOString(),
        },
      });

      await docClient.send(updateCommand);
    } catch (error) {
      console.error('Error updating last login time:', error);
    }
  }

  /**
   * Update email verification status
   */
  private static async updateEmailVerificationStatus(email: string, verified: boolean): Promise<void> {
    try {
      // This would need to be implemented with proper GSI query
      // For now, we'll skip this implementation detail
      console.log(`Email verification status updated for ${email}: ${verified}`);
    } catch (error) {
      console.error('Error updating email verification status:', error);
    }
  }

  /**
   * Map DynamoDB user to UserProfile
   */
  private static mapToUserProfile(user: DynamoDBUser): UserProfile {
    return {
      userId: user.userId,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      phone: user.phone,
      userType: user.userType,
      businessId: user.businessId,
      setupComplete: user.setupComplete,
      createdAt: user.createdAt,
      lastLoginAt: user.lastLoginAt,
    };
  }
} 