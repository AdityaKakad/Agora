export interface UserRegistrationRequest {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone?: string;
  userType: 'customer' | 'business';
  businessName?: string;
  businessPhone?: string;
}

export interface UserLoginRequest {
  email: string;
  password: string;
  userType: 'customer' | 'business';
}

export interface AuthResponse {
  success: boolean;
  message: string;
  data?: {
    accessToken: string;
    refreshToken: string;
    idToken: string;
    user: UserProfile;
    expiresIn: number;
  } | undefined;
  error?: string | undefined;
}

export interface UserProfile {
  userId: string;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string | undefined;
  userType: 'customer' | 'business';
  businessId?: string | undefined;
  setupComplete: boolean;
  createdAt: string;
  lastLoginAt?: string | undefined;
}

export interface ForgotPasswordRequest {
  email: string;
  userType: 'customer' | 'business';
}

export interface ResetPasswordRequest {
  email: string;
  confirmationCode: string;
  newPassword: string;
  userType: 'customer' | 'business';
}

export interface RefreshTokenRequest {
  refreshToken: string;
  userType: 'customer' | 'business';
}

export interface VerifyEmailRequest {
  email: string;
  confirmationCode: string;
  userType: 'customer' | 'business';
}

export interface CognitoTokens {
  AccessToken: string;
  IdToken: string;
  RefreshToken: string;
  ExpiresIn: number;
  TokenType: string;
}

export interface DynamoDBUser {
  userId: string;
  profile: string;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string | undefined;
  userType: 'customer' | 'business';
  businessId?: string | undefined;
  setupComplete: boolean;
  createdAt: string;
  updatedAt: string;
  lastLoginAt?: string | undefined;
  emailVerified: boolean;
  phoneVerified: boolean;
} 