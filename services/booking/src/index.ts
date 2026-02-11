import { APIGatewayProxyEvent, APIGatewayProxyResult, Context } from 'aws-lambda';
import { BookingService } from './services/bookingService';
import { BookingIntelligenceService } from './services/BookingIntelligenceService';
import {
  CreateBookingConfigRequest,
  UpdateBookingConfigRequest,
  SetAvailabilityRequest,
  CreateBookingRequest,
  UpdateBookingStatusRequest,
  GetAvailabilityRequest,
  GetBookingsRequest,
  ApiResponse
} from './types/booking.types';

// ============================================================================
// LAMBDA HANDLER
// ============================================================================

export const handler = async (event: APIGatewayProxyEvent, context: Context): Promise<APIGatewayProxyResult> => {
  console.log('Event:', JSON.stringify(event, null, 2));

  // CORS headers
  const headers = {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type,X-Amz-Date,Authorization,X-Api-Key,X-Amz-Security-Token',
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
    const path = event.path;
    const method = event.httpMethod;
    const pathParts = path.split('/').filter((part: string) => part !== '');

    // Extract user ID from authorizer context
    const userId = event.requestContext?.authorizer?.claims?.sub ||
                   event.requestContext?.authorizer?.userId ||
                   'anonymous';

    console.log('Processing request:', { method, path, pathParts, userId });

    // Route requests
    let response: ApiResponse;

    if (pathParts.includes('booking') && pathParts.includes('configure')) {
      // Booking configuration endpoints
      if (method === 'POST') {
        response = await handleCreateBookingConfig(event.body, userId);
      } else if (method === 'GET') {
        const businessId = event.queryStringParameters?.businessId;
        response = await handleGetBookingConfig(businessId);
      } else if (method === 'PUT') {
        response = await handleUpdateBookingConfig(event.body, userId);
      } else {
        response = { success: false, message: 'Method not allowed for booking config', error: 'METHOD_NOT_ALLOWED' };
      }
    } else if (pathParts.includes('booking') && pathParts.includes('intelligence')) {
      // NEW: Booking Intelligence endpoints
      response = await handleBookingIntelligence(pathParts, method, event.queryStringParameters, event.body);
    } else if (pathParts.includes('booking') && pathParts.includes('availability')) {
      // Availability endpoints
      if (method === 'POST') {
        response = await handleSetAvailability(event.body, userId);
      } else if (method === 'GET') {
        response = await handleGetAvailability(event.queryStringParameters);
      } else {
        response = { success: false, message: 'Method not allowed for availability', error: 'METHOD_NOT_ALLOWED' };
      }
    } else if (pathParts.includes('bookings') && pathParts[pathParts.length - 1] === 'status') {
      // Booking status update
      if (method === 'PUT') {
        response = await handleUpdateBookingStatus(event.body, userId);
      } else {
        response = { success: false, message: 'Method not allowed for booking status', error: 'METHOD_NOT_ALLOWED' };
      }
    } else if (pathParts.includes('bookings')) {
      // Booking CRUD endpoints
      if (method === 'POST') {
        response = await handleCreateBooking(event.body);
      } else if (method === 'GET') {
        response = await handleGetBookings(event.queryStringParameters);
      } else {
        response = { success: false, message: 'Method not allowed for bookings', error: 'METHOD_NOT_ALLOWED' };
      }
    } else {
      response = { success: false, message: 'Route not found', error: 'ROUTE_NOT_FOUND' };
    }

    // Return response
    const statusCode = response.success ? 200 : 400;
    return {
      statusCode,
      headers,
      body: JSON.stringify(response),
    };

  } catch (error: any) {
    console.error('Lambda error:', error);
    
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({
        success: false,
        message: 'Internal server error',
        error: error.message,
      }),
    };
  }
};

// ============================================================================
// HANDLER FUNCTIONS
// ============================================================================

/**
 * Handle create booking configuration
 */
async function handleCreateBookingConfig(body: string | null, userId: string): Promise<ApiResponse> {
  if (!body) {
    return {
      success: false,
      message: 'Request body is required',
      error: 'MISSING_BODY',
    };
  }

  try {
    const request: CreateBookingConfigRequest = JSON.parse(body);
    
    // Validate required fields
    if (!request.businessId || !request.bookingType) {
      return {
        success: false,
        message: 'Business ID and booking type are required',
        error: 'MISSING_REQUIRED_FIELDS',
      };
    }

    return await BookingService.createBookingConfiguration(request, userId);
  } catch (error: any) {
    console.error('Error parsing create booking config request:', error);
    return {
      success: false,
      message: 'Invalid request format',
      error: 'INVALID_REQUEST_FORMAT',
    };
  }
}

/**
 * Handle get booking configuration
 */
async function handleGetBookingConfig(businessId: string | undefined): Promise<ApiResponse> {
  if (!businessId) {
    return {
      success: false,
      message: 'Business ID is required',
      error: 'MISSING_BUSINESS_ID',
    };
  }

  return await BookingService.getBookingConfiguration(businessId);
}

/**
 * Handle update booking configuration
 */
async function handleUpdateBookingConfig(body: string | null, userId: string): Promise<ApiResponse> {
  if (!body) {
    return {
      success: false,
      message: 'Request body is required',
      error: 'MISSING_BODY',
    };
  }

  try {
    const request: UpdateBookingConfigRequest = JSON.parse(body);
    
    if (!request.businessId) {
      return {
        success: false,
        message: 'Business ID is required',
        error: 'MISSING_BUSINESS_ID',
      };
    }

    return await BookingService.updateBookingConfiguration(request, userId);
  } catch (error: any) {
    console.error('Error parsing update booking config request:', error);
    return {
      success: false,
      message: 'Invalid request format',
      error: 'INVALID_REQUEST_FORMAT',
    };
  }
}

/**
 * Handle set availability
 */
async function handleSetAvailability(body: string | null, userId: string): Promise<ApiResponse> {
  if (!body) {
    return {
      success: false,
      message: 'Request body is required',
      error: 'MISSING_BODY',
    };
  }

  try {
    const request: SetAvailabilityRequest = JSON.parse(body);
    
    if (!request.businessId || !request.startDate || !request.endDate || !request.timeSlots) {
      return {
        success: false,
        message: 'Business ID, start date, end date, and time slots are required',
        error: 'MISSING_REQUIRED_FIELDS',
      };
    }

    return await BookingService.setAvailability(request, userId);
  } catch (error: any) {
    console.error('Error parsing set availability request:', error);
    return {
      success: false,
      message: 'Invalid request format',
      error: 'INVALID_REQUEST_FORMAT',
    };
  }
}

/**
 * Handle get availability
 */
async function handleGetAvailability(queryParams: { [key: string]: string | undefined } | null): Promise<ApiResponse> {
  if (!queryParams || !queryParams.businessId || !queryParams.startDate) {
    return {
      success: false,
      message: 'Business ID and start date are required',
      error: 'MISSING_REQUIRED_PARAMETERS',
    };
  }

  const request: GetAvailabilityRequest = {
    businessId: queryParams.businessId!,
    startDate: queryParams.startDate!,
    endDate: queryParams.endDate || '',
    resourceId: queryParams.resourceId,
    serviceId: queryParams.serviceId,
  };

  return await BookingService.getAvailability(request);
}

/**
 * Handle create booking
 */
async function handleCreateBooking(body: string | null): Promise<ApiResponse> {
  if (!body) {
    return {
      success: false,
      message: 'Request body is required',
      error: 'MISSING_BODY',
    };
  }

  try {
    const request: CreateBookingRequest = JSON.parse(body);
    
    if (!request.businessId || !request.customerId || !request.date || !request.startTime) {
      return {
        success: false,
        message: 'Business ID, customer ID, date, and start time are required',
        error: 'MISSING_REQUIRED_FIELDS',
      };
    }

    return await BookingService.createBooking(request);
  } catch (error: any) {
    console.error('Error parsing create booking request:', error);
    return {
      success: false,
      message: 'Invalid request format',
      error: 'INVALID_REQUEST_FORMAT',
    };
  }
}

/**
 * Handle get bookings
 */
async function handleGetBookings(queryParams: { [key: string]: string | undefined } | null): Promise<ApiResponse> {
  if (!queryParams || (!queryParams.businessId && !queryParams.customerId)) {
    return {
      success: false,
      message: 'Either business ID or customer ID is required',
      error: 'MISSING_REQUIRED_PARAMETERS',
    };
  }

  const request: GetBookingsRequest = {
    businessId: queryParams.businessId || undefined,
    customerId: queryParams.customerId || undefined,
    date: queryParams.date || undefined,
    status: queryParams.status as any,
    resourceId: queryParams.resourceId || undefined,
    startDate: queryParams.startDate || undefined,
    endDate: queryParams.endDate || undefined,
  };

  return await BookingService.getBookings(request);
}

// ============================================================================
// BOOKING INTELLIGENCE HANDLERS - NEW
// ============================================================================

/**
 * Handle booking intelligence endpoints
 */
async function handleBookingIntelligence(
  pathParts: string[],
  method: string,
  queryParams: { [key: string]: string | undefined } | null,
  body: string | null
): Promise<ApiResponse> {
  try {
    const intelligenceService = new BookingIntelligenceService();
    
    // Extract businessId from path or query params
    const businessIdFromPath = pathParts[pathParts.indexOf('intelligence') + 1];
    const businessId = businessIdFromPath || queryParams?.businessId;
    
    if (!businessId) {
      return {
        success: false,
        message: 'Business ID is required for intelligence operations',
        error: 'MISSING_BUSINESS_ID'
      };
    }

    // Route to specific intelligence endpoints
    if (pathParts.includes('analyze')) {
      // GET /booking/intelligence/analyze/{businessId}
      if (method === 'GET') {
        const insights = await intelligenceService.analyzeBookingPatterns(businessId);
        return {
          success: true,
          message: 'Booking analysis completed successfully',
          data: insights
        };
      }
    } else if (pathParts.includes('suggestions')) {
      // GET /booking/intelligence/suggestions/{businessId}
      if (method === 'GET') {
        const suggestions = await intelligenceService.generateAIRecommendations(businessId);
        return {
          success: true,
          message: 'AI recommendations generated successfully',
          data: suggestions
        };
      }
    } else if (pathParts.includes('dashboard')) {
      // GET /booking/intelligence/dashboard/{businessId}
      if (method === 'GET') {
        const insights = await intelligenceService.analyzeBookingPatterns(businessId);
        
        // Create dashboard summary
        const dashboard = {
          businessId,
          lastAnalyzed: insights.analysisDate,
          summary: {
            overallOccupancy: Math.round(insights.occupancyTrends.overall * 100),
            slowPeriodsCount: insights.slowPeriods.length,
            suggestionsCount: insights.suggestions.length,
            potentialRevenueLoss: insights.revenueOptimization.potentialLoss
          },
          topSuggestions: insights.suggestions.slice(0, 3),
          occupancyByDay: insights.occupancyTrends.byDayOfWeek,
          urgentActions: insights.suggestions
            .filter(s => s.dealType === 'flash-sale' || s.suggestedDiscount > 25)
            .slice(0, 2)
        };
        
        return {
          success: true,
          message: 'Booking intelligence dashboard generated successfully',
          data: dashboard
        };
      }
    } else if (pathParts.includes('enhanced-negotiation')) {
      // POST /booking/intelligence/enhanced-negotiation
      if (method === 'POST') {
        const requestData = body ? JSON.parse(body) : {};
        const negotiationBusinessId = requestData.businessId || businessId;
        
        // Get booking intelligence for AI negotiation enhancement
        const bookingInsights = await intelligenceService.analyzeBookingPatterns(negotiationBusinessId);
        
        const enhancedResponse = {
          hasBookingIntelligence: true,
          bookingContext: {
            slowPeriods: bookingInsights.slowPeriods.slice(0, 3),
            occupancyTrends: bookingInsights.occupancyTrends,
            suggestedDeals: bookingInsights.suggestions.slice(0, 2),
            businessCategory: bookingInsights.category
          },
          aiSuggestions: bookingInsights.suggestions.map(s => ({
            type: s.dealType,
            discount: s.suggestedDiscount,
            description: s.dealDescription,
            reasoning: s.reasoning
          }))
        };
        
        return {
          success: true,
          message: 'Enhanced AI negotiation context generated',
          data: enhancedResponse
        };
      }
    } else if (pathParts.includes('deal-optimizer')) {
      // GET /booking/intelligence/deal-optimizer/{businessId}
      if (method === 'GET') {
        const category = queryParams?.category;
        const timeframe = queryParams?.timeframe || '7days';
        
        const insights = await intelligenceService.analyzeBookingPatterns(businessId);
        
        // Generate category-specific optimized deals
        const optimizedDeals = insights.suggestions
          .filter(s => !category || s.category === category)
          .map(suggestion => ({
            id: `deal_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            title: suggestion.dealDescription.split(':')[0] || 'Special Offer',
            description: suggestion.dealDescription,
            discount: suggestion.suggestedDiscount,
            dealType: suggestion.dealType,
            targetPeriod: {
              dayOfWeek: suggestion.targetPeriod.dayOfWeek,
              timeRange: suggestion.targetPeriod.timeRange,
              occupancyRate: Math.round(suggestion.targetPeriod.occupancyRate * 100)
            },
            aiReasoning: suggestion.reasoning,
            potentialUplift: `${suggestion.potentialUplift}% increase in bookings`,
            validUntil: suggestion.validityPeriod,
            category: suggestion.category,
            priority: suggestion.dealType === 'flash-sale' ? 'high' : 
                      suggestion.suggestedDiscount > 20 ? 'medium' : 'low'
          }));
        
        return {
          success: true,
          message: 'AI-optimized deals generated successfully',
          data: {
            businessId,
            category: category || 'all',
            timeframe,
            generatedAt: new Date().toISOString(),
            dealsCount: optimizedDeals.length,
            deals: optimizedDeals
          }
        };
      }
    }

    return {
      success: false,
      message: 'Intelligence endpoint not found or method not allowed',
      error: 'INTELLIGENCE_ENDPOINT_NOT_FOUND'
    };

  } catch (error: any) {
    console.error('Error in booking intelligence handler:', error);
    return {
      success: false,
      message: 'Failed to process booking intelligence request',
      error: error.message
    };
  }
}

/**
 * Handle update booking status
 */
async function handleUpdateBookingStatus(body: string | null, userId: string): Promise<ApiResponse> {
  if (!body) {
    return {
      success: false,
      message: 'Request body is required',
      error: 'MISSING_BODY',
    };
  }

  try {
    const request: UpdateBookingStatusRequest = JSON.parse(body);
    
    if (!request.businessId || !request.bookingId || !request.status) {
      return {
        success: false,
        message: 'Business ID, booking ID, and status are required',
        error: 'MISSING_REQUIRED_FIELDS',
      };
    }

    return await BookingService.updateBookingStatus(request, userId);
  } catch (error: any) {
    console.error('Error parsing update booking status request:', error);
    return {
      success: false,
      message: 'Invalid request format',
      error: 'INVALID_REQUEST_FORMAT',
    };
  }
} 