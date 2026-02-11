// API Configuration - using deployed endpoint
const API_BASE_URL = 'https://swicuumbg9.execute-api.us-east-1.amazonaws.com/dev';

// Types for inventory management
export interface InventoryItem {
  itemId: string;
  businessId: string;
  name: string;
  description: string;
  category: 'food' | 'beverage' | 'merchandise' | 'supplement' | 'service' | 'product' | 'equipment';
  costPrice: number;
  salePrice: number;
  currentStock: number;
  reorderLevel: number;
  expiryDate?: string;
  barcode?: string;
  supplier?: string;
  images: string[];
  tags: string[];
  bundleEligible: boolean;
  discountEligible: boolean;
  minMargin: number;
  featured: boolean;
  isActive: boolean;
  views: number;
  salesCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateInventoryRequest {
  name: string;
  description: string;
  category: InventoryItem['category'];
  costPrice: number;
  salePrice: number;
  currentStock: number;
  reorderLevel?: number;
  expiryDate?: string;
  barcode?: string;
  supplier?: string;
  tags?: string[];
  bundleEligible?: boolean;
  discountEligible?: boolean;
  minMargin?: number;
  featured?: boolean;
}

export interface InventoryFilters {
  category?: string;
  isActive?: boolean;
  featured?: boolean;
  bundleEligible?: boolean;
  expiringWithinHours?: number;
  stockBelowReorder?: boolean;
  search?: string;
  tags?: string[];
  limit?: number;
  lastEvaluatedKey?: string;
}

export interface StockUpdateRequest {
  itemId: string;
  quantity: number;
  type: 'sale' | 'restock' | 'adjustment' | 'expired' | 'damaged';
  unitPrice?: number;
  orderId?: string;
  customerId?: string;
  notes?: string;
}

export interface APIResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

class InventoryAPIService {
  private baseURL: string;
  private authToken: string | null = null;

  constructor() {
    this.baseURL = API_BASE_URL;
  }

  /**
   * Set authentication token for API requests
   */
  setAuthToken(token: string) {
    this.authToken = token;
  }

  /**
   * Make authenticated API request
   */
     private async makeRequest<T>(
     endpoint: string,
     options: RequestInit = {}
   ): Promise<APIResponse<T>> {
     try {
       const url = `${this.baseURL}${endpoint}`;
       const headers: Record<string, string> = {
         'Content-Type': 'application/json',
         ...options.headers as Record<string, string>,
       };

       if (this.authToken) {
         headers['Authorization'] = `Bearer ${this.authToken}`;
       }

      console.log(`🔄 API Request: ${options.method || 'GET'} ${endpoint}`);

      const response = await fetch(url, {
        ...options,
        headers,
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      console.log(`✅ API Success: ${endpoint}`);
      
      return {
        success: true,
        data,
      };

    } catch (error) {
      console.log(`ℹ️ API unavailable for ${endpoint}, using fallback:`, (error as Error).message);
      
      // Return fallback data instead of throwing error
      return {
        success: false,
        error: (error as Error).message,
        message: 'Service temporarily unavailable - using local data',
      };
    }
  }

  /**
   * Get inventory items for a business
   */
  async getInventoryItems(
    businessId: string,
    filters: InventoryFilters = {}
  ): Promise<APIResponse<{ items: InventoryItem[]; lastEvaluatedKey?: string }>> {
    
    // For Phase 2 MVP, return mock data while API is being connected
    console.log('ℹ️ Using mock inventory data for development');
    
    const mockItems: InventoryItem[] = [
      {
        itemId: 'inv-001',
        businessId,
        name: 'Premium Coffee Beans',
        description: 'High-quality arabica coffee beans from Colombia',
        category: 'beverage',
        costPrice: 8.50,
        salePrice: 15.99,
        currentStock: 25,
        reorderLevel: 10,
        expiryDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
        supplier: 'Colombian Coffee Co',
        images: [],
        tags: ['coffee', 'premium', 'arabica'],
        bundleEligible: true,
        discountEligible: true,
        minMargin: 25,
        featured: true,
        isActive: true,
        views: 45,
        salesCount: 12,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        itemId: 'inv-002',
        businessId,
        name: 'Chocolate Croissant',
        description: 'Fresh baked chocolate croissant',
        category: 'food',
        costPrice: 1.20,
        salePrice: 3.50,
        currentStock: 8,
        reorderLevel: 15,
        expiryDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
        supplier: 'Local Bakery',
        images: [],
        tags: ['pastry', 'chocolate', 'fresh'],
        bundleEligible: true,
        discountEligible: true,
        minMargin: 30,
        featured: false,
        isActive: true,
        views: 28,
        salesCount: 5,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        itemId: 'inv-003',
        businessId,
        name: 'Protein Powder - Vanilla',
        description: 'Premium whey protein powder, vanilla flavor',
        category: 'supplement',
        costPrice: 22.00,
        salePrice: 45.99,
        currentStock: 3,
        reorderLevel: 5,
        supplier: 'FitLife Supplements',
        images: [],
        tags: ['protein', 'supplement', 'vanilla'],
        bundleEligible: true,
        discountEligible: true,
        minMargin: 35,
        featured: false,
        isActive: true,
        views: 18,
        salesCount: 7,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        itemId: 'inv-004',
        businessId,
        name: 'Yoga Mat - Premium',
        description: 'Non-slip premium yoga mat with carrying strap',
        category: 'equipment',
        costPrice: 15.00,
        salePrice: 29.99,
        currentStock: 12,
        reorderLevel: 8,
        supplier: 'ZenFit Equipment',
        images: [],
        tags: ['yoga', 'fitness', 'premium'],
        bundleEligible: true,
        discountEligible: true,
        minMargin: 40,
        featured: true,
        isActive: true,
        views: 67,
        salesCount: 15,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
    ];

    // Apply filters to mock data
    let filteredItems = mockItems;
    
    if (filters.category) {
      filteredItems = filteredItems.filter(item => item.category === filters.category);
    }
    
    if (filters.isActive !== undefined) {
      filteredItems = filteredItems.filter(item => item.isActive === filters.isActive);
    }
    
    if (filters.featured !== undefined) {
      filteredItems = filteredItems.filter(item => item.featured === filters.featured);
    }
    
    if (filters.stockBelowReorder) {
      filteredItems = filteredItems.filter(item => item.currentStock <= item.reorderLevel);
    }
    
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      filteredItems = filteredItems.filter(item => 
        item.name.toLowerCase().includes(searchLower) ||
        item.description.toLowerCase().includes(searchLower)
      );
    }

         return {
       success: true,
       data: {
         items: filteredItems
       }
     };
  }

  /**
   * Create a new inventory item
   */
  async createInventoryItem(
    businessId: string,
    itemData: CreateInventoryRequest
  ): Promise<APIResponse<InventoryItem>> {
    
    console.log('ℹ️ Creating inventory item (mock):', itemData.name);
    
    // Mock successful creation
         const newItem: InventoryItem = {
       itemId: `inv-${Date.now()}`,
       businessId,
       ...itemData,
       reorderLevel: itemData.reorderLevel || 5,
       images: [],
       tags: itemData.tags || [],
       bundleEligible: itemData.bundleEligible ?? true,
       discountEligible: itemData.discountEligible ?? true,
       minMargin: itemData.minMargin || 20,
       featured: itemData.featured || false,
       isActive: true,
       views: 0,
       salesCount: 0,
       createdAt: new Date().toISOString(),
       updatedAt: new Date().toISOString()
     };

    return {
      success: true,
      data: newItem,
      message: 'Item created successfully'
    };
  }

  /**
   * Update an existing inventory item
   */
  async updateInventoryItem(
    businessId: string,
    itemId: string,
    updates: Partial<CreateInventoryRequest>
  ): Promise<APIResponse<InventoryItem>> {
    
    console.log('ℹ️ Updating inventory item (mock):', itemId);
    
    // Mock the update - in real implementation would call API
    return {
      success: true,
      message: 'Item updated successfully'
    };
  }

  /**
   * Delete an inventory item
   */
  async deleteInventoryItem(
    businessId: string,
    itemId: string
  ): Promise<APIResponse<void>> {
    
    console.log('ℹ️ Deleting inventory item (mock):', itemId);
    
    return {
      success: true,
      message: 'Item deleted successfully'
    };
  }

  /**
   * Update stock levels
   */
  async updateStock(
    businessId: string,
    request: StockUpdateRequest
  ): Promise<APIResponse<void>> {
    
    console.log('ℹ️ Updating stock (mock):', request);
    
    return {
      success: true,
      message: 'Stock updated successfully'
    };
  }

  /**
   * Get items with low stock
   */
  async getLowStockItems(businessId: string): Promise<APIResponse<InventoryItem[]>> {
    const response = await this.getInventoryItems(businessId, { stockBelowReorder: true });
    
    if (response.success && response.data) {
      return {
        success: true,
        data: response.data.items
      };
    }
    
    return response as APIResponse<InventoryItem[]>;
  }

  /**
   * Get items expiring soon
   */
  async getExpiringItems(
    businessId: string, 
    hoursAhead: number = 48
  ): Promise<APIResponse<InventoryItem[]>> {
    
    const response = await this.getInventoryItems(businessId);
    
    if (response.success && response.data) {
      const expiryThreshold = new Date();
      expiryThreshold.setHours(expiryThreshold.getHours() + hoursAhead);
      
      const expiringItems = response.data.items.filter(item => {
        if (!item.expiryDate) return false;
        return new Date(item.expiryDate) <= expiryThreshold;
      });
      
      return {
        success: true,
        data: expiringItems
      };
    }
    
    return response as APIResponse<InventoryItem[]>;
  }

  /**
   * Get inventory analytics
   */
  async getInventoryAnalytics(businessId: string): Promise<APIResponse<any>> {
    console.log('ℹ️ Getting inventory analytics (mock)');
    
    return {
      success: true,
      data: {
        totalItems: 4,
        activeItems: 4,
        totalValue: 2847.48,
        lowStockItems: 1,
        expiringItems: 1,
        avgMargin: 32.5,
        topCategories: [
          { category: 'beverage', count: 1 },
          { category: 'food', count: 1 },
          { category: 'supplement', count: 1 },
          { category: 'equipment', count: 1 }
        ]
      }
    };
  }
}

// Export singleton instance
export const inventoryAPI = new InventoryAPIService();
export default inventoryAPI; 