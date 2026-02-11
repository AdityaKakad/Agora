import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, GetCommand, PutCommand, QueryCommand } from '@aws-sdk/lib-dynamodb';
import { v4 as uuidv4 } from 'uuid';
import { Conversation, ConversationParticipant } from '../types/ai-agent.types';

export class ConversationService {
  private dynamoClient: DynamoDBDocumentClient;
  private conversationsTable: string;

  constructor() {
    const client = new DynamoDBClient({ region: process.env.AWS_REGION || 'us-east-1' });
    this.dynamoClient = DynamoDBDocumentClient.from(client);
    this.conversationsTable = process.env.CONVERSATIONS_TABLE || 'agora-dev-conversations';
  }

  // ============================================================================
  // CONVERSATION MANAGEMENT
  // ============================================================================

  async startConversation(params: {
    customerId: string;
    businessId: string;
    dealId?: string;
    initialMessage?: string;
  }): Promise<{ conversationId: string }> {
    try {
      const conversationId = uuidv4();
      const messageId = uuidv4();
      const now = new Date().toISOString();

      // Create participants
      const participants: ConversationParticipant[] = [
        {
          participantId: params.customerId,
          participantType: 'customer',
          name: 'Customer',
          isActive: true
        },
        {
          participantId: params.businessId,
          participantType: 'business',
          name: 'Business',
          isActive: true
        },
        {
          participantId: `ai_customer_${params.customerId}`,
          participantType: 'ai_customer',
          name: 'Customer AI Agent',
          isActive: true
        },
        {
          participantId: `ai_business_${params.businessId}`,
          participantType: 'ai_business',
          name: 'Business AI Agent',
          isActive: true
        }
      ];

      // Create initial conversation message
      const conversation: Conversation = {
        conversationId,
        messageId,
        participants,
        messageType: 'human',
        content: {
          text: params.initialMessage || 'Conversation started',
          systemData: {
            dealId: params.dealId,
            initiatedBy: params.customerId,
            conversationType: 'negotiation'
          }
        },
        timestamp: now,
        ttl: Math.floor(Date.now() / 1000) + (30 * 24 * 60 * 60) // 30 days TTL
      };

      // Save to DynamoDB
      const command = new PutCommand({
        TableName: this.conversationsTable,
        Item: conversation
      });

      await this.dynamoClient.send(command);

      return { conversationId };
    } catch (error) {
      console.error('Error starting conversation:', error);
      throw error;
    }
  }

  async getUserConversations(userId: string, userType: string): Promise<Conversation[]> {
    try {
      console.log('Getting conversations for user:', { userId, userType });

      // Query conversations where the user is a participant
      const queryCommand = new QueryCommand({
        TableName: this.conversationsTable,
        IndexName: 'ConversationsByParticipant', // GSI for participant-based queries
        KeyConditionExpression: 'participantId = :userId',
        ExpressionAttributeValues: {
          ':userId': userId,
        },
        ScanIndexForward: false, // Get newest first
        Limit: 50
      });

      const result = await this.dynamoClient.send(queryCommand);
      
      if (!result.Items) {
        return [];
      }

      // Transform and return conversations
      return result.Items.map((item: any) => ({
        conversationId: item.conversationId,
        messageId: item.messageId,
        participants: item.participants || [],
        messageType: item.messageType,
        content: item.content,
        timestamp: item.timestamp,
        ttl: item.ttl
      })) as Conversation[];

    } catch (error) {
      console.error('Error getting user conversations:', error);
      
      // Return empty array instead of mock data
      return [];
    }
  }

  async addMessage(params: {
    conversationId: string;
    messageType: 'human' | 'ai_customer' | 'ai_business';
    content: any;
    fromParticipant: string;
  }): Promise<void> {
    try {
      const messageId = uuidv4();
      const now = new Date().toISOString();

      const message: Conversation = {
        conversationId: params.conversationId,
        messageId,
        participants: [], // Will be populated from existing conversation
        messageType: params.messageType,
        content: params.content,
        timestamp: now,
        ttl: Math.floor(Date.now() / 1000) + (30 * 24 * 60 * 60) // 30 days TTL
      };

      const command = new PutCommand({
        TableName: this.conversationsTable,
        Item: message
      });

      await this.dynamoClient.send(command);
    } catch (error) {
      console.error('Error adding message:', error);
      throw error;
    }
  }

  async getConversationHistory(conversationId: string): Promise<Conversation[]> {
    try {
      const command = new QueryCommand({
        TableName: this.conversationsTable,
        KeyConditionExpression: 'conversationId = :conversationId',
        ExpressionAttributeValues: {
          ':conversationId': conversationId
        },
        ScanIndexForward: true // Ascending order by sort key (messageId)
      });

      const response = await this.dynamoClient.send(command);
      return (response.Items || []) as Conversation[];
    } catch (error) {
      console.error('Error getting conversation history:', error);
      return [];
    }
  }


} 