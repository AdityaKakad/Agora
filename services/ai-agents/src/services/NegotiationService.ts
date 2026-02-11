import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, GetCommand, PutCommand, UpdateCommand, QueryCommand } from '@aws-sdk/lib-dynamodb';
import { v4 as uuidv4 } from 'uuid';
import { NegotiationSession, NegotiationOffer } from '../types/ai-agent.types';

export class NegotiationService {
  private dynamoClient: DynamoDBDocumentClient;
  private negotiationSessionsTable: string;

  constructor() {
    const client = new DynamoDBClient({ region: process.env.AWS_REGION || 'us-east-1' });
    this.dynamoClient = DynamoDBDocumentClient.from(client);
    this.negotiationSessionsTable = process.env.NEGOTIATION_SESSIONS_TABLE || 'agora-dev-negotiation-sessions';
  }

  // ============================================================================
  // NEGOTIATION SESSION MANAGEMENT
  // ============================================================================

  async createNegotiationSession(params: {
    customerId: string;
    businessId: string;
    dealId?: string;
    initialOffer?: NegotiationOffer;
  }): Promise<NegotiationSession> {
    try {
      const sessionId = uuidv4();
      const now = new Date().toISOString();
      const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(); // 24 hours

      const session: NegotiationSession = {
        sessionId,
        version: '1',
        customerId: params.customerId,
        businessId: params.businessId,
        dealId: params.dealId,
        status: 'active',
        currentOffer: params.initialOffer || {
          offerId: uuidv4(),
          offerType: 'initial' as const,
          fromParticipant: params.customerId,
          toParticipant: params.businessId,
          basePrice: 0,
          finalPrice: 0,
          discount: 0,
          timing: { timeSlots: [], flexibility: 'moderate' as const },
          services: [],
          bundles: [],
          extras: [],
          conditions: [],
          reasoning: 'Initial negotiation offer',
          confidence: 0.5,
          urgency: 'medium' as const,
          createdAt: new Date().toISOString()
        },
        offerHistory: params.initialOffer ? [params.initialOffer] : [],
        negotiationContext: {
          businessCategory: 'hair-salons', // Mock for now
          customerPreferences: {
            preferredCategories: [],
            timeConstraints: [],
            qualityRequirements: [],
            communicationPreferences: {
              preferredLanguage: 'en',
              notificationTiming: 'immediate',
              channelPreferences: ['push']
            }
          },
          businessConstraints: {
            minimumProfit: 20,
            inventoryLevels: [],
            staffAvailability: [],
            seasonalPricing: [],
            competitorPricing: []
          },
          marketConditions: {
            demandLevel: 'medium',
            seasonality: 'peak',
            competitionDensity: 0.7,
            economicIndicators: []
          },
          previousInteractions: []
        },
        expiresAt,
        createdAt: now,
        updatedAt: now,
        ttl: Math.floor(Date.now() / 1000) + (7 * 24 * 60 * 60) // 7 days TTL
      };

      const command = new PutCommand({
        TableName: this.negotiationSessionsTable,
        Item: session
      });

      await this.dynamoClient.send(command);
      return session;
    } catch (error) {
      console.error('Error creating negotiation session:', error);
      throw error;
    }
  }

  async getNegotiationSession(sessionId: string): Promise<NegotiationSession | null> {
    try {
      const command = new GetCommand({
        TableName: this.negotiationSessionsTable,
        Key: {
          sessionId,
          version: '1'
        }
      });

      const response = await this.dynamoClient.send(command);
      return response.Item as NegotiationSession || null;
    } catch (error) {
      console.error('Error getting negotiation session:', error);
      return null;
    }
  }

  async addOfferToSession(sessionId: string, offer: NegotiationOffer): Promise<void> {
    try {
      const now = new Date().toISOString();

      const command = new UpdateCommand({
        TableName: this.negotiationSessionsTable,
        Key: {
          sessionId,
          version: '1'
        },
        UpdateExpression: 'SET currentOffer = :currentOffer, offerHistory = list_append(offerHistory, :newOffer), updatedAt = :updatedAt',
        ExpressionAttributeValues: {
          ':currentOffer': offer,
          ':newOffer': [offer],
          ':updatedAt': now
        }
      });

      await this.dynamoClient.send(command);
    } catch (error) {
      console.error('Error adding offer to session:', error);
      throw error;
    }
  }

  async overrideAIResponse(
    sessionId: string, 
    userId: string, 
    message: string, 
    override?: any
  ): Promise<void> {
    try {
      const now = new Date().toISOString();

      // For now, just log the override - in real implementation,
      // this would stop the AI from responding and allow manual intervention
      console.log('AI Response Override:', {
        sessionId,
        userId,
        message,
        override,
        timestamp: now
      });

      // Update session to mark as manually overridden
      const command = new UpdateCommand({
        TableName: this.negotiationSessionsTable,
        Key: {
          sessionId,
          version: '1'
        },
        UpdateExpression: 'SET #status = :status, updatedAt = :updatedAt',
        ExpressionAttributeNames: {
          '#status': 'status'
        },
        ExpressionAttributeValues: {
          ':status': 'manual_override',
          ':updatedAt': now
        }
      });

      await this.dynamoClient.send(command);
    } catch (error) {
      console.error('Error overriding AI response:', error);
      throw error;
    }
  }

  async getBusinessNegotiations(businessId: string): Promise<NegotiationSession[]> {
    try {
      console.log('Getting negotiations for business:', businessId);

      // Query negotiations for this business
      const queryCommand = new QueryCommand({
        TableName: this.negotiationSessionsTable,
        IndexName: 'NegotiationsByBusiness', // GSI for business-based queries
        KeyConditionExpression: 'businessId = :businessId',
        ExpressionAttributeValues: {
          ':businessId': businessId,
        },
        ScanIndexForward: false, // Get newest first
        Limit: 50
      });

      const result = await this.dynamoClient.send(queryCommand);
      
      if (!result.Items) {
        return [];
      }

      // Transform and return negotiations (properly mapping all required fields)
      return result.Items.map((item: any) => ({
        sessionId: item.sessionId,
        version: item.version,
        customerId: item.customerId,
        businessId: item.businessId,
        dealId: item.dealId,
        status: item.status,
        currentOffer: item.currentOffer,
        offerHistory: item.offerHistory || [],
        negotiationContext: item.negotiationContext,
        finalDeal: item.finalDeal,
        expiresAt: item.expiresAt,
        createdAt: item.createdAt,
        updatedAt: item.updatedAt,
        ttl: item.ttl
      })) as NegotiationSession[];

    } catch (error) {
      console.error('Error getting business negotiations:', error);
      return [];
    }
  }

  async finalizeNegotiation(sessionId: string, finalDeal: any): Promise<void> {
    try {
      const now = new Date().toISOString();

      const command = new UpdateCommand({
        TableName: this.negotiationSessionsTable,
        Key: {
          sessionId,
          version: '1'
        },
        UpdateExpression: 'SET #status = :status, finalDeal = :finalDeal, updatedAt = :updatedAt',
        ExpressionAttributeNames: {
          '#status': 'status'
        },
        ExpressionAttributeValues: {
          ':status': 'completed',
          ':finalDeal': finalDeal,
          ':updatedAt': now
        }
      });

      await this.dynamoClient.send(command);
    } catch (error) {
      console.error('Error finalizing negotiation:', error);
      throw error;
    }
  }


} 