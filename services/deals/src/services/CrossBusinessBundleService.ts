import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, QueryCommand, PutCommand, GetCommand, UpdateCommand, ScanCommand } from '@aws-sdk/lib-dynamodb';
import {
  CrossBusinessBundle,
  CrossBusinessBundleRequest,
  Partnership,
  RevenueShareTransaction,
  CrossBusinessBundleNegotiationContext
} from '../types/partnership.types';

export class CrossBusinessBundleService {
  private dynamodb: DynamoDBDocumentClient;
  private crossBundlesTable = 'agora-dev-cross-business-bundles';
  private partnershipsTable = 'agora-dev-partnerships';
  private revenueTransactionsTable = 'agora-dev-revenue-share-transactions';
  private dealsTable = 'agora-dev-deals';

  constructor() {
    const client = new DynamoDBClient({
      region: process.env.AWS_REGION || 'us-east-1',
    });
    this.dynamodb = DynamoDBDocumentClient.from(client);
  }

  // CROSS-BUSINESS BUNDLE CREATION

  /**
   * Create a new cross-business bundle proposal
   */
  async createCrossBusinessBundle(
    partnershipId: string,
    createdByBusinessId: string,
    bundleRequest: CrossBusinessBundleRequest
  ): Promise<CrossBusinessBundle> {
    try {
      // Verify partnership exists and is active
      const partnership = await this.getPartnership(partnershipId);
      if (!partnership || partnership.status !== 'active') {
        throw new Error('Partnership not found or inactive');
      }

      // Verify the creating business is part of the partnership
      if (partnership.businessId1 !== createdByBusinessId && partnership.businessId2 !== createdByBusinessId) {
        throw new Error('Business not part of this partnership');
      }

      // Calculate pricing and revenue splits
      const pricing = this.calculateBundlePricing(bundleRequest.components);
      const revenueShares = this.calculateRevenueShares(bundleRequest.components, partnership);

      const bundle: CrossBusinessBundle = {
        bundleId: this.generateId(),
        partnershipId,
        name: bundleRequest.bundleName,
        description: bundleRequest.description,
        status: 'draft',
        components: bundleRequest.components.map((component, index) => ({
          businessId: index === 0 ? createdByBusinessId : bundleRequest.partnerBusinessId,
          businessName: index === 0 ? partnership.businessName1 : partnership.businessName2,
          serviceId: component.serviceId,
          serviceName: `Service ${component.serviceId}`, // Would be fetched from deals table
          originalPrice: component.originalPrice,
          bundlePrice: component.proposedBundlePrice,
          commission: revenueShares[index].commission,
          restrictions: component.restrictions
        })),
        pricing,
        targeting: {
          customerSegments: bundleRequest.targetCustomerSegments,
          bookingWindow: {
            advanceBooking: 1, // Default 1 day advance booking
            expiryDays: bundleRequest.validityPeriod
          }
        },
        aiOptimization: {
          enabled: true,
          priceFlexibility: 10, // 10% price adjustment allowed
          demandPrediction: await this.predictBundleDemand(bundleRequest),
          suggestedImprovements: []
        },
        performance: {
          views: 0,
          purchases: 0,
          conversionRate: 0,
          revenue: 0,
          customerRating: 0
        },
        approval: {
          business1Approved: createdByBusinessId === partnership.businessId1,
          business2Approved: createdByBusinessId === partnership.businessId2,
          approvedBy: {
            [createdByBusinessId === partnership.businessId1 ? 'business1UserId' : 'business2UserId']: createdByBusinessId
          }
        },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        expiresAt: new Date(Date.now() + bundleRequest.validityPeriod * 24 * 60 * 60 * 1000).toISOString()
      };

      await this.dynamodb.send(new PutCommand({
        TableName: this.crossBundlesTable,
        Item: bundle
      }));

      return bundle;
    } catch (error) {
      console.error('Error creating cross-business bundle:', error);
      throw error;
    }
  }

  /**
   * Approve or reject a cross-business bundle
   */
  async approveBundleProposal(
    bundleId: string,
    partnershipId: string,
    approvingBusinessId: string,
    decision: 'approve' | 'reject',
    comments?: string
  ): Promise<CrossBusinessBundle> {
    try {
      // Get the bundle
      const bundle = await this.getCrossBusinessBundle(bundleId, partnershipId);
      if (!bundle) {
        throw new Error('Bundle not found');
      }

      // Verify business is part of the partnership
      const partnership = await this.getPartnership(partnershipId);
      if (!partnership) {
        throw new Error('Partnership not found');
      }

      const isBusinessOne = partnership.businessId1 === approvingBusinessId;
      const isBusinessTwo = partnership.businessId2 === approvingBusinessId;
      
      if (!isBusinessOne && !isBusinessTwo) {
        throw new Error('Business not authorized to approve this bundle');
      }

      if (decision === 'reject') {
        // Mark bundle as inactive
        await this.dynamodb.send(new UpdateCommand({
          TableName: this.crossBundlesTable,
          Key: { partnershipId, bundleId },
          UpdateExpression: 'SET #status = :status, updatedAt = :updatedAt',
          ExpressionAttributeNames: {
            '#status': 'status'
          },
          ExpressionAttributeValues: {
            ':status': 'inactive',
            ':updatedAt': new Date().toISOString()
          }
        }));

        bundle.status = 'inactive';
        return bundle;
      }

      // Handle approval
      const approvalField = isBusinessOne ? 'business1Approved' : 'business2Approved';
      const userIdField = isBusinessOne ? 'business1UserId' : 'business2UserId';

      let updateExpression = `SET approval.${approvalField} = :approved, approval.approvedBy.${userIdField} = :userId, updatedAt = :updatedAt`;
      const updateValues: any = {
        ':approved': true,
        ':userId': approvingBusinessId,
        ':updatedAt': new Date().toISOString()
      };

      // Check if both businesses have approved
      const otherBusinessApproved = isBusinessOne ? bundle.approval.business2Approved : bundle.approval.business1Approved;
      
      if (otherBusinessApproved) {
        // Both approved - activate the bundle
        updateExpression += ', #status = :status, approval.approvedAt = :approvedAt';
        updateValues[':status'] = 'active';
        updateValues[':approvedAt'] = new Date().toISOString();
      }

      await this.dynamodb.send(new UpdateCommand({
        TableName: this.crossBundlesTable,
        Key: { partnershipId, bundleId },
        UpdateExpression: updateExpression,
        ExpressionAttributeNames: {
          '#status': 'status'
        },
        ExpressionAttributeValues: updateValues
      }));

      // Return updated bundle
      const updatedBundle = await this.getCrossBusinessBundle(bundleId, partnershipId);
      if (!updatedBundle) {
        throw new Error('Failed to retrieve updated bundle');
      }
      return updatedBundle;
    } catch (error) {
      console.error('Error approving bundle proposal:', error);
      throw error;
    }
  }

  // BUNDLE MANAGEMENT

  /**
   * Get cross-business bundles for a partnership
   */
  async getCrossBusinessBundles(
    partnershipId: string,
    status?: CrossBusinessBundle['status']
  ): Promise<CrossBusinessBundle[]> {
    try {
      const params: any = {
        TableName: this.crossBundlesTable,
        KeyConditionExpression: 'partnershipId = :partnershipId',
        ExpressionAttributeValues: {
          ':partnershipId': partnershipId
        }
      };

      if (status) {
        params.FilterExpression = '#status = :status';
        params.ExpressionAttributeNames = { '#status': 'status' };
        params.ExpressionAttributeValues![':status'] = status;
      }

      const result = await this.dynamodb.send(new QueryCommand(params));
      return result.Items as CrossBusinessBundle[];
    } catch (error) {
      console.error('Error getting cross-business bundles:', error);
      throw error;
    }
  }

  /**
   * Get bundles for a specific business (across all partnerships)
   */
  async getBundlesForBusiness(
    businessId: string,
    status?: CrossBusinessBundle['status']
  ): Promise<CrossBusinessBundle[]> {
    try {
      const params: any = {
        TableName: this.crossBundlesTable,
        IndexName: 'BusinessBundlesIndex',
        KeyConditionExpression: 'businessId1 = :businessId',
        ExpressionAttributeValues: {
          ':businessId': businessId
        }
      };

      if (status) {
        params.KeyConditionExpression += ' AND #status = :status';
        params.ExpressionAttributeNames = { '#status': 'status' };
        params.ExpressionAttributeValues![':status'] = status;
      }

      const result = await this.dynamodb.send(new QueryCommand(params));
      return result.Items as CrossBusinessBundle[];
    } catch (error) {
      console.error('Error getting bundles for business:', error);
      throw error;
    }
  }

  // AI BUNDLE OPTIMIZATION

  /**
   * Get AI-powered bundle suggestions for negotiations
   */
  async getAIBundleSuggestions(
    context: CrossBusinessBundleNegotiationContext
  ): Promise<CrossBusinessBundle[]> {
    try {
      // Find bundles within customer budget and location
      const suggestedBundles = [];

      for (const partnership of context.availablePartnerships) {
        const bundles = await this.getCrossBusinessBundles(partnership.partnershipId, 'active');
        
        const suitableBundles = bundles.filter(bundle => {
          // Filter by budget
          if (bundle.pricing.totalBundlePrice > context.customerBudget * 1.2) return false;
          
          // Filter by customer segments (if specified)
          if (bundle.targeting.customerSegments.length > 0) {
            // Would check against customer profile
          }

          return true;
        });

        suggestedBundles.push(...suitableBundles);
      }

      // Sort by AI recommendations
      return suggestedBundles.sort((a, b) => 
        b.aiOptimization.demandPrediction.score - a.aiOptimization.demandPrediction.score
      );
    } catch (error) {
      console.error('Error getting AI bundle suggestions:', error);
      throw error;
    }
  }

  /**
   * Optimize bundle pricing using AI
   */
  async optimizeBundlePricing(
    bundleId: string,
    partnershipId: string,
    marketConditions: any
  ): Promise<{ suggestedPrice: number; reasoning: string[] }> {
    try {
      const bundle = await this.getCrossBusinessBundle(bundleId, partnershipId);
      if (!bundle) {
        throw new Error('Bundle not found');
      }

      // AI pricing optimization logic
      const currentPrice = bundle.pricing.totalBundlePrice;
      const demandScore = bundle.aiOptimization.demandPrediction.score;
      const conversionRate = bundle.performance.conversionRate;

      let suggestedPrice = currentPrice;
      const reasoning = [];

      // Adjust based on demand
      if (demandScore > 80) {
        suggestedPrice *= 1.05; // 5% increase for high demand
        reasoning.push('High demand detected - price increase recommended');
      } else if (demandScore < 40) {
        suggestedPrice *= 0.95; // 5% decrease for low demand
        reasoning.push('Low demand detected - price decrease recommended');
      }

      // Adjust based on conversion rate
      if (conversionRate < 0.02) { // Less than 2% conversion
        suggestedPrice *= 0.92; // 8% decrease
        reasoning.push('Low conversion rate - price decrease recommended');
      }

      // Ensure within flexibility bounds
      const maxFlexibility = bundle.aiOptimization.priceFlexibility / 100;
      const maxIncrease = currentPrice * (1 + maxFlexibility);
      const maxDecrease = currentPrice * (1 - maxFlexibility);
      
      suggestedPrice = Math.max(maxDecrease, Math.min(maxIncrease, suggestedPrice));

      return {
        suggestedPrice: Math.round(suggestedPrice * 100) / 100,
        reasoning
      };
    } catch (error) {
      console.error('Error optimizing bundle pricing:', error);
      throw error;
    }
  }

  // REVENUE SHARING

  /**
   * Process revenue sharing for a bundle purchase
   */
  async processRevenueShare(
    bundleId: string,
    partnershipId: string,
    customerPurchaseId: string,
    totalAmount: number
  ): Promise<RevenueShareTransaction> {
    try {
      const bundle = await this.getCrossBusinessBundle(bundleId, partnershipId);
      if (!bundle) {
        throw new Error('Bundle not found');
      }

      const partnership = await this.getPartnership(partnershipId);
      if (!partnership) {
        throw new Error('Partnership not found');
      }

      // Calculate revenue breakdown
      const breakdown = bundle.components.map(component => {
        const serviceAmount = component.bundlePrice;
        const commission = component.commission;
        const netAmount = serviceAmount - commission;

        return {
          businessId: component.businessId,
          businessName: component.businessName,
          serviceAmount,
          commission,
          netAmount
        };
      });

      // Calculate platform fees (2.5% of total)
      const platformFee = totalAmount * 0.025;
      const processingFee = totalAmount * 0.029; // Standard processing fee

      const transaction: RevenueShareTransaction = {
        transactionId: this.generateId(),
        bundleId,
        partnershipId,
        customerPurchaseId,
        totalAmount,
        breakdown,
        fees: {
          platformFee,
          processingFee
        },
        status: 'pending',
        createdAt: new Date().toISOString()
      };

      await this.dynamodb.send(new PutCommand({
        TableName: this.revenueTransactionsTable,
        Item: transaction
      }));

      // Update bundle performance
      await this.updateBundlePerformance(bundleId, partnershipId, {
        purchase: true,
        revenue: totalAmount
      });

      return transaction;
    } catch (error) {
      console.error('Error processing revenue share:', error);
      throw error;
    }
  }

  /**
   * Get revenue analytics for a business
   */
  async getRevenueAnalytics(
    businessId: string,
    startDate: string,
    endDate: string
  ): Promise<{
    totalRevenue: number;
    totalCommissions: number;
    netRevenue: number;
    transactionCount: number;
    topBundles: any[];
  }> {
    try {
      const params: any = {
        TableName: this.revenueTransactionsTable,
        IndexName: 'BusinessRevenueIndex',
        KeyConditionExpression: 'businessId = :businessId AND createdAt BETWEEN :startDate AND :endDate',
        ExpressionAttributeValues: {
          ':businessId': businessId,
          ':startDate': startDate,
          ':endDate': endDate
        }
      };

      const result = await this.dynamodb.send(new QueryCommand(params));
      const transactions = result.Items as RevenueShareTransaction[];

      const analytics = transactions.reduce((acc, transaction) => {
        const businessBreakdown = transaction.breakdown.find(b => b.businessId === businessId);
        if (businessBreakdown) {
          acc.totalRevenue += businessBreakdown.serviceAmount;
          acc.totalCommissions += businessBreakdown.commission;
          acc.netRevenue += businessBreakdown.netAmount;
        }
        acc.transactionCount++;
        return acc;
      }, {
        totalRevenue: 0,
        totalCommissions: 0,
        netRevenue: 0,
        transactionCount: 0
      });

      // Calculate top bundles
      const bundleRevenue: { [bundleId: string]: number } = {};
      transactions.forEach(transaction => {
        bundleRevenue[transaction.bundleId] = (bundleRevenue[transaction.bundleId] || 0) + transaction.totalAmount;
      });

      const topBundles = Object.entries(bundleRevenue)
        .sort(([, a], [, b]) => b - a)
        .slice(0, 5)
        .map(([bundleId, revenue]) => ({ bundleId, revenue }));

      return {
        ...analytics,
        topBundles
      };
    } catch (error) {
      console.error('Error getting revenue analytics:', error);
      throw error;
    }
  }

  // PRIVATE HELPER METHODS

  private async getCrossBusinessBundle(
    bundleId: string,
    partnershipId: string
  ): Promise<CrossBusinessBundle | null> {
    try {
      const result = await this.dynamodb.get({
        TableName: this.crossBundlesTable,
        Key: { partnershipId, bundleId }
      }).promise();

      return result.Item as CrossBusinessBundle || null;
    } catch (error) {
      console.error('Error getting cross-business bundle:', error);
      return null;
    }
  }

  private async getPartnership(partnershipId: string): Promise<Partnership | null> {
    try {
      // Note: This would need to be optimized with a GSI for partnershipId
      // For now, we'll use a scan (not recommended for production)
      const result = await this.dynamodb.scan({
        TableName: this.partnershipsTable,
        FilterExpression: 'partnershipId = :partnershipId',
        ExpressionAttributeValues: {
          ':partnershipId': partnershipId
        }
      }).promise();

      return result.Items?.[0] as Partnership || null;
    } catch (error) {
      console.error('Error getting partnership:', error);
      return null;
    }
  }

  private calculateBundlePricing(components: CrossBusinessBundleRequest['components']) {
    const totalOriginalPrice = components.reduce((sum, comp) => sum + comp.originalPrice, 0);
    const totalBundlePrice = components.reduce((sum, comp) => sum + comp.proposedBundlePrice, 0);
    const savings = totalOriginalPrice - totalBundlePrice;
    const savingsPercentage = (savings / totalOriginalPrice) * 100;

    return {
      totalOriginalPrice,
      totalBundlePrice,
      savings,
      savingsPercentage
    };
  }

  private calculateRevenueShares(
    components: CrossBusinessBundleRequest['components'],
    partnership: Partnership
  ) {
    return components.map((component, index) => {
      // Calculate commission based on partnership terms
      const revenueShare = partnership.terms.revenueShare.defaultSplit / 100;
      const commission = component.proposedBundlePrice * (index === 0 ? (1 - revenueShare) : revenueShare);

      return {
        commission: Math.round(commission * 100) / 100
      };
    });
  }

  private async predictBundleDemand(request: CrossBusinessBundleRequest) {
    // AI demand prediction logic
    const baseScore = 70;
    let score = baseScore;

    // Adjust based on pricing
    const totalOriginal = request.components.reduce((sum, comp) => sum + comp.originalPrice, 0);
    const totalBundle = request.components.reduce((sum, comp) => sum + comp.proposedBundlePrice, 0);
    const discount = (totalOriginal - totalBundle) / totalOriginal;

    if (discount > 0.3) score += 15; // High discount
    else if (discount > 0.15) score += 8; // Medium discount
    else if (discount < 0.05) score -= 10; // Low discount

    // Add seasonality and other factors
    const factors = [];
    if (discount > 0.2) factors.push('attractive_pricing');
    if (request.targetCustomerSegments.length > 0) factors.push('targeted_marketing');

    return {
      score: Math.min(100, Math.max(0, score)),
      factors
    };
  }

  private async updateBundlePerformance(
    bundleId: string,
    partnershipId: string,
    metrics: { purchase?: boolean; view?: boolean; revenue?: number }
  ) {
    try {
      let updateExpression = 'SET updatedAt = :updatedAt';
      const updateValues: any = {
        ':updatedAt': new Date().toISOString()
      };

      if (metrics.view) {
        updateExpression += ', performance.#views = performance.#views + :one';
        updateValues[':one'] = 1;
      }

      if (metrics.purchase) {
        updateExpression += ', performance.purchases = performance.purchases + :one';
        if (metrics.revenue) {
          updateExpression += ', performance.revenue = performance.revenue + :revenue';
          updateValues[':revenue'] = metrics.revenue;
        }
      }

      await this.dynamodb.update({
        TableName: this.crossBundlesTable,
        Key: { partnershipId, bundleId },
        UpdateExpression: updateExpression,
        ExpressionAttributeNames: {
          '#views': 'views'
        },
        ExpressionAttributeValues: updateValues
      }).promise();
    } catch (error) {
      console.error('Error updating bundle performance:', error);
    }
  }

  private generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }
} 