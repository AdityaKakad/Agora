// Partnership Types for Multi-Business Bundling System

export interface BusinessProfile {
  businessId: string;
  businessName: string;
  category: string;
  subcategory?: string;
  description: string;
  location: {
    address: string;
    latitude: number;
    longitude: number;
    city: string;
    state: string;
    zipCode: string;
  };
  contactInfo: {
    email: string;
    phone: string;
    website?: string;
  };
  businessHours: {
    [day: string]: {
      open: string;
      close: string;
      isOpen: boolean;
    };
  };
  averageServicePrice: number;
  customerDemographics: {
    ageGroups: string[];
    interests: string[];
    spendingRange: {
      min: number;
      max: number;
    };
  };
  rating: number;
  totalReviews: number;
}

export interface PartnershipCompatibility {
  businessId1: string;
  businessId2: string;
  compatibilityScore: number; // 0-100
  analysis: {
    geographic: {
      distance: number; // in miles
      walkingTime: number; // in minutes
      sameArea: boolean;
      score: number;
    };
    demographic: {
      ageOverlap: number;
      interestOverlap: string[];
      spendingAlignment: number;
      score: number;
    };
    complementary: {
      serviceAlignment: number;
      crossSellPotential: number;
      timeAlignment: number; // how well their peak/slow times complement
      score: number;
    };
    business: {
      ratingAlignment: number;
      experienceLevel: number;
      operationalAlignment: number;
      score: number;
    };
  };
  suggestedBundleTypes: string[];
  projectedRevenue: {
    monthly: number;
    confidence: number;
  };
  lastUpdated: string;
}

export interface PartnershipInvitation {
  invitationId: string;
  fromBusinessId: string;
  toBusinessId: string;
  fromBusinessName: string;
  toBusinessName: string;
  status: 'pending' | 'accepted' | 'declined' | 'expired';
  message: string;
  proposedTerms: {
    revenueShare: {
      defaultSplit: number; // percentage for the proposing business
      minimumCommission: number;
      bonusThresholds: {
        volume: number;
        bonus: number;
      }[];
    };
    bundleTypes: string[];
    restrictions: string[];
  };
  aiRecommendation: {
    compatibilityScore: number;
    reasoning: string[];
    projectedBenefits: string[];
  };
  createdAt: string;
  expiresAt: string;
  respondedAt?: string;
}

export interface Partnership {
  partnershipId: string;
  businessId1: string;
  businessId2: string;
  businessName1: string;
  businessName2: string;
  status: 'active' | 'inactive' | 'suspended' | 'terminated';
  establishedAt: string;
  terms: {
    revenueShare: {
      defaultSplit: number; // percentage for business1
      minimumCommission: number;
      bonusThresholds: {
        volume: number;
        bonus: number;
      }[];
    };
    allowedBundleTypes: string[];
    restrictions: string[];
    reviewPeriod: number; // days
    terminationNotice: number; // days
  };
  performance: {
    totalRevenue: number;
    bundlesSold: number;
    averageRating: number;
    lastMonthRevenue: number;
    trend: 'up' | 'down' | 'stable';
  };
  settings: {
    autoApproveSmallBundles: boolean;
    maxAutoApprovalAmount: number;
    notificationPreferences: {
      newBundles: boolean;
      performanceReports: boolean;
      customerFeedback: boolean;
    };
  };
  lastUpdated: string;
}

export interface CrossBusinessBundle {
  bundleId: string;
  partnershipId: string;
  name: string;
  description: string;
  status: 'draft' | 'active' | 'inactive' | 'expired';
  components: {
    businessId: string;
    businessName: string;
    serviceId: string;
    serviceName: string;
    originalPrice: number;
    bundlePrice: number;
    commission: number; // amount that goes to the other business
    restrictions?: string[];
  }[];
  pricing: {
    totalOriginalPrice: number;
    totalBundlePrice: number;
    savings: number;
    savingsPercentage: number;
  };
  targeting: {
    customerSegments: string[];
    timeRestrictions?: {
      validDays: string[];
      validHours: {
        start: string;
        end: string;
      };
    };
    bookingWindow: {
      advanceBooking: number; // minimum days
      expiryDays: number;
    };
  };
  aiOptimization: {
    enabled: boolean;
    priceFlexibility: number; // percentage AI can adjust
    demandPrediction: {
      score: number;
      factors: string[];
    };
    suggestedImprovements: string[];
  };
  performance: {
    views: number;
    purchases: number;
    conversionRate: number;
    revenue: number;
    customerRating: number;
    lastSold?: string;
  };
  approval: {
    business1Approved: boolean;
    business2Approved: boolean;
    approvedAt?: string;
    approvedBy?: {
      business1UserId?: string;
      business2UserId?: string;
    };
  };
  createdAt: string;
  updatedAt: string;
  expiresAt?: string;
}

export interface PartnershipDiscoveryFilters {
  location?: {
    maxDistance: number; // in miles
    city?: string;
    state?: string;
  };
  category?: string[];
  compatibilityThreshold?: number; // minimum compatibility score
  priceRange?: {
    min: number;
    max: number;
  };
  rating?: {
    min: number;
  };
  demographics?: {
    ageGroups?: string[];
    interests?: string[];
  };
  sortBy?: 'compatibility' | 'distance' | 'rating' | 'revenue_potential';
  limit?: number;
}

export interface PartnershipStats {
  businessId: string;
  totalPartnerships: number;
  activePartnerships: number;
  totalRevenue: number;
  lastMonthRevenue: number;
  topPartners: {
    businessId: string;
    businessName: string;
    revenue: number;
    bundlesSold: number;
  }[];
  performanceTrends: {
    month: string;
    revenue: number;
    bundlesSold: number;
    newPartnerships: number;
  }[];
  customerSatisfaction: {
    averageRating: number;
    totalReviews: number;
    commonFeedback: string[];
  };
}

export interface CrossBusinessBundleRequest {
  bundleName: string;
  description: string;
  partnerBusinessId: string;
  components: {
    serviceId: string;
    originalPrice: number;
    proposedBundlePrice: number;
    restrictions?: string[];
  }[];
  proposedRevenueShare: number;
  validityPeriod: number; // days
  targetCustomerSegments: string[];
  specialTerms?: string;
}

export interface RevenueShareTransaction {
  transactionId: string;
  bundleId: string;
  partnershipId: string;
  customerPurchaseId: string;
  totalAmount: number;
  breakdown: {
    businessId: string;
    businessName: string;
    serviceAmount: number;
    commission: number;
    netAmount: number;
  }[];
  fees: {
    platformFee: number;
    processingFee: number;
  };
  status: 'pending' | 'processed' | 'disputed' | 'refunded';
  processedAt?: string;
  refundedAt?: string;
  createdAt: string;
}

// AI Integration Types
export interface PartnershipAIInsights {
  businessId: string;
  insights: {
    suggestedPartners: {
      businessId: string;
      businessName: string;
      compatibilityScore: number;
      reasoning: string[];
      projectedRevenue: number;
    }[];
    bundleOpportunities: {
      partnerBusinessId: string;
      suggestedBundle: string;
      demandScore: number;
      revenueProjection: number;
    }[];
    performanceOptimizations: {
      partnershipId: string;
      suggestions: string[];
      potentialIncrease: number;
    }[];
  };
  generatedAt: string;
  confidence: number;
}

export interface CrossBusinessBundleNegotiationContext {
  customerId: string;
  customerBudget: number;
  desiredService: string;
  location: string;
  availablePartnerships: Partnership[];
  possibleBundles: CrossBusinessBundle[];
  aiRecommendations: {
    bundleId: string;
    reasoning: string;
    negotiationStrategy: string;
    fallbackOptions: string[];
  }[];
} 