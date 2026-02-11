import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { AnalyticsService } from './services/analyticsService';
import { AnalyticsTimeFrame } from './types/analytics.types';

/**
 * AWS Lambda handler for Analytics Service
 */
export const handler = async (event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> => {
  console.log('📊 Analytics Service - Request:', {
    httpMethod: event.httpMethod,
    path: event.path,
    pathParameters: event.pathParameters,
    queryStringParameters: event.queryStringParameters
  });

  // CORS headers
  const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type,X-Amz-Date,Authorization,X-Api-Key,X-Amz-Security-Token',
    'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS',
    'Content-Type': 'application/json',
  };

  // Handle preflight requests
  if (event.httpMethod === 'OPTIONS') {
    return {
      statusCode: 200,
      headers: corsHeaders,
      body: '',
    };
  }

  try {
    const path = event.path;
    const method = event.httpMethod;
    const pathParams = event.pathParameters || {};
    const queryParams = event.queryStringParameters || {};

    // Route requests
    if (method === 'GET' && path.includes('/analytics/business/')) {
      return await handleGetBusinessAnalytics(pathParams, queryParams, corsHeaders);
    }
    
    if (method === 'GET' && path.includes('/analytics/quick-stats/')) {
      return await handleGetQuickStats(pathParams, queryParams, corsHeaders);
    }

    if (method === 'GET' && path === '/analytics/health') {
      return await handleHealthCheck(corsHeaders);
    }

    // Route not found
    return {
      statusCode: 404,
      headers: corsHeaders,
      body: JSON.stringify({
        success: false,
        message: 'Analytics endpoint not found',
        error: `${method} ${path} is not supported`
      }),
    };

  } catch (error: any) {
    console.error('❌ Analytics Service Error:', error);
    
    return {
      statusCode: 500,
      headers: corsHeaders,
      body: JSON.stringify({
        success: false,
        message: 'Internal server error in analytics service',
        error: error.message,
        generatedAt: new Date().toISOString()
      }),
    };
  }
};

/**
 * Get comprehensive business analytics
 * GET /analytics/business/{businessId}
 */
async function handleGetBusinessAnalytics(
  pathParams: any,
  queryParams: any,
  corsHeaders: any
): Promise<APIGatewayProxyResult> {
  
  const businessId = pathParams.businessId;
  if (!businessId) {
    return {
      statusCode: 400,
      headers: corsHeaders,
      body: JSON.stringify({
        success: false,
        message: 'Business ID is required',
        error: 'BUSINESS_ID_REQUIRED'
      }),
    };
  }

  // Parse time frame parameters
  const timeFrame: AnalyticsTimeFrame = {
    startDate: queryParams.startDate || getDateDaysAgo(30),
    endDate: queryParams.endDate || getToday(),
    period: (queryParams.period as any) || 'month'
  };

  console.log('🔍 Getting business analytics:', { businessId, timeFrame });

  const result = await AnalyticsService.getBusinessAnalytics(businessId, timeFrame);

  return {
    statusCode: result.success ? 200 : 500,
    headers: corsHeaders,
    body: JSON.stringify(result),
  };
}

/**
 * Get quick stats for dashboard
 * GET /analytics/quick-stats/{businessId}
 */
async function handleGetQuickStats(
  pathParams: any,
  queryParams: any,
  corsHeaders: any
): Promise<APIGatewayProxyResult> {
  
  const businessId = pathParams.businessId;
  if (!businessId) {
    return {
      statusCode: 400,
      headers: corsHeaders,
      body: JSON.stringify({
        success: false,
        message: 'Business ID is required',
        error: 'BUSINESS_ID_REQUIRED'
      }),
    };
  }

  const date = queryParams.date; // Optional

  console.log('⚡ Getting quick stats:', { businessId, date });

  const result = await AnalyticsService.getQuickStats(businessId, date);

  return {
    statusCode: result.success ? 200 : 500,
    headers: corsHeaders,
    body: JSON.stringify(result),
  };
}

/**
 * Health check endpoint
 * GET /analytics/health
 */
async function handleHealthCheck(corsHeaders: any): Promise<APIGatewayProxyResult> {
  return {
    statusCode: 200,
    headers: corsHeaders,
    body: JSON.stringify({
      success: true,
      message: 'Analytics service is healthy',
      service: 'analytics',
      version: '1.0.0',
      timestamp: new Date().toISOString()
    }),
  };
}

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

function getToday(): string {
  return new Date().toISOString().split('T')[0];
}

function getDateDaysAgo(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date.toISOString().split('T')[0];
}

/**
 * Extract business ID from JWT token (placeholder implementation)
 */
function extractBusinessIdFromToken(authHeader?: string): string | null {
  // TODO: Implement JWT token validation and business ID extraction
  // For now, return null to force explicit business ID in path
  return null;
} 