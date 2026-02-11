import { APIGatewayProxyEvent, APIGatewayProxyResult, Context } from 'aws-lambda';
import { AIAgentService } from './services/AIAgentService';
import { ConversationService } from './services/ConversationService';
import { NegotiationService } from './services/NegotiationService';

// ============================================================================
// LAMBDA HANDLER
// ============================================================================

export const handler = async (
  event: APIGatewayProxyEvent,
  context: Context
): Promise<APIGatewayProxyResult> => {
  console.log('AI Agents service called:', JSON.stringify(event, null, 2));

  try {
    // Initialize services
    const aiAgentService = new AIAgentService();
    const conversationService = new ConversationService();
    const negotiationService = new NegotiationService();

    // Extract route information
    const path = event.path;
    const method = event.httpMethod;
    const pathParts = path.split('/').filter((part: string) => part !== '');

    // Route: /ai/customer/* or /ai/business/*
    if (pathParts.length < 2 || pathParts[0] !== 'ai') {
      return createErrorResponse(400, 'Invalid path');
    }

    const userType = pathParts[1]; // 'customer' or 'business'
    const action = pathParts[2]; // 'conversation', 'personality', etc.

    // Validate user type
    if (userType !== 'customer' && userType !== 'business') {
      return createErrorResponse(400, 'Invalid user type');
    }

    // Extract user ID from JWT token (Cognito authorizer provides this)
    const userId = event.requestContext.authorizer?.claims?.sub;
    if (!userId) {
      return createErrorResponse(401, 'User not authenticated');
    }

    // Parse request body
    let requestBody: any = {};
    if (event.body) {
      try {
        requestBody = JSON.parse(event.body);
      } catch (error) {
        return createErrorResponse(400, 'Invalid JSON in request body');
      }
    }

    // Route handling
    switch (`${method}:${action}`) {
      // Customer routes
      case 'POST:conversation':
        if (userType === 'customer') {
          return await handleStartConversation(conversationService, userId, requestBody);
        }
        break;

      case 'GET:conversations':
        return await handleGetConversations(conversationService, userId, userType);

      case 'GET:personality':
        return await handleGetPersonality(aiAgentService, userId, userType);

      case 'PUT:personality':
        return await handleUpdatePersonality(aiAgentService, userId, userType, requestBody);

      // Business routes
      case 'GET:configure':
        if (userType === 'business') {
          return await handleGetBusinessConfig(aiAgentService, userId);
        }
        break;

      case 'PUT:configure':
        if (userType === 'business') {
          return await handleUpdateBusinessConfig(aiAgentService, userId, requestBody);
        }
        break;

      case 'POST:override':
        if (userType === 'business') {
          return await handleOverrideAI(negotiationService, userId, requestBody);
        }
        break;

      default:
        return createErrorResponse(404, 'Endpoint not found');
    }

    return createErrorResponse(404, 'Endpoint not found');

  } catch (error) {
    console.error('Error in AI Agents service:', error);
    return createErrorResponse(500, 'Internal server error');
  }
};

// ============================================================================
// ROUTE HANDLERS
// ============================================================================

async function handleStartConversation(
  conversationService: ConversationService,
  userId: string,
  requestBody: any
): Promise<APIGatewayProxyResult> {
  try {
    const { businessId, dealId, message } = requestBody;
    
    if (!businessId) {
      return createErrorResponse(400, 'Business ID is required');
    }

    const conversation = await conversationService.startConversation({
      customerId: userId,
      businessId,
      dealId,
      initialMessage: message
    });

    return createSuccessResponse({
      conversationId: conversation.conversationId,
      message: 'Conversation started successfully'
    });
  } catch (error) {
    console.error('Error starting conversation:', error);
    return createErrorResponse(500, 'Failed to start conversation');
  }
}

async function handleGetConversations(
  conversationService: ConversationService,
  userId: string,
  userType: string
): Promise<APIGatewayProxyResult> {
  try {
    const conversations = await conversationService.getUserConversations(userId, userType);
    
    return createSuccessResponse({
      conversations,
      count: conversations.length
    });
  } catch (error) {
    console.error('Error getting conversations:', error);
    return createErrorResponse(500, 'Failed to retrieve conversations');
  }
}

async function handleGetPersonality(
  aiAgentService: AIAgentService,
  userId: string,
  userType: string
): Promise<APIGatewayProxyResult> {
  try {
    const personality = await aiAgentService.getPersonality(userId, userType as 'customer' | 'business');
    
    return createSuccessResponse({
      personality: personality || getDefaultPersonality(userType)
    });
  } catch (error) {
    console.error('Error getting personality:', error);
    return createErrorResponse(500, 'Failed to retrieve personality');
  }
}

async function handleUpdatePersonality(
  aiAgentService: AIAgentService,
  userId: string,
  userType: string,
  requestBody: any
): Promise<APIGatewayProxyResult> {
  try {
    const { personality } = requestBody;
    
    if (!personality) {
      return createErrorResponse(400, 'Personality configuration is required');
    }

    await aiAgentService.updatePersonality(userId, userType as 'customer' | 'business', personality);
    
    return createSuccessResponse({
      message: 'Personality updated successfully'
    });
  } catch (error) {
    console.error('Error updating personality:', error);
    return createErrorResponse(500, 'Failed to update personality');
  }
}

async function handleGetBusinessConfig(
  aiAgentService: AIAgentService,
  userId: string
): Promise<APIGatewayProxyResult> {
  try {
    const config = await aiAgentService.getBusinessConfiguration(userId);
    
    return createSuccessResponse({
      config: config || getDefaultBusinessConfig()
    });
  } catch (error) {
    console.error('Error getting business config:', error);
    return createErrorResponse(500, 'Failed to retrieve business configuration');
  }
}

async function handleUpdateBusinessConfig(
  aiAgentService: AIAgentService,
  userId: string,
  requestBody: any
): Promise<APIGatewayProxyResult> {
  try {
    const { config } = requestBody;
    
    if (!config) {
      return createErrorResponse(400, 'Configuration is required');
    }

    await aiAgentService.updateBusinessConfiguration(userId, config);
    
    return createSuccessResponse({
      message: 'Business configuration updated successfully'
    });
  } catch (error) {
    console.error('Error updating business config:', error);
    return createErrorResponse(500, 'Failed to update business configuration');
  }
}

async function handleOverrideAI(
  negotiationService: NegotiationService,
  userId: string,
  requestBody: any
): Promise<APIGatewayProxyResult> {
  try {
    const { sessionId, message, override } = requestBody;
    
    if (!sessionId || !message) {
      return createErrorResponse(400, 'Session ID and message are required');
    }

    await negotiationService.overrideAIResponse(sessionId, userId, message, override);
    
    return createSuccessResponse({
      message: 'AI response overridden successfully'
    });
  } catch (error) {
    console.error('Error overriding AI:', error);
    return createErrorResponse(500, 'Failed to override AI response');
  }
}

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

function createSuccessResponse(data: any): APIGatewayProxyResult {
  return {
    statusCode: 200,
    headers: {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': 'Content-Type,Authorization',
      'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS'
    },
    body: JSON.stringify({
      success: true,
      data,
      timestamp: new Date().toISOString()
    })
  };
}

function createErrorResponse(statusCode: number, message: string): APIGatewayProxyResult {
  return {
    statusCode,
    headers: {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': 'Content-Type,Authorization',
      'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS'
    },
    body: JSON.stringify({
      success: false,
      error: message,
      timestamp: new Date().toISOString()
    })
  };
}

function getDefaultPersonality(userType: string): any {
  if (userType === 'customer') {
    return {
      aggressiveness: 50,
      patience: 70,
      qualitySensitivity: 60,
      riskTolerance: 40,
      socialOrientation: 30,
      communicationStyle: 'friendly',
      responseLength: 'moderate',
      openToExperimentation: true,
      loyaltyPriority: false,
      priceFlexibility: 60
    };
  } else {
    return {
      aggressiveness: 40,
      patience: 80,
      qualitySensitivity: 80,
      riskTolerance: 30,
      socialOrientation: 70,
      communicationStyle: 'professional',
      responseLength: 'detailed',
      openToExperimentation: false,
      loyaltyPriority: true,
      priceFlexibility: 40
    };
  }
}

function getDefaultBusinessConfig(): any {
  return {
    negotiationLimits: {
      minimumDiscount: 5,
      maximumDiscount: 25,
      priceFlexibility: 15
    },
    autoApproval: {
      enabled: true,
      discountThreshold: 10,
      requiresReview: 20
    },
    responseStyle: {
      tone: 'professional',
      speed: 'moderate',
      detailLevel: 'comprehensive'
    }
  };
} 