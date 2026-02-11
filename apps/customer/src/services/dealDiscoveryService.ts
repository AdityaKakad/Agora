import { getCurrentUser, fetchAuthSession } from 'aws-amplify/auth';
import { AGORA_CONFIG } from '../constants/config';

// API Configuration
const API_BASE_URL = AGORA_CONFIG.API_BASE_URL;

// Types for customer deal discovery
export interface CustomerDeal {
  id: string;
  businessId: string;
  title: string;
  description: string;
  dealType: 'percentage' | 'fixed' | 'bogo' | 'package' | 'loyalty' | 'time-based';
  category: 'new-customer' | 'returning' | 'seasonal' | 'flash-sale' | 'group' | 'referral';
  discountValue: number;
  originalPrice?: number;
  finalPrice?: number;
  maxRedemptions?: number;
  currentRedemptions: number;
  startDate?: string;
  endDate?: string;
  terms?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  business: {
    id: string;
    name: string;
    description?: string;
    category: string;
    address: {
      street: string;
      city: string;
      state: string;
      zipCode: string;
      country: string;
    };
    phone: string;
    email?: string;
    website?: string;
  } | null;
}

export interface CustomerDealFilters {
  category?: CustomerDeal['category'];
  dealType?: CustomerDeal['dealType'];
  search?: string;
  maxPrice?: number;
  minDiscount?: number;
  location?: {
    latitude: number;
    longitude: number;
    radius?: number; // in miles
  };
  limit?: number;
  offset?: number;
}

export interface DealDiscoveryResponse {
  success: boolean;
  message: string;
  data?: {
    deals: CustomerDeal[];
    totalCount: number;
    offset: number;
    limit: number;
    hasMore: boolean;
  };
  error?: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
}

// Favorites-related types
export interface CustomerFavorite {
  userId: string;
  dealId: string;
  businessId: string;
  createdAt: string;
}

export interface AddFavoriteRequest {
  dealId: string;
  businessId: string;
}

export interface RemoveFavoriteRequest {
  dealId: string;
}

export interface CustomerFavoritesResponse {
  success: boolean;
  message: string;
  data?: {
    favorites: CustomerDeal[];
    totalCount: number;
  };
  error?: string;
}

export interface FavoriteStatusResponse {
  success: boolean;
  message: string;
  data?: {
    isFavorite: boolean;
    dealId: string;
  };
  error?: string;
}

/**
 * Get authentication headers for API requests
 */
async function getAuthHeaders(): Promise<{ [key: string]: string }> {
  try {
    const session = await fetchAuthSession();
    const idToken = session.tokens?.idToken?.toString();
    
    if (!idToken) {
      throw new Error('No authentication token found');
    }

    return {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${idToken}`,
    };
  } catch (error: any) {
    console.error('Error getting auth headers:', error);
    throw new Error('Authentication required');
  }
}

/**
 * Make authenticated API request
 */
async function makeRequest<T>(
  endpoint: string,
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' = 'GET',
  body?: any
): Promise<ApiResponse<T>> {
  try {
    const headers = await getAuthHeaders();
    
    const config: RequestInit = {
      method,
      headers,
    };
    
    if (body && method !== 'GET') {
      config.body = JSON.stringify(body);
    }

    console.log(`Making ${method} request to: ${API_BASE_URL}${endpoint}`);
    
    const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.message || data.error || `HTTP ${response.status}`);
    }
    
    return data;
  } catch (error: any) {
    console.error(`API request failed for ${endpoint}:`, error);
    return {
      success: false,
      message: 'API request failed',
      error: error.message,
    };
  }
}

/**
 * Deal Discovery Service - Customer-facing API client
 */
export class DealDiscoveryService {
  /**
   * Discover deals from all businesses with optional filters
   */
  static async discoverDeals(filters?: CustomerDealFilters): Promise<DealDiscoveryResponse> {
    const queryParams = new URLSearchParams();
    
    if (filters?.category) {
      queryParams.append('category', filters.category);
    }
    if (filters?.dealType) {
      queryParams.append('dealType', filters.dealType);
    }
    if (filters?.search) {
      queryParams.append('search', filters.search);
    }
    if (filters?.maxPrice) {
      queryParams.append('maxPrice', filters.maxPrice.toString());
    }
    if (filters?.minDiscount) {
      queryParams.append('minDiscount', filters.minDiscount.toString());
    }
    if (filters?.limit) {
      queryParams.append('limit', filters.limit.toString());
    }
    if (filters?.offset) {
      queryParams.append('offset', filters.offset.toString());
    }
    
    // Location parameters
    if (filters?.location) {
      queryParams.append('latitude', filters.location.latitude.toString());
      queryParams.append('longitude', filters.location.longitude.toString());
      if (filters.location.radius) {
        queryParams.append('radius', filters.location.radius.toString());
      }
    }

    const endpoint = `/deals/discover${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
    return makeRequest<DealDiscoveryResponse['data']>(endpoint, 'GET');
  }

  /**
   * Get a single deal by ID
   */
  static async getDeal(dealId: string): Promise<ApiResponse<CustomerDeal>> {
    return makeRequest<CustomerDeal>(`/deals/customer/${dealId}`, 'GET');
  }

  /**
   * Get deals by category
   */
  static async getDealsByCategory(category: CustomerDeal['category'], limit: number = 10): Promise<DealDiscoveryResponse> {
    return this.discoverDeals({ category, limit });
  }

  /**
   * Search deals by text
   */
  static async searchDeals(searchTerm: string, limit: number = 20): Promise<DealDiscoveryResponse> {
    return this.discoverDeals({ search: searchTerm, limit });
  }

  /**
   * Get deals near a location
   */
  static async getDealsNearLocation(
    latitude: number, 
    longitude: number, 
    radius: number = 10, 
    limit: number = 20
  ): Promise<DealDiscoveryResponse> {
    return this.discoverDeals({
      location: { latitude, longitude, radius },
      limit
    });
  }

  /**
   * Get featured deals (most recent active deals)
   */
  static async getFeaturedDeals(limit: number = 10): Promise<DealDiscoveryResponse> {
    return this.discoverDeals({ limit });
  }

  /**
   * Get user's favorite deals
   */
  static async getFavorites(): Promise<CustomerFavoritesResponse> {
    try {
      console.log('🔄 Getting favorites...');
      const headers = await getAuthHeaders();
      console.log('🔐 Auth headers obtained for favorites:', Object.keys(headers));
      
      const response = await fetch(`${API_BASE_URL}/deals/favorites`, {
        method: 'GET',
        headers,
      });

      console.log('📥 Get favorites response status:', response.status, response.statusText);
      const data = await response.json();
      console.log('📥 Get favorites response data:', JSON.stringify(data, null, 2));
      
      if (!response.ok) {
        throw new Error(data.message || 'Failed to get favorites');
      }

      console.log('✅ Favorites retrieved successfully:', data.data?.favorites?.length || 0, 'items');
      return data;
    } catch (error: any) {
      console.error('❌ Error getting favorites:', error);
      return {
        success: false,
        message: error.message || 'Failed to get favorites',
        error: error.message,
      };
    }
  }

  /**
   * Add a deal to favorites
   */
  static async addFavorite(dealId: string, businessId: string): Promise<{ success: boolean; message: string; error?: string }> {
    try {
      console.log('🔄 Adding favorite - dealId:', dealId, 'businessId:', businessId);
      const headers = await getAuthHeaders();
      console.log('🔐 Auth headers obtained:', Object.keys(headers));
      
      const requestBody = { dealId, businessId };
      console.log('📤 Request body:', JSON.stringify(requestBody));
      
      const response = await fetch(`${API_BASE_URL}/deals/favorites`, {
        method: 'POST',
        headers,
        body: JSON.stringify(requestBody),
      });

      console.log('📥 Response status:', response.status, response.statusText);
      const data = await response.json();
      console.log('📥 Response data:', JSON.stringify(data, null, 2));
      
      if (!response.ok) {
        throw new Error(data.message || 'Failed to add favorite');
      }

      console.log('✅ Favorite added successfully');
      return data;
    } catch (error: any) {
      console.error('❌ Error adding favorite:', error);
      return {
        success: false,
        message: error.message || 'Failed to add favorite',
        error: error.message,
      };
    }
  }

  /**
   * Remove a deal from favorites
   */
  static async removeFavorite(dealId: string): Promise<{ success: boolean; message: string; error?: string }> {
    try {
      const headers = await getAuthHeaders();
      
      const response = await fetch(`${API_BASE_URL}/deals/favorites`, {
        method: 'DELETE',
        headers,
        body: JSON.stringify({ dealId }),
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Failed to remove favorite');
      }

      return data;
    } catch (error: any) {
      console.error('Error removing favorite:', error);
      return {
        success: false,
        message: error.message || 'Failed to remove favorite',
        error: error.message,
      };
    }
  }

  /**
   * Check if a deal is favorited
   */
  static async getFavoriteStatus(dealId: string): Promise<FavoriteStatusResponse> {
    try {
      const headers = await getAuthHeaders();
      
      const response = await fetch(`${API_BASE_URL}/deals/favorites/${dealId}`, {
        method: 'GET',
        headers,
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Failed to check favorite status');
      }

      return data;
    } catch (error: any) {
      console.error('❌ Error getting favorite status:', error);
      return {
        success: false,
        message: error.message || 'Failed to get favorite status',
        error: error.message,
      };
    }
  }

  // ============================================================================
  // REDEMPTION METHODS
  // ============================================================================

  static async redeemDeal(dealId: string, businessId: string): Promise<{ success: boolean; message: string; data?: any; error?: string }> {
    try {
      console.log('🎫 Redeeming deal - dealId:', dealId, 'businessId:', businessId);
      const headers = await getAuthHeaders();
      console.log('🔐 Auth headers obtained:', Object.keys(headers));
      
      const requestBody = { dealId, businessId };
      console.log('📤 Redeem request body:', JSON.stringify(requestBody));
      
      const response = await fetch(`${API_BASE_URL}/deals/redemptions`, {
        method: 'POST',
        headers,
        body: JSON.stringify(requestBody),
      });

      console.log('📥 Redeem response status:', response.status, response.statusText);
      const data = await response.json();
      console.log('📥 Redeem response data:', JSON.stringify(data, null, 2));
      
      if (!response.ok) {
        throw new Error(data.message || 'Failed to redeem deal');
      }

      console.log('✅ Deal redeemed successfully');
      return data;
    } catch (error: any) {
      console.error('❌ Error redeeming deal:', error);
      return {
        success: false,
        message: error.message || 'Failed to redeem deal',
        error: error.message,
      };
    }
  }

  static async getRedemptions(): Promise<{ success: boolean; message: string; data?: any; error?: string }> {
    try {
      console.log('📋 Getting user redemptions...');
      const headers = await getAuthHeaders();
      console.log('🔐 Auth headers obtained for redemptions:', Object.keys(headers));
      
      const response = await fetch(`${API_BASE_URL}/deals/redemptions`, {
        method: 'GET',
        headers,
      });

      console.log('📥 Get redemptions response status:', response.status, response.statusText);
      const data = await response.json();
      console.log('📥 Get redemptions response data:', JSON.stringify(data, null, 2));
      
      if (!response.ok) {
        throw new Error(data.message || 'Failed to get redemptions');
      }

      console.log('✅ Redemptions retrieved successfully:', data.data?.redemptions?.length || 0, 'items');
      return data;
    } catch (error: any) {
      console.error('❌ Error getting redemptions:', error);
      return {
        success: false,
        message: error.message || 'Failed to get redemptions',
        error: error.message,
      };
    }
  }
} 