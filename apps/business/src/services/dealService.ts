import { getCurrentUser, fetchAuthSession } from 'aws-amplify/auth';

// API Configuration
const API_BASE_URL = 'https://swicuumbg9.execute-api.us-east-1.amazonaws.com/dev';

// Types matching backend
export interface Deal {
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
}

export interface CreateDealRequest {
  title: string;
  description: string;
  dealType: Deal['dealType'];
  category: Deal['category'];
  discountValue: number;
  originalPrice?: number;
  finalPrice?: number;
  maxRedemptions?: number;
  startDate?: string;
  endDate?: string;
  terms?: string;
  isActive?: boolean;
}

export interface DealStats {
  total: number;
  active: number;
  inactive: number;
  totalRedemptions: number;
  avgRedemptions: number;
}

export interface DealFilters {
  isActive?: boolean;
  category?: Deal['category'];
  dealType?: Deal['dealType'];
  search?: string;
}

export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
}

/**
 * Handle authentication errors and guide user recovery
 */
async function handleAuthenticationError(error: any): Promise<void> {
  console.log('🔧 Handling authentication error:', error.message);
  
  try {
    // Import auth store dynamically to avoid circular dependencies
    const { useAuthStore } = await import('../stores/authStore');
    const authState = useAuthStore.getState();
    
    // Clear any stale authentication state
    console.log('🧹 Clearing stale authentication state...');
    await authState.checkAuthStatus();
    
    // Check if user is still authenticated after refresh
    if (!authState.isAuthenticated) {
      console.log('⚠️ User is not authenticated, clearing all auth data');
      authState.clearAuth();
    }
  } catch (storeError) {
    console.error('❌ Error handling authentication error:', storeError);
  }
}

/**
 * Get authenticated headers with Cognito JWT token
 * Enhanced with retry logic and better error handling
 */
async function getAuthHeaders(): Promise<Record<string, string>> {
  try {
    console.log('🔐 Getting authentication session...');
    console.log('🔐 Starting auth header generation process');
    
    // First attempt: try to get current user and session
    let session;
    let retryCount = 0;
    const maxRetries = 2;
    
    while (retryCount <= maxRetries) {
      try {
        // Check if user is authenticated
        const user = await getCurrentUser();
        console.log('✅ User is authenticated:', {
          userId: user.userId,
          username: user.username,
          signInDetails: user.signInDetails,
        });
        
        // Get the session with tokens
        console.log('🔐 Fetching auth session...');
        session = await fetchAuthSession({ forceRefresh: retryCount > 0 });
        console.log('📋 Session info:', {
          tokens: !!session.tokens,
          idToken: !!session.tokens?.idToken,
          accessToken: !!session.tokens?.accessToken,
          identityId: session.identityId,
          userSub: session.userSub,
        });
        
        // If we got a valid session, break out of retry loop
        if (session.tokens?.idToken) {
          break;
        }
        
        console.log('⚠️ No tokens in session, retrying with refresh...');
        retryCount++;
        
      } catch (userError: any) {
        console.error(`❌ Authentication attempt ${retryCount + 1} failed:`, userError);
        
        if (retryCount === maxRetries) {
          // On final attempt, check if we can use the auth store to recover
          const { useAuthStore } = await import('../stores/authStore');
          const authState = useAuthStore.getState();
          
          console.log('🔍 Checking auth store state:', {
            isAuthenticated: authState.isAuthenticated,
            hasUser: !!authState.user,
            hasIdToken: !!authState.idToken,
          });
          
          if (authState.isAuthenticated && authState.idToken) {
            console.log('💾 Using stored authentication token...');
            return {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${authState.idToken}`,
            };
          }
          
          // If all recovery attempts fail, clear auth state and throw error
          console.error('🚨 All authentication recovery attempts failed');
          await authState.checkAuthStatus(); // Refresh auth state
          
          throw new Error('Authentication session expired. Please login again.');
        }
        
        retryCount++;
        console.log(`🔄 Retrying authentication (attempt ${retryCount + 1}/${maxRetries + 1})...`);
        
        // Wait a bit before retrying
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
    }
    
    if (!session?.tokens?.idToken) {
      console.error('❌ No valid authentication session found after retries');
      throw new Error('No authentication token found. Please login again.');
    }
    
    const idToken = session.tokens.idToken.toString();
    const accessToken = session.tokens.accessToken?.toString();
    
    console.log('🎫 Token details:', {
      idTokenLength: idToken.length,
      accessTokenLength: accessToken ? accessToken.length : 0,
      idTokenPrefix: idToken.substring(0, 50) + '...',
      accessTokenPrefix: accessToken ? accessToken.substring(0, 50) + '...' : 'none',
    });
    
    const headers = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${idToken}`,
    };
    
    console.log('🎫 Headers prepared successfully');
    return headers;
    
  } catch (error: any) {
    console.error('❌ Error getting auth headers:', error);
    console.error('❌ Error details:', {
      name: error.name,
      message: error.message,
      stack: error.stack,
    });
    
    // Provide helpful error message based on error type
    if (error.name === 'UserUnAuthenticatedException') {
      throw new Error('Your session has expired. Please logout and login again.');
    }
    
    throw new Error(error.message || 'Authentication required. Please login again.');
  }
}

/**
 * Make authenticated API request
 * Enhanced with better authentication error handling
 */
async function makeRequest<T>(
  endpoint: string,
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH' = 'GET',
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

    console.log(`📡 Making ${method} request to ${endpoint}`);
    const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error(`❌ API Error (${response.status}):`, errorText);
      
      // Handle specific HTTP status codes
      if (response.status === 401) {
        console.log('🔐 Authentication error from API, triggering auth recovery...');
        await handleAuthenticationError(new Error('API returned 401 Unauthorized'));
        throw new Error('Authentication failed. Please logout and login again.');
      }
      
      if (response.status === 403) {
        throw new Error('Access denied. Please check your permissions.');
      }
      
      throw new Error(`API Error: ${response.status} - ${response.statusText}`);
    }

    const result = await response.json();
    console.log('✅ API Response received successfully');
    return result;
    
  } catch (error: any) {
    console.error('❌ Request failed:', error);
    
    // Handle authentication-specific errors
    if (error.message && (
      error.message.includes('authentication') || 
      error.message.includes('session expired') ||
      error.message.includes('User not authenticated')
    )) {
      await handleAuthenticationError(error);
    }
    
    return {
      success: false,
      message: error.message || 'Request failed',
      error: error.message,
    };
  }
}

/**
 * Deals Service - Backend Integration
 */
export class DealService {
  /**
   * Get all deals with optional filters
   */
  static async getDeals(filters?: DealFilters): Promise<ApiResponse<{ deals: Deal[]; stats: DealStats }>> {
    const queryParams = new URLSearchParams();
    
    if (filters?.isActive !== undefined) {
      queryParams.append('isActive', filters.isActive.toString());
    }
    if (filters?.category) {
      queryParams.append('category', filters.category);
    }
    if (filters?.dealType) {
      queryParams.append('dealType', filters.dealType);
    }
    if (filters?.search) {
      queryParams.append('search', filters.search);
    }

    const endpoint = `/deals${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
    return makeRequest<{ deals: Deal[]; stats: DealStats }>(endpoint, 'GET');
  }

  /**
   * Get a single deal by ID
   */
  static async getDeal(dealId: string): Promise<ApiResponse<Deal>> {
    return makeRequest<Deal>(`/deals/${dealId}`, 'GET');
  }

  /**
   * Create a new deal
   */
  static async createDeal(dealData: CreateDealRequest): Promise<ApiResponse<Deal>> {
    return makeRequest<Deal>('/deals', 'POST', dealData);
  }

  /**
   * Update an existing deal
   */
  static async updateDeal(dealId: string, dealData: Partial<CreateDealRequest>): Promise<ApiResponse<Deal>> {
    return makeRequest<Deal>(`/deals/${dealId}`, 'PUT', dealData);
  }

  /**
   * Delete a deal
   */
  static async deleteDeal(dealId: string): Promise<ApiResponse<{ deletedId: string }>> {
    return makeRequest<{ deletedId: string }>(`/deals/${dealId}`, 'DELETE');
  }

  /**
   * Toggle deal active status
   */
  static async toggleDealStatus(dealId: string): Promise<ApiResponse<Deal>> {
    return makeRequest<Deal>(`/deals/${dealId}/toggle`, 'PATCH');
  }

  /**
   * Health check for the deals service
   */
  static async healthCheck(): Promise<ApiResponse> {
    return makeRequest('/deals/health', 'GET');
  }

  /**
   * Test authentication - debug method
   */
  static async testAuth(): Promise<ApiResponse> {
    try {
      console.log('🧪 Testing authentication...');
      
      // Test getting auth headers
      const headers = await getAuthHeaders();
      console.log('✅ Auth headers obtained successfully');
      
      // Test a simple API call
      const response = await fetch(`${API_BASE_URL}/deals/health`, {
        method: 'GET',
        headers,
      });
      
      console.log('📡 API Response status:', response.status);
      const result = await response.json();
      console.log('📡 API Response body:', result);
      
      return {
        success: true,
        message: 'Authentication test successful',
        data: result,
      };
    } catch (error: any) {
      console.error('❌ Authentication test failed:', error);
      return {
        success: false,
        message: 'Authentication test failed',
        error: error.message,
      };
    }
  }

  /**
   * Refresh authentication session - utility method for users experiencing auth issues
   */
  static async refreshAuthentication(): Promise<ApiResponse> {
    try {
      console.log('🔄 Refreshing authentication session...');
      
      // Import auth store dynamically
      const { useAuthStore } = await import('../stores/authStore');
      const authState = useAuthStore.getState();
      
      // Force refresh authentication status
      await authState.checkAuthStatus();
      
      // Try to refresh tokens
      const refreshResult = await authState.refreshTokens();
      
      if (refreshResult) {
        console.log('✅ Authentication refresh successful');
        return {
          success: true,
          message: 'Authentication refreshed successfully. Please try your action again.',
        };
      } else {
        console.log('⚠️ Authentication refresh failed, user needs to login again');
        return {
          success: false,
          message: 'Authentication refresh failed. Please logout and login again.',
          error: 'REFRESH_FAILED',
        };
      }
    } catch (error: any) {
      console.error('❌ Authentication refresh error:', error);
      return {
        success: false,
        message: 'Authentication refresh failed. Please logout and login again.',
        error: error.message,
      };
    }
  }

  /**
   * Debug method to help diagnose why deals aren't showing up
   */
  static async debugDealsIssue(): Promise<ApiResponse> {
    try {
      console.log('🔍 === DEBUGGING DEALS ISSUE ===');
      
      // Import auth store dynamically
      const { useAuthStore } = await import('../stores/authStore');
      const authState = useAuthStore.getState();
      
      // 1. Check authentication state
      console.log('🔍 Step 1: Authentication State');
      const authInfo = {
        isAuthenticated: authState.isAuthenticated,
        hasUser: !!authState.user,
        userEmail: authState.user?.email,
        businessId: authState.user?.businessId,
        businessName: authState.user?.businessName,
        hasIdToken: !!authState.idToken,
        hasAccessToken: !!authState.accessToken,
      };
      console.log('📋 Auth Info:', authInfo);
      
      // 2. Test authentication headers
      console.log('🔍 Step 2: Testing Authentication Headers');
      try {
        const headers = await getAuthHeaders();
        console.log('✅ Auth headers obtained successfully');
        console.log('📋 Headers preview:', {
          hasContentType: !!headers['Content-Type'],
          hasAuthorization: !!headers['Authorization'],
          authHeaderLength: headers['Authorization']?.length || 0,
        });
      } catch (authError: any) {
        console.error('❌ Failed to get auth headers:', authError.message);
        return {
          success: false,
          message: `Authentication headers failed: ${authError.message}`,
          error: 'AUTH_HEADERS_FAILED',
          data: { authInfo },
        };
      }
      
      // 3. Test API connectivity
      console.log('🔍 Step 3: Testing API Connectivity');
      try {
        const healthResponse = await fetch(`${API_BASE_URL}/deals/health`, {
          method: 'GET',
          headers: await getAuthHeaders(),
        });
        
        console.log('📡 Health check response status:', healthResponse.status);
        const healthData = await healthResponse.json();
        console.log('📡 Health check data:', healthData);
        
        if (!healthResponse.ok) {
          return {
            success: false,
            message: `API health check failed: ${healthResponse.status}`,
            error: 'API_HEALTH_FAILED',
            data: { authInfo, healthStatus: healthResponse.status, healthData },
          };
        }
      } catch (healthError: any) {
        console.error('❌ API health check failed:', healthError);
        return {
          success: false,
          message: `API connectivity failed: ${healthError.message}`,
          error: 'API_CONNECTIVITY_FAILED',
          data: { authInfo },
        };
      }
      
      // 4. Test deals endpoint
      console.log('🔍 Step 4: Testing Deals Endpoint');
      try {
        const dealsResponse = await fetch(`${API_BASE_URL}/deals`, {
          method: 'GET',
          headers: await getAuthHeaders(),
        });
        
        console.log('📡 Deals response status:', dealsResponse.status);
        const dealsText = await dealsResponse.text();
        console.log('📡 Raw deals response:', dealsText);
        
        let dealsData;
        try {
          dealsData = JSON.parse(dealsText);
          console.log('📋 Parsed deals data:', dealsData);
        } catch (parseError) {
          console.error('❌ Failed to parse deals response as JSON');
          return {
            success: false,
            message: 'Deals API returned invalid JSON',
            error: 'INVALID_JSON_RESPONSE',
            data: { authInfo, dealsStatus: dealsResponse.status, dealsText },
          };
        }
        
        if (!dealsResponse.ok) {
          return {
            success: false,
            message: `Deals API failed: ${dealsResponse.status} - ${dealsData?.message || 'Unknown error'}`,
            error: 'DEALS_API_FAILED',
            data: { authInfo, dealsStatus: dealsResponse.status, dealsData },
          };
        }
        
        // 5. Analyze deals data
        console.log('🔍 Step 5: Analyzing Deals Data');
        const analysis = {
          success: dealsData?.success,
          hasData: !!dealsData?.data,
          dealsCount: dealsData?.data?.deals?.length || 0,
          deals: dealsData?.data?.deals || [],
          stats: dealsData?.data?.stats || null,
          businessIdInDeals: dealsData?.data?.deals?.[0]?.businessId || 'no deals',
          expectedBusinessId: authState.user?.businessId,
        };
        console.log('📊 Deals Analysis:', analysis);
        
        return {
          success: true,
          message: `Debug complete. Found ${analysis.dealsCount} deals.`,
          data: {
            authInfo,
            analysis,
            fullResponse: dealsData,
          },
        };
        
      } catch (dealsError: any) {
        console.error('❌ Deals endpoint test failed:', dealsError);
        return {
          success: false,
          message: `Deals endpoint failed: ${dealsError.message}`,
          error: 'DEALS_ENDPOINT_FAILED',
          data: { authInfo },
        };
      }
      
    } catch (error: any) {
      console.error('❌ Debug process failed:', error);
      return {
        success: false,
        message: `Debug failed: ${error.message}`,
        error: 'DEBUG_FAILED',
      };
    }
  }
}

// Export default service instance
export default DealService; 