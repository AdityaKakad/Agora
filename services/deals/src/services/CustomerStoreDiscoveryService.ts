import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { 
  DynamoDBDocumentClient, 
  GetCommand, 
  QueryCommand, 
  ScanCommand
} from '@aws-sdk/lib-dynamodb';

// Types for customer store discovery
export interface CustomerStoreProfile {
  businessId: string;
  businessName: string;
  category: string;
  location: {
    address: string;
    city: string;
    state: string;
    coordinates?: {
      latitude: number;
      longitude: number;
    };
    distance?: number;
  };
  rating?: number;
  imageUrl?: string;
  description: string;
  features: string[];
  currentInventory?: InventoryItemSummary[];
  featuredInventory?: InventoryItemSummary[];
  matchingItems?: InventoryItemSummary[];
  availableItemCount?: number;
  priceRange: {
    min: number;
    max: number;
  };
  isOpen: boolean;
  operatingHours?: any;
}

export interface InventoryItemSummary {
  itemId: string;
  name: string;
  category: string;
  currentStock: number;
  salePrice: number;
  featured: boolean;
  expiryDate?: string;
  isUrgent?: boolean;
}

export interface StoreSearchFilters {
  searchQuery?: string;
  category?: string;
  itemCategories?: string[];
  location?: {
    latitude: number;
    longitude: number;
    radiusMiles: number;
  };
  priceRange?: {
    min: number;
    max: number;
  };
  hasInventory?: boolean;
  featuredOnly?: boolean;
  limit?: number;
  sortBy?: 'distance' | 'rating' | 'relevance' | 'name';
}

export interface StoreDiscoveryResult {
  stores: CustomerStoreProfile[];
  totalCount: number;
  facets: {
    categories: string[];
    itemCategories: string[];
    priceRanges: { min: number; max: number };
    featuresAvailable: string[];
  };
  searchQuery?: string;
}

export class CustomerStoreDiscoveryService {
  private dynamodb: DynamoDBDocumentClient;
  private businessesTable = 'agora-dev-businesses';
  private inventoryTable = 'agora-dev-inventory-items';
  private storeProfilesTable = 'agora-dev-store-profiles';
  private dealsTable = 'agora-dev-deals';

  constructor() {
    const client = new DynamoDBClient({
      region: process.env.AWS_REGION || 'us-east-1',
    });
    this.dynamodb = DynamoDBDocumentClient.from(client);
  }

  // ============================================================================
  // MAIN DISCOVERY METHODS
  // ============================================================================

  /**
   * Search for stores with specific items in stock
   */
  async findStoresWithItems(
    itemNames: string[], 
    location?: { latitude: number; longitude: number; radiusMiles: number }
  ): Promise<StoreDiscoveryResult> {
    try {
      console.log('🔍 Customer searching for stores with items:', itemNames);

      // Find matching inventory items
      const matchingItems = await this.searchInventoryItems(itemNames);
      
      if (matchingItems.length === 0) {
        return { stores: [], totalCount: 0, facets: this.getEmptyFacets() };
      }

      // Group by business and get store profiles
      const businessIds = [...new Set(matchingItems.map(item => item.businessId))];
      const stores = await this.getStoreProfilesWithInventory(businessIds, matchingItems);

      // Apply location filtering
      const locationFilteredStores = location ? 
        this.filterByLocation(stores, location) : stores;

      // Sort by relevance
      const sortedStores = this.sortStoresByRelevance(locationFilteredStores);

      console.log(`✅ Found ${sortedStores.length} stores with matching items`);

      return {
        stores: sortedStores,
        totalCount: sortedStores.length,
        facets: this.generateFacets(sortedStores),
        searchQuery: itemNames.join(', ')
      };

    } catch (error) {
      console.error('❌ Error finding stores with items:', error);
      return { stores: [], totalCount: 0, facets: this.getEmptyFacets() };
    }
  }

  /**
   * Discover stores by category with inventory awareness
   */
  async discoverStoresByCategory(
    category: string,
    filters: StoreSearchFilters = {}
  ): Promise<StoreDiscoveryResult> {
    try {
      console.log('🔍 Discovering stores by category:', category);

      // Get businesses by category
      const businesses = await this.getBusinessesByCategory(category);
      
      if (businesses.length === 0) {
        return { stores: [], totalCount: 0, facets: this.getEmptyFacets() };
      }

      // Get inventory for these businesses if requested
      let stores: CustomerStoreProfile[];
      if (filters.hasInventory) {
        const businessIds = businesses.map(b => b.businessId);
        const inventoryItems = await this.getInventoryForBusinesses(businessIds);
        stores = await this.getStoreProfilesWithInventory(businessIds, inventoryItems);
      } else {
        stores = await this.convertBusinessesToStoreProfiles(businesses);
      }

      // Apply filters
      const filteredStores = this.applyFilters(stores, filters);

      // Sort results
      const sortedStores = this.sortStores(filteredStores, filters.sortBy || 'rating');

      console.log(`✅ Found ${sortedStores.length} stores in category: ${category}`);

      return {
        stores: sortedStores.slice(0, filters.limit || 20),
        totalCount: sortedStores.length,
        facets: this.generateFacets(sortedStores)
      };

    } catch (error) {
      console.error('❌ Error discovering stores by category:', error);
      return { stores: [], totalCount: 0, facets: this.getEmptyFacets() };
    }
  }

  /**
   * Get featured stores with their best inventory
   */
  async getFeaturedStores(
    location?: { latitude: number; longitude: number; radiusMiles: number }
  ): Promise<StoreDiscoveryResult> {
    try {
      console.log('⭐ Getting featured stores with inventory');

      // Get featured businesses (this would need to be implemented in business table)
      const businesses = await this.getFeaturedBusinesses();
      const businessIds = businesses.map(b => b.businessId);

      // Get their featured inventory
      const featuredInventory = await this.getFeaturedInventoryForBusinesses(businessIds);
      const stores = await this.getStoreProfilesWithInventory(businessIds, featuredInventory);

      // Apply location filtering
      const locationFilteredStores = location ? 
        this.filterByLocation(stores, location) : stores;

      const sortedStores = this.sortStores(locationFilteredStores, 'rating');

      return {
        stores: sortedStores.slice(0, 10),
        totalCount: sortedStores.length,
        facets: this.generateFacets(sortedStores)
      };

    } catch (error) {
      console.error('❌ Error getting featured stores:', error);
      return { stores: [], totalCount: 0, facets: this.getEmptyFacets() };
    }
  }

  // ============================================================================
  // HELPER METHODS
  // ============================================================================

  private async searchInventoryItems(itemNames: string[]): Promise<any[]> {
    const expressionAttributeValues: any = {
      ':isActive': true,
      ':minStock': 0
    };

    let filterExpression = 'isActive = :isActive AND currentStock > :minStock';
    let expressionAttributeNames: any = {};

    if (itemNames.length > 0) {
      const nameFilters = itemNames.map((name, index) => {
        const key = `:name${index}`;
        expressionAttributeValues[key] = name.toLowerCase();
        return `contains(lower(#name), ${key})`;
      });
      
      filterExpression += ` AND (${nameFilters.join(' OR ')})`;
      expressionAttributeNames['#name'] = 'name';
    }

    const params = {
      TableName: this.inventoryTable,
      FilterExpression: filterExpression,
      ExpressionAttributeValues: expressionAttributeValues,
      ...(Object.keys(expressionAttributeNames).length > 0 && { ExpressionAttributeNames: expressionAttributeNames })
    };

    const result = await this.dynamodb.send(new ScanCommand(params));
    return result.Items || [];
  }

  private async getBusinessesByCategory(category: string): Promise<any[]> {
    // For demo purposes, return mock businesses
    // In production, this would query the businesses table
    console.log('ℹ️ Using mock business data for category:', category);
    
    return [
      {
        businessId: 'bus-001',
        businessName: 'Green Valley Cafe',
        category: 'cafe',
        location: {
          address: '123 Main St',
          city: 'San Francisco',
          state: 'CA',
          coordinates: { latitude: 37.7749, longitude: -122.4194 }
        },
        rating: 4.5,
        description: 'Cozy neighborhood cafe with fresh pastries'
      },
      {
        businessId: 'bus-002',
        businessName: 'FitLife Gym',
        category: 'gym',
        location: {
          address: '456 Oak Ave',
          city: 'San Francisco',
          state: 'CA',
          coordinates: { latitude: 37.7849, longitude: -122.4094 }
        },
        rating: 4.3,
        description: 'Modern fitness center with premium equipment'
      }
    ];
  }

  private async getInventoryForBusinesses(businessIds: string[]): Promise<any[]> {
    // Batch get inventory items for multiple businesses
    const inventoryItems: any[] = [];
    
    for (const businessId of businessIds) {
      const params = {
        TableName: this.inventoryTable,
        FilterExpression: 'businessId = :businessId AND isActive = :isActive AND currentStock > :minStock',
        ExpressionAttributeValues: {
          ':businessId': businessId,
          ':isActive': true,
          ':minStock': 0
        }
      };

      const result = await this.dynamodb.send(new ScanCommand(params));
      inventoryItems.push(...(result.Items || []));
    }

    return inventoryItems;
  }

  private async getFeaturedInventoryForBusinesses(businessIds: string[]): Promise<any[]> {
    const inventoryItems: any[] = [];
    
    for (const businessId of businessIds) {
      const params = {
        TableName: this.inventoryTable,
        FilterExpression: 'businessId = :businessId AND isActive = :isActive AND featured = :featured AND currentStock > :minStock',
        ExpressionAttributeValues: {
          ':businessId': businessId,
          ':isActive': true,
          ':featured': true,
          ':minStock': 0
        }
      };

      const result = await this.dynamodb.send(new ScanCommand(params));
      inventoryItems.push(...(result.Items || []));
    }

    return inventoryItems;
  }

  private async getFeaturedBusinesses(): Promise<any[]> {
    // For demo, return mock featured businesses
    console.log('ℹ️ Using mock featured business data');
    
    return [
      {
        businessId: 'bus-001',
        businessName: 'Green Valley Cafe',
        category: 'cafe',
        featured: true,
        rating: 4.5
      }
    ];
  }

  private async getStoreProfilesWithInventory(businessIds: string[], inventoryItems: any[]): Promise<CustomerStoreProfile[]> {
    const stores: CustomerStoreProfile[] = [];

    for (const businessId of businessIds) {
      const businessInventory = inventoryItems.filter(item => item.businessId === businessId);
      
      // Create store profile with inventory
      const store: CustomerStoreProfile = {
        businessId,
        businessName: `Business ${businessId}`,
        category: 'general',
        location: {
          address: '123 Demo Street',
          city: 'Demo City',
          state: 'CA'
        },
        description: 'Demo store with inventory',
        features: ['inventory', 'deals'],
        currentInventory: businessInventory.map(item => ({
          itemId: item.itemId,
          name: item.name,
          category: item.category,
          currentStock: item.currentStock,
          salePrice: item.salePrice,
          featured: item.featured || false,
          expiryDate: item.expiryDate,
          isUrgent: this.isItemUrgent(item)
        })),
        availableItemCount: businessInventory.length,
        priceRange: this.calculatePriceRange(businessInventory),
        isOpen: true
      };

      stores.push(store);
    }

    return stores;
  }

  private async convertBusinessesToStoreProfiles(businesses: any[]): Promise<CustomerStoreProfile[]> {
    return businesses.map(business => ({
      businessId: business.businessId,
      businessName: business.businessName,
      category: business.category,
      location: business.location,
      rating: business.rating,
      description: business.description,
      features: ['deals', 'bookings'],
      priceRange: { min: 10, max: 100 },
      isOpen: true
    }));
  }

  private filterByLocation(stores: CustomerStoreProfile[], location: { latitude: number; longitude: number; radiusMiles: number }): CustomerStoreProfile[] {
    return stores
      .map(store => {
        if (store.location.coordinates) {
          const distance = this.calculateDistance(
            location.latitude,
            location.longitude,
            store.location.coordinates.latitude,
            store.location.coordinates.longitude
          );
          
          if (distance <= location.radiusMiles) {
            return { ...store, location: { ...store.location, distance } };
          }
        }
        return null;
      })
      .filter(store => store !== null) as CustomerStoreProfile[];
  }

  private applyFilters(stores: CustomerStoreProfile[], filters: StoreSearchFilters): CustomerStoreProfile[] {
    let filtered = stores;

    if (filters.searchQuery) {
      const query = filters.searchQuery.toLowerCase();
      filtered = filtered.filter(store => 
        store.businessName.toLowerCase().includes(query) ||
        store.description.toLowerCase().includes(query)
      );
    }

    if (filters.featuredOnly) {
      filtered = filtered.filter(store => 
        store.featuredInventory && store.featuredInventory.length > 0
      );
    }

    if (filters.priceRange) {
      filtered = filtered.filter(store => 
        store.priceRange.max >= filters.priceRange!.min &&
        store.priceRange.min <= filters.priceRange!.max
      );
    }

    return filtered;
  }

  private sortStores(stores: CustomerStoreProfile[], sortBy: string): CustomerStoreProfile[] {
    return stores.sort((a, b) => {
      switch (sortBy) {
        case 'distance':
          const distanceA = a.location.distance || Infinity;
          const distanceB = b.location.distance || Infinity;
          return distanceA - distanceB;
        
        case 'rating':
          return (b.rating || 0) - (a.rating || 0);
        
        case 'name':
          return a.businessName.localeCompare(b.businessName);
        
        case 'relevance':
        default:
          // Sort by inventory relevance, then rating
          const relevanceA = (a.availableItemCount || 0) + (a.rating || 0);
          const relevanceB = (b.availableItemCount || 0) + (b.rating || 0);
          return relevanceB - relevanceA;
      }
    });
  }

  private sortStoresByRelevance(stores: CustomerStoreProfile[]): CustomerStoreProfile[] {
    return stores.sort((a, b) => {
      // More matching items first
      if (a.availableItemCount !== b.availableItemCount) {
        return (b.availableItemCount || 0) - (a.availableItemCount || 0);
      }
      
      // Higher rating first
      if (a.rating && b.rating && a.rating !== b.rating) {
        return b.rating - a.rating;
      }
      
      // Closer distance first
      if (a.location.distance && b.location.distance) {
        return a.location.distance - b.location.distance;
      }
      
      return 0;
    });
  }

  private generateFacets(stores: CustomerStoreProfile[]): any {
    const categories = new Set<string>();
    const itemCategories = new Set<string>();
    const features = new Set<string>();
    let minPrice = Infinity;
    let maxPrice = 0;

    stores.forEach(store => {
      categories.add(store.category);
      store.features.forEach(feature => features.add(feature));
      
      if (store.currentInventory) {
        store.currentInventory.forEach(item => {
          itemCategories.add(item.category);
          minPrice = Math.min(minPrice, item.salePrice);
          maxPrice = Math.max(maxPrice, item.salePrice);
        });
      }
      
      minPrice = Math.min(minPrice, store.priceRange.min);
      maxPrice = Math.max(maxPrice, store.priceRange.max);
    });

    return {
      categories: Array.from(categories),
      itemCategories: Array.from(itemCategories),
      priceRanges: { 
        min: minPrice === Infinity ? 0 : minPrice, 
        max: maxPrice 
      },
      featuresAvailable: Array.from(features)
    };
  }

  private getEmptyFacets(): any {
    return {
      categories: [],
      itemCategories: [],
      priceRanges: { min: 0, max: 100 },
      featuresAvailable: []
    };
  }

  private isItemUrgent(item: any): boolean {
    if (!item.expiryDate) return false;
    
    const expiryDate = new Date(item.expiryDate);
    const now = new Date();
    const diffTime = expiryDate.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    return diffDays <= 2;
  }

  private calculatePriceRange(items: any[]): { min: number; max: number } {
    if (items.length === 0) return { min: 0, max: 0 };
    
    const prices = items.map(item => item.salePrice);
    return {
      min: Math.min(...prices),
      max: Math.max(...prices)
    };
  }

  private calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 3959; // Earth's radius in miles
    const dLat = this.toRadians(lat2 - lat1);
    const dLon = this.toRadians(lon2 - lon1);
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(this.toRadians(lat1)) * Math.cos(this.toRadians(lat2)) * 
      Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  }

  private toRadians(degrees: number): number {
    return degrees * (Math.PI/180);
  }
} 