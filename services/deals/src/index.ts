import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { DealsService } from './services/dealsService';
import { BundleService } from './services/BundleService';
import { PartnershipService } from './services/PartnershipService';
import { CrossBusinessBundleService } from './services/CrossBusinessBundleService';
import { InventoryService } from './services/InventoryService';
import { StoreProfileService } from './services/StoreProfileService';
import { CreateDealRequest, UpdateDealRequest, DealFilters, CustomerDealFilters } from './types/deal.types';

// Export services
export { DealsService } from './services/dealsService';
export { BundleService } from './services/BundleService';
export { PartnershipService } from './services/PartnershipService';
export { CrossBusinessBundleService } from './services/CrossBusinessBundleService';
export { InventoryService } from './services/InventoryService';
export { StoreProfileService } from './services/StoreProfileService';
export { CustomerStoreDiscoveryService } from './services/CustomerStoreDiscoveryService';

// Export types
export * from './types/deal.types';
export * from './types/inventory.types';
export * from './types/bundle.types';
export * from './types/partnership.types';

/**
 * Lambda handler for deals endpoints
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
    console.log('Deals service request:', {
      method: event.httpMethod,
      path: event.path,
      resource: event.resource,
      pathParameters: event.pathParameters,
      queryStringParameters: event.queryStringParameters,
    });

    const { httpMethod, resource, pathParameters, queryStringParameters } = event;
    let body: any = {};

    // Parse request body for POST/PUT requests
    if (event.body) {
      try {
        body = JSON.parse(event.body);
      } catch (error) {
        return createErrorResponse(400, 'Invalid JSON in request body', headers);
      }
    }

    // Check if this is a public endpoint (health check)
    const isPublicEndpoint = event.path === '/deals/health';

    let userId: string | undefined;
    let businessId: string | undefined;

    if (!isPublicEndpoint) {
      // Get user info from authorizer context (Cognito JWT) for protected endpoints
      userId = event.requestContext.authorizer?.claims?.sub;
      businessId = event.requestContext.authorizer?.claims?.['custom:businessId'];

      if (!userId) {
        return createErrorResponse(401, 'Unauthorized - User ID not found', headers);
      }

      if (!businessId) {
        return createErrorResponse(401, 'Unauthorized - Business ID not found', headers);
      }
    }

    let response: any;

    // Parse the path for proxy+ routing
    const pathParts = event.path.split('/').filter(part => part.length > 0);
    const dealId = pathParts[1]; // deals/{dealId}
    const action = pathParts[2]; // deals/{dealId}/{action}

    // Route to appropriate handler based on path and method
    if (event.path === '/deals/health') {
      // Health check route (public)
      response = await DealsService.healthCheck();
    } else if (event.path === '/deals/discover' || event.path === '/deals/discover/') {
      // Customer deal discovery route (requires customer authentication, no businessId needed)
      if (!userId) {
        return createErrorResponse(401, 'Authentication required for deal discovery', headers);
      }
      switch (httpMethod) {
        case 'GET':
          response = await handleDiscoverDeals(queryStringParameters);
          break;
        default:
          return createErrorResponse(405, `Method ${httpMethod} not allowed for /deals/discover`, headers);
      }
    } else if (event.path.startsWith('/deals/customer/') && pathParts.length === 3) {
      // Customer deal detail route: /deals/customer/{dealId} (requires customer authentication, no businessId needed)
      if (!userId) {
        return createErrorResponse(401, 'Authentication required for deal details', headers);
      }
      const customerDealId = pathParts[2]; // deals/customer/{dealId}
      switch (httpMethod) {
        case 'GET':
          response = await handleGetCustomerDeal(customerDealId);
          break;
        default:
          return createErrorResponse(405, `Method ${httpMethod} not allowed for /deals/customer/{dealId}`, headers);
      }
    } else if (event.path === '/deals/favorites' || event.path === '/deals/favorites/') {
      // Customer favorites routes (requires customer authentication, no businessId needed)
      if (!userId) {
        return createErrorResponse(401, 'Authentication required for favorites', headers);
      }
      switch (httpMethod) {
        case 'GET':
          response = await handleGetUserFavorites(userId);
          break;
        case 'POST':
          response = await handleAddFavorite(event, userId);
          break;
        case 'DELETE':
          response = await handleRemoveFavorite(event, userId);
          break;
        default:
          return createErrorResponse(405, `Method ${httpMethod} not allowed for /deals/favorites`, headers);
      }
    } else if (event.path.startsWith('/deals/favorites/') && pathParts.length === 3) {
      // Check favorite status route: /deals/favorites/{dealId} (requires customer authentication)
      if (!userId) {
        return createErrorResponse(401, 'Authentication required for favorite status', headers);
      }
      const favoriteDealId = pathParts[2]; // deals/favorites/{dealId}
      switch (httpMethod) {
        case 'GET':
          response = await handleGetFavoriteStatus(userId, favoriteDealId);
          break;
        default:
          return createErrorResponse(405, `Method ${httpMethod} not allowed for /deals/favorites/{dealId}`, headers);
      }
    } else if (event.path === '/deals/redemptions' || event.path === '/deals/redemptions/') {
      // Customer redemptions routes (requires customer authentication)
      if (!userId) {
        return createErrorResponse(401, 'Authentication required for redemptions', headers);
      }
      switch (httpMethod) {
        case 'GET':
          response = await handleGetUserRedemptions(userId);
          break;
        case 'POST':
          response = await handleRedeemDeal(event, userId);
          break;
        default:
          return createErrorResponse(405, `Method ${httpMethod} not allowed for deal redemptions`, headers);
      }
    } else if (event.path === '/deals/redemptions/business' || event.path === '/deals/redemptions/business/') {
      // Business redemptions routes (requires business authentication)
      if (!businessId) {
        return createErrorResponse(401, 'Business ID required for business redemptions', headers);
      }
      switch (httpMethod) {
        case 'GET':
          response = await handleGetBusinessRedemptions(event, businessId);
          break;
        default:
          return createErrorResponse(405, `Method ${httpMethod} not allowed for business redemptions`, headers);
      }
    } else if (event.path === '/deals/redemptions/validate' || event.path === '/deals/redemptions/validate/') {
      // Redemption validation routes (requires business authentication)
      if (!businessId) {
        return createErrorResponse(401, 'Business ID required for redemption validation', headers);
      }
      switch (httpMethod) {
        case 'POST':
          response = await handleValidateRedemption(event, businessId);
          break;
        default:
          return createErrorResponse(405, `Method ${httpMethod} not allowed for redemption validation`, headers);
      }
    } else if (event.path === '/deals' || event.path === '/deals/') {
      // Base deals routes (protected - business only)
      if (!businessId) {
        return createErrorResponse(401, 'Business ID required for this endpoint', headers);
      }
      switch (httpMethod) {
        case 'GET':
          response = await handleGetDeals(businessId, queryStringParameters);
          break;
        case 'POST':
          response = await handleCreateDeal(businessId, body);
          break;
        default:
          return createErrorResponse(405, `Method ${httpMethod} not allowed for /deals`, headers);
      }
    } else if (dealId && !action) {
      // Individual deal routes: /deals/{dealId} (protected - business only)
      if (!businessId) {
        return createErrorResponse(401, 'Business ID required for this endpoint', headers);
      }
      switch (httpMethod) {
        case 'GET':
          response = await handleGetDeal(businessId, { dealId });
          break;
        case 'PUT':
          response = await handleUpdateDeal(businessId, { dealId }, body);
          break;
        case 'DELETE':
          response = await handleDeleteDeal(businessId, { dealId });
          break;
        default:
          return createErrorResponse(405, `Method ${httpMethod} not allowed for deal ${dealId}`, headers);
      }
    } else if (dealId && action === 'toggle') {
      // Deal toggle routes: /deals/{dealId}/toggle (protected - business only)
      if (!businessId) {
        return createErrorResponse(401, 'Business ID required for this endpoint', headers);
      }
      switch (httpMethod) {
        case 'PATCH':
          response = await handleToggleDealStatus(businessId, { dealId });
          break;
        default:
          return createErrorResponse(405, `Method ${httpMethod} not allowed for deal toggle`, headers);
      }
    } else {
      return createErrorResponse(404, `Route not found: ${httpMethod} ${event.path}`, headers);
    }

    // Return response
    return {
      statusCode: response.success ? 200 : 400,
      headers,
      body: JSON.stringify(response),
    };

  } catch (error: any) {
    console.error('Deals service error:', error);
    return createErrorResponse(500, 'Internal server error', headers);
  }
};

/**
 * Handle get deals request
 */
async function handleGetDeals(businessId: string, queryParams: any) {
  const filters: DealFilters = {};

  if (queryParams) {
    if (queryParams.isActive !== undefined) {
      filters.isActive = queryParams.isActive === 'true';
    }
    if (queryParams.category) {
      filters.category = queryParams.category;
    }
    if (queryParams.dealType) {
      filters.dealType = queryParams.dealType;
    }
    if (queryParams.search) {
      filters.search = queryParams.search;
    }
  }

  return await DealsService.getDeals(businessId, filters);
}

/**
 * Handle create deal request
 */
async function handleCreateDeal(businessId: string, body: any) {
  // Validate required fields
  const requiredFields = ['title', 'description', 'dealType', 'category', 'discountValue'];
  for (const field of requiredFields) {
    if (!body[field]) {
      return {
        success: false,
        message: `Missing required field: ${field}`,
        error: 'MISSING_REQUIRED_FIELD',
      };
    }
  }

  const dealData: CreateDealRequest = {
    title: body.title,
    description: body.description,
    dealType: body.dealType,
    category: body.category,
    discountValue: body.discountValue,
    originalPrice: body.originalPrice,
    finalPrice: body.finalPrice,
    maxRedemptions: body.maxRedemptions,
    startDate: body.startDate,
    endDate: body.endDate,
    terms: body.terms,
    isActive: body.isActive,
  };

  return await DealsService.createDeal(businessId, dealData);
}

/**
 * Handle get deal request
 */
async function handleGetDeal(businessId: string, pathParameters: any) {
  const dealId = pathParameters?.dealId;
  if (!dealId) {
    return {
      success: false,
      message: 'Deal ID is required',
      error: 'MISSING_DEAL_ID',
    };
  }

  return await DealsService.getDeal(businessId, dealId);
}

/**
 * Handle update deal request
 */
async function handleUpdateDeal(businessId: string, pathParameters: any, body: any) {
  const dealId = pathParameters?.dealId;
  if (!dealId) {
    return {
      success: false,
      message: 'Deal ID is required',
      error: 'MISSING_DEAL_ID',
    };
  }

  const updateData: UpdateDealRequest = {
    id: dealId,
    ...body,
  };

  return await DealsService.updateDeal(businessId, updateData);
}

/**
 * Handle delete deal request
 */
async function handleDeleteDeal(businessId: string, pathParameters: any) {
  const dealId = pathParameters?.dealId;
  if (!dealId) {
    return {
      success: false,
      message: 'Deal ID is required',
      error: 'MISSING_DEAL_ID',
    };
  }

  return await DealsService.deleteDeal(businessId, dealId);
}

/**
 * Handle toggle deal status request
 */
async function handleToggleDealStatus(businessId: string, pathParameters: any) {
  const dealId = pathParameters?.dealId;
  if (!dealId) {
    return {
      success: false,
      message: 'Deal ID is required',
      error: 'MISSING_DEAL_ID',
    };
  }

  return await DealsService.toggleDealStatus(businessId, dealId);
}

/**
 * Handle customer deal discovery
 */
async function handleDiscoverDeals(queryParams: any): Promise<any> {
  try {
    const filters: CustomerDealFilters = {};
    
    if (queryParams?.category) {
      filters.category = queryParams.category;
    }
    if (queryParams?.dealType) {
      filters.dealType = queryParams.dealType;
    }
    if (queryParams?.search) {
      filters.search = queryParams.search;
    }
    if (queryParams?.maxPrice) {
      filters.maxPrice = parseFloat(queryParams.maxPrice);
    }
    if (queryParams?.minDiscount) {
      filters.minDiscount = parseFloat(queryParams.minDiscount);
    }
    if (queryParams?.limit) {
      filters.limit = parseInt(queryParams.limit);
    }
    if (queryParams?.offset) {
      filters.offset = parseInt(queryParams.offset);
    }
    
    // Handle location filtering if provided
    if (queryParams?.latitude && queryParams?.longitude) {
      filters.location = {
        latitude: parseFloat(queryParams.latitude),
        longitude: parseFloat(queryParams.longitude),
        radius: queryParams.radius ? parseFloat(queryParams.radius) : undefined,
      };
    }

    return await DealsService.discoverDeals(filters);
  } catch (error: any) {
    return {
      success: false,
      message: 'Failed to discover deals',
      error: error.message,
    };
  }
}

/**
 * Handle customer deal detail
 */
async function handleGetCustomerDeal(dealId: string): Promise<any> {
  try {
    return await DealsService.getCustomerDeal(dealId);
  } catch (error: any) {
    return {
      success: false,
      message: 'Failed to get deal',
      error: error.message,
    };
  }
}

/**
 * Handle get user favorites
 */
async function handleGetUserFavorites(userId: string): Promise<any> {
  try {
    return await DealsService.getUserFavorites(userId);
  } catch (error: any) {
    return {
      success: false,
      message: 'Failed to get user favorites',
      error: error.message,
    };
  }
}

 /**
  * Handle add favorite
  */
 async function handleAddFavorite(event: APIGatewayProxyEvent, userId: string) {
  try {
    if (!event.body) {
      return {
        statusCode: 400,
        headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
        body: JSON.stringify({ success: false, message: 'Request body is required' }),
      };
    }

    const request = JSON.parse(event.body);
    const result = await DealsService.addFavorite(userId, request);
    return {
      statusCode: result.success ? 200 : 400,
      headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
      body: JSON.stringify(result),
    };
  } catch (error) {
    console.error('Error in handleAddFavorite:', error);
    return {
      statusCode: 500,
      headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
      body: JSON.stringify({ success: false, message: 'Internal server error' }),
    };
  }
}

 /**
  * Handle remove favorite
  */
 async function handleRemoveFavorite(event: APIGatewayProxyEvent, userId: string) {
  try {
    if (!event.body) {
      return {
        statusCode: 400,
        headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
        body: JSON.stringify({ success: false, message: 'Request body is required' }),
      };
    }

    const request = JSON.parse(event.body);
    const result = await DealsService.removeFavorite(userId, request);
    return {
      statusCode: result.success ? 200 : 400,
      headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
      body: JSON.stringify(result),
    };
  } catch (error) {
    console.error('Error in handleRemoveFavorite:', error);
    return {
      statusCode: 500,
      headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
      body: JSON.stringify({ success: false, message: 'Internal server error' }),
    };
  }
}

/**
 * Handle get favorite status
 */
async function handleGetFavoriteStatus(userId: string, dealId: string): Promise<any> {
  try {
    return await DealsService.getFavoriteStatus(userId, dealId);
  } catch (error: any) {
    return {
      success: false,
      message: 'Failed to get favorite status',
      error: error.message,
    };
  }
}

// ============================================================================
// REDEMPTION HELPER FUNCTIONS
// ============================================================================

async function handleRedeemDeal(event: APIGatewayProxyEvent, userId: string) {
  try {
    if (!event.body) {
      return {
        success: false,
        message: 'Request body is required',
        error: 'MISSING_BODY',
      };
    }

    const request = JSON.parse(event.body);
    const result = await DealsService.redeemDeal(userId, request);
    return result;
  } catch (error) {
    console.error('Error in handleRedeemDeal:', error);
    return {
      success: false,
      message: 'Internal server error',
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

async function handleGetUserRedemptions(userId: string) {
  try {
    const result = await DealsService.getUserRedemptions(userId);
    return result;
  } catch (error) {
    console.error('Error in handleGetUserRedemptions:', error);
    return {
      success: false,
      message: 'Internal server error',
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

async function handleGetBusinessRedemptions(event: APIGatewayProxyEvent, businessId: string) {
  try {
    const result = await DealsService.getBusinessRedemptions(businessId);
    return {
      statusCode: result.success ? 200 : 400,
      headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
      body: JSON.stringify(result),
    };
  } catch (error) {
    console.error('Error in handleGetBusinessRedemptions:', error);
    return {
      statusCode: 500,
      headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
      body: JSON.stringify({ success: false, message: 'Internal server error' }),
    };
  }
}

async function handleValidateRedemption(event: APIGatewayProxyEvent, businessId: string) {
  try {
    if (!event.body) {
      return {
        statusCode: 400,
        headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
        body: JSON.stringify({ success: false, message: 'Request body is required' }),
      };
    }

    const request = JSON.parse(event.body);
    const result = await DealsService.validateRedemption(businessId, request);
    return {
      statusCode: result.success ? 200 : 400,
      headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
      body: JSON.stringify(result),
    };
  } catch (error) {
    console.error('Error in handleValidateRedemption:', error);
    return {
      statusCode: 500,
      headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
      body: JSON.stringify({ success: false, message: 'Internal server error' }),
    };
  }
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