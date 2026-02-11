export const AUTH_CONFIG = {
  // AWS Configuration
  REGION: process.env.AWS_REGION || 'us-east-1',
  USER_POOL_ID: process.env.USER_POOL_ID || 'us-east-1_q4IcDOMr0',
  CUSTOMER_CLIENT_ID: process.env.CUSTOMER_CLIENT_ID || '6qmnquf0mimru35b90hdehok33',
  BUSINESS_CLIENT_ID: process.env.BUSINESS_CLIENT_ID || '1vll0rf3u49c891ithh82a8jfs',
  
  // DynamoDB Tables
  USERS_TABLE: process.env.USERS_TABLE || 'agora-dev-users',
  BUSINESSES_TABLE: process.env.BUSINESSES_TABLE || 'agora-dev-businesses',
  
  // JWT Configuration
  JWT_SECRET: process.env.JWT_SECRET || 'agora-dev-jwt-secret-key',
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '24h',
  
  // Password Requirements
  PASSWORD_MIN_LENGTH: 8,
  PASSWORD_REQUIRE_UPPERCASE: true,
  PASSWORD_REQUIRE_LOWERCASE: true,
  PASSWORD_REQUIRE_NUMBERS: true,
  PASSWORD_REQUIRE_SYMBOLS: true,
  
  // Rate Limiting
  MAX_LOGIN_ATTEMPTS: 5,
  LOCKOUT_TIME_MINUTES: 15,
  
  // Environment
  ENVIRONMENT: process.env.ENVIRONMENT || 'development',
  LOG_LEVEL: process.env.LOG_LEVEL || 'info',
} as const;

export const getCognitoClientId = (userType: 'customer' | 'business'): string => {
  return userType === 'customer' 
    ? AUTH_CONFIG.CUSTOMER_CLIENT_ID 
    : AUTH_CONFIG.BUSINESS_CLIENT_ID;
}; 