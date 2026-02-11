export const AGORA_CONFIG = {
  API_BASE_URL: 'https://swicuumbg9.execute-api.us-east-1.amazonaws.com/dev',
  
  COGNITO: {
    USER_POOL_ID: 'us-east-1_q4IcDOMr0',
    CUSTOMER_CLIENT_ID: '6qmnquf0mimru35b90hdehok33',
    BUSINESS_CLIENT_ID: '1vll0rf3u49c891ithh82a8jfs',
    REGION: 'us-east-1',
  },
  
  DYNAMODB_TABLES: {
    USERS: 'agora-dev-users',
    BUSINESSES: 'agora-dev-businesses',
    DEALS: 'agora-dev-deals',
    BOOKINGS: 'agora-dev-bookings',
    NEGOTIATIONS: 'agora-dev-negotiations',
    AVAILABILITY: 'agora-dev-availability',
    FAVORITES: 'agora-dev-favorites',
    REDEMPTIONS: 'agora-dev-redemptions',
  },
  
  S3_BUCKETS: {
    FILE_STORAGE: 'agora-dev-file-storage',
    ANALYTICS: 'agora-dev-analytics-data',
  },
  
  APP_SETTINGS: {
    ENVIRONMENT: 'development',
    API_TIMEOUT: 10000,
    RETRY_ATTEMPTS: 3,
  },
} as const; 