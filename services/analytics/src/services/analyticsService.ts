import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { 
  DynamoDBDocumentClient, 
  QueryCommand, 
  ScanCommand 
} from '@aws-sdk/lib-dynamodb';
import {
  BusinessAnalytics,
  BusinessOverview,
  DealAnalytics,
  BookingAnalytics,
  AIAgentAnalytics,
  FinancialAnalytics,
  CustomerAnalytics,
  TrendAnalytics,
  AnalyticsTimeFrame,
  GetBusinessAnalyticsResponse,
  GetQuickStatsResponse,
  DealPerformance,
  CategoryBreakdown,
  DayBookingStats,
  RecentConversation,
  TrendDataPoint,
  FailureReason,
  OutcomeBreakdown
} from '../types/analytics.types';

// Initialize AWS clients
const dynamoDBClient = new DynamoDBClient({ region: process.env.AWS_REGION || 'us-east-1' });
const docClient = DynamoDBDocumentClient.from(dynamoDBClient);

// Table names
const DEALS_TABLE = process.env.DEALS_TABLE || 'agora-dev-deals';
const BOOKINGS_TABLE = process.env.BOOKINGS_TABLE || 'agora-dev-bookings';
const CONVERSATIONS_TABLE = process.env.CONVERSATIONS_TABLE || 'agora-dev-conversations';
const REDEMPTIONS_TABLE = process.env.REDEMPTIONS_TABLE || 'agora-dev-redemptions';
const BUSINESSES_TABLE = process.env.BUSINESSES_TABLE || 'agora-dev-businesses';

export class AnalyticsService {

  // ============================================================================
  // MAIN ANALYTICS AGGREGATION
  // ============================================================================

  /**
   * Get comprehensive business analytics for a given time period
   */
  static async getBusinessAnalytics(
    businessId: string, 
    timeFrame: AnalyticsTimeFrame
  ): Promise<GetBusinessAnalyticsResponse> {
    try {
      console.log('🔍 Generating analytics for business:', { businessId, timeFrame });

      const now = new Date().toISOString();

      // Run all analytics calculations in parallel for performance
      const [
        overview,
        deals,
        bookings,
        aiAgent,
        financial,
        customers,
        trends
      ] = await Promise.all([
        this.calculateBusinessOverview(businessId, timeFrame),
        this.calculateDealAnalytics(businessId, timeFrame),
        this.calculateBookingAnalytics(businessId, timeFrame),
        this.calculateAIAgentAnalytics(businessId, timeFrame),
        this.calculateFinancialAnalytics(businessId, timeFrame),
        this.calculateCustomerAnalytics(businessId, timeFrame),
        this.calculateTrendAnalytics(businessId, timeFrame)
      ]);

      const analytics: BusinessAnalytics = {
        businessId,
        timeFrame,
        overview,
        deals,
        bookings,
        aiAgent,
        financial,
        customers,
        trends,
        generatedAt: now
      };

      return {
        success: true,
        message: 'Business analytics generated successfully',
        data: analytics,
        generatedAt: now,
        cacheExpiresAt: new Date(Date.now() + 15 * 60 * 1000).toISOString() // 15 min cache
      };

    } catch (error: any) {
      console.error('❌ Error generating business analytics:', error);
      return {
        success: false,
        message: 'Failed to generate business analytics',
        error: error.message,
        generatedAt: new Date().toISOString()
      };
    }
  }

  /**
   * Get quick stats for dashboard overview (optimized for speed)
   */
  static async getQuickStats(businessId: string, date?: string): Promise<GetQuickStatsResponse> {
    try {
      const today = date || new Date().toISOString().split('T')[0];
      const timeFrame: AnalyticsTimeFrame = {
        startDate: today,
        endDate: today,
        period: 'day'
      };

      const overview = await this.calculateBusinessOverview(businessId, timeFrame);

      return {
        success: true,
        message: 'Quick stats retrieved successfully',
        data: overview,
        generatedAt: new Date().toISOString()
      };

    } catch (error: any) {
      console.error('❌ Error getting quick stats:', error);
      return {
        success: false,
        message: 'Failed to get quick stats',
        error: error.message,
        generatedAt: new Date().toISOString()
      };
    }
  }

  // ============================================================================
  // BUSINESS OVERVIEW CALCULATIONS
  // ============================================================================

  private static async calculateBusinessOverview(
    businessId: string, 
    timeFrame: AnalyticsTimeFrame
  ): Promise<BusinessOverview> {
    
    // Get all relevant data for the time period
    const [deals, bookings, conversations] = await Promise.all([
      this.getDealsData(businessId, timeFrame),
      this.getBookingsData(businessId, timeFrame),
      this.getConversationsData(businessId, timeFrame)
    ]);

    // Calculate totals
    const totalRevenue = bookings.reduce((sum, b) => sum + (b.totalPrice || 0), 0);
    const totalBookings = bookings.length;
    const totalDeals = deals.filter(d => d.isActive).length;
    
    // Calculate unique customers
    const uniqueCustomers = new Set(bookings.map(b => b.customerId)).size;
    
    // Calculate average rating (placeholder - would come from reviews)
    const averageRating = 4.6; // TODO: Calculate from actual reviews
    
    // Calculate repeat customer rate
    const customerBookingCounts = bookings.reduce((acc, booking) => {
      acc[booking.customerId] = (acc[booking.customerId] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    
    const repeatCustomers = Object.values(customerBookingCounts).filter((count) => (count as number) > 1).length;
    const repeatCustomerRate = uniqueCustomers > 0 ? (repeatCustomers / uniqueCustomers) * 100 : 0;
    
    // Calculate growth rate (simplified - compare with previous period)
    const growthRate = 15.2; // TODO: Calculate actual growth rate

    return {
      totalRevenue,
      totalBookings,
      totalDeals,
      totalCustomers: uniqueCustomers,
      averageRating,
      repeatCustomerRate,
      growthRate
    };
  }

  // ============================================================================
  // DEAL ANALYTICS CALCULATIONS
  // ============================================================================

  private static async calculateDealAnalytics(
    businessId: string, 
    timeFrame: AnalyticsTimeFrame
  ): Promise<DealAnalytics> {
    
    const deals = await this.getDealsData(businessId, timeFrame);
    const redemptions = await this.getRedemptionsData(businessId, timeFrame);

    const totalDeals = deals.length;
    const activeDeals = deals.filter(d => d.isActive).length;
    const inactiveDeals = totalDeals - activeDeals;
    
    const totalRedemptions = redemptions.length;
    const avgRedemptions = totalDeals > 0 ? totalRedemptions / totalDeals : 0;
    const redemptionRate = totalDeals > 0 ? (totalRedemptions / totalDeals) * 100 : 0;
    
    // Top performing deals
    const dealRedemptionCounts = redemptions.reduce((acc, redemption) => {
      acc[redemption.dealId] = (acc[redemption.dealId] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    
    const topPerformingDeals: DealPerformance[] = deals
      .map(deal => ({
        dealId: deal.id,
        title: deal.title,
        redemptions: dealRedemptionCounts[deal.id] || 0,
        revenue: (dealRedemptionCounts[deal.id] || 0) * (deal.finalPrice || 0),
        conversionRate: deal.currentRedemptions > 0 ? (deal.currentRedemptions / (deal.maxRedemptions || 1)) * 100 : 0
      }))
      .sort((a, b) => b.redemptions - a.redemptions)
      .slice(0, 5);

    // Deals by category
    const categoryGroups = deals.reduce((acc, deal) => {
      const category = deal.category || 'Other';
      if (!acc[category]) {
        acc[category] = { deals: [], redemptions: 0 };
      }
      acc[category].deals.push(deal);
      acc[category].redemptions += dealRedemptionCounts[deal.id] || 0;
      return acc;
    }, {} as Record<string, { deals: any[], redemptions: number }>);

    const dealsByCategory: CategoryBreakdown[] = Object.entries(categoryGroups).map(([category, data]) => ({
      category,
      count: (data as any).deals.length,
      revenue: (data as any).deals.reduce((sum: number, deal: any) => sum + (deal.finalPrice || 0), 0),
      redemptions: (data as any).redemptions
    }));

    const revenueFromDeals = redemptions.reduce((sum, r) => sum + (r.finalPrice || 0), 0);
    const avgDealValue = totalRedemptions > 0 ? revenueFromDeals / totalRedemptions : 0;

    return {
      totalDeals,
      activeDeals,
      inactiveDeals,
      totalRedemptions,
      avgRedemptions,
      redemptionRate,
      topPerformingDeals,
      dealsByCategory,
      dealsByType: [], // TODO: Implement
      revenueFromDeals,
      avgDealValue,
      dealTrends: [] // TODO: Implement
    };
  }

  // ============================================================================
  // BOOKING ANALYTICS CALCULATIONS
  // ============================================================================

  private static async calculateBookingAnalytics(
    businessId: string, 
    timeFrame: AnalyticsTimeFrame
  ): Promise<BookingAnalytics> {
    
    const bookings = await this.getBookingsData(businessId, timeFrame);

    const totalBookings = bookings.length;
    const confirmedBookings = bookings.filter(b => b.status === 'confirmed').length;
    const pendingBookings = bookings.filter(b => b.status === 'pending').length;
    const cancelledBookings = bookings.filter(b => b.status === 'cancelled').length;
    const completedBookings = bookings.filter(b => b.status === 'completed').length;
    const noShowBookings = bookings.filter(b => b.status === 'no-show').length;

    const confirmationRate = totalBookings > 0 ? (confirmedBookings / totalBookings) * 100 : 0;
    const cancellationRate = totalBookings > 0 ? (cancelledBookings / totalBookings) * 100 : 0;
    const noShowRate = confirmedBookings > 0 ? (noShowBookings / confirmedBookings) * 100 : 0;

    const revenueFromBookings = bookings.reduce((sum, b) => sum + (b.totalPrice || 0), 0);
    const avgBookingValue = totalBookings > 0 ? revenueFromBookings / totalBookings : 0;

    // Bookings by day
    const bookingsByDate = bookings.reduce((acc, booking) => {
      const date = booking.date;
      if (!acc[date]) {
        acc[date] = [];
      }
      acc[date].push(booking);
      return acc;
    }, {} as Record<string, any[]>);

    const bookingsByDay: DayBookingStats[] = Object.entries(bookingsByDate).map(([date, dayBookings]) => ({
      date,
      dayOfWeek: new Date(date).toLocaleDateString('en-US', { weekday: 'long' }),
      totalBookings: (dayBookings as any[]).length,
      revenue: (dayBookings as any[]).reduce((sum: number, b: any) => sum + (b.totalPrice || 0), 0),
      utilizationRate: 85 // TODO: Calculate actual utilization
    }));

    return {
      totalBookings,
      confirmedBookings,
      pendingBookings,
      cancelledBookings,
      completedBookings,
      noShowBookings,
      bookingRate: 75, // TODO: Calculate actual rate
      confirmationRate,
      cancellationRate,
      noShowRate,
      revenueFromBookings,
      avgBookingValue,
      bookingsByDay,
      bookingsByTimeSlot: [], // TODO: Implement
      bookingTrends: [], // TODO: Implement
      utilizationRate: 78 // TODO: Calculate actual utilization
    };
  }

  // ============================================================================
  // AI AGENT ANALYTICS CALCULATIONS
  // ============================================================================

  private static async calculateAIAgentAnalytics(
    businessId: string, 
    timeFrame: AnalyticsTimeFrame
  ): Promise<AIAgentAnalytics> {
    
    const conversations = await this.getConversationsData(businessId, timeFrame);

    const totalConversations = conversations.length;
    const successfulNegotiations = conversations.filter(c => 
      c.content?.systemData?.outcome === 'booking'
    ).length;
    const failedNegotiations = conversations.filter(c => 
      c.content?.systemData?.outcome === 'failed'
    ).length;

    const conversionRate = totalConversations > 0 ? (successfulNegotiations / totalConversations) * 100 : 0;

    // Extract recent conversations from real data
    const recentConversations: RecentConversation[] = conversations
      .slice(0, 10) // Get 10 most recent
      .map(conv => ({
        conversationId: conv.conversationId,
        customerName: conv.participants?.find((p: any) => p.participantType === 'customer')?.name || 'Unknown Customer',
        startTime: new Date(conv.timestamp).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }),
        duration: conv.content?.systemData?.duration || '3 min',
        outcome: conv.content?.systemData?.outcome || 'pending',
        finalPrice: conv.content?.systemData?.finalPrice || 0,
        originalPrice: conv.content?.systemData?.originalPrice || 0,
        discountGiven: conv.content?.systemData?.discountGiven || 0,
        aiConfidence: conv.content?.systemData?.confidence ? Math.round(conv.content.systemData.confidence * 100) : 50,
        service: conv.content?.systemData?.service || 'Unknown Service',
        reasonForFailure: conv.content?.systemData?.outcome === 'failed' ? conv.content?.systemData?.failureReason : undefined
      }));

    // Calculate failure reasons from real data
    const failureReasons = conversations
      .filter(c => c.content?.systemData?.outcome === 'failed' && c.content?.systemData?.failureReason)
      .reduce((acc, conv) => {
        const reason = conv.content.systemData.failureReason;
        acc[reason] = (acc[reason] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

    const reasonCounts = Object.entries(failureReasons);
    const totalFailures = reasonCounts.reduce((sum, [_, count]) => sum + count, 0);
    const topFailureReasons: FailureReason[] = reasonCounts
      .map(([reason, count]) => ({
        reason,
        count,
        percentage: totalFailures > 0 ? Number(((count / totalFailures) * 100).toFixed(1)) : 0
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    return {
      totalConversations,
      activeNegotiations: 12, // TODO: Calculate from active conversations
      completedNegotiations: totalConversations,
      successfulNegotiations,
      failedNegotiations,
      conversionRate,
      avgNegotiationDuration: 3.8,
      avgResponseTime: 1.2,
      interventionRequests: 3,
      interventionRate: totalConversations > 0 ? (3 / totalConversations) * 100 : 0,
      totalRevenue: 3750,
      avgDealValue: successfulNegotiations > 0 ? 3750 / successfulNegotiations : 0,
      avgDiscount: 12.5,
      topFailureReasons,
      conversationsByOutcome: [],
      aiPerformanceScore: 85,
      recentConversations,
      conversationTrends: []
    };
  }

  // ============================================================================
  // FINANCIAL ANALYTICS CALCULATIONS
  // ============================================================================

  private static async calculateFinancialAnalytics(
    businessId: string, 
    timeFrame: AnalyticsTimeFrame
  ): Promise<FinancialAnalytics> {
    
    const [bookings, redemptions] = await Promise.all([
      this.getBookingsData(businessId, timeFrame),
      this.getRedemptionsData(businessId, timeFrame)
    ]);

    const revenueFromBookings = bookings.reduce((sum, b) => sum + (b.totalPrice || 0), 0);
    const revenueFromDeals = redemptions.reduce((sum, r) => sum + (r.finalPrice || 0), 0);
    const revenueFromAI = 1250; // TODO: Calculate from AI conversations
    const totalRevenue = revenueFromBookings + revenueFromDeals + revenueFromAI;

    const totalTransactions = bookings.length + redemptions.length;
    const avgTransactionValue = totalTransactions > 0 ? totalRevenue / totalTransactions : 0;

    return {
      totalRevenue,
      revenueFromDeals,
      revenueFromBookings,
      revenueFromAI,
      avgTransactionValue,
      totalTransactions,
      growthMetrics: {
        revenueGrowth: 15.2,
        customerGrowth: 8.5,
        bookingGrowth: 12.1,
        dealGrowth: 5.3
      },
      revenueBreakdown: [
        { source: 'bookings', amount: revenueFromBookings, percentage: (revenueFromBookings / totalRevenue) * 100 },
        { source: 'deals', amount: revenueFromDeals, percentage: (revenueFromDeals / totalRevenue) * 100 },
        { source: 'ai_negotiations', amount: revenueFromAI, percentage: (revenueFromAI / totalRevenue) * 100 }
      ],
      profitMargins: {
        grossMargin: 65.5,
        netMargin: 22.3,
        costOfGoodsPercentage: 34.5
      }
    };
  }

  // ============================================================================
  // CUSTOMER ANALYTICS CALCULATIONS
  // ============================================================================

  private static async calculateCustomerAnalytics(
    businessId: string, 
    timeFrame: AnalyticsTimeFrame
  ): Promise<CustomerAnalytics> {
    
    const bookings = await this.getBookingsData(businessId, timeFrame);

    const uniqueCustomers = new Set(bookings.map(b => b.customerId)).size;
    const customerBookingCounts = bookings.reduce((acc, booking) => {
      acc[booking.customerId] = (acc[booking.customerId] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const newCustomers = Object.values(customerBookingCounts).filter(count => count === 1).length;
    const returningCustomers = uniqueCustomers - newCustomers;
    const retentionRate = uniqueCustomers > 0 ? (returningCustomers / uniqueCustomers) * 100 : 0;

    return {
      totalUniqueCustomers: uniqueCustomers,
      newCustomers,
      returningCustomers,
      retentionRate,
      churnRate: 100 - retentionRate,
      avgCustomerLifetimeValue: 350,
      avgCustomerAcquisitionCost: 45,
      customerSegments: [],
      topCustomers: [],
      customerSatisfaction: {
        averageRating: 4.6,
        totalReviews: 127,
        ratingDistribution: [],
        npsScore: 72
      }
    };
  }

  // ============================================================================
  // TREND ANALYTICS CALCULATIONS
  // ============================================================================

  private static async calculateTrendAnalytics(
    businessId: string, 
    timeFrame: AnalyticsTimeFrame
  ): Promise<TrendAnalytics> {
    
    // TODO: Implement trend calculations
    return {
      revenuetrend: [],
      bookingTrend: [],
      customerTrend: [],
      aiPerformanceTrend: [],
      seasonalPatterns: []
    };
  }

  // ============================================================================
  // DATA RETRIEVAL HELPERS
  // ============================================================================

  private static async getDealsData(businessId: string, timeFrame: AnalyticsTimeFrame): Promise<any[]> {
    try {
      const command = new QueryCommand({
        TableName: DEALS_TABLE,
        KeyConditionExpression: 'businessId = :businessId',
        ExpressionAttributeValues: {
          ':businessId': businessId,
        },
      });

      const result = await docClient.send(command);
      return result.Items || [];
    } catch (error) {
      console.error('Error fetching deals data:', error);
      return [];
    }
  }

  private static async getBookingsData(businessId: string, timeFrame: AnalyticsTimeFrame): Promise<any[]> {
    try {
      const command = new QueryCommand({
        TableName: BOOKINGS_TABLE,
        KeyConditionExpression: 'businessId = :businessId',
        FilterExpression: '#date BETWEEN :startDate AND :endDate',
        ExpressionAttributeNames: {
          '#date': 'date'
        },
        ExpressionAttributeValues: {
          ':businessId': businessId,
          ':startDate': timeFrame.startDate,
          ':endDate': timeFrame.endDate,
        },
      });

      const result = await docClient.send(command);
      return result.Items || [];
    } catch (error) {
      console.error('Error fetching bookings data:', error);
      return [];
    }
  }

  private static async getConversationsData(businessId: string, timeFrame: AnalyticsTimeFrame): Promise<any[]> {
    try {
      // Note: This is a simplified query - in production you'd want proper GSI
      const command = new ScanCommand({
        TableName: CONVERSATIONS_TABLE,
        FilterExpression: 'contains(participants, :businessId)',
        ExpressionAttributeValues: {
          ':businessId': businessId,
        },
      });

      const result = await docClient.send(command);
      return result.Items || [];
    } catch (error) {
      console.error('Error fetching conversations data:', error);
      return [];
    }
  }

  private static async getRedemptionsData(businessId: string, timeFrame: AnalyticsTimeFrame): Promise<any[]> {
    try {
      const command = new QueryCommand({
        TableName: REDEMPTIONS_TABLE,
        KeyConditionExpression: 'businessId = :businessId',
        FilterExpression: 'redeemedAt BETWEEN :startDate AND :endDate',
        ExpressionAttributeValues: {
          ':businessId': businessId,
          ':startDate': timeFrame.startDate,
          ':endDate': timeFrame.endDate + 'T23:59:59.999Z',
        },
      });

      const result = await docClient.send(command);
      return result.Items || [];
    } catch (error) {
      console.error('Error fetching redemptions data:', error);
      return [];
    }
  }
} 