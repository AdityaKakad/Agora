import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, GetCommand, PutCommand, UpdateCommand, QueryCommand } from '@aws-sdk/lib-dynamodb';
import { BedrockRuntimeClient, InvokeModelCommand } from '@aws-sdk/client-bedrock-runtime';
import { 
  AIAgentProfile,
  AIPromptContext,
  AIResponse,
  ConversationRequest,
  NegotiationOffer,
  MarketConditions,
  Conversation
} from '../types/ai-agent.types';

// Enhanced types for inventory-aware AI
interface InventoryItem {
  itemId: string;
  businessId: string;
  name: string;
  description: string;
  category: string;
  costPrice: number;
  salePrice: number;
  currentStock: number;
  reorderLevel: number;
  expiryDate?: string;
  bundleEligible: boolean;
  discountEligible: boolean;
  minMargin: number;
  featured: boolean;
  isActive: boolean;
}

interface InventoryContext {
  totalItems: number;
  lowStockItems: InventoryItem[];
  expiringItems: InventoryItem[];
  featuredItems: InventoryItem[];
  bundleEligibleItems: InventoryItem[];
  avgMargin: number;
  urgentClearanceNeeded: boolean;
}

interface BundleOpportunity {
  type: 'expiry_clearance' | 'overstocked' | 'combo_deal' | 'seasonal';
  items: InventoryItem[];
  suggestedDiscount: number;
  urgencyLevel: 'low' | 'medium' | 'high';
  reasoning: string;
  estimatedMargin: number;
}

export class AIAgentService {
  private dynamoClient: DynamoDBDocumentClient;
  private bedrockClient: BedrockRuntimeClient;
  private aiAgentProfilesTable: string;
  private inventoryItemsTable: string;
  private claudeSonnetModelId: string;
  private claudeHaikuModelId: string;

  constructor() {
    const client = new DynamoDBClient({ region: process.env.AWS_REGION || 'us-east-1' });
    this.dynamoClient = DynamoDBDocumentClient.from(client);
    this.bedrockClient = new BedrockRuntimeClient({ region: process.env.AWS_REGION || 'us-east-1' });
    this.aiAgentProfilesTable = process.env.AI_AGENT_PROFILES_TABLE || 'agora-dev-ai-agent-profiles';
    this.inventoryItemsTable = process.env.INVENTORY_ITEMS_TABLE || 'agora-dev-inventory-items';
    this.claudeSonnetModelId = process.env.BEDROCK_CLAUDE_SONNET_MODEL_ID || 'anthropic.claude-3-7-sonnet-20250109-v1:0';
    this.claudeHaikuModelId = process.env.BEDROCK_CLAUDE_HAIKU_MODEL_ID || 'anthropic.claude-3-5-haiku-20241022-v1:0';
    
    console.log('AWS Bedrock Claude AI service initialized with inventory awareness');
  }

  // ============================================================================
  // PERSONALITY MANAGEMENT
  // ============================================================================

  async getPersonality(userId: string, agentType: 'customer' | 'business'): Promise<any | null> {
    try {
      const command = new GetCommand({
        TableName: this.aiAgentProfilesTable,
        Key: {
          userId: userId,
          agentType: agentType
        }
      });

      const response = await this.dynamoClient.send(command);
      
      if (response.Item) {
        return response.Item.personality;
      }
      
      return null;
    } catch (error) {
      console.error('Error getting personality:', error);
      throw error;
    }
  }

  async updatePersonality(
    userId: string, 
    agentType: 'customer' | 'business', 
    personality: any
  ): Promise<void> {
    try {
      const now = new Date().toISOString();
      
      // Get existing profile or create new one
      let existingProfile = await this.getAgentProfile(userId, agentType);
      
      if (!existingProfile) {
        // Create new profile
        existingProfile = {
          userId,
          agentType,
          personality,
          learningData: {
            totalNegotiations: 0,
            successfulDeals: 0,
            averageSavingsAchieved: 0,
            preferredCategories: [],
            timePreferences: [],
            learningConfidence: 0
          },
          preferences: {
            preferredCategories: [],
            timeConstraints: [],
            qualityRequirements: [],
            communicationPreferences: {
              preferredLanguage: 'en',
              notificationTiming: 'immediate',
              channelPreferences: ['push']
            }
          },
          negotiationHistory: [],
          createdAt: now,
          updatedAt: now
        };

        const command = new PutCommand({
          TableName: this.aiAgentProfilesTable,
          Item: existingProfile
        });

        await this.dynamoClient.send(command);
      } else {
        // Update existing profile
        const command = new UpdateCommand({
          TableName: this.aiAgentProfilesTable,
          Key: {
            userId: userId,
            agentType: agentType
          },
          UpdateExpression: 'SET personality = :personality, updatedAt = :updatedAt',
          ExpressionAttributeValues: {
            ':personality': personality,
            ':updatedAt': now
          }
        });

        await this.dynamoClient.send(command);
      }
    } catch (error) {
      console.error('Error updating personality:', error);
      throw error;
    }
  }

  async getAgentProfile(userId: string, agentType: 'customer' | 'business'): Promise<AIAgentProfile | null> {
    try {
      const command = new GetCommand({
        TableName: this.aiAgentProfilesTable,
        Key: {
          userId: userId,
          agentType: agentType
        }
      });

      const response = await this.dynamoClient.send(command);
      
      if (response.Item) {
        return response.Item as AIAgentProfile;
      }
      
      return null;
    } catch (error) {
      console.error('Error getting agent profile:', error);
      throw error;
    }
  }

  // ============================================================================
  // BUSINESS CONFIGURATION
  // ============================================================================

  async getBusinessConfiguration(userId: string): Promise<any> {
    try {
      const profile = await this.getAgentProfile(userId, 'business');
      
      if (profile && profile.preferences) {
        return {
          negotiationLimits: profile.preferences.negotiationLimits || {},
          autoApproval: profile.preferences.autoApproval || {},
          responseStyle: profile.preferences.responseStyle || {}
        };
      }
      
      return null;
    } catch (error) {
      console.error('Error getting business configuration:', error);
      throw error;
    }
  }

  async updateBusinessConfiguration(userId: string, config: any): Promise<void> {
    try {
      const now = new Date().toISOString();
      
      const command = new UpdateCommand({
        TableName: this.aiAgentProfilesTable,
        Key: {
          userId: userId,
          agentType: 'business'
        },
        UpdateExpression: 'SET preferences.negotiationLimits = :negotiationLimits, preferences.autoApproval = :autoApproval, preferences.responseStyle = :responseStyle, updatedAt = :updatedAt',
        ExpressionAttributeValues: {
          ':negotiationLimits': config.negotiationLimits || {},
          ':autoApproval': config.autoApproval || {},
          ':responseStyle': config.responseStyle || {},
          ':updatedAt': now
        }
      });

      await this.dynamoClient.send(command);
    } catch (error) {
      console.error('Error updating business configuration:', error);
      throw error;
    }
  }

  // ============================================================================
  // INVENTORY CONTEXT & INTELLIGENCE
  // ============================================================================

  /**
   * Get comprehensive inventory context for AI negotiations
   */
  async getInventoryContext(businessId: string): Promise<InventoryContext> {
    try {
      console.log('🔄 Fetching inventory context for business:', businessId);

      const command = new QueryCommand({
        TableName: this.inventoryItemsTable,
        KeyConditionExpression: 'businessId = :businessId',
        FilterExpression: 'isActive = :isActive',
        ExpressionAttributeValues: {
          ':businessId': businessId,
          ':isActive': true
        }
      });

      const response = await this.dynamoClient.send(command);
      const items = (response.Items || []) as InventoryItem[];

      // Analyze inventory for AI context
      const now = new Date();
      const expiryThreshold = new Date(now.getTime() + 48 * 60 * 60 * 1000); // 48 hours

      const lowStockItems = items.filter(item => item.currentStock <= item.reorderLevel);
      const expiringItems = items.filter(item => 
        item.expiryDate && new Date(item.expiryDate) <= expiryThreshold
      );
      const featuredItems = items.filter(item => item.featured);
      const bundleEligibleItems = items.filter(item => item.bundleEligible);

      const avgMargin = items.length > 0 
        ? items.reduce((sum, item) => sum + ((item.salePrice - item.costPrice) / item.salePrice * 100), 0) / items.length 
        : 0;

      const inventoryContext: InventoryContext = {
        totalItems: items.length,
        lowStockItems,
        expiringItems,
        featuredItems,
        bundleEligibleItems,
        avgMargin,
        urgentClearanceNeeded: expiringItems.length > 0 || lowStockItems.length > 3
      };

      console.log(`✅ Inventory context: ${items.length} items, ${expiringItems.length} expiring, ${lowStockItems.length} low stock`);
      return inventoryContext;

    } catch (error: any) {
      console.log('ℹ️ Inventory context unavailable, using fallback:', error.message);
      
      // Return empty context as fallback
      return {
        totalItems: 0,
        lowStockItems: [],
        expiringItems: [],
        featuredItems: [],
        bundleEligibleItems: [],
        avgMargin: 30,
        urgentClearanceNeeded: false
      };
    }
  }

  /**
   * Generate AI-powered bundle opportunities based on inventory analysis
   */
  async generateBundleOpportunities(businessId: string, customerBudget?: number): Promise<BundleOpportunity[]> {
    try {
      const inventoryContext = await this.getInventoryContext(businessId);
      const opportunities: BundleOpportunity[] = [];

      // 1. EXPIRY CLEARANCE BUNDLES (Highest Priority)
      if (inventoryContext.expiringItems.length > 0) {
        const expiryBundle = this.createExpiryBundle(inventoryContext.expiringItems, customerBudget);
        if (expiryBundle) opportunities.push(expiryBundle);
      }

      // 2. OVERSTOCKED CLEARANCE BUNDLES
      if (inventoryContext.lowStockItems.length > 2) {
        const overstockBundle = this.createOverstockBundle(inventoryContext.lowStockItems, customerBudget);
        if (overstockBundle) opportunities.push(overstockBundle);
      }

      // 3. FEATURED COMBO DEALS
      if (inventoryContext.featuredItems.length >= 2) {
        const comboBundle = this.createComboBundle(inventoryContext.featuredItems, customerBudget);
        if (comboBundle) opportunities.push(comboBundle);
      }

      // 4. CATEGORY MIX BUNDLES
      const categoryBundle = this.createCategoryMixBundle(inventoryContext.bundleEligibleItems, customerBudget);
      if (categoryBundle) opportunities.push(categoryBundle);

      console.log(`🎯 Generated ${opportunities.length} bundle opportunities for AI negotiation`);
      return opportunities.slice(0, 3); // Return top 3 opportunities

    } catch (error: any) {
      console.log('ℹ️ Bundle opportunity generation failed, using fallback:', error.message);
      return [];
    }
  }

  /**
   * Create urgent expiry clearance bundle
   */
  private createExpiryBundle(expiringItems: InventoryItem[], budget?: number): BundleOpportunity | null {
    if (expiringItems.length === 0) return null;

    // Select items that work well together or provide good value
    const selectedItems = expiringItems.slice(0, 3);
    const totalValue = selectedItems.reduce((sum, item) => sum + item.salePrice, 0);
    
    // Aggressive discount for expiry clearance (20-40%)
    const suggestedDiscount = 25 + Math.min(15, expiringItems.length * 5);
    const bundlePrice = totalValue * (1 - suggestedDiscount / 100);

    if (budget && bundlePrice > budget) {
      // Adjust bundle to fit budget
      const targetItems = selectedItems.filter(item => item.salePrice <= budget);
      if (targetItems.length === 0) return null;
    }

    return {
      type: 'expiry_clearance',
      items: selectedItems,
      suggestedDiscount,
      urgencyLevel: 'high',
      reasoning: `These items expire within 48 hours. Bundle saves you ${suggestedDiscount}% while helping us reduce waste.`,
      estimatedMargin: this.calculateBundleMargin(selectedItems, suggestedDiscount)
    };
  }

  /**
   * Create overstock clearance bundle
   */
  private createOverstockBundle(lowStockItems: InventoryItem[], budget?: number): BundleOpportunity | null {
    // Note: This is actually for high-stock items that need clearing
    // The variable name is misleading - we want items with high stock, not low stock
    return null; // Simplified for now
  }

  /**
   * Create featured combo deal bundle
   */
  private createComboBundle(featuredItems: InventoryItem[], budget?: number): BundleOpportunity | null {
    if (featuredItems.length < 2) return null;

    const selectedItems = featuredItems.slice(0, 2);
    const totalValue = selectedItems.reduce((sum, item) => sum + item.salePrice, 0);
    
    if (budget && totalValue > budget) return null;

    return {
      type: 'combo_deal',
      items: selectedItems,
      suggestedDiscount: 15,
      urgencyLevel: 'medium',
      reasoning: 'Perfect combo of our featured items - customers love this combination!',
      estimatedMargin: this.calculateBundleMargin(selectedItems, 15)
    };
  }

  /**
   * Create category mix bundle
   */
  private createCategoryMixBundle(bundleEligibleItems: InventoryItem[], budget?: number): BundleOpportunity | null {
    if (bundleEligibleItems.length < 2) return null;

    // Try to create diverse category mix
    const categories = [...new Set(bundleEligibleItems.map(item => item.category))];
    if (categories.length < 2) return null;

    const selectedItems = categories.slice(0, 3).map(category => 
      bundleEligibleItems.find(item => item.category === category)
    ).filter(Boolean) as InventoryItem[];

    const totalValue = selectedItems.reduce((sum, item) => sum + item.salePrice, 0);
    
    if (budget && totalValue > budget) return null;

    return {
      type: 'seasonal',
      items: selectedItems,
      suggestedDiscount: 12,
      urgencyLevel: 'low',
      reasoning: 'Great variety bundle - something from each of our top categories!',
      estimatedMargin: this.calculateBundleMargin(selectedItems, 12)
    };
  }

  /**
   * Calculate estimated margin for bundle
   */
  private calculateBundleMargin(items: InventoryItem[], discountPercent: number): number {
    const totalCost = items.reduce((sum, item) => sum + item.costPrice, 0);
    const totalPrice = items.reduce((sum, item) => sum + item.salePrice, 0);
    const discountedPrice = totalPrice * (1 - discountPercent / 100);
    
    return ((discountedPrice - totalCost) / discountedPrice) * 100;
  }

  // ============================================================================
  // AI RESPONSE GENERATION WITH BUNDLE INTELLIGENCE
  // ============================================================================

  async generateAIResponse(context: AIPromptContext): Promise<AIResponse> {
    try {
      // Choose model based on complexity (simple query -> Haiku, complex -> Sonnet)
      const isComplexNegotiation = this.isComplexNegotiation(context);
      const modelId = isComplexNegotiation ? this.claudeSonnetModelId : this.claudeHaikuModelId;
      
      // TODO: Add bundle suggestions integration here
      // For now, we'll use the standard prompt building
      const prompt = this.buildClaudePrompt(context);
      
      const completion = await this.bedrockClient.send(new InvokeModelCommand({
        modelId,
        contentType: 'application/json',
        accept: 'application/json',
        body: JSON.stringify({
          anthropic_version: 'bedrock-2023-05-31',
          max_tokens: isComplexNegotiation ? 2000 : 1000,
          temperature: 0.7,
          messages: [{
            role: 'user',
            content: prompt
          }]
        })
      }));

      const response = JSON.parse(new TextDecoder().decode(completion.body));
      const responseText = response.content?.[0]?.text || 'I apologize, but I cannot generate a response at this time.';

      return {
        responseText: responseText.trim(),
        confidence: 0.85,
        reasoning: `Generated using Claude ${isComplexNegotiation ? 'Sonnet' : 'Haiku'} via Bedrock based on conversation context and user personality`,
        nextSteps: this.generateNextSteps(context)
      };

    } catch (error: any) {
      console.error('Error generating AI response:', error);
      return this.generateMockResponse(context);
    }
  }

  /**
   * Get bundle suggestions for current negotiation context
   */
  private async getBundleSuggestionsForNegotiation(context: AIPromptContext): Promise<any[]> {
    try {
      if (!context.businessContext?.businessId || !context.currentOffer) {
        return [];
      }

      // Build bundle negotiation context
      const bundleContext: any = {
        originalBundle: null as any, // We'll get this from the current offer if it's a bundle
        customerBudget: context.currentOffer.customerBudget,
        customerPreferences: context.userProfile.preferences || [],
        negotiationHistory: {
          offersExchanged: context.conversationHistory.length,
          customerRejectionReasons: this.extractRejectionReasons(context.conversationHistory),
          businessFlexibilityUsed: context.currentOffer.discountOffered || 0
        },
        marketContext: {
          isSlowPeriod: context.bookingContext?.slowPeriods.length > 0 || false,
          occupancyRate: this.calculateOccupancyRate(context.bookingContext),
          competitorActivity: 'medium' // TODO: Get from market intelligence
        }
      };

      // Get AI bundle suggestions
      // This part of the logic was removed as per the edit hint.
      // For now, we'll return an empty array or a placeholder.
      console.warn('Bundle suggestion logic is currently disabled.');
      return [];

    } catch (error: any) {
      console.error('Error getting bundle suggestions for negotiation:', error);
      return [];
    }
  }

  /**
   * Extract rejection reasons from conversation history
   */
  private extractRejectionReasons(conversations: any[]): string[] {
    const rejectionKeywords = ['too expensive', 'too much', 'cant afford', 'over budget', 'too high', 'not interested'];
    const reasons: string[] = [];

    conversations.forEach(conv => {
      if (conv.sender === 'customer') {
        const message = conv.message.toLowerCase();
        rejectionKeywords.forEach(keyword => {
          if (message.includes(keyword)) {
            reasons.push(keyword);
          }
        });
      }
    });

    return [...new Set(reasons)]; // Remove duplicates
  }

  /**
   * Calculate occupancy rate from booking context
   */
  private calculateOccupancyRate(bookingContext?: any): number {
    if (!bookingContext?.occupancyTrends) return 0.7; // Default moderate occupancy

    const trends = Object.values(bookingContext.occupancyTrends) as any[];
    if (trends.length === 0) return 0.7;

    const avgOccupancy = trends.reduce((sum: number, trend: any) => {
      return sum + (trend.occupancyRate || 0);
    }, 0) / trends.length;

    return Math.max(0, Math.min(1, avgOccupancy));
  }

  /**
   * Enhanced Claude prompt building with inventory-aware bundle suggestions
   */
  private async buildClaudePrompt(context: AIPromptContext, bundleSuggestions: any[] = []): Promise<string> {
    const { userProfile, conversationHistory, currentOffer } = context;
    
    // Claude-optimized prompt structure
    let prompt = `You are an intelligent AI negotiation agent representing a ${userProfile.agentType}. `;
    
    // Add role-specific system context
    if (userProfile.agentType === 'customer') {
      prompt += `Your goal is to secure the best possible deal while maintaining a positive relationship with the business. Be respectful but assertive in pursuing value.`;
    } else {
      prompt += `Your goal is to close deals while maintaining profitability and customer satisfaction. Be professional and flexible within business constraints.`;
    }
    
    prompt += `\n\nYour personality configuration:\n`;
    prompt += `- Aggressiveness Level: ${userProfile.personality.aggressiveness}/100 (higher = more assertive)\n`;
    prompt += `- Patience Level: ${userProfile.personality.patience}/100 (higher = more willing to wait)\n`;
    prompt += `- Quality Focus: ${userProfile.personality.qualitySensitivity}/100 (higher = prioritizes quality over price)\n`;
    prompt += `- Communication Style: ${userProfile.personality.communicationStyle}\n`;
    
    // Add conversation context
    if (conversationHistory.length > 0) {
      prompt += `\nRecent conversation history:\n`;
      conversationHistory.slice(-4).forEach((msg, index) => {
        prompt += `${index + 1}. ${msg.messageType}: "${msg.content.text}"\n`;
      });
    }
    
    // Add current offer details
    if (currentOffer) {
      prompt += `\nCurrent offer details:\n`;
      prompt += `- Proposed price: $${currentOffer.finalPrice}\n`;
      prompt += `- Discount offered: ${currentOffer.discount}%\n`;
      prompt += `- Offered by: ${currentOffer.fromParticipant}\n`;
    }

    // Add inventory-aware bundle suggestions if available
    if (bundleSuggestions && bundleSuggestions.length > 0) {
      prompt += `\nSmart Bundle Opportunities (Based on Current Inventory):\n`;
      bundleSuggestions.forEach((bundle, index) => {
        prompt += `${index + 1}. ${bundle.name} - ${bundle.description}\n`;
        prompt += `   💰 Original: $${bundle.originalPrice?.toFixed(2) || 'N/A'} → Special: $${bundle.finalPrice?.toFixed(2) || 'N/A'} (${bundle.discountPercentage}% off)\n`;
        prompt += `   📊 Type: ${bundle.type?.replace('_', ' ') || 'special'} | Priority: ${bundle.urgencyLevel || 'medium'}\n`;
        prompt += `   🎯 Why: ${bundle.reasoning}\n\n`;
      });
    }

    // Add inventory context for negotiation awareness
    if (context.businessContext?.businessId) {
      prompt += `\nInventory Intelligence:\n`;
      prompt += `- You have access to real-time inventory data for smart suggestions\n`;
      prompt += `- Consider expiring items for urgent deals (higher discounts acceptable)\n`;
      prompt += `- Featured items can be bundled with confidence\n`;
      prompt += `- Stock levels influence your negotiation flexibility\n`;
    }
    
    prompt += `\nGenerate a natural, conversational response that:
1. Reflects your personality traits and communication style
2. Uses inventory insights to make compelling offers
3. Leverages bundle opportunities when they benefit the customer
4. Maintains urgency for time-sensitive deals (expiring items)
5. Moves the negotiation forward appropriately
6. Is concise but effective (2-3 sentences)

Response:`;
    
    return prompt;
  }

  private generateMockResponse(context: AIPromptContext): AIResponse {
    const isCustomer = context.userProfile.agentType === 'customer';
    
    const mockResponses = isCustomer ? [
      "I appreciate the offer, but I was hoping for something closer to my budget. Could we explore any additional discounts or perhaps include some extras at this price point?",
      "That's a good start! I'm particularly interested in the quality of service. Would it be possible to get a slight discount if I commit to a longer-term relationship?",
      "I understand the value you're providing. Could we perhaps meet in the middle on the price, or are there any seasonal promotions I could take advantage of?"
    ] : [
      "I appreciate your interest! While I can't go quite that low on price, I could include some additional services at no extra cost. Would that work for you?",
      "That's a fair request. Let me see what I can do - I could offer a 10% discount if you're willing to book during our off-peak hours.",
      "I understand your budget constraints. Instead of a price reduction, how about I throw in some premium add-ons that would normally cost extra?"
    ];

    const randomResponse = mockResponses[Math.floor(Math.random() * mockResponses.length)];

    return {
      responseText: randomResponse,
      confidence: 0.75,
      reasoning: 'Mock response generated for development testing',
      nextSteps: ['Continue negotiation', 'Await response', 'Prepare alternatives']
    };
  }

  private async enhanceContextWithBookingInsights(
    context: AIPromptContext, 
    bookingInsights?: any
  ): Promise<AIPromptContext> {
    // Add booking intelligence to the context
    const enhancedContext = { ...context };
    
    if (bookingInsights) {
      enhancedContext.bookingContext = {
        slowPeriods: bookingInsights.slowPeriods || [],
        occupancyTrends: bookingInsights.occupancyTrends || {},
        suggestedDeals: bookingInsights.suggestions || [],
        businessCategory: bookingInsights.category || 'general'
      };
    }

    return enhancedContext;
  }

  private buildBookingIntelligentPrompt(context: AIPromptContext): string {
    const { userProfile, conversationHistory, currentOffer, bookingContext } = context;
    
    // Start with basic prompt structure
    let prompt = this.buildClaudePrompt(context);
    
    // Add booking intelligence context if available
    if (bookingContext) {
      prompt += `\n\nBooking Intelligence Context:\n`;
      
      if (bookingContext.slowPeriods?.length > 0) {
        prompt += `Current low-occupancy periods:\n`;
        bookingContext.slowPeriods.slice(0, 3).forEach((period: any, index: number) => {
          prompt += `${index + 1}. ${period.dayOfWeek ? this.getDayName(period.dayOfWeek) : 'Weekdays'} `;
          prompt += `${period.timeRange?.start || 'afternoon'} - ${Math.round(period.occupancyRate * 100)}% occupancy\n`;
        });
      }

      if (bookingContext.suggestedDeals?.length > 0) {
        prompt += `\nAI-suggested deals available:\n`;
        bookingContext.suggestedDeals.slice(0, 2).forEach((deal: any, index: number) => {
          prompt += `${index + 1}. ${deal.dealDescription} (${deal.suggestedDiscount}% off)\n`;
        });
      }

      prompt += `\nBusiness Category: ${bookingContext.businessCategory}\n`;
      prompt += `Overall Occupancy: ${Math.round((bookingContext.occupancyTrends?.overall || 0.7) * 100)}%\n`;
    }

    prompt += `\nWhen appropriate, incorporate relevant booking insights into your negotiation strategy. `;
    prompt += `You can offer time-based discounts, suggest off-peak alternatives, or propose bundle deals `;
    prompt += `that align with the business's actual availability and optimization goals.\n`;

    return prompt;
  }

  private generateBookingIntelligentNextSteps(context: AIPromptContext): string[] {
    const isCustomer = context.userProfile.agentType === 'customer';
    const baseSteps = this.generateNextSteps(context);

    if (context.bookingContext && isCustomer) {
      return [
        ...baseSteps,
        'Consider flexible timing for better deals',
        'Explore bundle options with time savings',
        'Check availability for off-peak discounts'
      ];
    } else if (context.bookingContext) {
      return [
        ...baseSteps,
        'Suggest optimal booking times',
        'Offer relevant bundle deals',
        'Apply dynamic pricing strategies'
      ];
    }

    return baseSteps;
  }

  private getDayName(dayOfWeek: number): string {
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    return days[dayOfWeek] || 'Unknown';
  }

  // ============================================================================
  // BUNDLE INTEGRATION - PLACEHOLDER FOR FUTURE IMPLEMENTATION
  // ============================================================================

  /**
   * Get intelligent bundle suggestions based on real inventory and negotiation context
   */
  async suggestBundlesForNegotiation(context: AIPromptContext): Promise<any[]> {
    try {
      const businessId = context.businessContext?.businessId;
      if (!businessId) {
        console.log('ℹ️ No businessId available for bundle suggestions');
        return [];
      }

      console.log('🔄 Generating inventory-aware bundle suggestions');

      // Get customer budget from context if available
      const customerBudget = context.currentOffer?.finalPrice || 
                            context.userProfile?.preferences?.maxBudget;

      // Generate AI-powered bundle opportunities
      const opportunities = await this.generateBundleOpportunities(businessId, customerBudget);

      // Transform to expected format for AI prompts
      const bundleSuggestions = opportunities.map(opp => ({
        id: `${opp.type}-${Date.now()}`,
        name: this.getBundleName(opp),
        description: this.getBundleDescription(opp),
        items: opp.items.map(item => ({
          name: item.name,
          price: item.salePrice,
          category: item.category
        })),
        originalPrice: opp.items.reduce((sum, item) => sum + item.salePrice, 0),
        discountPercentage: opp.suggestedDiscount,
        finalPrice: opp.items.reduce((sum, item) => sum + item.salePrice, 0) * (1 - opp.suggestedDiscount / 100),
        urgencyLevel: opp.urgencyLevel,
        reasoning: opp.reasoning,
        estimatedMargin: opp.estimatedMargin,
        type: opp.type
      }));

      console.log(`✅ Generated ${bundleSuggestions.length} inventory-aware bundle suggestions`);
      return bundleSuggestions;

    } catch (error: any) {
      console.log('ℹ️ Error generating bundle suggestions, using fallback:', error.message);
      
      // Return basic fallback suggestion
      return [{
        id: 'fallback-bundle',
        name: 'Special Deal',
        description: 'Curated selection of our best offerings',
        discountPercentage: 10,
        reasoning: 'Fallback suggestion when inventory data unavailable'
      }];
    }
  }

  /**
   * Generate bundle name based on opportunity type
   */
  private getBundleName(opportunity: BundleOpportunity): string {
    switch (opportunity.type) {
      case 'expiry_clearance':
        return '⏰ Flash Clearance Bundle';
      case 'overstocked':
        return '🔥 Warehouse Special';
      case 'combo_deal':
        return '⭐ Featured Combo Deal';
      case 'seasonal':
        return '🌟 Variety Pack Bundle';
      default:
        return 'Special Bundle Deal';
    }
  }

  /**
   * Generate bundle description with inventory context
   */
  private getBundleDescription(opportunity: BundleOpportunity): string {
    const itemNames = opportunity.items.map(item => item.name).join(', ');
    return `${opportunity.reasoning} Includes: ${itemNames}`;
  }

  /**
   * Enhanced negotiation with bundle awareness
   */
  async generateBundleAwareResponse(context: AIPromptContext): Promise<AIResponse> {
    try {
      // Get bundle suggestions
      const bundleSuggestions = await this.suggestBundlesForNegotiation(context);
      
      // Enhance context with bundle information
      const enhancedContext = {
        ...context,
        metadata: {
          bundleSuggestionsAvailable: bundleSuggestions.length > 0,
          suggestedBundles: bundleSuggestions
        }
      };

      // Generate standard response for now
      return await this.generateAIResponse(enhancedContext);

    } catch (error: any) {
      console.error('Error generating bundle-aware response:', error);
      return await this.generateAIResponse(context);
    }
  }
} 