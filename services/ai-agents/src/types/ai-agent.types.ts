// ============================================================================
// AI AGENT TYPES
// ============================================================================

export interface AIAgentProfile {
  userId: string;
  agentType: 'customer' | 'business';
  personality: PersonalityConfig;
  learningData: LearningMetrics;
  preferences: UserPreferences;
  negotiationHistory: NegotiationSummary[];
  createdAt: string;
  updatedAt: string;
}

export interface PersonalityConfig {
  // Negotiation style traits (0-100 scale)
  aggressiveness: number;        // 0 = very passive, 100 = very aggressive
  patience: number;              // 0 = wants quick decisions, 100 = willing to wait
  qualitySensitivity: number;    // 0 = price-focused, 100 = quality-focused
  riskTolerance: number;         // 0 = risk-averse, 100 = risk-seeking
  socialOrientation: number;     // 0 = individual focus, 100 = group coordination
  
  // Communication style
  communicationStyle: 'formal' | 'casual' | 'friendly' | 'professional';
  responseLength: 'concise' | 'moderate' | 'detailed';
  
  // Behavioral traits
  openToExperimentation: boolean;
  loyaltyPriority: boolean;
  priceFlexibility: number;      // 0-100 scale
}

export interface LearningMetrics {
  totalNegotiations: number;
  successfulDeals: number;
  averageSavingsAchieved: number;
  preferredCategories: string[];
  timePreferences: TimePreference[];
  learningConfidence: number;    // 0-100 scale
}

export interface UserPreferences {
  maxBudget?: number;
  preferredCategories: string[];
  timeConstraints: TimeConstraint[];
  qualityRequirements: QualityRequirement[];
  communicationPreferences: CommunicationPreference;
  
  // Business-specific preferences
  negotiationLimits?: {
    minimumDiscount: number;
    maximumDiscount: number;
    priceFlexibility: number;
  };
  autoApproval?: {
    enabled: boolean;
    discountThreshold: number;
    requiresReview: number;
  };
  responseStyle?: {
    tone: string;
    speed: string;
    detailLevel: string;
  };
}

export interface TimePreference {
  dayOfWeek: string;
  timeRange: string;
  preference: number;  // 0-100 scale
}

export interface TimeConstraint {
  type: 'available' | 'unavailable';
  dayOfWeek: string;
  startTime: string;
  endTime: string;
}

export interface QualityRequirement {
  category: string;
  minimumRating: number;
  mustHaveFeatures: string[];
  dealBreakers: string[];
}

export interface CommunicationPreference {
  preferredLanguage: string;
  notificationTiming: 'immediate' | 'batched' | 'scheduled';
  channelPreferences: ('push' | 'email' | 'sms')[];
}

// ============================================================================
// CONVERSATION TYPES
// ============================================================================

export interface Conversation {
  conversationId: string;
  messageId: string;
  participants: ConversationParticipant[];
  messageType: 'human' | 'ai_customer' | 'ai_business';
  content: MessageContent;
  timestamp: string;
  negotiationState?: NegotiationState;
  ttl?: number;  // TTL for auto cleanup
}

export interface ConversationParticipant {
  participantId: string;
  participantType: 'customer' | 'business' | 'ai_customer' | 'ai_business';
  name: string;
  isActive: boolean;
}

export interface MessageContent {
  text?: string;
  offer?: NegotiationOffer;
  attachments?: MessageAttachment[];
  systemData?: any;
}

export interface MessageAttachment {
  type: 'image' | 'document' | 'deal' | 'booking';
  url: string;
  metadata: any;
}

// ============================================================================
// NEGOTIATION TYPES
// ============================================================================

export interface NegotiationSession {
  sessionId: string;
  version: string;
  customerId: string;
  businessId: string;
  dealId?: string;
  status: 'active' | 'completed' | 'expired' | 'cancelled';
  currentOffer: NegotiationOffer;
  offerHistory: NegotiationOffer[];
  negotiationContext: NegotiationContext;
  finalDeal?: FinalizedDeal;
  expiresAt: string;
  createdAt: string;
  updatedAt: string;
  ttl?: number;
}

export interface NegotiationOffer {
  offerId: string;
  offerType: 'initial' | 'counter' | 'final';
  fromParticipant: string;
  toParticipant: string;
  
  // Core offer details
  basePrice: number;
  finalPrice: number;
  discount: number;
  
  // Multi-dimensional negotiation variables
  timing: TimingOffer;
  services: ServiceOffer[];
  bundles: BundleOffer[];
  extras: ExtraOffer[];
  conditions: OfferCondition[];
  
  // Negotiation metadata
  reasoning: string;
  confidence: number;
  urgency: 'low' | 'medium' | 'high';
  expiresAt?: string;
  
  createdAt: string;
}

export interface TimingOffer {
  preferredDate?: string;
  timeSlots: TimeSlot[];
  flexibility: 'rigid' | 'moderate' | 'flexible';
  peakTimePremium?: number;
  offPeakDiscount?: number;
}

export interface TimeSlot {
  startTime: string;
  endTime: string;
  date: string;
  available: boolean;
  price?: number;
}

export interface ServiceOffer {
  serviceId: string;
  serviceName: string;
  included: boolean;
  price: number;
  duration?: number;
  provider?: string;
}

export interface BundleOffer {
  bundleId: string;
  bundleName: string;
  services: string[];
  bundlePrice: number;
  savings: number;
  description: string;
}

export interface ExtraOffer {
  extraId: string;
  extraName: string;
  price: number;
  optional: boolean;
  description: string;
}

export interface OfferCondition {
  conditionId: string;
  type: 'loyalty_signup' | 'referral_required' | 'review_required' | 'future_booking' | 'minimum_spend';
  description: string;
  value?: any;
  required: boolean;
}

export interface NegotiationContext {
  originalDeal?: any;
  businessCategory: string;
  customerPreferences: UserPreferences;
  businessConstraints: BusinessConstraints;
  marketConditions: MarketConditions;
  previousInteractions: InteractionSummary[];
}

export interface BusinessConstraints {
  minimumProfit: number;
  inventoryLevels: InventoryLevel[];
  staffAvailability: StaffAvailability[];
  seasonalPricing: SeasonalPricing[];
  competitorPricing: CompetitorPricing[];
}

export interface InventoryLevel {
  itemId: string;
  itemName: string;
  currentStock: number;
  targetStock: number;
  urgencyToSell: number;  // 0-100 scale
}

export interface StaffAvailability {
  staffId: string;
  staffName: string;
  availability: TimeSlot[];
  skillLevel: number;
  premium: number;
}

export interface SeasonalPricing {
  season: string;
  priceModifier: number;
  demandLevel: 'low' | 'medium' | 'high';
  validFrom: string;
  validTo: string;
}

export interface CompetitorPricing {
  competitorId: string;
  competitorName: string;
  similarServicePrice: number;
  qualityRating: number;
  lastUpdated: string;
}

export interface MarketConditions {
  demandLevel: 'low' | 'medium' | 'high';
  seasonality: 'low' | 'peak' | 'off-peak';
  competitionDensity: number;
  economicIndicators: EconomicIndicator[];
}

export interface EconomicIndicator {
  indicator: string;
  value: number;
  trend: 'up' | 'down' | 'stable';
  impact: 'positive' | 'negative' | 'neutral';
}

export interface InteractionSummary {
  interactionId: string;
  interactionType: 'negotiation' | 'booking' | 'review' | 'complaint';
  outcome: 'successful' | 'failed' | 'partial';
  satisfaction: number;  // 0-100 scale
  date: string;
  notes: string;
}

export interface FinalizedDeal {
  dealId: string;
  finalPrice: number;
  agreedServices: ServiceOffer[];
  agreedTiming: TimingOffer;
  conditions: OfferCondition[];
  paymentTerms: PaymentTerms;
  cancellationPolicy: CancellationPolicy;
  createdAt: string;
}

export interface PaymentTerms {
  totalAmount: number;
  depositRequired: number;
  paymentMethod: string;
  paymentSchedule: PaymentScheduleItem[];
}

export interface PaymentScheduleItem {
  amount: number;
  dueDate: string;
  description: string;
}

export interface CancellationPolicy {
  hoursBeforeFree: number;
  penaltyStructure: PenaltyTier[];
  refundPolicy: string;
}

export interface PenaltyTier {
  hoursBeforeMin: number;
  hoursBeforeMax: number;
  penaltyPercentage: number;
}

// ============================================================================
// NEGOTIATION STATE TYPES
// ============================================================================

export interface NegotiationState {
  phase: 'discovery' | 'initial_offer' | 'negotiation' | 'final_terms' | 'agreement' | 'completion';
  roundNumber: number;
  lastAction: 'customer_offer' | 'business_counter' | 'customer_counter' | 'acceptance' | 'rejection';
  stateData: any;
  nextActions: string[];
}

export interface NegotiationSummary {
  sessionId: string;
  businessId: string;
  category: string;
  outcome: 'successful' | 'failed' | 'abandoned';
  finalPrice: number;
  originalPrice: number;
  savingsAchieved: number;
  negotiationRounds: number;
  duration: number;  // minutes
  satisfaction: number;  // 0-100 scale
  date: string;
}

// ============================================================================
// API TYPES
// ============================================================================

export interface AIAgentRequest {
  action: string;
  payload: any;
  context: RequestContext;
}

export interface AIAgentResponse {
  success: boolean;
  data?: any;
  error?: string;
  metadata?: any;
}

export interface RequestContext {
  userId: string;
  userType: 'customer' | 'business';
  conversationId?: string;
  sessionId?: string;
  timestamp: string;
}

// ============================================================================
// OPENAI INTEGRATION TYPES
// ============================================================================

export interface AIPromptContext {
  userProfile: AIAgentProfile;
  conversationHistory: Conversation[];
  currentOffer?: NegotiationOffer;
  businessContext?: any;
  marketContext?: MarketConditions;
  
  // NEW: Booking Intelligence Context
  bookingContext?: {
    slowPeriods: any[];
    occupancyTrends: Record<string, any>;
    suggestedDeals: any[];
    businessCategory: string;
  };
}

export interface AIResponse {
  responseText: string;
  suggestedOffer?: NegotiationOffer;
  confidence: number;
  reasoning: string;
  nextSteps: string[];
}

// ============================================================================
// WEBSOCKET TYPES
// ============================================================================

export interface WebSocketMessage {
  type: 'message' | 'offer' | 'counter_offer' | 'acceptance' | 'rejection' | 'system';
  from: string;
  to: string;
  conversationId: string;
  sessionId?: string;
  payload: any;
  timestamp: string;
}

export interface WebSocketConnection {
  connectionId: string;
  userId: string;
  userType: 'customer' | 'business';
  conversationId?: string;
  isActive: boolean;
  connectedAt: string;
}

// ============================================================================
// ANALYTICS TYPES
// ============================================================================

export interface NegotiationAnalytics {
  totalNegotiations: number;
  successRate: number;
  averageSavings: number;
  averageDuration: number;
  topCategories: CategoryAnalytic[];
  timePatterns: TimePatternAnalytic[];
  satisfactionMetrics: SatisfactionMetric[];
}

export interface CategoryAnalytic {
  category: string;
  negotiations: number;
  successRate: number;
  averageSavings: number;
}

export interface TimePatternAnalytic {
  timeRange: string;
  activity: number;
  successRate: number;
}

export interface SatisfactionMetric {
  metric: string;
  value: number;
  trend: 'improving' | 'declining' | 'stable';
} 