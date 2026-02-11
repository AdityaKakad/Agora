import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { AuthService } from './services/authService';
import { validateInput, registrationSchema, loginSchema, forgotPasswordSchema, resetPasswordSchema } from './utils/validation';
import {
  UserRegistrationRequest,
  UserLoginRequest,
  ForgotPasswordRequest,
  ResetPasswordRequest,
  RefreshTokenRequest,
  AuthResponse
} from './types/auth.types';

/**
 * Lambda handler for authentication endpoints
 */
export const handler = async (event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> => {
  // CORS headers
  const headers = {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type,Authorization,X-Amz-Date,X-Api-Key,X-Amz-Security-Token',
    'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS',
  };

  // Handle preflight requests
  if (event.httpMethod === 'OPTIONS') {
    return {
      statusCode: 200,
      headers,
      body: '',
    };
  }

  try {
    console.log('Auth service request:', {
      method: event.httpMethod,
      path: event.path,
      resource: event.resource,
    });

    const { httpMethod, resource } = event;
    let body: any = {};

    // Parse request body for POST requests
    if (event.body) {
      try {
        body = JSON.parse(event.body);
      } catch (error) {
        return createErrorResponse(400, 'Invalid JSON in request body', headers);
      }
    }

    let response: AuthResponse;

    // Route to appropriate handler based on path and method
    switch (`${httpMethod} ${resource}`) {
      case 'POST /auth/register':
        response = await handleRegistration(body);
        break;

      case 'POST /auth/login':
        response = await handleLogin(body);
        break;

      case 'POST /auth/forgot-password':
        response = await handleForgotPassword(body);
        break;

      case 'POST /auth/reset-password':
        response = await handleResetPassword(body);
        break;

      case 'POST /auth/refresh-token':
        response = await handleRefreshToken(body);
        break;

      case 'POST /auth/verify-email':
        response = await handleEmailVerification(body);
        break;

      case 'GET /auth/health':
        response = { success: true, message: 'Auth service is healthy' };
        break;

      default:
        return createErrorResponse(404, `Route not found: ${httpMethod} ${resource}`, headers);
    }

    // Return response
    return {
      statusCode: response.success ? 200 : 400,
      headers,
      body: JSON.stringify(response),
    };

  } catch (error: any) {
    console.error('Auth service error:', error);
    return createErrorResponse(500, 'Internal server error', headers);
  }
};

/**
 * Handle user registration
 */
async function handleRegistration(body: any): Promise<AuthResponse> {
  const validation = validateInput(registrationSchema, body);
  
  if (!validation.isValid) {
    return {
      success: false,
      message: 'Validation failed',
      error: validation.error,
    };
  }

  return await AuthService.registerUser(validation.value as UserRegistrationRequest);
}

/**
 * Handle user login
 */
async function handleLogin(body: any): Promise<AuthResponse> {
  const validation = validateInput(loginSchema, body);
  
  if (!validation.isValid) {
    return {
      success: false,
      message: 'Validation failed',
      error: validation.error,
    };
  }

  return await AuthService.loginUser(validation.value as UserLoginRequest);
}

/**
 * Handle forgot password
 */
async function handleForgotPassword(body: any): Promise<AuthResponse> {
  const validation = validateInput(forgotPasswordSchema, body);
  
  if (!validation.isValid) {
    return {
      success: false,
      message: 'Validation failed',
      error: validation.error,
    };
  }

  return await AuthService.forgotPassword(validation.value as ForgotPasswordRequest);
}

/**
 * Handle reset password
 */
async function handleResetPassword(body: any): Promise<AuthResponse> {
  const validation = validateInput(resetPasswordSchema, body);
  
  if (!validation.isValid) {
    return {
      success: false,
      message: 'Validation failed',
      error: validation.error,
    };
  }

  return await AuthService.resetPassword(validation.value as ResetPasswordRequest);
}

/**
 * Handle refresh token
 */
async function handleRefreshToken(body: any): Promise<AuthResponse> {
  if (!body.refreshToken || !body.userType) {
    return {
      success: false,
      message: 'Validation failed',
      error: 'refreshToken and userType are required',
    };
  }

  return await AuthService.refreshTokens(body as RefreshTokenRequest);
}

/**
 * Handle email verification
 */
async function handleEmailVerification(body: any): Promise<AuthResponse> {
  if (!body.email || !body.confirmationCode || !body.userType) {
    return {
      success: false,
      message: 'Validation failed',
      error: 'email, confirmationCode, and userType are required',
    };
  }

  return await AuthService.verifyEmail(body.email, body.confirmationCode, body.userType);
}

/**
 * Create standardized error response
 */
function createErrorResponse(statusCode: number, message: string, headers: Record<string, string>): APIGatewayProxyResult {
  return {
    statusCode,
    headers,
    body: JSON.stringify({
      success: false,
      message,
      error: message,
    }),
  };
} 