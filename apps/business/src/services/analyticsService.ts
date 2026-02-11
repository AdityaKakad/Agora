// Analytics Service - Real Backend Integration for Business App
// Connects to the analytics service deployed on AWS Lambda

import AsyncStorage from '@react-native-async-storage/async-storage';

const API_BASE_URL = 'https://swicuumbg9.execute-api.us-east-1.amazonaws.com/dev';

// ============================================================================
// TYPES (matching backend analytics types)
// ============================================================================

export interface BusinessOverview {
  totalRevenue: number;
  totalBookings: number;
  totalDeals: number;
  totalCustomers: number;
  averageRating: number;
  repeatCustomerRate: number;
  growthRate: number;
}

export interface DealAnalytics {
  totalDeals: number;
  activeDeals: number;
  inactiveDeals: number;
  totalRedemptions: number;
  avgRedemptions: number;
  redemptionRate: number;
  revenueFromDeals: number;
  avgDealValue: number;
}

export interface BookingAnalytics {
  totalBookings: number;
  confirmedBookings: number;
  pendingBookings: number;
  cancelledBookings: number;
  completedBookings: number;
  noShowBookings: number;
  confirmationRate: number;
  cancellationRate: number;
  noShowRate: number;
  revenueFromBookings: number;
  avgBookingValue: number;
  utilizationRate: number;
}

export interface AIAgentAnalytics {
  totalConversations: number;
  activeNegotiations: number;
  completedNegotiations: number;
  successfulNegotiations: number;
  failedNegotiations: number;
  conversionRate: number;
  avgNegotiationDuration: number;
  avgResponseTime: number;
  interventionRequests: number;
  interventionRate: number;
  totalRevenue: number;
  avgDealValue: number;
  avgDiscount: number;
  aiPerformanceScore: number;
}

export interface BusinessAnalytics {
  businessId: string;
  overview: BusinessOverview;
  deals: DealAnalytics;
  bookings: BookingAnalytics;
  aiAgent: AIAgentAnalytics;
  generatedAt: string;
}

export interface AnalyticsResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
  generatedAt: string;
  cacheExpiresAt?: string;
}

// ============================================================================
// ANALYTICS SERVICE CLIENT
// ============================================================================

export class AnalyticsService {
  
  /**
   * Get authentication headers for API requests
   */
  private static async getAuthHeaders(): Promise<Record<string, string>> {
    try {
      const authData = await AsyncStorage.getItem('authData');
      
      if (authData) {
        const parsed = JSON.parse(authData);
        const idToken = parsed.idToken || parsed.AccessToken || parsed.accessToken;
        
        if (idToken) {
          return {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${idToken}`,
          };
        }
      }

      throw new Error('Authentication required');
    } catch (error) {
      console.error('Error getting auth headers:', error);
      throw new Error('Authentication required');
    }
  }

  /**
   * Get comprehensive business analytics
   */
  static async getBusinessAnalytics(
    businessId: string,
    timeFrame?: {
      startDate?: string;
      endDate?: string;
      period?: 'day' | 'week' | 'month' | 'quarter' | 'year';
    }
  ): Promise<AnalyticsResponse<BusinessAnalytics>> {
    try {
      console.log('📊 Getting business analytics for:', businessId);

      const headers = await this.getAuthHeaders();
      
      // Build query parameters
      const queryParams = new URLSearchParams();
      if (timeFrame?.startDate) queryParams.append('startDate', timeFrame.startDate);
      if (timeFrame?.endDate) queryParams.append('endDate', timeFrame.endDate);
      if (timeFrame?.period) queryParams.append('period', timeFrame.period);

      const url = `${API_BASE_URL}/analytics/business/${businessId}${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
      
      const response = await fetch(url, {
        method: 'GET',
        headers,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || `HTTP ${response.status}: ${response.statusText}`);
      }

      const result = await response.json();
      console.log('✅ Business analytics loaded successfully');
      
      return result;

    } catch (error: any) {
      console.log('ℹ️ Business analytics not available, using fallback data:', error.message);
      
      // Return fallback analytics if API fails
      return {
        success: false,
        message: 'Failed to load analytics - using fallback data',
        error: error.message,
        data: this.getFallbackAnalytics(businessId),
        generatedAt: new Date().toISOString()
      };
    }
  }

  /**
   * Get quick stats for dashboard (optimized for speed)
   */
  static async getQuickStats(
    businessId: string,
    date?: string
  ): Promise<AnalyticsResponse<BusinessOverview>> {
    try {
      console.log('⚡ Getting quick stats for:', businessId);

      const headers = await this.getAuthHeaders();
      
      const url = `${API_BASE_URL}/analytics/quick-stats/${businessId}${date ? `?date=${date}` : ''}`;
      
      const response = await fetch(url, {
        method: 'GET',
        headers,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || `HTTP ${response.status}: ${response.statusText}`);
      }

      const result = await response.json();
      console.log('✅ Quick stats loaded successfully');
      
      return result;

    } catch (error: any) {
      console.error('❌ Error getting quick stats:', error);
      
      // Return fallback stats if API fails
      return {
        success: false,
        message: 'Failed to load quick stats - using fallback data',
        error: error.message,
        data: this.getFallbackOverview(),
        generatedAt: new Date().toISOString()
      };
    }
  }

  /**
   * Test analytics service connectivity
   */
  static async testConnection(): Promise<AnalyticsResponse> {
    try {
      const response = await fetch(`${API_BASE_URL}/analytics/health`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const result = await response.json();
      console.log('✅ Analytics service health check passed');
      
      return result;

    } catch (error: any) {
      console.error('❌ Analytics service health check failed:', error);
      
      return {
        success: false,
        message: 'Analytics service health check failed',
        error: error.message,
        generatedAt: new Date().toISOString()
      };
    }
  }

  // ============================================================================
  // FALLBACK DATA (for when API is unavailable)
  // ============================================================================

  private static getFallbackAnalytics(businessId: string): BusinessAnalytics {
    return {
      businessId,
      overview: this.getFallbackOverview(),
      deals: {
        totalDeals: 23,
        activeDeals: 8,
        inactiveDeals: 15,
        totalRedemptions: 156,
        avgRedemptions: 6.8,
        redemptionRate: 75.2,
        revenueFromDeals: 8450,
        avgDealValue: 54.17
      },
      bookings: {
        totalBookings: 284,
        confirmedBookings: 241,
        pendingBookings: 12,
        cancelledBookings: 19,
        completedBookings: 210,
        noShowBookings: 8,
        confirmationRate: 84.9,
        cancellationRate: 6.7,
        noShowRate: 3.3,
        revenueFromBookings: 15670,
        avgBookingValue: 55.17,
        utilizationRate: 78.5
      },
      aiAgent: {
        totalConversations: 145,
        activeNegotiations: 12,
        completedNegotiations: 133,
        successfulNegotiations: 89,
        failedNegotiations: 44,
        conversionRate: 66.9,
        avgNegotiationDuration: 3.8,
        avgResponseTime: 1.2,
        interventionRequests: 8,
        interventionRate: 5.5,
        totalRevenue: 4850,
        avgDealValue: 54.49,
        avgDiscount: 12.5,
        aiPerformanceScore: 85
      },
      generatedAt: new Date().toISOString()
    };
  }

  private static getFallbackOverview(): BusinessOverview {
    return {
      totalRevenue: 28970,
      totalBookings: 284,
      totalDeals: 23,
      totalCustomers: 156,
      averageRating: 4.6,
      repeatCustomerRate: 67.8,
      growthRate: 15.2
    };
  }
} 