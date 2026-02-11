import { Deal } from './deal.types';

// ============================================================================
// BUNDLE COMPONENT TYPES
// ============================================================================

export interface BundleComponent {
  id: string;
  type: 'primary_service' | 'addon_service' | 'physical_product' | 'digital_product' | 'discount_voucher';
  name: string;
  description: string;
  
  // Pricing
  originalPrice: number;
  bundlePrice: number; // Discounted price when part of bundle
  discountType: 'percentage' | 'fixed_amount';
  discountValue: number;
  
  // Configuration
  isRequired: boolean; // Must be included in bundle
  isQuantifiable: boolean; // Can customer choose quantity?
  maxQuantity?: number;
  minQuantity?: number;
  
  // Business category specific data
  categoryData?: Record<string, any>;
  
  // Availability
  isAvailable: boolean;
  availabilityConditions?: {
    timeSlots?: string[]; // ["09:00", "10:00"] for time-based services
    daysOfWeek?: number[]; // [1,2,3,4,5] for Monday-Friday
    dateRange?: {
      startDate: string;
      endDate: string;
    };
    stockLevel?: number; // For physical products
  };
}

// ============================================================================
// BUNDLE CONFIGURATION TYPES
// ============================================================================

export interface Bundle {
  id: string;
  businessId: string;
  name: string;
  description: string;
  tagline?: string; // "Complete Wellness Package" or "Full Service Special"
  
  // Bundle Structure
  components: BundleComponent[];
  bundleType: 'fixed' | 'choose_any' | 'choose_minimum' | 'tiered';
  
  // Pricing Logic
  pricing: {
    totalOriginalPrice: number;
    totalBundlePrice: number;
    totalSavings: number;
    savingsPercentage: number;
    
    // Advanced pricing
    tierThresholds?: {
      tier1: { minComponents: number; discount: number };
      tier2: { minComponents: number; discount: number };
      tier3: { minComponents: number; discount: number };
    };
    
    // Dynamic pricing based on demand/booking intelligence
    dynamicPricing?: {
      enabled: boolean;
      baseDiscount: number;
      maxDiscount: number;
      demandMultiplier: number; // 0.5 = reduce discount by half when busy
    };
  };
  
  // Bundle Rules
  rules: {
    minComponents?: number; // Minimum components customer must choose
    maxComponents?: number; // Maximum components customer can choose
    requiredComponents: string[]; // Component IDs that must be included
    mutuallyExclusive?: string[][]; // [[comp1, comp2], [comp3, comp4]] - can't have both
    
    // Business logic
    autoApplyConditions?: {
      newCustomerDiscount?: number; // Extra 10% for new customers
      bookSlowPeriod?: number; // Extra 15% during slow periods
      bulkBooking?: { minSlots: number; extraDiscount: number };
    };
  };
  
  // Targeting & Conditions
  targeting: {
    customerTypes: ('new' | 'returning' | 'vip' | 'any')[];
    timeRestrictions?: {
      availableDays: number[]; // 0-6 Sunday-Saturday
      availableHours: { start: string; end: string }[];
      blackoutDates?: string[]; // Dates when bundle is not available
    };
    seasonality?: {
      seasons: ('spring' | 'summer' | 'fall' | 'winter')[];
      customDateRanges?: { start: string; end: string; name: string }[];
    };
  };
  
  // Booking & Redemption
  booking: {
    requiresAdvanceBooking: boolean;
    advanceBookingDays?: number; // Must book X days in advance
    maxBookingsPerCustomer?: number;
    maxRedemptionsTotal?: number;
    currentRedemptions: number;
    
    // Scheduling logic
    schedulingRules?: {
      allowSameDay: boolean;
      requiresConsecutiveSlots: boolean; // For services that must be done together
      maxSpreadDays?: number; // Bundle must be completed within X days
    };
  };
  
  // Marketing & Display
  marketing: {
    isPromoted: boolean;
    promotionTags?: string[]; // ["Best Value", "Limited Time", "Popular"]
    displayOrder: number;
    badgeText?: string; // "SAVE $50" or "30% OFF"
    heroImage?: string;
    thumbnailImages?: string[];
  };
  
  // AI Integration
  aiConfiguration?: {
    suggestInNegotiation: boolean;
    negotiationPriority: 'low' | 'medium' | 'high';
    suggestWhen: {
      customerSpendingAbove?: number;
      customerSpendingBelow?: number;
      duringSlowPeriods: boolean;
      forNewCustomers: boolean;
      whenAlternativesRejected: boolean;
    };
    negotiationBounds: {
      maxAdditionalDiscount: number; // AI can offer up to X% more
      componentsFlexible: string[]; // Which components AI can modify
      canRemoveOptional: boolean;
      canAddComponents: boolean;
    };
  };
  
  // Analytics & Performance
  analytics?: {
    views: number;
    conversions: number;
    conversionRate: number;
    averageOrderValue: number;
    customerSatisfactionScore?: number;
    popularComponents: string[]; // Most chosen component IDs
  };
  
  // Status & Metadata
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  createdBy: string; // User ID
  lastModifiedBy: string;
  
  // Integration flags
  integrations?: {
    bookingSystemLinked: boolean;
    aiAgentConfigured: boolean;
    paymentsConfigured: boolean;
  };
}

// ============================================================================
// BUNDLE TEMPLATES BY BUSINESS CATEGORY
// ============================================================================

export interface BundleTemplate {
  id: string;
  categoryId: string; // hair-salons, fitness, restaurants, etc.
  name: string;
  description: string;
  defaultComponents: Omit<BundleComponent, 'id' | 'originalPrice' | 'bundlePrice'>[];
  suggestedPricing: {
    discountRange: { min: number; max: number };
    recommendedDiscount: number;
  };
  marketingCopy: {
    suggestedNames: string[];
    suggestedTaglines: string[];
    suggestedDescriptions: string[];
  };
}

// ============================================================================
// API REQUEST/RESPONSE TYPES
// ============================================================================

export interface CreateBundleRequest {
  name: string;
  description: string;
  tagline?: string;
  components: Omit<BundleComponent, 'id'>[];
  bundleType: Bundle['bundleType'];
  rules: Bundle['rules'];
  targeting: Bundle['targeting'];
  booking: Omit<Bundle['booking'], 'currentRedemptions'>;
  marketing?: Partial<Bundle['marketing']>;
  aiConfiguration?: Bundle['aiConfiguration'];
}

export interface UpdateBundleRequest extends Partial<CreateBundleRequest> {
  id: string;
}

export interface BundleFilters {
  isActive?: boolean;
  bundleType?: Bundle['bundleType'];
  customerType?: 'new' | 'returning' | 'vip' | 'any';
  search?: string;
  minSavings?: number;
  maxPrice?: number;
  availableToday?: boolean;
}

export interface BundleStats {
  total: number;
  active: number;
  inactive: number;
  totalRedemptions: number;
  avgOrderValue: number;
  conversionRate: number;
  topPerforming: Bundle[];
}

// ============================================================================
// CUSTOMER-FACING TYPES
// ============================================================================

export interface CustomerBundle extends Bundle {
  isEligible: boolean;
  eligibilityReasons?: string[];
  recommendationScore?: number; // AI-calculated relevance score
  similarBundles?: CustomerBundle[];
  
  // Real-time availability
  realTimeAvailability: {
    isAvailable: boolean;
    availableSlots?: {
      date: string;
      timeSlots: string[];
    }[];
    nextAvailableDate?: string;
    waitingListAvailable?: boolean;
  };
  
  // Personalization
  personalization?: {
    recommendedForYou: boolean;
    basedOnHistory: boolean;
    popularInArea: boolean;
    limitedTimeOffer: boolean;
  };
}

export interface BundleCustomization {
  bundleId: string;
  selectedComponents: {
    componentId: string;
    quantity: number;
    customizations?: Record<string, any>; // Color, size, time preference, etc.
  }[];
  personalNotes?: string;
  schedulingPreferences?: {
    preferredDates: string[];
    preferredTimes: string[];
    flexibility: 'flexible' | 'somewhat_flexible' | 'strict';
  };
}

// ============================================================================
// AI INTEGRATION TYPES
// ============================================================================

export interface BundleNegotiationContext {
  originalBundle: Bundle;
  customerBudget?: number;
  customerPreferences?: string[];
  negotiationHistory: {
    offersExchanged: number;
    customerRejectionReasons: string[];
    businessFlexibilityUsed: number; // How much discount already given
  };
  marketContext: {
    isSlowPeriod: boolean;
    occupancyRate: number;
    competitorActivity: 'low' | 'medium' | 'high';
  };
}

export interface AIBundleSuggestion {
  bundleId: string;
  modificationType: 'discount_increase' | 'component_swap' | 'component_add' | 'component_remove' | 'payment_terms';
  modification: {
    newDiscount?: number;
    componentsToAdd?: string[];
    componentsToRemove?: string[];
    paymentTerms?: {
      splitPayment: boolean;
      paymentPlan?: string;
    };
  };
  reasoning: string;
  confidenceScore: number; // 0-1
  expectedConversionIncrease: number; // Percentage
}

// ============================================================================
// RESPONSE TYPES
// ============================================================================

export interface CreateBundleResponse {
  success: boolean;
  message: string;
  data?: Bundle;
  error?: string;
}

export interface GetBundlesResponse {
  success: boolean;
  message: string;
  data?: {
    bundles: Bundle[];
    stats: BundleStats;
  };
  error?: string;
}

export interface GetBundleResponse {
  success: boolean;
  message: string;
  data?: Bundle;
  error?: string;
}

export interface CustomerBundlesResponse {
  success: boolean;
  message: string;
  data?: {
    bundles: CustomerBundle[];
    totalCount: number;
    recommendedBundles: CustomerBundle[];
  };
  error?: string;
} 