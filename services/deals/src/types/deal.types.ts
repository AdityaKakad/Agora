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

export interface UpdateDealRequest extends Partial<CreateDealRequest> {
  id: string;
}

export interface DealFilters {
  isActive?: boolean;
  category?: Deal['category'];
  dealType?: Deal['dealType'];
  search?: string;
}

export interface DealStats {
  total: number;
  active: number;
  inactive: number;
  totalRedemptions: number;
  avgRedemptions: number;
}

export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
}

export interface GetDealsResponse extends ApiResponse {
  data?: {
    deals: Deal[];
    stats: DealStats;
  };
}

export interface GetDealResponse extends ApiResponse {
  data?: Deal;
}

export interface CreateDealResponse extends ApiResponse {
  data?: Deal;
}

export interface UpdateDealResponse extends ApiResponse {
  data?: Deal;
}

export interface DeleteDealResponse extends ApiResponse {
  data?: {
    deletedId: string;
  };
}

// Customer-specific types for deal discovery
export interface CustomerDealFilters {
  category?: Deal['category'];
  dealType?: Deal['dealType'];
  search?: string;
  maxPrice?: number;
  minDiscount?: number;
  location?: {
    latitude: number;
    longitude: number;
    radius?: number; // in miles or km
  };
  limit?: number;
  offset?: number;
}

export interface EnhancedDeal extends Deal {
  business: {
    id: string;
    name: string;
    description?: string;
    category: string;
    address: {
      street: string;
      city: string;
      state: string;
      zipCode: string;
      country: string;
    };
    phone: string;
    email?: string;
    website?: string;
  } | null;
}

export interface CustomerDealsResponse extends ApiResponse<{
  deals: EnhancedDeal[];
  totalCount: number;
  offset: number;
  limit: number;
  hasMore: boolean;
}> {}

// Customer Favorites types
export interface CustomerFavorite {
  userId: string;
  dealId: string;
  businessId: string;
  createdAt: string;
}

export interface AddFavoriteRequest {
  dealId: string;
  businessId: string;
}

export interface RemoveFavoriteRequest {
  dealId: string;
}

export interface CustomerFavoritesResponse extends ApiResponse<{
  favorites: EnhancedDeal[];
  totalCount: number;
}> {}

export interface FavoriteStatusResponse extends ApiResponse<{
  isFavorite: boolean;
  dealId: string;
}> {}

// Redemption types
export interface DealRedemption {
  userId: string;
  redemptionId: string;
  dealId: string;
  businessId: string;
  status: 'PENDING' | 'VALIDATED' | 'EXPIRED' | 'CANCELLED';
  redemptionCode: string;
  redemptionDate: string;
  validationDate?: string;
  expiryDate: string;
  validatedBy?: string; // Business user who validated
  notes?: string;
}

export interface RedeemDealRequest {
  dealId: string;
  businessId: string;
}

export interface ValidateRedemptionRequest {
  redemptionCode: string;
  notes?: string;
}

export interface RedemptionResponse extends ApiResponse<{
  redemption: DealRedemption;
}> {}

export interface UserRedemptionsResponse extends ApiResponse<{
  redemptions: Array<DealRedemption & { deal?: EnhancedDeal }>;
  totalCount: number;
}> {}

export interface BusinessRedemptionsResponse extends ApiResponse<{
  redemptions: Array<DealRedemption & { deal?: EnhancedDeal; customer?: any }>;
  totalCount: number;
}> {}

export interface RedemptionValidationResponse extends ApiResponse<{
  redemption: DealRedemption;
  isValid: boolean;
}> {} 