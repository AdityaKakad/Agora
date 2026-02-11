import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, QueryCommand, PutCommand, GetCommand, UpdateCommand, DeleteCommand } from '@aws-sdk/lib-dynamodb';
import { randomUUID } from 'crypto';
import { 
  Bundle, 
  BundleComponent, 
  CreateBundleRequest, 
  UpdateBundleRequest,
  BundleFilters,
  BundleStats,
  CreateBundleResponse,
  GetBundlesResponse,
  GetBundleResponse,
  BundleTemplate,
  CustomerBundle,
  AIBundleSuggestion,
  BundleNegotiationContext
} from '../types/bundle.types';

// Initialize DynamoDB
const dynamoDbClient = new DynamoDBClient({
  region: process.env.AWS_REGION || 'us-east-1',
});

const docClient = DynamoDBDocumentClient.from(dynamoDbClient);
const BUNDLES_TABLE = process.env.BUNDLES_TABLE || 'agora-dev-bundles';

export class BundleService {
  
  // ============================================================================
  // CRUD OPERATIONS
  // ============================================================================

  /**
   * Create a new bundle
   */
  static async createBundle(businessId: string, bundleData: CreateBundleRequest): Promise<CreateBundleResponse> {
    try {
      console.log('Creating bundle:', { businessId, bundleData });

      const bundleId = `bundle_${randomUUID()}`;
      const now = new Date().toISOString();

      // Generate component IDs and calculate pricing
      const components: BundleComponent[] = bundleData.components.map(comp => ({
        ...comp,
        id: `comp_${randomUUID()}`,
      }));

      const pricing = this.calculateBundlePricing(components, bundleData.bundleType);

      const bundle: Bundle = {
        id: bundleId,
        businessId,
        name: bundleData.name,
        description: bundleData.description,
        tagline: bundleData.tagline,
        components,
        bundleType: bundleData.bundleType,
        pricing,
        rules: bundleData.rules,
        targeting: bundleData.targeting,
        booking: {
          ...bundleData.booking,
          currentRedemptions: 0,
        },
        marketing: {
          isPromoted: bundleData.marketing?.isPromoted ?? false,
          displayOrder: bundleData.marketing?.displayOrder ?? 0,
          ...bundleData.marketing,
        },
        aiConfiguration: bundleData.aiConfiguration,
        isActive: true,
        createdAt: now,
        updatedAt: now,
        createdBy: businessId, // TODO: Use actual user ID when auth context available
        lastModifiedBy: businessId,
        integrations: {
          bookingSystemLinked: false,
          aiAgentConfigured: !!bundleData.aiConfiguration,
          paymentsConfigured: false,
        },
      };

      // Store in DynamoDB
      const params = {
        TableName: BUNDLES_TABLE,
        Item: {
          bundleId,
          ...bundle,
          businessId, // Override after spread to ensure correct businessId
          // Flatten nested objects for easier querying
          bundleType: bundle.bundleType,
          totalBundlePrice: bundle.pricing.totalBundlePrice,
          totalSavings: bundle.pricing.totalSavings,
          savingsPercentage: bundle.pricing.savingsPercentage,
          isActive: bundle.isActive,
          createdAt: bundle.createdAt,
          updatedAt: bundle.updatedAt,
        }
      };

      await docClient.send(new PutCommand(params));

      console.log('Bundle created successfully:', bundleId);

      return {
        success: true,
        message: 'Bundle created successfully',
        data: bundle
      };

    } catch (error: any) {
      console.error('Error creating bundle:', error);
      return {
        success: false,
        message: 'Failed to create bundle',
        error: error.message
      };
    }
  }

  /**
   * Get all bundles for a business with optional filtering
   */
  static async getBundles(businessId: string, filters?: BundleFilters): Promise<GetBundlesResponse> {
    try {
      console.log('Getting bundles for business:', { businessId, filters });

      const queryParams = {
        TableName: BUNDLES_TABLE,
        KeyConditionExpression: 'businessId = :businessId',
        ExpressionAttributeValues: {
          ':businessId': businessId,
        },
      };

      const result = await docClient.send(new QueryCommand(queryParams));
      let bundles = (result.Items || []) as Bundle[];

      console.log(`Found ${bundles.length} bundles for business ${businessId}`);

      // Apply filters
      if (filters) {
        bundles = this.applyBundleFilters(bundles, filters);
      }

      // Calculate statistics
      const stats = this.calculateBundleStats(bundles);

      return {
        success: true,
        message: 'Bundles retrieved successfully',
        data: {
          bundles,
          stats
        }
      };

    } catch (error: any) {
      console.error('Error getting bundles:', error);
      return {
        success: false,
        message: 'Failed to retrieve bundles',
        error: error.message
      };
    }
  }

  /**
   * Get a single bundle by ID
   */
  static async getBundle(businessId: string, bundleId: string): Promise<GetBundleResponse> {
    try {
      const params = {
        TableName: BUNDLES_TABLE,
        Key: {
          businessId,
          bundleId
        }
      };

      const result = await docClient.send(new GetCommand(params));

      if (!result.Item) {
        return {
          success: false,
          message: 'Bundle not found',
          error: 'BUNDLE_NOT_FOUND'
        };
      }

      return {
        success: true,
        message: 'Bundle retrieved successfully',
        data: result.Item as Bundle
      };

    } catch (error: any) {
      console.error('Error getting bundle:', error);
      return {
        success: false,
        message: 'Failed to retrieve bundle',
        error: error.message
      };
    }
  }

  /**
   * Update an existing bundle
   */
  static async updateBundle(businessId: string, updateData: UpdateBundleRequest): Promise<GetBundleResponse> {
    try {
      const { id: bundleId, ...updates } = updateData;

      // First, get the existing bundle
      const existingResult = await this.getBundle(businessId, bundleId);
      if (!existingResult.success || !existingResult.data) {
        return existingResult;
      }

      const existingBundle = existingResult.data;
      const now = new Date().toISOString();

      // Update components and recalculate pricing if components changed
      let updatedComponents = existingBundle.components;
      let updatedPricing = existingBundle.pricing;

      if (updates.components) {
        updatedComponents = updates.components.map(comp => ({
          ...comp,
          id: (comp as any).id || `comp_${randomUUID()}`,
        })) as BundleComponent[];
        
        updatedPricing = this.calculateBundlePricing(updatedComponents, updates.bundleType || existingBundle.bundleType);
      }

      // Build update expression
      const updateExpression = [];
      const expressionAttributeValues: any = {};
      const expressionAttributeNames: any = {};

      if (updates.name) {
        updateExpression.push('#name = :name');
        expressionAttributeNames['#name'] = 'name';
        expressionAttributeValues[':name'] = updates.name;
      }

      if (updates.description) {
        updateExpression.push('description = :description');
        expressionAttributeValues[':description'] = updates.description;
      }

      if (updates.components) {
        updateExpression.push('components = :components');
        expressionAttributeValues[':components'] = updatedComponents;
        
        updateExpression.push('pricing = :pricing');
        expressionAttributeValues[':pricing'] = updatedPricing;
      }

      if (updates.rules) {
        updateExpression.push('rules = :rules');
        expressionAttributeValues[':rules'] = updates.rules;
      }

      if (updates.targeting) {
        updateExpression.push('targeting = :targeting');
        expressionAttributeValues[':targeting'] = updates.targeting;
      }

      if (updates.aiConfiguration) {
        updateExpression.push('aiConfiguration = :aiConfiguration');
        expressionAttributeValues[':aiConfiguration'] = updates.aiConfiguration;
      }

      // Always update timestamp and modified by
      updateExpression.push('updatedAt = :updatedAt');
      updateExpression.push('lastModifiedBy = :lastModifiedBy');
      expressionAttributeValues[':updatedAt'] = now;
      expressionAttributeValues[':lastModifiedBy'] = businessId;

      const params = {
        TableName: BUNDLES_TABLE,
        Key: {
          businessId,
          bundleId
        },
        UpdateExpression: `SET ${updateExpression.join(', ')}`,
        ExpressionAttributeValues: expressionAttributeValues,
        ...(Object.keys(expressionAttributeNames).length > 0 && { ExpressionAttributeNames: expressionAttributeNames }),
        ReturnValues: 'ALL_NEW' as const
      };

      const result = await docClient.send(new UpdateCommand(params));

      return {
        success: true,
        message: 'Bundle updated successfully',
        data: result.Attributes as Bundle
      };

    } catch (error: any) {
      console.error('Error updating bundle:', error);
      return {
        success: false,
        message: 'Failed to update bundle',
        error: error.message
      };
    }
  }

  /**
   * Delete a bundle (soft delete by setting isActive to false)
   */
  static async deleteBundle(businessId: string, bundleId: string): Promise<{ success: boolean; message: string; error?: string }> {
    try {
      const params = {
        TableName: BUNDLES_TABLE,
        Key: {
          businessId,
          bundleId
        },
        UpdateExpression: 'SET isActive = :isActive, updatedAt = :updatedAt',
        ExpressionAttributeValues: {
          ':isActive': false,
          ':updatedAt': new Date().toISOString()
        }
      };

      await docClient.send(new UpdateCommand(params));

      return {
        success: true,
        message: 'Bundle deleted successfully'
      };

    } catch (error: any) {
      console.error('Error deleting bundle:', error);
      return {
        success: false,
        message: 'Failed to delete bundle',
        error: error.message
      };
    }
  }

  // ============================================================================
  // BUSINESS LOGIC & UTILITIES
  // ============================================================================

  /**
   * Calculate bundle pricing based on components and bundle type
   */
  private static calculateBundlePricing(components: BundleComponent[], bundleType: Bundle['bundleType']) {
    const totalOriginalPrice = components.reduce((sum, comp) => sum + comp.originalPrice, 0);
    const totalBundlePrice = components.reduce((sum, comp) => sum + comp.bundlePrice, 0);
    const totalSavings = totalOriginalPrice - totalBundlePrice;
    const savingsPercentage = totalOriginalPrice > 0 ? Math.round((totalSavings / totalOriginalPrice) * 100) : 0;

    return {
      totalOriginalPrice,
      totalBundlePrice,
      totalSavings,
      savingsPercentage
    };
  }

  /**
   * Apply filters to bundle list
   */
  private static applyBundleFilters(bundles: Bundle[], filters: BundleFilters): Bundle[] {
    let filtered = [...bundles];

    if (filters.isActive !== undefined) {
      filtered = filtered.filter(bundle => bundle.isActive === filters.isActive);
    }

    if (filters.bundleType) {
      filtered = filtered.filter(bundle => bundle.bundleType === filters.bundleType);
    }

    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      filtered = filtered.filter(bundle => 
        bundle.name.toLowerCase().includes(searchLower) ||
        bundle.description.toLowerCase().includes(searchLower) ||
        bundle.tagline?.toLowerCase().includes(searchLower)
      );
    }

    if (filters.minSavings) {
      filtered = filtered.filter(bundle => bundle.pricing.totalSavings >= filters.minSavings!);
    }

    if (filters.maxPrice) {
      filtered = filtered.filter(bundle => bundle.pricing.totalBundlePrice <= filters.maxPrice!);
    }

    return filtered;
  }

  /**
   * Calculate bundle statistics
   */
  private static calculateBundleStats(bundles: Bundle[]): BundleStats {
    const total = bundles.length;
    const active = bundles.filter(b => b.isActive).length;
    const inactive = total - active;
    
    const totalRedemptions = bundles.reduce((sum, b) => sum + (b.booking.currentRedemptions || 0), 0);
    const avgOrderValue = bundles.length > 0 
      ? bundles.reduce((sum, b) => sum + b.pricing.totalBundlePrice, 0) / bundles.length 
      : 0;

    // Get top performing bundles (by redemptions)
    const topPerforming = bundles
      .filter(b => b.isActive)
      .sort((a, b) => (b.booking.currentRedemptions || 0) - (a.booking.currentRedemptions || 0))
      .slice(0, 3);

    return {
      total,
      active,
      inactive,
      totalRedemptions,
      avgOrderValue: Math.round(avgOrderValue * 100) / 100,
      conversionRate: 0, // TODO: Calculate based on views vs redemptions
      topPerforming
    };
  }

  // ============================================================================
  // AI INTEGRATION METHODS
  // ============================================================================

  /**
   * Get bundle suggestions for AI negotiations based on context
   */
  static async getAIBundleSuggestions(
    businessId: string, 
    context: BundleNegotiationContext
  ): Promise<AIBundleSuggestion[]> {
    try {
      console.log('Getting AI bundle suggestions:', { businessId, context });

      // Get all active bundles for this business
      const bundlesResult = await this.getBundles(businessId, { isActive: true });
      if (!bundlesResult.success || !bundlesResult.data) {
        return [];
      }

      const bundles = bundlesResult.data.bundles;
      const suggestions: AIBundleSuggestion[] = [];

      // Generate suggestions based on negotiation context
      for (const bundle of bundles) {
        if (!bundle.aiConfiguration?.suggestInNegotiation) continue;

        const suggestion = this.generateBundleSuggestion(bundle, context);
        if (suggestion) {
          suggestions.push(suggestion);
        }
      }

      // Sort by confidence score and priority
      suggestions.sort((a, b) => b.confidenceScore - a.confidenceScore);

      return suggestions.slice(0, 3); // Return top 3 suggestions

    } catch (error: any) {
      console.error('Error getting AI bundle suggestions:', error);
      return [];
    }
  }

  /**
   * Generate a specific bundle suggestion based on negotiation context
   */
  private static generateBundleSuggestion(
    bundle: Bundle, 
    context: BundleNegotiationContext
  ): AIBundleSuggestion | null {
    const config = bundle.aiConfiguration;
    if (!config) return null;

    let confidenceScore = 0.5; // Base confidence
    let modificationType: AIBundleSuggestion['modificationType'] = 'discount_increase';
    let modification: AIBundleSuggestion['modification'] = {};
    let reasoning = '';

    // Check if bundle should be suggested based on conditions
    const shouldSuggest = this.shouldSuggestBundle(bundle, context);
    if (!shouldSuggest) return null;

    // Determine modification type based on context
    if (context.customerBudget && context.customerBudget < bundle.pricing.totalBundlePrice) {
      // Customer budget is lower than bundle price
      const currentDiscount = bundle.pricing.savingsPercentage;
      const maxAdditionalDiscount = config.negotiationBounds.maxAdditionalDiscount;
      
      if (currentDiscount < 50 && maxAdditionalDiscount > 0) {
        modificationType = 'discount_increase';
        const suggestedIncrease = Math.min(maxAdditionalDiscount, 15); // Max 15% additional
        modification.newDiscount = currentDiscount + suggestedIncrease;
        reasoning = `Customer's budget is ${context.customerBudget}, bundle is ${bundle.pricing.totalBundlePrice}. Offering additional ${suggestedIncrease}% discount.`;
        confidenceScore = 0.8;
      } else if (config.negotiationBounds.canRemoveOptional) {
        modificationType = 'component_remove';
        const optionalComponents = bundle.components.filter(c => !c.isRequired);
        if (optionalComponents.length > 0) {
          modification.componentsToRemove = [optionalComponents[0].id];
          reasoning = `Removing optional component "${optionalComponents[0].name}" to fit customer budget.`;
          confidenceScore = 0.7;
        }
      }
    } else if (context.marketContext.isSlowPeriod && config.suggestWhen.duringSlowPeriods) {
      // During slow periods, be more aggressive with bundling
      modificationType = 'component_add';
      
      if (config.negotiationBounds.canAddComponents) {
        reasoning = 'During slow period - suggesting value-added bundle with extra services.';
        confidenceScore = 0.9;
      }
    }

    // Calculate expected conversion increase
    const expectedConversionIncrease = this.calculateConversionIncrease(modificationType, context);

    return {
      bundleId: bundle.id,
      modificationType,
      modification,
      reasoning,
      confidenceScore,
      expectedConversionIncrease
    };
  }

  /**
   * Check if a bundle should be suggested based on AI configuration
   */
  private static shouldSuggestBundle(bundle: Bundle, context: BundleNegotiationContext): boolean {
    const config = bundle.aiConfiguration;
    if (!config) return false;

    const conditions = config.suggestWhen;

    // Check spending conditions
    if (conditions.customerSpendingAbove && context.customerBudget && context.customerBudget < conditions.customerSpendingAbove) {
      return false;
    }

    if (conditions.customerSpendingBelow && context.customerBudget && context.customerBudget > conditions.customerSpendingBelow) {
      return false;
    }

    // Check slow period condition
    if (conditions.duringSlowPeriods && !context.marketContext.isSlowPeriod) {
      return false;
    }

    // Check if this is for new customers only
    if (conditions.forNewCustomers) {
      // TODO: Add customer type detection
    }

    // Check if should suggest when alternatives are rejected
    if (conditions.whenAlternativesRejected && context.negotiationHistory.offersExchanged < 2) {
      return false;
    }

    return true;
  }

  /**
   * Calculate expected conversion increase based on modification type
   */
  private static calculateConversionIncrease(
    modificationType: AIBundleSuggestion['modificationType'], 
    context: BundleNegotiationContext
  ): number {
    const baseIncrease = {
      'discount_increase': 25,
      'component_swap': 15,
      'component_add': 20,
      'component_remove': 30,
      'payment_terms': 10
    };

    let increase = baseIncrease[modificationType] || 15;

    // Adjust based on context
    if (context.marketContext.isSlowPeriod) {
      increase *= 1.3; // 30% boost during slow periods
    }

    if (context.negotiationHistory.offersExchanged > 3) {
      increase *= 0.8; // Reduce effectiveness after many exchanges
    }

    return Math.round(increase);
  }

  // ============================================================================
  // BUNDLE TEMPLATES
  // ============================================================================

  /**
   * Get predefined bundle templates for a business category
   */
  static getBundleTemplates(categoryId: string): BundleTemplate[] {
    return BUNDLE_TEMPLATES.filter(template => template.categoryId === categoryId);
  }

  /**
   * Create a bundle from a template
   */
  static async createBundleFromTemplate(
    businessId: string, 
    templateId: string, 
    customizations?: Partial<CreateBundleRequest>
  ): Promise<CreateBundleResponse> {
    const template = BUNDLE_TEMPLATES.find(t => t.id === templateId);
    if (!template) {
      return {
        success: false,
        message: 'Bundle template not found',
        error: 'TEMPLATE_NOT_FOUND'
      };
    }

    // Create bundle request from template
    const bundleRequest: CreateBundleRequest = {
      name: customizations?.name || template.name,
      description: customizations?.description || template.description,
      tagline: customizations?.tagline || template.marketingCopy.suggestedTaglines[0],
      components: template.defaultComponents.map(comp => ({
        ...comp,
        originalPrice: 50, // TODO: Get from business pricing
        bundlePrice: 40, // TODO: Calculate based on recommended discount
        discountValue: template.suggestedPricing.recommendedDiscount,
      })),
      bundleType: 'fixed',
      rules: {
        requiredComponents: [],
        ...customizations?.rules,
      },
      targeting: {
        customerTypes: ['any'],
        ...customizations?.targeting,
      },
      booking: {
        requiresAdvanceBooking: false,
        currentRedemptions: 0,
        ...customizations?.booking,
      } as any,
      ...customizations,
    };

    return this.createBundle(businessId, bundleRequest);
  }
}

// ============================================================================
// PREDEFINED BUNDLE TEMPLATES
// ============================================================================

const BUNDLE_TEMPLATES: BundleTemplate[] = [
  {
    id: 'hair-salon-complete-makeover',
    categoryId: 'hair-salons',
    name: 'Complete Makeover Package',
    description: 'Full transformation experience with hair, nails, and styling',
    defaultComponents: [
      {
        type: 'primary_service',
        name: 'Haircut & Style',
        description: 'Professional haircut with styling',
        discountType: 'percentage',
        discountValue: 10,
        isRequired: true,
        isQuantifiable: false,
        categoryData: { duration: 60, stylistLevel: 'senior' },
        isAvailable: true,
      },
      {
        type: 'addon_service',
        name: 'Hair Color',
        description: 'Full hair coloring service',
        discountType: 'percentage',
        discountValue: 15,
        isRequired: false,
        isQuantifiable: false,
        categoryData: { duration: 120, techniques: ['highlights', 'lowlights'] },
        isAvailable: true,
      },
      {
        type: 'addon_service',
        name: 'Manicure & Pedicure',
        description: 'Professional nail care service',
        discountType: 'percentage',
        discountValue: 20,
        isRequired: false,
        isQuantifiable: false,
        categoryData: { duration: 90, includes: ['nail-art', 'massage'] },
        isAvailable: true,
      },
      {
        type: 'physical_product',
        name: 'Hair Care Products',
        description: 'Professional shampoo and conditioner set',
        discountType: 'fixed_amount',
        discountValue: 10,
        isRequired: false,
        isQuantifiable: true,
        maxQuantity: 3,
        categoryData: { brands: ['professional-grade'] },
        isAvailable: true,
      },
    ],
    suggestedPricing: {
      discountRange: { min: 15, max: 30 },
      recommendedDiscount: 20,
    },
    marketingCopy: {
      suggestedNames: ['Complete Makeover Package', 'Total Transformation Deal', 'Ultimate Beauty Experience'],
      suggestedTaglines: ['Transform your look completely', 'The ultimate pampering experience', 'Everything you need for a new you'],
      suggestedDescriptions: [
        'Get the complete salon experience with our all-inclusive makeover package',
        'Transform your look from head to toe with our comprehensive beauty bundle',
        'Treat yourself to the ultimate pampering session with significant savings'
      ],
    },
  },
  {
    id: 'fitness-new-member-starter',
    categoryId: 'fitness',
    name: 'New Member Starter Package',
    description: 'Everything new members need to get started on their fitness journey',
    defaultComponents: [
      {
        type: 'primary_service',
        name: '1-Month Membership',
        description: 'Full access to gym facilities for one month',
        discountType: 'percentage',
        discountValue: 20,
        isRequired: true,
        isQuantifiable: false,
        categoryData: { accessLevel: 'full', includes: ['equipment', 'locker'] },
        isAvailable: true,
      },
      {
        type: 'addon_service',
        name: 'Personal Training Session',
        description: 'One-on-one training with certified trainer',
        discountType: 'percentage',
        discountValue: 30,
        isRequired: false,
        isQuantifiable: true,
        maxQuantity: 4,
        categoryData: { duration: 60, trainerLevel: 'certified' },
        isAvailable: true,
      },
      {
        type: 'addon_service',
        name: 'Fitness Assessment',
        description: 'Complete body composition and fitness analysis',
        discountType: 'fixed_amount',
        discountValue: 25,
        isRequired: false,
        isQuantifiable: false,
        categoryData: { includes: ['measurements', 'goals-setting', 'plan'] },
        isAvailable: true,
      },
      {
        type: 'physical_product',
        name: 'Gym Starter Kit',
        description: 'Water bottle, towel, and gym bag',
        discountType: 'percentage',
        discountValue: 50,
        isRequired: false,
        isQuantifiable: false,
        categoryData: { items: ['bottle', 'towel', 'bag'] },
        isAvailable: true,
      },
    ],
    suggestedPricing: {
      discountRange: { min: 20, max: 40 },
      recommendedDiscount: 25,
    },
    marketingCopy: {
      suggestedNames: ['New Member Starter Package', 'Fitness Journey Bundle', 'Welcome to Fitness Deal'],
      suggestedTaglines: ['Start your fitness journey right', 'Everything you need to succeed', 'Your fitness adventure begins here'],
      suggestedDescriptions: [
        'Perfect package for new members to start their fitness journey with confidence',
        'Get everything you need to begin your transformation with our starter bundle',
        'New to fitness? This bundle has everything to get you started and motivated'
      ],
    },
  },
  // TODO: Add more templates for restaurants, entertainment, coworking
]; 