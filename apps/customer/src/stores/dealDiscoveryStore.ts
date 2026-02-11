import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import { 
  DealDiscoveryService, 
  CustomerDeal, 
  CustomerDealFilters, 
  DealDiscoveryResponse 
} from '../services/dealDiscoveryService';

// Get storage based on platform
const getStorage = () => {
  if (Platform.OS === 'web') {
    return createJSONStorage(() => localStorage);
  }
  return createJSONStorage(() => AsyncStorage);
};

export interface DealDiscoveryState {
  // Deals data
  deals: CustomerDeal[];
  featuredDeals: CustomerDeal[];
  isLoading: boolean;
  error: string | null;
  
  // Pagination
  hasMore: boolean;
  offset: number;
  limit: number;
  totalCount: number;
  
  // Filters
  filters: CustomerDealFilters;
  searchQuery: string;
  
  // Favorites
  favorites: CustomerDeal[];
  favoriteIds: Set<string>;
  favoritesLoading: boolean;
  favoritesError: string | null;
  
  // Actions
  setDeals: (deals: CustomerDeal[], totalCount: number, hasMore: boolean) => void;
  setFeaturedDeals: (deals: CustomerDeal[]) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setFilters: (filters: CustomerDealFilters) => void;
  setSearchQuery: (query: string) => void;
  resetPagination: () => void;
  loadMoreDeals: () => Promise<void>;
  refreshDeals: () => Promise<void>;
  discoverDeals: (newFilters?: CustomerDealFilters) => Promise<void>;
  
  // Favorites actions
  setFavorites: (favorites: CustomerDeal[]) => void;
  setFavoritesLoading: (loading: boolean) => void;
  setFavoritesError: (error: string | null) => void;
  addToFavorites: (dealId: string, businessId: string) => Promise<boolean>;
  removeFromFavorites: (dealId: string) => Promise<boolean>;
  loadFavorites: () => Promise<void>;
  checkFavoriteStatus: (dealId: string) => Promise<boolean>;
  isFavorite: (dealId: string) => boolean;
  
  // Persistence
  loadFromStorage: () => Promise<void>;
  saveToStorage: () => Promise<void>;
}

export const useDealDiscoveryStore = create<DealDiscoveryState>()(
  persist(
    (set, get) => ({
      // Initial state
      deals: [],
      featuredDeals: [],
      isLoading: false,
      error: null,
      searchQuery: '',
      selectedCategory: null,
      selectedDealType: null,
      totalCount: 0,
      offset: 0,
      limit: 20,
      hasMore: false,
      userLocation: null,

      // Basic setters
      setLoading: (loading: boolean) => set({ isLoading: loading }),
      setError: (error: string | null) => set({ error }),
      setSearchQuery: (query: string) => set({ searchQuery: query }),
      setSelectedCategory: (category: CustomerDeal['category'] | null) => set({ selectedCategory: category }),
      setSelectedDealType: (dealType: CustomerDeal['dealType'] | null) => set({ selectedDealType: dealType }),
      setUserLocation: (location: { latitude: number; longitude: number } | null) => set({ userLocation: location }),

      // Discover deals with filters
      discoverDeals: async (filters?: CustomerDealFilters, append: boolean = false) => {
        try {
          const state = get();
          
          if (!append) {
            set({ isLoading: true, error: null, offset: 0 });
          } else {
            set({ isLoadingMore: true, error: null });
          }

          const currentFilters: CustomerDealFilters = {
            ...filters,
            limit: state.limit,
            offset: append ? state.offset : 0,
          };

          // Add user location if available and not overridden
          if (state.userLocation && !filters?.location) {
            currentFilters.location = {
              latitude: state.userLocation.latitude,
              longitude: state.userLocation.longitude,
              radius: 10, // Default 10 mile radius
            };
          }

          const response = await DealDiscoveryService.discoverDeals(currentFilters);

          if (response.success && response.data) {
            const newDeals = response.data.deals;
            
            set({
              deals: append ? [...state.deals, ...newDeals] : newDeals,
              totalCount: response.data.totalCount,
              offset: response.data.offset + response.data.limit,
              hasMore: response.data.hasMore,
              isLoading: false,
              isLoadingMore: false,
              error: null,
            });

            return true;
          } else {
            set({ 
              error: response.error || response.message || 'Failed to discover deals',
              isLoading: false,
              isLoadingMore: false,
            });
            return false;
          }
        } catch (error: any) {
          console.error('Error discovering deals:', error);
          set({ 
            error: error.message || 'Failed to discover deals',
            isLoading: false,
            isLoadingMore: false,
          });
          return false;
        }
      },

      // Search deals by text
      searchDeals: async (searchTerm: string) => {
        const state = get();
        set({ searchQuery: searchTerm });
        
        const filters: CustomerDealFilters = { search: searchTerm };
        if (state.selectedCategory) filters.category = state.selectedCategory;
        if (state.selectedDealType) filters.dealType = state.selectedDealType;
        
        return state.discoverDeals(filters);
      },

      // Filter deals
      filterDeals: async (filters: CustomerDealFilters) => {
        const state = get();
        
        // Update state with new filters
        if (filters.category !== undefined) {
          set({ selectedCategory: filters.category });
        }
        if (filters.dealType !== undefined) {
          set({ selectedDealType: filters.dealType });
        }
        
        const finalFilters = { ...filters };
        if (state.searchQuery) finalFilters.search = state.searchQuery;
        
        return state.discoverDeals(finalFilters);
      },

      // Load more deals (pagination)
      loadMoreDeals: async () => {
        const state = get();
        
        if (!state.hasMore || state.isLoadingMore) {
          return false;
        }

        const filters: CustomerDealFilters = {};
        if (state.searchQuery) filters.search = state.searchQuery;
        if (state.selectedCategory) filters.category = state.selectedCategory;
        if (state.selectedDealType) filters.dealType = state.selectedDealType;

        return state.discoverDeals(filters, true); // append = true
      },

      // Get featured deals
      getFeaturedDeals: async () => {
        try {
          set({ isLoading: true, error: null });

          const response = await DealDiscoveryService.getFeaturedDeals(10);

          if (response.success && response.data) {
            set({
              featuredDeals: response.data.deals,
              isLoading: false,
              error: null,
            });
            return true;
          } else {
            set({ 
              error: response.error || response.message || 'Failed to get featured deals',
              isLoading: false,
            });
            return false;
          }
        } catch (error: any) {
          console.error('Error getting featured deals:', error);
          set({ 
            error: error.message || 'Failed to get featured deals',
            isLoading: false,
          });
          return false;
        }
      },

      // Refresh deals (reload current filters)
      refreshDeals: async () => {
        const state = get();
        const filters: CustomerDealFilters = {};
        if (state.searchQuery) filters.search = state.searchQuery;
        if (state.selectedCategory) filters.category = state.selectedCategory;
        if (state.selectedDealType) filters.dealType = state.selectedDealType;
        
        return state.discoverDeals(filters);
      },

      // Get a single deal by ID
      getDealById: async (dealId: string): Promise<CustomerDeal | null> => {
        try {
          const response = await DealDiscoveryService.getDeal(dealId);
          
          if (response.success && response.data) {
            return response.data;
          } else {
            console.error('Failed to get deal:', response.error || response.message);
            return null;
          }
        } catch (error: any) {
          console.error('Error getting deal:', error);
          return null;
        }
      },

      // Clear all filters
      clearFilters: () => {
        set({
          searchQuery: '',
          selectedCategory: null,
          selectedDealType: null,
        });
      },

      // Clear deals data
      clearDeals: () => {
        set({
          deals: [],
          featuredDeals: [],
          totalCount: 0,
          offset: 0,
          hasMore: false,
        });
      },

      // Reset entire store
      reset: () => {
        set({
          deals: [],
          featuredDeals: [],
          isLoading: false,
          isLoadingMore: false,
          error: null,
          searchQuery: '',
          selectedCategory: null,
          selectedDealType: null,
          totalCount: 0,
          offset: 0,
          hasMore: false,
          userLocation: null,
        });
      },
    }),
    {
      name: 'deal-discovery-storage',
      storage: getStorage(),
      // Only persist non-sensitive data
      partialize: (state) => ({
        featuredDeals: state.featuredDeals,
        searchQuery: state.searchQuery,
        selectedCategory: state.selectedCategory,
        selectedDealType: state.selectedDealType,
        userLocation: state.userLocation,
      }),
    }
  )
); 