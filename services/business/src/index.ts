import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { BusinessService } from './services/businessService';
import {
  CategorySelectionRequest,
  BusinessProfileRequest,
  ApiResponse
} from './types/business.types';

/**
 * Lambda handler for business profile endpoints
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
    console.log('Business service request:', {
      method: event.httpMethod,
      path: event.path,
      resource: event.resource,
      pathParameters: event.pathParameters,
    });

    const { httpMethod, resource, pathParameters } = event;
    let body: any = {};

    // Parse request body for POST/PUT requests
    if (event.body) {
      try {
        body = JSON.parse(event.body);
      } catch (error) {
        return createErrorResponse(400, 'Invalid JSON in request body', headers);
      }
    }

    // Get user info from authorizer context (Cognito JWT)
    const userId = event.requestContext.authorizer?.claims?.sub;
    const businessId = event.requestContext.authorizer?.claims?.['custom:businessId'];

    if (!userId) {
      return createErrorResponse(401, 'Unauthorized - User ID not found', headers);
    }

    let response: ApiResponse;

    // Route to appropriate handler based on path and method
    switch (`${httpMethod} ${resource}`) {
      case 'GET /business/categories':
        response = await handleGetCategories();
        break;

      case 'GET /business/categories/{categoryId}':
        response = await handleGetCategoryById(pathParameters);
        break;

      case 'POST /business/category':
        response = await handleSaveCategorySelection(body, userId);
        break;

      case 'POST /business/profile':
        response = await handleSaveBusinessProfile(body, userId);
        break;

      case 'GET /business/setup/status':
        response = await handleGetSetupStatus(businessId);
        break;

      case 'GET /business/setup/status/{businessId}':
        response = await handleGetSetupStatusById(pathParameters);
        break;

      case 'GET /business/profile':
        response = await handleGetBusinessProfile(businessId);
        break;

      case 'GET /business/profile/{businessId}':
        response = await handleGetBusinessProfileById(pathParameters);
        break;

      case 'GET /business/user':
        response = await handleGetBusinessesByUserId(userId);
        break;

      case 'GET /business/health':
        response = { success: true, message: 'Business service is healthy' };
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
    console.error('Business service error:', error);
    return createErrorResponse(500, 'Internal server error', headers);
  }
};

/**
 * Handle get categories request
 */
async function handleGetCategories(): Promise<ApiResponse> {
  return await BusinessService.getCategories();
}

/**
 * Handle get category by ID request
 */
async function handleGetCategoryById(pathParameters: any): Promise<ApiResponse> {
  const categoryId = pathParameters?.categoryId;
  if (!categoryId) {
    return {
      success: false,
      message: 'Category ID is required',
      error: 'MISSING_CATEGORY_ID',
    };
  }

  return await BusinessService.getCategoryById(categoryId);
}

/**
 * Handle save category selection request
 */
async function handleSaveCategorySelection(body: any, userId: string): Promise<ApiResponse> {
  const { businessId, categoryId } = body;

  if (!businessId || !categoryId) {
    return {
      success: false,
      message: 'Business ID and category ID are required',
      error: 'MISSING_REQUIRED_FIELDS',
    };
  }

  const request: CategorySelectionRequest = {
    businessId,
    categoryId,
  };

  return await BusinessService.saveCategorySelection(request, userId);
}

/**
 * Handle save business profile request
 */
async function handleSaveBusinessProfile(body: any, userId: string): Promise<ApiResponse> {
  const {
    businessId,
    businessName,
    description,
    address,
    phone,
    email,
    website,
    categoryData
  } = body;

  // Validate required fields
  if (!businessId || !businessName || !address || !phone) {
    return {
      success: false,
      message: 'Business ID, name, address, and phone are required',
      error: 'MISSING_REQUIRED_FIELDS',
    };
  }

  // Validate address fields
  if (!address.street || !address.city || !address.state || !address.zipCode || !address.country) {
    return {
      success: false,
      message: 'Complete address is required (street, city, state, zipCode, country)',
      error: 'INCOMPLETE_ADDRESS',
    };
  }

  const request: BusinessProfileRequest = {
    businessId,
    businessName,
    description,
    address,
    phone,
    email,
    website,
    categoryData: categoryData || {},
  };

  return await BusinessService.saveBusinessProfile(request, userId);
}

/**
 * Handle get setup status request (using businessId from token)
 */
async function handleGetSetupStatus(businessId: string | undefined): Promise<ApiResponse> {
  if (!businessId) {
    return {
      success: false,
      message: 'Business ID not found in user token',
      error: 'MISSING_BUSINESS_ID',
    };
  }

  return await BusinessService.getSetupStatus(businessId);
}

/**
 * Handle get setup status request by businessId parameter
 */
async function handleGetSetupStatusById(pathParameters: any): Promise<ApiResponse> {
  const businessId = pathParameters?.businessId;
  if (!businessId) {
    return {
      success: false,
      message: 'Business ID is required',
      error: 'MISSING_BUSINESS_ID',
    };
  }

  return await BusinessService.getSetupStatus(businessId);
}

/**
 * Handle get business profile request (using businessId from token)
 */
async function handleGetBusinessProfile(businessId: string | undefined): Promise<ApiResponse> {
  if (!businessId) {
    return {
      success: false,
      message: 'Business ID not found in user token',
      error: 'MISSING_BUSINESS_ID',
    };
  }

  return await BusinessService.getBusinessProfile(businessId);
}

/**
 * Handle get business profile request by businessId parameter
 */
async function handleGetBusinessProfileById(pathParameters: any): Promise<ApiResponse> {
  const businessId = pathParameters?.businessId;
  if (!businessId) {
    return {
      success: false,
      message: 'Business ID is required',
      error: 'MISSING_BUSINESS_ID',
    };
  }

  return await BusinessService.getBusinessProfile(businessId);
}

/**
 * Handle get businesses by user ID request
 */
async function handleGetBusinessesByUserId(userId: string): Promise<ApiResponse> {
  return await BusinessService.getBusinessesByUserId(userId);
}

/**
 * Helper function to create error responses
 */
function createErrorResponse(statusCode: number, message: string, headers: any): APIGatewayProxyResult {
  return {
    statusCode,
    headers,
    body: JSON.stringify({
      success: false,
      message,
      error: 'HTTP_ERROR',
    }),
  };
} 