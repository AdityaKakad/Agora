export const AGORA_CONFIG = {
  API_BASE_URL: 'https://swicuumbg9.execute-api.us-east-1.amazonaws.com/dev',

  COGNITO: {
    USER_POOL_ID: 'us-east-1_q4IcDOMr0',
    CLIENT_ID: '6qmnquf0mimru35b90hdehok33',
    REGION: 'us-east-1',
  },

  DYNAMODB_TABLES: {
    USERS: 'agora-dev-users',
    BUSINESSES: 'agora-dev-businesses',
    DEALS: 'agora-dev-deals',
    BOOKINGS: 'agora-dev-bookings',
    NEGOTIATIONS: 'agora-dev-negotiations',
    AVAILABILITY: 'agora-dev-availability',
  },

  S3_BUCKETS: {
    FILE_STORAGE: 'agora-dev-file-storage',
    ANALYTICS: 'agora-dev-analytics-data',
  },
} as const;

export const APP_CONFIG = {
  APP_NAME: 'Agora Customer',
  VERSION: '1.0.0',
  ENVIRONMENT: 'development',
} as const;
