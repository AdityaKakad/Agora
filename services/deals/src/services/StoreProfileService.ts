import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { 
  DynamoDBDocumentClient, 
  GetCommand, 
  PutCommand, 
  UpdateCommand, 
  QueryCommand, 
  ScanCommand
} from '@aws-sdk/lib-dynamodb';
import { randomUUID } from 'crypto';
import {
  StoreProfile,
  PublicStoreProfile,
  StoreSearchFilters,
  StoreSearchResult,
  InventoryItem
} from '../types/inventory.types';

export interface StoreProfileData {
  businessName: string;
  category: string;
  location: {
    address: string;
    city: string;
    state: string;
    zipCode: string;
    coordinates?: {
      latitude: number;
      longitude: number;
    };
  };
  storeDescription?: string;
  storeImages?: string[];
  logoUrl?: string;
  coverImageUrl?: string;
  inventoryEnabled?: boolean;
  inventoryCategories?: string[];
  autoDiscountSettings?: StoreProfile['autoDiscountSettings'];
  features?: StoreProfile['features'];
  operatingHours?: StoreProfile['operatingHours'];
  paymentMethods?: string[];
  aiInventorySettings?: StoreProfile['aiInventorySettings'];
}

export interface StoreAnalytics {
  businessId: string;
  period: string;
  totalViews: number;
  uniqueVisitors: number;
  inventoryViews: number;
  bundleViews: number;
  dealViews: number;
  conversionRate: number;
  avgTimeOnStore: number;
  topSearchTerms: string[];
  trafficSources: {
    search: number;
    direct: number;
    social: number;
    referral: number;
  };
  generatedAt: string;
}

export class StoreProfileService {
  private dynamodb: DynamoDBDocumentClient;
  private storeProfilesTable = 'agora-dev-store-profiles';
  private businessesTable = 'agora-dev-businesses';
  private inventoryTable = 'agora-dev-inventory-items';
  private dealsTable = 'agora-dev-deals';
  private dynamicBundlesTable = 'agora-dev-dynamic-bundles';

  constructor() {
    const client = new DynamoDBClient({
      region: process.env.AWS_REGION || 'us-east-1',
    });
    this.dynamodb = DynamoDBDocumentClient.from(client);
  }

  // ============================================================================
  // STORE PROFILE MANAGEMENT
  // ============================================================================

  /**
   * Create or update a store profile
   */
  async createStoreProfile(
    businessId: string, 
    profileData: StoreProfileData
  ): Promise<StoreProfile> {
    try {
      const now = new Date().toISOString();

      const storeProfile: StoreProfile = {
        businessId,
        profile: 'main',
        businessName: profileData.businessName,
        category: profileData.category,
        location: profileData.location,
        storeDescription: profileData.storeDescription || '',
        storeImages: profileData.storeImages || [],
        logoUrl: profileData.logoUrl || '',
        coverImageUrl: profileData.coverImageUrl || '',
        inventoryEnabled: profileData.inventoryEnabled || false,
        inventoryCategories: profileData.inventoryCategories || [],
        autoDiscountSettings: profileData.autoDiscountSettings || {
          enableExpiryDeals: true,
          expiryDiscountPercent: 30,
          overstockThreshold: 2,
          overstockDiscountPercent: 20
        },
        features: profileData.features || {
          hasDelivery: false,
          hasPickup: true,
          hasBooking: false,
          hasLoyaltyProgram: false,
          acceptsWalkIns: true
        },
        operatingHours: profileData.operatingHours || {
          monday: { open: '09:00', close: '18:00' },
          tuesday: { open: '09:00', close: '18:00' },
          wednesday: { open: '09:00', close: '18:00' },
          thursday: { open: '09:00', close: '18:00' },
          friday: { open: '09:00', close: '18:00' },
          saturday: { open: '10:00', close: '17:00' },
          sunday: { closed: true, open: '', close: '' }
        },
        paymentMethods: profileData.paymentMethods || ['cash', 'card'],
        avgOrderValue: 0,
        customerRating: 5.0,
        totalReviews: 0,
        aiInventorySettings: profileData.aiInventorySettings || {
          enableSmartBundles: true,
          bundleStrategy: 'balanced',
          crossSellEnabled: true,
          upsellEnabled: true,
          autoExpiryDeals: true,
          minProfitMargin: 15
        },
        createdAt: now,
        updatedAt: now
      };

      await this.dynamodb.send(new PutCommand({
        TableName: this.storeProfilesTable,
        Item: storeProfile
      }));

      console.log(`✅ Created store profile for business ${businessId}`);
      return storeProfile;

    } catch (error) {
      console.error('❌ Error creating store profile:', error);
      throw error;
    }
  }

  /**
   * Update an existing store profile
   */
  async updateStoreProfile(
    businessId: string, 
    updates: Partial<StoreProfile>
  ): Promise<StoreProfile> {
    try {
      const now = new Date().toISOString();
      
      // Build update expression dynamically
      let updateExpression = 'SET updatedAt = :updatedAt';
      const expressionAttributeValues: any = {
        ':updatedAt': now
      };
      const expressionAttributeNames: any = {};

      Object.entries(updates).forEach(([key, value]) => {
        if (value !== undefined && key !== 'businessId' && key !== 'profile') {
          const attrName = `#${key}`;
          const attrValue = `:${key}`;
          updateExpression += `, ${attrName} = ${attrValue}`;
          expressionAttributeNames[attrName] = key;
          expressionAttributeValues[attrValue] = value;
        }
      });

      const result = await this.dynamodb.send(new UpdateCommand({
        TableName: this.storeProfilesTable,
        Key: { businessId, profile: 'main' },
        UpdateExpression: updateExpression,
        ExpressionAttributeNames: expressionAttributeNames,
        ExpressionAttributeValues: expressionAttributeValues,
        ReturnValues: 'ALL_NEW'
      }));

      console.log(`✅ Updated store profile for business ${businessId}`);
      return result.Attributes as StoreProfile;

    } catch (error) {
      console.error('❌ Error updating store profile:', error);
      throw error;
    }
  }

  /**
   * Get a store profile
   */
  async getStoreProfile(businessId: string): Promise<StoreProfile | null> {
    try {
      const result = await this.dynamodb.send(new GetCommand({
        TableName: this.storeProfilesTable,
        Key: { businessId, profile: 'main' }
      }));

      return result.Item as StoreProfile || null;

    } catch (error) {
      console.error('❌ Error getting store profile:', error);
      throw error;
    }
  }

  // ============================================================================
  // PUBLIC STORE DISCOVERY
  // ============================================================================

  /**
   * Get public-facing store profile with current offerings
   */
  async getPublicStoreProfile(businessId: string): Promise<PublicStoreProfile | null> {
    try {
      const storeProfile = await this.getStoreProfile(businessId);
      if (!storeProfile) return null;

      // Get current offerings in parallel
      const [inventoryItems, activeDeals, availableBundles] = await Promise.all([
        this.getStoreInventoryItems(businessId),
        this.getActiveDeals(businessId),
        this.getAvailableBundles(businessId)
      ]);

      // Calculate price range from inventory and deals
      const allPrices = [
        ...inventoryItems.map(item => item.salePrice),
        ...activeDeals.map(deal => deal.discountedPrice || deal.originalPrice)
      ];
      
      const priceRange = allPrices.length > 0 ? {
        min: Math.min(...allPrices),
        max: Math.max(...allPrices)
      } : { min: 0, max: 0 };

      const publicProfile: PublicStoreProfile = {
        businessId: storeProfile.businessId,
        businessName: storeProfile.businessName,
        category: storeProfile.category,
        description: storeProfile.storeDescription,
        images: storeProfile.storeImages,
        logo: storeProfile.logoUrl,
        location: {
          address: storeProfile.location.address,
          city: storeProfile.location.city
        },
        operatingHours: storeProfile.operatingHours,
        features: storeProfile.features,
        rating: storeProfile.customerRating,
        reviewCount: storeProfile.totalReviews,
        avgOrderValue: storeProfile.avgOrderValue,
        activeDealsCount: activeDeals.length,
        featuredItemsCount: inventoryItems.filter(item => item.featured).length,
        availableBundlesCount: availableBundles.length,
        hasInventory: storeProfile.inventoryEnabled && inventoryItems.length > 0,
        totalItems: inventoryItems.length,
        categoriesAvailable: [...new Set(inventoryItems.map(item => item.category))],
        priceRange
      };

      return publicProfile;

    } catch (error) {
      console.error('❌ Error getting public store profile:', error);
      throw error;
    }
  }

  /**
   * Search for stores with advanced filtering
   */
  async searchStores(filters: StoreSearchFilters): Promise<StoreSearchResult> {
    try {
      let queryParams: any = {
        TableName: this.storeProfilesTable,
        FilterExpression: 'profile = :profile',
        ExpressionAttributeValues: {
          ':profile': 'main'
        }
      };

      const filterExpressions: string[] = ['profile = :profile'];

      // Add location filter
      if (filters.location) {
        // Use LocationCategoryIndex for location-based queries
        queryParams.IndexName = 'LocationCategoryIndex';
        queryParams.KeyConditionExpression = '#location = :location';
        queryParams.ExpressionAttributeNames = { '#location': 'location' };
        queryParams.ExpressionAttributeValues[':location'] = filters.location.latitude + ',' + filters.location.longitude;
        delete queryParams.FilterExpression; // Will be added back if needed
        filterExpressions.length = 0; // Reset filter expressions
      }

      // Add category filter
      if (filters.category) {
        if (filters.location) {
          // Add to sort key condition if using location index
          queryParams.KeyConditionExpression += ' AND category = :category';
        } else {
          // Use CategoryRatingIndex for category-only queries
          queryParams.IndexName = 'CategoryRatingIndex';
          queryParams.KeyConditionExpression = 'category = :category';
        }
        queryParams.ExpressionAttributeValues[':category'] = filters.category;
      }

      // Add other filters
      if (filters.rating) {
        filterExpressions.push('customerRating >= :rating');
        queryParams.ExpressionAttributeValues[':rating'] = filters.rating;
      }

      if (filters.hasInventory !== undefined) {
        filterExpressions.push('inventoryEnabled = :hasInventory');
        queryParams.ExpressionAttributeValues[':hasInventory'] = filters.hasInventory;
      }

      if (filters.features && filters.features.length > 0) {
        filters.features.forEach((feature, index) => {
          const featureKey = `:feature${index}`;
          filterExpressions.push(`features.${feature} = ${featureKey}`);
          queryParams.ExpressionAttributeValues[featureKey] = true;
        });
      }

      if (filters.priceRange) {
        // This would need to be implemented with a custom price range calculation
        // For now, we'll skip this complex filter
      }

      // Set filter expression if we have any filters
      if (filterExpressions.length > 0) {
        queryParams.FilterExpression = filterExpressions.join(' AND ');
      }

      // Set limit
      if (filters.limit) {
        queryParams.Limit = filters.limit;
      }

      // Execute query or scan based on whether we have a key condition
      const result = queryParams.KeyConditionExpression 
        ? await this.dynamodb.query(queryParams).promise()
        : await this.dynamodb.scan(queryParams).promise();

      const storeProfiles = result.Items as StoreProfile[];

      // Convert to public profiles and calculate distances
      const publicProfiles = await Promise.all(
        storeProfiles.map(async (profile) => {
          const publicProfile = await this.getPublicStoreProfile(profile.businessId);
          
          // Calculate distance if location filter provided
          if (filters.location && profile.location.coordinates) {
            const distance = this.calculateDistance(
              filters.location.latitude,
              filters.location.longitude,
              profile.location.coordinates.latitude,
              profile.location.coordinates.longitude
            );
            
            // Filter by radius
            if (distance <= filters.location.radiusMiles) {
              return { ...publicProfile!, location: { ...publicProfile!.location, distance } };
            }
            return null;
          }
          
          return publicProfile;
        })
      );

      // Filter out null results and apply sorting
      const validProfiles = publicProfiles.filter(profile => profile !== null) as PublicStoreProfile[];
      const sortedProfiles = this.sortStoreResults(validProfiles, filters.sortBy || 'rating');

      // Generate facets for filtering UI
      const facets = this.generateStoreFacets(validProfiles);

      return {
        stores: sortedProfiles,
        totalCount: validProfiles.length,
        facets
      };

    } catch (error) {
      console.error('❌ Error searching stores:', error);
      throw error;
    }
  }

  /**
   * Get nearby stores within a radius
   */
  async getNearbyStores(
    location: { latitude: number; longitude: number }, 
    radiusMiles: number
  ): Promise<PublicStoreProfile[]> {
    try {
      const searchResult = await this.searchStores({
        location: { ...location, radiusMiles },
        sortBy: 'distance',
        limit: 50
      });

      return searchResult.stores;

    } catch (error) {
      console.error('❌ Error getting nearby stores:', error);
      throw error;
    }
  }

  /**
   * Get stores by category
   */
  async getStoresByCategory(
    category: string, 
    location?: { latitude: number; longitude: number }
  ): Promise<PublicStoreProfile[]> {
    try {
      const filters: StoreSearchFilters = {
        category,
        sortBy: 'rating',
        limit: 20
      };

      if (location) {
        filters.location = { ...location, radiusMiles: 25 }; // Default 25 mile radius
        filters.sortBy = 'distance';
      }

      const searchResult = await this.searchStores(filters);
      return searchResult.stores;

    } catch (error) {
      console.error('❌ Error getting stores by category:', error);
      throw error;
    }
  }

  // ============================================================================
  // STORE ANALYTICS
  // ============================================================================

  /**
   * Get store analytics and performance metrics
   */
  async getStoreAnalytics(businessId: string): Promise<StoreAnalytics> {
    try {
      // This would typically pull from analytics events table
      // For now, return mock analytics data
      const analytics: StoreAnalytics = {
        businessId,
        period: 'month',
        totalViews: 1250,
        uniqueVisitors: 890,
        inventoryViews: 450,
        bundleViews: 230,
        dealViews: 570,
        conversionRate: 8.5,
        avgTimeOnStore: 145, // seconds
        topSearchTerms: ['coffee', 'pastry', 'breakfast', 'catering'],
        trafficSources: {
          search: 60,
          direct: 25,
          social: 10,
          referral: 5
        },
        generatedAt: new Date().toISOString()
      };

      return analytics;

    } catch (error) {
      console.error('❌ Error getting store analytics:', error);
      throw error;
    }
  }

  /**
   * Update store rating based on customer feedback
   */
  async updateStoreRating(businessId: string, rating: number): Promise<void> {
    try {
      // Get current profile to calculate new average
      const profile = await this.getStoreProfile(businessId);
      if (!profile) throw new Error('Store profile not found');

      const currentTotal = profile.customerRating * profile.totalReviews;
      const newTotal = currentTotal + rating;
      const newReviewCount = profile.totalReviews + 1;
      const newRating = newTotal / newReviewCount;

      await this.updateStoreProfile(businessId, {
        customerRating: Math.round(newRating * 10) / 10, // Round to 1 decimal
        totalReviews: newReviewCount
      });

      console.log(`✅ Updated store rating for ${businessId}: ${newRating} (${newReviewCount} reviews)`);

    } catch (error) {
      console.error('❌ Error updating store rating:', error);
      throw error;
    }
  }

  // ============================================================================
  // INVENTORY-AWARE DISCOVERY METHODS
  // ============================================================================

  /**
   * Find stores that have specific items in stock
   */
  async findStoresWithItems(itemNames: string[], location?: { latitude: number; longitude: number; radiusMiles: number }): Promise<StoreSearchResult> {
    try {
      console.log('🔍 Searching for stores with items:', itemNames);

             // First, find all inventory items matching the search terms
       const expressionAttributeValues: any = {
         ':isActive': true,
         ':minStock': 0
       };

       let filterExpression = 'isActive = :isActive AND currentStock > :minStock';
       let expressionAttributeNames: any = {};

       // Add item name filters
       if (itemNames.length > 0) {
         const nameFilters = itemNames.map((name, index) => {
           const key = `:name${index}`;
           expressionAttributeValues[key] = name.toLowerCase();
           return `contains(lower(#name), ${key})`;
         });
         
         filterExpression += ` AND (${nameFilters.join(' OR ')})`;
         expressionAttributeNames['#name'] = 'name';
       }

       const inventorySearchParams = {
         TableName: this.inventoryTable,
         FilterExpression: filterExpression,
         ExpressionAttributeValues: expressionAttributeValues,
         ...(Object.keys(expressionAttributeNames).length > 0 && { ExpressionAttributeNames: expressionAttributeNames })
       };

       const inventoryResult = await this.dynamodb.send(new ScanCommand(inventorySearchParams));
      const matchingItems = inventoryResult.Items as any[];

      // Group by business ID and get unique business IDs
      const businessIds = [...new Set(matchingItems.map(item => item.businessId))];

      if (businessIds.length === 0) {
        return { stores: [], totalCount: 0, facets: {} };
      }

      // Get store profiles for businesses with matching inventory
      const storeProfiles = await Promise.all(
        businessIds.map(businessId => this.getPublicStoreProfile(businessId))
      );

      // Filter out null profiles and add inventory context
      const validProfiles = storeProfiles
        .filter(profile => profile !== null)
        .map(profile => {
          const businessInventory = matchingItems.filter(item => item.businessId === profile!.businessId);
          return {
            ...profile!,
            matchingItems: businessInventory.map(item => ({
              itemId: item.itemId,
              name: item.name,
              category: item.category,
              currentStock: item.currentStock,
              salePrice: item.salePrice,
              featured: item.featured
            })),
            availableItemCount: businessInventory.length
          };
        });

      // Apply location filtering if provided
      let locationFilteredProfiles = validProfiles;
      if (location) {
        locationFilteredProfiles = validProfiles
          .map(profile => {
            if (profile.location.coordinates) {
              const distance = this.calculateDistance(
                location.latitude,
                location.longitude,
                profile.location.coordinates.latitude,
                profile.location.coordinates.longitude
              );
              
              if (distance <= location.radiusMiles) {
                return { ...profile, location: { ...profile.location, distance } };
              }
            }
            return null;
          })
          .filter(profile => profile !== null) as any[];
      }

      // Sort by relevance (item count, then rating, then distance)
      const sortedProfiles = locationFilteredProfiles.sort((a, b) => {
        // More matching items first
        if (a.availableItemCount !== b.availableItemCount) {
          return b.availableItemCount - a.availableItemCount;
        }
        
        // Higher rating first
        if (a.rating && b.rating && a.rating !== b.rating) {
          return b.rating - a.rating;
        }
        
        // Closer distance first (if available)
        if (a.location.distance && b.location.distance) {
          return a.location.distance - b.location.distance;
        }
        
        return 0;
      });

      console.log(`✅ Found ${sortedProfiles.length} stores with matching items`);

      return {
        stores: sortedProfiles,
        totalCount: sortedProfiles.length,
        facets: this.generateInventoryFacets(sortedProfiles)
      };

    } catch (error) {
      console.error('❌ Error finding stores with items:', error);
      throw error;
    }
  }

  /**
   * Search stores by category with real-time inventory availability
   */
  async searchStoresByCategory(
    category: string,
    location?: { latitude: number; longitude: number; radiusMiles: number },
    options: { includeInventory?: boolean; minStock?: number } = {}
  ): Promise<StoreSearchResult> {
    try {
      console.log('🔍 Searching stores by category:', category);

      const filters: StoreSearchFilters = {
        category,
        hasInventory: options.includeInventory ? true : undefined,
        location,
        sortBy: 'rating'
      };

      const result = await this.searchStores(filters);

      // If inventory is requested, enrich with current stock info
      if (options.includeInventory) {
        const enrichedStores = await Promise.all(
          result.stores.map(async (store) => {
            const inventoryItems = await this.getStoreInventoryItems(store.businessId);
            const availableItems = inventoryItems.filter(item => 
              item.currentStock >= (options.minStock || 1) && 
              item.isActive
            );

            return {
              ...store,
              currentInventory: availableItems.map(item => ({
                itemId: item.itemId,
                name: item.name,
                category: item.category,
                currentStock: item.currentStock,
                salePrice: item.salePrice,
                featured: item.featured
              })),
              availableItemCount: availableItems.length
            };
          })
        );

        return {
          ...result,
          stores: enrichedStores
        };
      }

      return result;

    } catch (error) {
      console.error('❌ Error searching stores by category:', error);
      throw error;
    }
  }

  /**
   * Get featured stores with highlighted inventory
   */
  async getFeaturedStoresWithInventory(location?: { latitude: number; longitude: number; radiusMiles: number }): Promise<StoreSearchResult> {
    try {
      console.log('⭐ Getting featured stores with inventory highlights');

      // Get featured stores
      const filters: StoreSearchFilters = {
        featured: true,
        hasInventory: true,
        location,
        sortBy: 'rating',
        limit: 10
      };

      const result = await this.searchStores(filters);

      // Enrich with featured inventory items
      const enrichedStores = await Promise.all(
        result.stores.map(async (store) => {
          const inventoryItems = await this.getStoreInventoryItems(store.businessId);
          const featuredItems = inventoryItems
            .filter(item => item.featured && item.currentStock > 0 && item.isActive)
            .slice(0, 3); // Top 3 featured items

          return {
            ...store,
            featuredInventory: featuredItems.map(item => ({
              itemId: item.itemId,
              name: item.name,
              category: item.category,
              currentStock: item.currentStock,
              salePrice: item.salePrice,
              expiryDate: item.expiryDate
            }))
          };
        })
      );

      return {
        ...result,
        stores: enrichedStores
      };

    } catch (error) {
      console.error('❌ Error getting featured stores with inventory:', error);
      throw error;
    }
  }

  /**
   * Generate inventory-specific facets for filtering
   */
  private generateInventoryFacets(stores: any[]): Record<string, any> {
    const categories = new Set<string>();
    const itemCategories = new Set<string>();
    const priceRanges = { min: Infinity, max: 0 };

    stores.forEach(store => {
      categories.add(store.businessCategory);
      
      if (store.matchingItems || store.currentInventory || store.featuredInventory) {
        const items = store.matchingItems || store.currentInventory || store.featuredInventory;
        items.forEach((item: any) => {
          itemCategories.add(item.category);
          priceRanges.min = Math.min(priceRanges.min, item.salePrice);
          priceRanges.max = Math.max(priceRanges.max, item.salePrice);
        });
      }
    });

    return {
      businessCategories: Array.from(categories),
      itemCategories: Array.from(itemCategories),
      priceRange: priceRanges.min !== Infinity ? priceRanges : { min: 0, max: 100 },
      availabilityCount: stores.length
    };
  }

  // ============================================================================
  // HELPER METHODS
  // ============================================================================

  private async getStoreInventoryItems(businessId: string): Promise<InventoryItem[]> {
    try {
      const result = await this.dynamodb.query({
        TableName: this.inventoryTable,
        KeyConditionExpression: 'businessId = :businessId',
        FilterExpression: 'isActive = :active',
        ExpressionAttributeValues: {
          ':businessId': businessId,
          ':active': true
        },
        Limit: 100
      }).promise();

      return result.Items as InventoryItem[];

    } catch (error) {
      console.error('❌ Error getting store inventory:', error);
      return [];
    }
  }

  private async getActiveDeals(businessId: string): Promise<any[]> {
    try {
      const result = await this.dynamodb.query({
        TableName: this.dealsTable,
        KeyConditionExpression: 'businessId = :businessId',
        FilterExpression: '#status = :status',
        ExpressionAttributeNames: { '#status': 'status' },
        ExpressionAttributeValues: {
          ':businessId': businessId,
          ':status': 'active'
        }
      }).promise();

      return result.Items || [];

    } catch (error) {
      console.error('❌ Error getting active deals:', error);
      return [];
    }
  }

  private async getAvailableBundles(businessId: string): Promise<any[]> {
    try {
      const result = await this.dynamodb.query({
        TableName: this.dynamicBundlesTable,
        KeyConditionExpression: 'businessId = :businessId',
        FilterExpression: 'isActive = :active',
        ExpressionAttributeValues: {
          ':businessId': businessId,
          ':active': true
        }
      }).promise();

      return result.Items || [];

    } catch (error) {
      console.error('❌ Error getting available bundles:', error);
      return [];
    }
  }

  private calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    // Haversine formula for calculating distance between two points
    const R = 3959; // Earth's radius in miles
    const dLat = this.toRadians(lat2 - lat1);
    const dLon = this.toRadians(lon2 - lon1);
    
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
              Math.cos(this.toRadians(lat1)) * Math.cos(this.toRadians(lat2)) *
              Math.sin(dLon / 2) * Math.sin(dLon / 2);
    
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distance = R * c;
    
    return Math.round(distance * 10) / 10; // Round to 1 decimal place
  }

  private toRadians(degrees: number): number {
    return degrees * (Math.PI / 180);
  }

  private sortStoreResults(stores: PublicStoreProfile[], sortBy: string): PublicStoreProfile[] {
    switch (sortBy) {
      case 'distance':
        return stores.sort((a, b) => (a.location.distance || 0) - (b.location.distance || 0));
      case 'rating':
        return stores.sort((a, b) => b.rating - a.rating);
      case 'popularity':
        return stores.sort((a, b) => b.reviewCount - a.reviewCount);
      case 'newest':
        return stores.sort((a, b) => b.businessId.localeCompare(a.businessId)); // Simplified
      default:
        return stores;
    }
  }

  private generateStoreFacets(stores: PublicStoreProfile[]): StoreSearchResult['facets'] {
    const categories = new Map<string, number>();
    const features = new Map<string, number>();
    const priceRanges = new Map<string, number>();

    stores.forEach(store => {
      // Count categories
      categories.set(store.category, (categories.get(store.category) || 0) + 1);

      // Count features
      Object.entries(store.features).forEach(([feature, enabled]) => {
        if (enabled) {
          features.set(feature, (features.get(feature) || 0) + 1);
        }
      });

      // Count price ranges
      const max = store.priceRange.max;
      let range = '$0-$25';
      if (max > 25 && max <= 50) range = '$25-$50';
      else if (max > 50 && max <= 100) range = '$50-$100';
      else if (max > 100) range = '$100+';
      
      priceRanges.set(range, (priceRanges.get(range) || 0) + 1);
    });

    return {
      categories: Array.from(categories.entries()).map(([name, count]) => ({ name, count })),
      features: Array.from(features.entries()).map(([name, count]) => ({ name, count })),
      priceRanges: Array.from(priceRanges.entries()).map(([range, count]) => ({ range, count }))
    };
  }
} 