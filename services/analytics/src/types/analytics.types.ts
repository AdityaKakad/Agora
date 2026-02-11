// ============================================================================
// ANALYTICS TYPES - Comprehensive Business Intelligence
// ============================================================================

export interface AnalyticsTimeFrame {
  startDate: string;  // YYYY-MM-DD
  endDate: string;    // YYYY-MM-DD
  period: 'day' | 'week' | 'month' | 'quarter' | 'year' | 'custom';
}

// ============================================================================
// BUSINESS DASHBOARD ANALYTICS
// ============================================================================

export interface BusinessAnalytics {
  businessId: string;
  timeFrame: AnalyticsTimeFrame;
  overview: BusinessOverview;
  deals: DealAnalytics;
  bookings: BookingAnalytics;
  aiAgent: AIAgentAnalytics;
  financial: FinancialAnalytics;
  customers: CustomerAnalytics;
  trends: TrendAnalytics;
  generatedAt: string;
}

export interface BusinessOverview {
  totalRevenue: number;           // Total revenue for period
  totalBookings: number;          // Total bookings for period
  totalDeals: number;             // Total active deals
  totalCustomers: number;         // Unique customers served
  averageRating: number;          // Average customer rating
  repeatCustomerRate: number;     // Percentage of repeat customers
  growthRate: number;             // Revenue growth vs previous period
}

// ============================================================================
// DEAL ANALYTICS
// ============================================================================

export interface DealAnalytics {
  totalDeals: number;
  activeDeals: number;
  inactiveDeals: number;
  totalRedemptions: number;
  avgRedemptions: number;
  redemptionRate: number;         // Percentage of deals redeemed
  topPerformingDeals: DealPerformance[];
  dealsByCategory: CategoryBreakdown[];
  dealsByType: DealTypeBreakdown[];
  revenueFromDeals: number;
  avgDealValue: number;
  dealTrends: TrendDataPoint[];   // Deal creation/redemption over time
}

export interface DealPerformance {
  dealId: string;
  title: string;
  redemptions: number;
  revenue: number;
  conversionRate: number;
}

export interface CategoryBreakdown {
  category: string;
  count: number;
  revenue: number;
  redemptions: number;
}

export interface DealTypeBreakdown {
  dealType: string;
  count: number;
  avgDiscount: number;
  totalSavings: number;
}

// ============================================================================
// BOOKING ANALYTICS
// ============================================================================

export interface BookingAnalytics {
  totalBookings: number;
  confirmedBookings: number;
  pendingBookings: number;
  cancelledBookings: number;
  completedBookings: number;
  noShowBookings: number;
  
  bookingRate: number;            // Bookings / available slots
  confirmationRate: number;       // Confirmed / total bookings
  cancellationRate: number;       // Cancelled / total bookings
  noShowRate: number;             // No shows / confirmed bookings
  
  revenueFromBookings: number;
  avgBookingValue: number;
  
  bookingsByDay: DayBookingStats[];
  bookingsByTimeSlot: TimeSlotStats[];
  bookingTrends: TrendDataPoint[];
  
  // Category-specific metrics
  utilizationRate: number;        // For gyms, coworking spaces
  averagePartySize?: number;      // For restaurants
  averageSessionDuration?: number; // For services
}

export interface DayBookingStats {
  date: string;               // YYYY-MM-DD
  dayOfWeek: string;          // Monday, Tuesday, etc.
  totalBookings: number;
  revenue: number;
  utilizationRate: number;
}

export interface TimeSlotStats {
  timeSlot: string;           // "09:00-10:00"
  bookings: number;
  revenue: number;
  avgDuration: number;
}

// ============================================================================
// AI AGENT ANALYTICS  
// ============================================================================

export interface AIAgentAnalytics {
  totalConversations: number;
  activeNegotiations: number;
  completedNegotiations: number;
  successfulNegotiations: number;
  failedNegotiations: number;
  
  conversionRate: number;         // Successful / total conversations
  avgNegotiationDuration: number; // In minutes
  avgResponseTime: number;        // AI response time in seconds
  
  interventionRequests: number;   // Human intervention needed
  interventionRate: number;       // Interventions / total conversations
  
  totalRevenue: number;           // Revenue from AI negotiations
  avgDealValue: number;           // Average value of AI-negotiated deals
  avgDiscount: number;            // Average discount given by AI
  
  topFailureReasons: FailureReason[];
  conversationsByOutcome: OutcomeBreakdown[];
  aiPerformanceScore: number;     // Overall AI effectiveness (0-100)
  
  recentConversations: RecentConversation[];
  conversationTrends: TrendDataPoint[];
}

export interface FailureReason {
  reason: string;
  count: number;
  percentage: number;
}

export interface OutcomeBreakdown {
  outcome: 'booking' | 'failed' | 'abandoned' | 'escalated';
  count: number;
  percentage: number;
  avgValue: number;
}

export interface RecentConversation {
  conversationId: string;
  customerName: string;
  startTime: string;
  duration: string;
  outcome: string;
  finalPrice: number;
  originalPrice: number;
  discountGiven: number;
  aiConfidence: number;
  service: string;
  reasonForFailure?: string;
}

// ============================================================================
// FINANCIAL ANALYTICS
// ============================================================================

export interface FinancialAnalytics {
  totalRevenue: number;
  revenueFromDeals: number;
  revenueFromBookings: number;
  revenueFromAI: number;
  
  avgTransactionValue: number;
  totalTransactions: number;
  
  growthMetrics: GrowthMetrics;
  revenueBreakdown: RevenueBreakdown[];
  profitMargins: ProfitMargins;
}

export interface GrowthMetrics {
  revenueGrowth: number;          // Percentage vs previous period
  customerGrowth: number;         // New customers vs previous period
  bookingGrowth: number;          // Bookings vs previous period
  dealGrowth: number;             // Active deals vs previous period
}

export interface RevenueBreakdown {
  source: 'deals' | 'bookings' | 'ai_negotiations' | 'direct';
  amount: number;
  percentage: number;
}

export interface ProfitMargins {
  grossMargin: number;
  netMargin: number;
  costOfGoodsPercentage: number;
}

// ============================================================================
// CUSTOMER ANALYTICS
// ============================================================================

export interface CustomerAnalytics {
  totalUniqueCustomers: number;
  newCustomers: number;
  returningCustomers: number;
  
  retentionRate: number;          // Returning / total customers
  churnRate: number;              // Lost customers percentage
  
  avgCustomerLifetimeValue: number;
  avgCustomerAcquisitionCost: number;
  
  customerSegments: CustomerSegment[];
  topCustomers: TopCustomer[];
  customerSatisfaction: SatisfactionMetrics;
}

export interface CustomerSegment {
  segment: 'new' | 'regular' | 'vip' | 'at_risk';
  count: number;
  percentage: number;
  avgValue: number;
}

export interface TopCustomer {
  customerId: string;
  customerName: string;
  totalSpent: number;
  totalBookings: number;
  lastVisit: string;
  loyaltyScore: number;
}

export interface SatisfactionMetrics {
  averageRating: number;
  totalReviews: number;
  ratingDistribution: RatingDistribution[];
  npsScore: number;               // Net Promoter Score
}

export interface RatingDistribution {
  rating: number;                 // 1-5 stars
  count: number;
  percentage: number;
}

// ============================================================================
// TREND ANALYTICS
// ============================================================================

export interface TrendAnalytics {
  revenuetrend: TrendDataPoint[];
  bookingTrend: TrendDataPoint[];
  customerTrend: TrendDataPoint[];
  aiPerformanceTrend: TrendDataPoint[];
  seasonalPatterns: SeasonalPattern[];
}

export interface TrendDataPoint {
  date: string;                   // YYYY-MM-DD
  value: number;
  change: number;                 // Percentage change from previous
  label?: string;
}

export interface SeasonalPattern {
  period: string;                 // "Q1", "Monday", "Holiday", etc.
  avgRevenue: number;
  avgBookings: number;
  pattern: 'increasing' | 'decreasing' | 'stable';
}

// ============================================================================
// API RESPONSE TYPES
// ============================================================================

export interface AnalyticsResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
  generatedAt: string;
  cacheExpiresAt?: string;
}

export interface GetBusinessAnalyticsResponse extends AnalyticsResponse {
  data?: BusinessAnalytics;
}

export interface GetQuickStatsResponse extends AnalyticsResponse {
  data?: BusinessOverview;
}

export interface GetDealAnalyticsResponse extends AnalyticsResponse {
  data?: DealAnalytics;
}

export interface GetBookingAnalyticsResponse extends AnalyticsResponse {
  data?: BookingAnalytics;
}

export interface GetAIAnalyticsResponse extends AnalyticsResponse {
  data?: AIAgentAnalytics;
}

// ============================================================================
// REQUEST TYPES
// ============================================================================

export interface GetAnalyticsRequest {
  businessId: string;
  timeFrame: AnalyticsTimeFrame;
  includeComparisons?: boolean;   // Include previous period comparisons
  includeProjections?: boolean;   // Include future projections
}

export interface GetQuickStatsRequest {
  businessId: string;
  date?: string;                  // Defaults to today
} 