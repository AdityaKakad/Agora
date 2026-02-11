import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { 
  DynamoDBDocumentClient, 
  GetCommand, 
  PutCommand, 
  UpdateCommand, 
  DeleteCommand, 
  QueryCommand, 
  ScanCommand,
  BatchWriteCommand
} from '@aws-sdk/lib-dynamodb';
import { randomUUID } from 'crypto';
import {
  InventoryItem,
  InventoryTransaction,
  DynamicBundle,
  CreateInventoryRequest,
  UpdateInventoryRequest,
  InventoryFilters,
  StockUpdateRequest,
  BulkInventoryImport,
  ImportResult,
  AIInventoryContext,
  InventoryAnalytics
} from '../types/inventory.types';

export class InventoryService {
  private dynamodb: DynamoDBDocumentClient;
  private inventoryTable = 'agora-dev-inventory-items';
  private transactionsTable = 'agora-dev-inventory-transactions';
  private dynamicBundlesTable = 'agora-dev-dynamic-bundles';

  constructor() {
    const client = new DynamoDBClient({
      region: process.env.AWS_REGION || 'us-east-1',
    });
    this.dynamodb = DynamoDBDocumentClient.from(client);
  }

  // ============================================================================
  // INVENTORY ITEM MANAGEMENT
  // ============================================================================

  /**
   * Create a new inventory item
   */
  async addInventoryItem(
    businessId: string, 
    request: CreateInventoryRequest
  ): Promise<InventoryItem> {
    try {
      const itemId = randomUUID();
      const now = new Date().toISOString();

      const inventoryItem: InventoryItem = {
        itemId,
        businessId,
        name: request.name,
        description: request.description,
        category: request.category,
        costPrice: request.costPrice,
        salePrice: request.salePrice,
        currentStock: request.currentStock,
        reorderLevel: request.reorderLevel || 5,
        expiryDate: request.expiryDate,
        shelfLife: request.shelfLife,
        lastRestocked: now,
        barcode: request.barcode,
        supplier: request.supplier,
        images: request.images || [],
        tags: request.tags || [],
        bundleEligible: request.bundleEligible ?? true,
        discountEligible: request.discountEligible ?? true,
        minMargin: request.minMargin || 20,
        maxDiscountPercent: request.maxDiscountPercent || 50,
        featured: request.featured || false,
        displayOrder: 0,
        isActive: true,
        views: 0,
        salesCount: 0,
        createdAt: now,
        updatedAt: now
      };

      await this.dynamodb.send(new PutCommand({
        TableName: this.inventoryTable,
        Item: inventoryItem,
      }));

      console.log(`✅ Created inventory item ${itemId} for business ${businessId}`);
      return inventoryItem;

    } catch (error) {
      console.error('❌ Error creating inventory item:', error);
      throw error;
    }
  }

  /**
   * Update an existing inventory item
   */
  async updateInventoryItem(
    businessId: string,
    itemId: string,
    updates: UpdateInventoryRequest
  ): Promise<InventoryItem> {
    try {
      const now = new Date().toISOString();
      
      // Build update expression dynamically
      let updateExpression = 'SET updatedAt = :updatedAt';
      const expressionAttributeValues: any = {
        ':updatedAt': now
      };
      const expressionAttributeNames: any = {};

      Object.entries(updates).forEach(([key, value]) => {
        if (value !== undefined) {
          const attrName = `#${key}`;
          const attrValue = `:${key}`;
          updateExpression += `, ${attrName} = ${attrValue}`;
          expressionAttributeNames[attrName] = key;
          expressionAttributeValues[attrValue] = value;
        }
      });

      const result = await this.dynamodb.send(new UpdateCommand({
        TableName: this.inventoryTable,
        Key: { businessId, itemId },
        UpdateExpression: updateExpression,
        ExpressionAttributeNames: expressionAttributeNames,
        ExpressionAttributeValues: expressionAttributeValues,
        ReturnValues: 'ALL_NEW'
      }));

      console.log(`✅ Updated inventory item ${itemId}`);
      return result.Attributes as InventoryItem;

    } catch (error) {
      console.error('❌ Error updating inventory item:', error);
      throw error;
    }
  }

  /**
   * Get inventory items for a business with optional filtering
   */
  async getInventoryItems(
    businessId: string, 
    filters: InventoryFilters = {}
  ): Promise<{items: InventoryItem[], lastEvaluatedKey?: string}> {
    try {
      const queryParams: any = {
        TableName: this.inventoryTable,
        KeyConditionExpression: 'businessId = :businessId',
        ExpressionAttributeValues: {
          ':businessId': businessId
        }
      };

      // Add basic filters
      const filterExpressions: string[] = [];
      
      if (filters.category) {
        filterExpressions.push('category = :category');
        queryParams.ExpressionAttributeValues[':category'] = filters.category;
      }
      
      if (filters.isActive !== undefined) {
        filterExpressions.push('isActive = :isActive');
        queryParams.ExpressionAttributeValues[':isActive'] = filters.isActive;
      }
      
      if (filters.featured !== undefined) {
        filterExpressions.push('featured = :featured');
        queryParams.ExpressionAttributeValues[':featured'] = filters.featured;
      }

      if (filterExpressions.length > 0) {
        queryParams.FilterExpression = filterExpressions.join(' AND ');
      }

      if (filters.limit) {
        queryParams.Limit = filters.limit;
      }

      const result = await this.dynamodb.send(new QueryCommand(queryParams));

      return {
        items: result.Items as InventoryItem[],
        lastEvaluatedKey: result.LastEvaluatedKey ? JSON.stringify(result.LastEvaluatedKey) : undefined
      };

    } catch (error) {
      console.error('❌ Error getting inventory items:', error);
      throw error;
    }
  }

  /**
   * Get a single inventory item
   */
  async getInventoryItem(businessId: string, itemId: string): Promise<InventoryItem | null> {
    try {
      const result = await this.dynamodb.send(new GetCommand({
        TableName: this.inventoryTable,
        Key: { businessId, itemId }
      }));

      return result.Item as InventoryItem || null;

    } catch (error) {
      console.error('❌ Error getting inventory item:', error);
      throw error;
    }
  }

  /**
   * Delete an inventory item
   */
  async deleteInventoryItem(businessId: string, itemId: string): Promise<void> {
    try {
      await this.dynamodb.send(new DeleteCommand({
        TableName: this.inventoryTable,
        Key: { businessId, itemId }
      }));

      console.log(`✅ Deleted inventory item ${itemId}`);

    } catch (error) {
      console.error('❌ Error deleting inventory item:', error);
      throw error;
    }
  }

  // ============================================================================
  // STOCK MANAGEMENT
  // ============================================================================

  /**
   * Update stock levels and record transaction
   */
  async updateStock(businessId: string, request: StockUpdateRequest): Promise<void> {
    try {
      const transactionId = randomUUID();
      const now = new Date().toISOString();

      // Create transaction record
      const transaction: InventoryTransaction = {
        transactionId,
        itemId: request.itemId,
        businessId,
        type: request.type,
        quantity: request.quantity,
        unitPrice: request.unitPrice,
        totalValue: (request.unitPrice || 0) * Math.abs(request.quantity),
        orderId: request.orderId,
        customerId: request.customerId,
        notes: request.notes,
        timestamp: now,
        createdBy: '', // TODO: Get from auth context
        ttl: Math.floor(Date.now() / 1000) + (90 * 24 * 60 * 60) // 90 days from now
      };

      // Update stock level in inventory item
      const updateExpression = request.quantity > 0 
        ? 'ADD currentStock :quantity SET lastRestocked = :timestamp, updatedAt = :timestamp'
        : 'ADD currentStock :quantity, salesCount :increment SET lastSold = :timestamp, updatedAt = :timestamp';

      const expressionAttributeValues: any = {
        ':quantity': request.quantity,
        ':timestamp': now
      };

      if (request.quantity < 0) {
        expressionAttributeValues[':increment'] = 1;
      }

      // Execute both operations
      await Promise.all([
        this.dynamodb.send(new PutCommand({
          TableName: this.transactionsTable,
          Item: transaction
        })),
        this.dynamodb.send(new UpdateCommand({
          TableName: this.inventoryTable,
          Key: { businessId, itemId: request.itemId },
          UpdateExpression: updateExpression,
          ExpressionAttributeValues: expressionAttributeValues,
          ConditionExpression: 'attribute_exists(itemId)' // Ensure item exists
        }))
      ]);

      console.log(`✅ Updated stock for item ${request.itemId}: ${request.quantity}`);

    } catch (error) {
      console.error('❌ Error updating stock:', error);
      throw error;
    }
  }

  /**
   * Get items that are expiring soon
   */
  async getExpiringItems(businessId: string, hoursAhead: number = 48): Promise<InventoryItem[]> {
    try {
      const expiryThreshold = new Date();
      expiryThreshold.setHours(expiryThreshold.getHours() + hoursAhead);

      const result = await this.dynamodb.send(new QueryCommand({
        TableName: this.inventoryTable,
        IndexName: 'ExpiryInventoryIndex',
        KeyConditionExpression: 'businessId = :businessId',
        FilterExpression: 'expiryDate <= :threshold AND isActive = :active',
        ExpressionAttributeValues: {
          ':businessId': businessId,
          ':threshold': expiryThreshold.toISOString(),
          ':active': true
        }
      }));

      return result.Items as InventoryItem[];

    } catch (error) {
      console.error('❌ Error getting expiring items:', error);
      throw error;
    }
  }

  /**
   * Get items with stock below reorder level
   */
  async getLowStockItems(businessId: string): Promise<InventoryItem[]> {
    try {
      const result = await this.dynamodb.send(new QueryCommand({
        TableName: this.inventoryTable,
        KeyConditionExpression: 'businessId = :businessId',
        FilterExpression: 'currentStock < reorderLevel AND isActive = :active',
        ExpressionAttributeValues: {
          ':businessId': businessId,
          ':active': true
        }
      }));

      return result.Items as InventoryItem[];

    } catch (error) {
      console.error('❌ Error getting low stock items:', error);
      throw error;
    }
  }

  // ============================================================================
  // AI INTEGRATION
  // ============================================================================

  /**
   * Get comprehensive inventory context for AI agent
   */
  async getInventoryForAI(businessId: string): Promise<AIInventoryContext> {
    try {
      // Get all active inventory items
      const { items: allItems } = await this.getInventoryItems(businessId, { 
        isActive: true, 
        limit: 100 
      });

      // Get expiring items (next 48 hours)
      const expiringItems = await this.getExpiringItems(businessId, 48);

      // Get low stock items
      const lowStockItems = await this.getLowStockItems(businessId);

      // Get featured items
      const featuredItems = allItems.filter(item => item.featured);

      // Get popular items (high sales count)
      const popularItems = allItems
        .filter(item => item.salesCount > 0)
        .sort((a, b) => b.salesCount - a.salesCount)
        .slice(0, 10);

      // Mock overstock items (items with high stock relative to reorder level)
      const overstockItems = allItems.filter(item => item.currentStock > item.reorderLevel * 2);

      const context: AIInventoryContext = {
        businessId,
        availableItems: allItems,
        featuredItems,
        expiringItems,
        overstockItems,
        lowStockItems,
        popularItems,
        recentSales: [], // Would be populated from transaction history
        bundleOpportunities: [] // Would be generated from purchase patterns
      };

      return context;

    } catch (error) {
      console.error('❌ Error getting AI inventory context:', error);
      throw error;
    }
  }

  // ============================================================================
  // ANALYTICS
  // ============================================================================

  /**
   * Generate basic inventory analytics
   */
  async getInventoryAnalytics(businessId: string, period: string = 'month'): Promise<InventoryAnalytics> {
    try {
      const { items } = await this.getInventoryItems(businessId, { isActive: true });
      
      // Basic metrics
      const totalItems = items.length;
      const activeItems = items.filter(item => item.isActive).length;
      const totalValue = items.reduce((sum, item) => sum + (item.currentStock * item.costPrice), 0);

      // Top selling items
      const topSellingItems = items
        .filter(item => item.salesCount > 0)
        .sort((a, b) => b.salesCount - a.salesCount)
        .slice(0, 10)
        .map(item => ({
          itemId: item.itemId,
          itemName: item.name,
          quantitySold: item.salesCount,
          revenue: item.salesCount * item.salePrice
        }));

      // Slow moving items
      const slowMovingItems = items
        .filter(item => item.salesCount === 0)
        .slice(0, 10)
        .map(item => ({
          itemId: item.itemId,
          itemName: item.name,
          daysSinceLastSale: 999,
          currentStock: item.currentStock
        }));

      // Expiry metrics
      const expiringItems = await this.getExpiringItems(businessId, 48);

      const analytics: InventoryAnalytics = {
        businessId,
        period,
        totalItems,
        activeItems,
        totalValue,
        topSellingItems,
        slowMovingItems,
        expiringItems: expiringItems.length,
        expiredValue: 0,
        wasteReduction: 0,
        bundlesCreated: 0,
        bundleConversions: 0,
        bundleRevenue: 0,
        inventoryTurnover: 0,
        profitMargin: 0,
        restockFrequency: 0,
        generatedAt: new Date().toISOString()
      };

      return analytics;

    } catch (error) {
      console.error('❌ Error generating inventory analytics:', error);
      throw error;
    }
  }

  // ============================================================================
  // BULK OPERATIONS
  // ============================================================================

  /**
   * Bulk import inventory items (simplified version)
   */
  async bulkImportInventory(
    businessId: string, 
    items: BulkInventoryImport[]
  ): Promise<ImportResult> {
    try {
      const result: ImportResult = {
        success: true,
        totalItems: items.length,
        importedItems: 0,
        failedItems: 0,
        errors: [],
        importedItemIds: []
      };

      // Process items one by one (simplified - in production would use batch operations)
      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        
        try {
          const createRequest: CreateInventoryRequest = {
            name: item.name,
            description: item.description,
            category: item.category as InventoryItem['category'],
            costPrice: item.costPrice,
            salePrice: item.salePrice,
            currentStock: item.currentStock,
            reorderLevel: item.reorderLevel,
            expiryDate: item.expiryDate,
            barcode: item.barcode,
            supplier: item.supplier,
            tags: item.tags
          };

          const inventoryItem = await this.addInventoryItem(businessId, createRequest);
          result.importedItems++;
          result.importedItemIds.push(inventoryItem.itemId);

        } catch (error) {
          result.failedItems++;
          result.errors.push({
            row: i + 1,
            error: error instanceof Error ? error.message : 'Unknown error'
          });
        }
      }

      result.success = result.failedItems === 0;
      console.log(`✅ Bulk import completed: ${result.importedItems}/${result.totalItems} items imported`);
      return result;

    } catch (error) {
      console.error('❌ Error in bulk import:', error);
      throw error;
    }
  }
} 