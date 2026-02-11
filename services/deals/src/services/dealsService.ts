import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { 
  DynamoDBDocumentClient, 
  GetCommand, 
  PutCommand, 
  UpdateCommand, 
  DeleteCommand, 
  QueryCommand, 
  ScanCommand 
} from '@aws-sdk/lib-dynamodb';
import { randomUUID } from 'crypto';
import {
  Deal,
  CreateDealRequest,
  UpdateDealRequest,
  DealFilters,
  DealStats,
  ApiResponse,
  GetDealsResponse,
  GetDealResponse,
  CreateDealResponse,
  UpdateDealResponse,
  DeleteDealResponse,
  CustomerDealFilters,
  EnhancedDeal,
  CustomerDealsResponse,
  CustomerFavorite,
  AddFavoriteRequest,
  RemoveFavoriteRequest,
  CustomerFavoritesResponse,
  FavoriteStatusResponse,
  DealRedemption,
  RedeemDealRequest,
  ValidateRedemptionRequest,
  RedemptionResponse,
  UserRedemptionsResponse,
  BusinessRedemptionsResponse,
  RedemptionValidationResponse,
} from '../types/deal.types';

const client = new DynamoDBClient({});
const docClient = DynamoDBDocumentClient.from(client);

// Table names
const DEALS_TABLE = process.env.DEALS_TABLE || 'agora-dev-deals';
const BUSINESSES_TABLE = process.env.BUSINESSES_TABLE || 'agora-dev-businesses';
const FAVORITES_TABLE = process.env.FAVORITES_TABLE || 'agora-dev-favorites';
const REDEMPTIONS_TABLE = process.env.REDEMPTIONS_TABLE || 'agora-dev-redemptions';

export class DealsService {
  /**
   * Get all deals for a business with optional filtering
   */
  static async getDeals(businessId: string, filters?: DealFilters): Promise<GetDealsResponse> {
    try {
      console.log('Getting deals for business:', { businessId, filters });

      // Query deals for this business
      const queryParams = {
        TableName: DEALS_TABLE,
        KeyConditionExpression: 'businessId = :businessId',
        ExpressionAttributeValues: {
          ':businessId': businessId,
        },
      };

      const result = await docClient.send(new QueryCommand(queryParams));
      let deals = (result.Items || []) as Deal[];

      console.log(`Found ${deals.length} deals for business ${businessId}`);

      // Apply filters
      if (filters) {
        if (filters.isActive !== undefined) {
          deals = deals.filter(deal => deal.isActive === filters.isActive);
        }
        
        if (filters.category) {
          deals = deals.filter(deal => deal.category === filters.category);
        }
        
        if (filters.dealType) {
          deals = deals.filter(deal => deal.dealType === filters.dealType);
        }
        
        if (filters.search) {
          const searchLower = filters.search.toLowerCase();
          deals = deals.filter(deal => 
            deal.title.toLowerCase().includes(searchLower) ||
            deal.description.toLowerCase().includes(searchLower)
          );
        }
      }

      // Calculate statistics
      const stats = this.calculateStats(deals);

      console.log('Filtered deals:', { count: deals.length, stats });

      return {
        success: true,
        message: 'Deals retrieved successfully',
        data: {
          deals,
          stats
        }
      };

    } catch (error: any) {
      console.error('Error getting deals:', error);
      return {
        success: false,
        message: 'Failed to retrieve deals',
        error: error.message
      };
    }
  }

  /**
   * Get a single deal by ID
   */
  static async getDeal(businessId: string, dealId: string): Promise<GetDealResponse> {
    try {
      console.log('Getting deal:', { businessId, dealId });

      const params = {
        TableName: DEALS_TABLE,
        Key: {
          businessId,
          dealId
        }
      };

      const result = await docClient.send(new GetCommand(params));

      if (!result.Item) {
        return {
          success: false,
          message: 'Deal not found',
          error: 'DEAL_NOT_FOUND'
        };
      }

      return {
        success: true,
        message: 'Deal retrieved successfully',
        data: result.Item as Deal
      };

    } catch (error: any) {
      console.error('Error getting deal:', error);
      return {
        success: false,
        message: 'Failed to retrieve deal',
        error: error.message
      };
    }
  }

  /**
   * Create a new deal
   */
  static async createDeal(businessId: string, dealData: CreateDealRequest): Promise<CreateDealResponse> {
    try {
      console.log('Creating deal:', { businessId, dealData });

      const dealId = `deal_${randomUUID()}`;
      const now = new Date().toISOString();

      const deal: Deal = {
        id: dealId,
        businessId,
        title: dealData.title,
        description: dealData.description,
        dealType: dealData.dealType,
        category: dealData.category,
        discountValue: dealData.discountValue,
        originalPrice: dealData.originalPrice,
        finalPrice: dealData.finalPrice,
        maxRedemptions: dealData.maxRedemptions,
        currentRedemptions: 0,
        startDate: dealData.startDate,
        endDate: dealData.endDate,
        terms: dealData.terms || '',
        isActive: dealData.isActive ?? true,
        createdAt: now,
        updatedAt: now
      };

      const params = {
        TableName: DEALS_TABLE,
        Item: {
          businessId,
          dealId,
          id: dealId,
          title: deal.title,
          description: deal.description,
          dealType: deal.dealType,
          category: deal.category,
          discountValue: deal.discountValue,
          originalPrice: deal.originalPrice,
          finalPrice: deal.finalPrice,
          maxRedemptions: deal.maxRedemptions,
          currentRedemptions: deal.currentRedemptions,
          startDate: deal.startDate,
          endDate: deal.endDate,
          terms: deal.terms,
          isActive: deal.isActive,
          createdAt: deal.createdAt,
          updatedAt: deal.updatedAt
        }
      };

      await docClient.send(new PutCommand(params));

      console.log('Deal created successfully:', dealId);

      return {
        success: true,
        message: 'Deal created successfully',
        data: deal
      };

    } catch (error: any) {
      console.error('Error creating deal:', error);
      return {
        success: false,
        message: 'Failed to create deal',
        error: error.message
      };
    }
  }

  /**
   * Update an existing deal
   */
  static async updateDeal(businessId: string, updateData: UpdateDealRequest): Promise<UpdateDealResponse> {
    try {
      console.log('Updating deal:', { businessId, updateData });

      const { id: dealId, ...updates } = updateData;

      // First check if deal exists
      const existingDeal = await this.getDeal(businessId, dealId);
      if (!existingDeal.success) {
        return existingDeal as UpdateDealResponse;
      }

      const now = new Date().toISOString();

      // Build update expression
      const updateExpressions: string[] = [];
      const expressionAttributeNames: { [key: string]: string } = {};
      const expressionAttributeValues: { [key: string]: any } = {};

      Object.entries(updates).forEach(([key, value]) => {
        if (value !== undefined) {
          updateExpressions.push(`#${key} = :${key}`);
          expressionAttributeNames[`#${key}`] = key;
          expressionAttributeValues[`:${key}`] = value;
        }
      });

      // Always update the updatedAt timestamp
      updateExpressions.push('#updatedAt = :updatedAt');
      expressionAttributeNames['#updatedAt'] = 'updatedAt';
      expressionAttributeValues[':updatedAt'] = now;

      const params = {
        TableName: DEALS_TABLE,
        Key: {
          businessId,
          dealId
        },
        UpdateExpression: `SET ${updateExpressions.join(', ')}`,
        ExpressionAttributeNames: expressionAttributeNames,
        ExpressionAttributeValues: expressionAttributeValues,
        ReturnValues: 'ALL_NEW' as const
      };

      const result = await docClient.send(new UpdateCommand(params));

      console.log('Deal updated successfully:', dealId);

      return {
        success: true,
        message: 'Deal updated successfully',
        data: result.Attributes as Deal
      };

    } catch (error: any) {
      console.error('Error updating deal:', error);
      return {
        success: false,
        message: 'Failed to update deal',
        error: error.message
      };
    }
  }

  /**
   * Delete a deal
   */
  static async deleteDeal(businessId: string, dealId: string): Promise<DeleteDealResponse> {
    try {
      console.log('Deleting deal:', { businessId, dealId });

      // First check if deal exists
      const existingDeal = await this.getDeal(businessId, dealId);
      if (!existingDeal.success) {
        return {
          success: false,
          message: existingDeal.message,
          error: existingDeal.error
        };
      }

      const params = {
        TableName: DEALS_TABLE,
        Key: {
          businessId,
          dealId
        }
      };

      await docClient.send(new DeleteCommand(params));

      console.log('Deal deleted successfully:', dealId);

      return {
        success: true,
        message: 'Deal deleted successfully',
        data: {
          deletedId: dealId
        }
      };

    } catch (error: any) {
      console.error('Error deleting deal:', error);
      return {
        success: false,
        message: 'Failed to delete deal',
        error: error.message
      };
    }
  }

  /**
   * Toggle deal active status
   */
  static async toggleDealStatus(businessId: string, dealId: string): Promise<UpdateDealResponse> {
    try {
      // Get current deal
      const currentDeal = await this.getDeal(businessId, dealId);
      if (!currentDeal.success || !currentDeal.data) {
        return {
          success: false,
          message: currentDeal.message,
          error: currentDeal.error
        };
      }

      // Toggle the status
      const newStatus = !currentDeal.data.isActive;
      
      return await this.updateDeal(businessId, {
        id: dealId,
        isActive: newStatus
      });

    } catch (error: any) {
      console.error('Error toggling deal status:', error);
      return {
        success: false,
        message: 'Failed to toggle deal status',
        error: error.message
      };
    }
  }

  /**
   * Calculate statistics for a list of deals
   */
  private static calculateStats(deals: Deal[]): DealStats {
    const total = deals.length;
    const active = deals.filter(d => d.isActive).length;
    const inactive = total - active;
    const totalRedemptions = deals.reduce((sum, d) => sum + d.currentRedemptions, 0);
    const avgRedemptions = total > 0 ? Math.round((totalRedemptions / total) * 10) / 10 : 0;

    return {
      total,
      active,
      inactive,
      totalRedemptions,
      avgRedemptions
    };
  }

  /**
   * Health check for the service
   */
  static async healthCheck(): Promise<ApiResponse> {
    try {
      // Simple table description to check connectivity
      const params = {
        TableName: DEALS_TABLE,
        Limit: 1
      };

      await docClient.send(new ScanCommand(params));

      return {
        success: true,
        message: 'Deals service is healthy'
      };

    } catch (error: any) {
      console.error('Health check failed:', error);
      return {
        success: false,
        message: 'Deals service health check failed',
        error: error.message
      };
    }
  }

  /**
   * Customer Deal Discovery - Get all active deals from all businesses
   */
  static async discoverDeals(filters?: CustomerDealFilters): Promise<CustomerDealsResponse> {
    try {
      console.log('Customer discovering deals with filters:', filters);

      // Scan all deals across all businesses (for customer discovery)
      const scanParams = {
        TableName: DEALS_TABLE,
        FilterExpression: 'isActive = :isActive',
        ExpressionAttributeValues: {
          ':isActive': true, // Only show active deals to customers
        },
      };

      const result = await docClient.send(new ScanCommand(scanParams));
      let deals = (result.Items || []) as Deal[];

      console.log(`Found ${deals.length} active deals across all businesses`);

      // Apply customer-specific filters
      if (filters) {
        if (filters.category) {
          deals = deals.filter(deal => deal.category === filters.category);
        }
        
        if (filters.dealType) {
          deals = deals.filter(deal => deal.dealType === filters.dealType);
        }
        
        if (filters.search) {
          const searchLower = filters.search.toLowerCase();
          deals = deals.filter(deal => 
            deal.title.toLowerCase().includes(searchLower) ||
            deal.description.toLowerCase().includes(searchLower)
          );
        }

        if (filters.maxPrice) {
          deals = deals.filter(deal => 
            (deal.finalPrice && deal.finalPrice <= filters.maxPrice!) ||
            (deal.originalPrice && deal.originalPrice <= filters.maxPrice!)
          );
        }

        if (filters.minDiscount) {
          deals = deals.filter(deal => deal.discountValue >= filters.minDiscount!);
        }

        // Location filtering (if provided)
        if (filters.location) {
          // For now, we'll implement basic location filtering
          // In a real app, you'd use geospatial queries
          console.log('Location filtering requested:', filters.location);
          // TODO: Implement geospatial filtering when business locations are available
        }
      }

      // Sort deals by creation date (newest first) by default
      deals.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

      // Apply pagination if requested
      let paginatedDeals = deals;
      if (filters?.limit) {
        const startIndex = (filters.offset || 0);
        paginatedDeals = deals.slice(startIndex, startIndex + filters.limit);
      }

      // Get unique business IDs to fetch business info
      const businessIds = [...new Set(paginatedDeals.map(deal => deal.businessId))];
      const businessDetails = await this.getBusinessDetails(businessIds);

      // Enhance deals with business information
      const enhancedDeals = paginatedDeals.map(deal => ({
        ...deal,
        business: businessDetails[deal.businessId] || null,
      }));

      return {
        success: true,
        message: 'Deals discovered successfully',
        data: {
          deals: enhancedDeals,
          totalCount: deals.length,
          offset: filters?.offset || 0,
          limit: filters?.limit || deals.length,
          hasMore: filters?.limit ? (filters.offset || 0) + filters.limit < deals.length : false,
        }
      };

    } catch (error: any) {
      console.error('Error discovering deals:', error);
      return {
        success: false,
        message: 'Failed to discover deals',
        error: error.message
      };
    }
  }

  /**
   * Get a single deal by ID (customer view - no business ownership required)
   */
  static async getCustomerDeal(dealId: string): Promise<ApiResponse<any>> {
    try {
      console.log('Getting deal for customer:', dealId);

      // Scan for the deal since we don't have businessId in customer context
      const scanParams = {
        TableName: DEALS_TABLE,
        FilterExpression: 'id = :dealId AND isActive = :isActive',
        ExpressionAttributeValues: {
          ':dealId': dealId,
          ':isActive': true, // Only show active deals to customers
        },
      };

      const result = await docClient.send(new ScanCommand(scanParams));
      const deals = result.Items as Deal[];

      if (!deals || deals.length === 0) {
        return {
          success: false,
          message: 'Deal not found or not active',
          error: 'DEAL_NOT_FOUND'
        };
      }

      const deal = deals[0];

      // Get business details
      const businessDetails = await this.getBusinessDetails([deal.businessId]);
      const enhancedDeal = {
        ...deal,
        business: businessDetails[deal.businessId] || null,
      };

      return {
        success: true,
        message: 'Deal retrieved successfully',
        data: enhancedDeal
      };

    } catch (error: any) {
      console.error('Error getting customer deal:', error);
      return {
        success: false,
        message: 'Failed to retrieve deal',
        error: error.message
      };
    }
  }

  /**
   * Get business details for multiple business IDs
   */
  private static async getBusinessDetails(businessIds: string[]): Promise<{ [key: string]: any }> {
    try {
      const businessDetails: { [key: string]: any } = {};
      
      // Fetch business details for each business ID
      for (const businessId of businessIds) {
        try {
          const getParams = {
            TableName: BUSINESSES_TABLE,
            Key: {
              businessId: businessId,
              profile: 'main', // Primary business profile record
            },
          };

          const result = await docClient.send(new GetCommand(getParams));
          if (result.Item) {
            businessDetails[businessId] = {
              id: result.Item.businessId,
              name: result.Item.businessName || result.Item.name || 'Business',
              description: result.Item.description || '',
              category: result.Item.categoryId || result.Item.category || 'General',
              address: {
                street: result.Item.addressStreet || '',
                city: result.Item.addressCity || '',
                state: result.Item.addressState || '',
                zipCode: result.Item.addressZipCode || '',
                country: result.Item.addressCountry || 'US',
              },
              phone: result.Item.phone || '',
              email: result.Item.email || '',
              website: result.Item.website || '',
            };
          } else {
            // Fallback business info if not found in businesses table
            console.warn(`Business details not found for ${businessId}, using fallback`);
            businessDetails[businessId] = {
              id: businessId,
              name: 'Business',
              description: 'Local business offering great deals',
              category: 'General',
              address: {
                street: '',
                city: 'Local',
                state: '',
                zipCode: '',
                country: 'US',
              },
              phone: '',
              email: '',
              website: '',
            };
          }
        } catch (error) {
          console.warn(`Failed to fetch business details for ${businessId}:`, error);
          // Add fallback business info to prevent discovery from failing
          businessDetails[businessId] = {
            id: businessId,
            name: 'Business',
            description: 'Local business offering great deals',
            category: 'General',
            address: {
              street: '',
              city: 'Local',
              state: '',
              zipCode: '',
              country: 'US',
            },
            phone: '',
            email: '',
            website: '',
          };
        }
      }

      return businessDetails;
    } catch (error) {
      console.error('Error fetching business details:', error);
      // Return fallback business details to prevent discovery from completely failing
      const fallbackDetails: { [key: string]: any } = {};
      businessIds.forEach(businessId => {
        fallbackDetails[businessId] = {
          id: businessId,
          name: 'Business',
          description: 'Local business offering great deals',
          category: 'General',
          address: {
            street: '',
            city: 'Local',
            state: '',
            zipCode: '',
            country: 'US',
          },
          phone: '',
          email: '',
          website: '',
        };
      });
      return fallbackDetails;
    }
  }

  // ============================================================================
  // CUSTOMER FAVORITES METHODS
  // ============================================================================

  /**
   * Add a deal to user's favorites
   */
  static async addFavorite(userId: string, request: AddFavoriteRequest): Promise<ApiResponse> {
    try {
      console.log('Adding favorite for user:', { userId, request });

      // Check if deal exists and is active
      const deal = await this.getDeal(request.businessId, request.dealId);
      if (!deal.success || !deal.data) {
        return {
          success: false,
          message: 'Deal not found or inactive',
        };
      }

      // Check if already favorited
      const existingFavorite = await this.getFavoriteStatus(userId, request.dealId);
      if (existingFavorite.success && existingFavorite.data?.isFavorite) {
        return {
          success: false,
          message: 'Deal is already in favorites',
        };
      }

      const favorite: CustomerFavorite = {
        userId,
        dealId: request.dealId,
        businessId: request.businessId,
        createdAt: new Date().toISOString(),
      };

      const putParams = {
        TableName: FAVORITES_TABLE,
        Item: favorite,
      };

      await docClient.send(new PutCommand(putParams));

      console.log('Successfully added favorite');
      return {
        success: true,
        message: 'Deal added to favorites',
        data: favorite,
      };
    } catch (error: any) {
      console.error('Error adding favorite:', error);
      return {
        success: false,
        message: 'Failed to add favorite',
        error: error.message,
      };
    }
  }

  /**
   * Remove a deal from user's favorites
   */
  static async removeFavorite(userId: string, request: RemoveFavoriteRequest): Promise<ApiResponse> {
    try {
      console.log('Removing favorite for user:', { userId, request });

      const deleteParams = {
        TableName: FAVORITES_TABLE,
        Key: {
          userId,
          dealId: request.dealId,
        },
      };

      await docClient.send(new DeleteCommand(deleteParams));

      console.log('Successfully removed favorite');
      return {
        success: true,
        message: 'Deal removed from favorites',
      };
    } catch (error: any) {
      console.error('Error removing favorite:', error);
      return {
        success: false,
        message: 'Failed to remove favorite',
        error: error.message,
      };
    }
  }

  /**
   * Get all favorites for a user
   */
  static async getUserFavorites(userId: string): Promise<CustomerFavoritesResponse> {
    try {
      console.log('Getting favorites for user:', userId);

      const queryParams = {
        TableName: FAVORITES_TABLE,
        KeyConditionExpression: 'userId = :userId',
        ExpressionAttributeValues: {
          ':userId': userId,
        },
      };

      const result = await docClient.send(new QueryCommand(queryParams));
      const favorites = (result.Items || []) as CustomerFavorite[];

      console.log(`Found ${favorites.length} favorites for user`);

      // Get deal details for each favorite
      const enhancedFavorites: EnhancedDeal[] = [];
      for (const favorite of favorites) {
        try {
          // Use getCustomerDeal instead of getDeal since we need to find by id, not businessId+dealId
          const dealResult = await this.getCustomerDeal(favorite.dealId);
          if (dealResult.success && dealResult.data) {
            enhancedFavorites.push(dealResult.data);
          } else {
            console.warn('Deal not found for favorite:', favorite.dealId);
          }
        } catch (error) {
          console.warn('Failed to get deal details for favorite:', favorite.dealId, error);
        }
      }

      return {
        success: true,
        message: 'Favorites retrieved successfully',
        data: {
          favorites: enhancedFavorites,
          totalCount: enhancedFavorites.length,
        },
      };
    } catch (error: any) {
      console.error('Error getting user favorites:', error);
      return {
        success: false,
        message: 'Failed to get favorites',
        error: error.message,
      };
    }
  }

  /**
   * Check if a deal is favorited by a user
   */
  static async getFavoriteStatus(userId: string, dealId: string): Promise<FavoriteStatusResponse> {
    try {
      console.log('Checking favorite status:', { userId, dealId });

      const getParams = {
        TableName: FAVORITES_TABLE,
        Key: {
          userId,
          dealId,
        },
      };

      const result = await docClient.send(new GetCommand(getParams));
      const isFavorite = !!result.Item;

      return {
        success: true,
        message: 'Favorite status retrieved',
        data: {
          isFavorite,
          dealId,
        },
      };
    } catch (error: any) {
      console.error('Error checking favorite status:', error);
      return {
        success: false,
        message: 'Failed to check favorite status',
        error: error.message,
      };
    }
  }

  // ============================================================================
  // REDEMPTION METHODS
  // ============================================================================

  /**
   * Redeem a deal - creates a redemption record with unique code
   */
  static async redeemDeal(userId: string, request: RedeemDealRequest): Promise<RedemptionResponse> {
    try {
      console.log('🎫 Redeeming deal:', request.dealId, 'for user:', userId);

      // Check if deal exists and is active
      const dealResult = await this.getCustomerDeal(request.dealId);
      if (!dealResult.success || !dealResult.data) {
        return {
          success: false,
          message: 'Deal not found or inactive',
          error: 'DEAL_NOT_FOUND',
        };
      }

      const deal = dealResult.data;
      if (!deal.isActive) {
        return {
          success: false,
          message: 'Deal is not available for redemption',
          error: 'DEAL_INACTIVE',
        };
      }

      // Generate unique redemption ID and code
      const redemptionId = `redemption_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      const redemptionCode = Math.random().toString(36).substr(2, 8).toUpperCase();
      const redemptionDate = new Date().toISOString();
      const expiryDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(); // 7 days

      const redemption: DealRedemption = {
        userId,
        redemptionId,
        dealId: request.dealId,
        businessId: request.businessId,
        status: 'PENDING',
        redemptionCode,
        redemptionDate,
        expiryDate,
      };

      // Save redemption to database
      const command = new PutCommand({
        TableName: REDEMPTIONS_TABLE,
        Item: redemption,
      });

      await docClient.send(command);

      console.log('✅ Deal redeemed successfully:', redemptionId);
      return {
        success: true,
        message: 'Deal redeemed successfully',
        data: { redemption },
      };
    } catch (error: any) {
      console.error('❌ Error redeeming deal:', error);
      return {
        success: false,
        message: 'Failed to redeem deal',
        error: error.message,
      };
    }
  }

  /**
   * Get user's redemption history
   */
  static async getUserRedemptions(userId: string): Promise<UserRedemptionsResponse> {
    try {
      console.log('📋 Getting redemptions for user:', userId);

      const command = new QueryCommand({
        TableName: REDEMPTIONS_TABLE,
        KeyConditionExpression: 'userId = :userId',
        ExpressionAttributeValues: {
          ':userId': userId,
        },
        ScanIndexForward: false, // Most recent first
      });

      const result = await docClient.send(command);
      const redemptions = (result.Items || []) as DealRedemption[];

      // Enhance with deal information
      const enhancedRedemptions = [];
      for (const redemption of redemptions) {
        try {
          const dealResult = await this.getCustomerDeal(redemption.dealId);
          enhancedRedemptions.push({
            ...redemption,
            deal: dealResult.success ? dealResult.data : undefined,
          });
        } catch (error) {
          console.warn('Failed to get deal for redemption:', redemption.dealId);
          enhancedRedemptions.push(redemption);
        }
      }

      console.log('✅ Retrieved redemptions:', enhancedRedemptions.length);
      return {
        success: true,
        message: 'Redemptions retrieved successfully',
        data: {
          redemptions: enhancedRedemptions,
          totalCount: enhancedRedemptions.length,
        },
      };
    } catch (error: any) {
      console.error('❌ Error getting user redemptions:', error);
      return {
        success: false,
        message: 'Failed to get redemptions',
        error: error.message,
      };
    }
  }

  /**
   * Get business redemptions (for business owners to see their deal redemptions)
   */
  static async getBusinessRedemptions(businessId: string): Promise<BusinessRedemptionsResponse> {
    try {
      console.log('🏢 Getting redemptions for business:', businessId);

      const command = new QueryCommand({
        TableName: REDEMPTIONS_TABLE,
        IndexName: 'BusinessDateIndex',
        KeyConditionExpression: 'businessId = :businessId',
        ExpressionAttributeValues: {
          ':businessId': businessId,
        },
        ScanIndexForward: false, // Most recent first
      });

      const result = await docClient.send(command);
      const redemptions = (result.Items || []) as DealRedemption[];

      // Enhance with deal information
      const enhancedRedemptions = [];
      for (const redemption of redemptions) {
        try {
          const dealResult = await this.getCustomerDeal(redemption.dealId);
          enhancedRedemptions.push({
            ...redemption,
            deal: dealResult.success ? dealResult.data : undefined,
          });
        } catch (error) {
          console.warn('Failed to get deal for redemption:', redemption.dealId);
          enhancedRedemptions.push(redemption);
        }
      }

      console.log('✅ Retrieved business redemptions:', enhancedRedemptions.length);
      return {
        success: true,
        message: 'Business redemptions retrieved successfully',
        data: {
          redemptions: enhancedRedemptions,
          totalCount: enhancedRedemptions.length,
        },
      };
    } catch (error: any) {
      console.error('❌ Error getting business redemptions:', error);
      return {
        success: false,
        message: 'Failed to get business redemptions',
        error: error.message,
      };
    }
  }

  /**
   * Validate a redemption code (for businesses to mark redemptions as used)
   */
  static async validateRedemption(businessId: string, request: ValidateRedemptionRequest): Promise<RedemptionValidationResponse> {
    try {
      console.log('🔍 Validating redemption code:', request.redemptionCode);

      // Find redemption by code
      const scanCommand = new ScanCommand({
        TableName: REDEMPTIONS_TABLE,
        FilterExpression: 'redemptionCode = :code AND businessId = :businessId',
        ExpressionAttributeValues: {
          ':code': request.redemptionCode,
          ':businessId': businessId,
        },
      });

      const result = await docClient.send(scanCommand);
      const redemptions = (result.Items || []) as DealRedemption[];

      if (redemptions.length === 0) {
        return {
          success: false,
          message: 'Invalid redemption code',
          error: 'REDEMPTION_NOT_FOUND',
          data: { isValid: false, redemption: null as any },
        };
      }

      const redemption = redemptions[0];

      // Check if already validated
      if (redemption.status === 'VALIDATED') {
        return {
          success: false,
          message: 'Redemption code already used',
          error: 'ALREADY_VALIDATED',
          data: { isValid: false, redemption },
        };
      }

      // Check if expired
      if (new Date() > new Date(redemption.expiryDate)) {
        // Update status to expired
        const updateCommand = new UpdateCommand({
          TableName: REDEMPTIONS_TABLE,
          Key: {
            userId: redemption.userId,
            redemptionId: redemption.redemptionId,
          },
          UpdateExpression: 'SET #status = :status',
          ExpressionAttributeNames: {
            '#status': 'status',
          },
          ExpressionAttributeValues: {
            ':status': 'EXPIRED',
          },
        });

        await docClient.send(updateCommand);

        return {
          success: false,
          message: 'Redemption code has expired',
          error: 'REDEMPTION_EXPIRED',
          data: { isValid: false, redemption },
        };
      }

      // Validate the redemption
      const updateCommand = new UpdateCommand({
        TableName: REDEMPTIONS_TABLE,
        Key: {
          userId: redemption.userId,
          redemptionId: redemption.redemptionId,
        },
        UpdateExpression: 'SET #status = :status, validationDate = :validationDate, notes = :notes',
        ExpressionAttributeNames: {
          '#status': 'status',
        },
        ExpressionAttributeValues: {
          ':status': 'VALIDATED',
          ':validationDate': new Date().toISOString(),
          ':notes': request.notes || '',
        },
        ReturnValues: 'ALL_NEW',
      });

      const updateResult = await docClient.send(updateCommand);
      const validatedRedemption = updateResult.Attributes as DealRedemption;

      console.log('✅ Redemption validated successfully');
      return {
        success: true,
        message: 'Redemption validated successfully',
        data: {
          isValid: true,
          redemption: validatedRedemption,
        },
      };
    } catch (error: any) {
      console.error('❌ Error validating redemption:', error);
      return {
        success: false,
        message: 'Failed to validate redemption',
        error: error.message,
        data: { isValid: false, redemption: null as any },
      };
    }
  }
} 