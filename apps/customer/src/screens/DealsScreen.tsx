import React, { useEffect, useState, useCallback } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  FlatList, 
  TouchableOpacity, 
  ActivityIndicator,
  RefreshControl,
  Alert,
  TextInput,
  Platform
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import { useDealDiscoveryStore } from '../stores/dealDiscoveryStore';
import { CustomerDeal, CustomerDealFilters } from '../services/dealDiscoveryService';
import { theme, typography, spacing, borderRadius, components } from '../theme';

interface SearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
  onSubmit: () => void;
  placeholder?: string;
}

const SearchBar: React.FC<SearchBarProps> = ({ value, onChangeText, onSubmit, placeholder = "Search deals..." }) => {
  return (
    <View style={styles.searchContainer}>
      <TextInput
        style={styles.searchInput}
        value={value}
        onChangeText={onChangeText}
        onSubmitEditing={onSubmit}
        placeholder={placeholder}
        placeholderTextColor={theme.text.tertiary}
        returnKeyType="search"
      />
      <TouchableOpacity style={styles.searchButton} onPress={onSubmit}>
        <Icon name="search-outline" size={20} color="white" />
      </TouchableOpacity>
    </View>
  );
};

interface FilterChipProps {
  label: string;
  isSelected: boolean;
  onPress: () => void;
}

const FilterChip: React.FC<FilterChipProps> = ({ label, isSelected, onPress }) => {
  return (
    <TouchableOpacity 
      style={[styles.filterChip, isSelected && styles.filterChipSelected]} 
      onPress={onPress}
    >
      <Text style={[styles.filterChipText, isSelected && styles.filterChipTextSelected]}>
        {label}
      </Text>
    </TouchableOpacity>
  );
};

interface DealItemProps {
  deal: CustomerDeal;
  onPress: () => void;
}

const DealItem: React.FC<DealItemProps> = ({ deal, onPress }) => {
  const getDiscountText = () => {
    if (deal.dealType === 'percentage') {
      return `${deal.discountValue}% OFF`;
    } else if (deal.dealType === 'fixed') {
      return `$${deal.discountValue} OFF`;
    } else if (deal.dealType === 'bogo') {
      return 'BUY ONE GET ONE';
    } else if (deal.dealType === 'package') {
      return 'PACKAGE DEAL';
    } else if (deal.dealType === 'loyalty') {
      return 'LOYALTY REWARD';
    } else if (deal.dealType === 'time-based') {
      return 'LIMITED TIME';
    }
    return `${deal.discountValue}% OFF`;
  };

  const getPriceText = () => {
    if (deal.finalPrice && deal.originalPrice) {
      return `$${deal.finalPrice} (was $${deal.originalPrice})`;
    } else if (deal.originalPrice) {
      return `Starting at $${deal.originalPrice}`;
    }
    return 'See details';
  };

  const getRedemptionText = () => {
    if (deal.maxRedemptions) {
      const remaining = deal.maxRedemptions - deal.currentRedemptions;
      return `${remaining} left`;
    }
    return null;
  };

  return (
    <TouchableOpacity style={styles.dealItem} onPress={onPress}>
      <View style={styles.dealHeader}>
        <View style={styles.dealTitleContainer}>
          <Text style={styles.dealTitle} numberOfLines={2}>{deal.title}</Text>
          {deal.business && (
            <Text style={styles.businessName}>{deal.business.name}</Text>
          )}
        </View>
        <View style={styles.dealBadgeContainer}>
          <View style={styles.discountBadge}>
            <Text style={styles.discountText}>{getDiscountText()}</Text>
          </View>
          {getRedemptionText() && (
            <Text style={styles.redemptionText}>{getRedemptionText()}</Text>
          )}
        </View>
      </View>
      
      <Text style={styles.dealDescription} numberOfLines={2}>
        {deal.description}
      </Text>
      
      <View style={styles.dealFooter}>
        <Text style={styles.priceText}>{getPriceText()}</Text>
        <View style={styles.dealMeta}>
          <Text style={styles.categoryChip}>{deal.category.replace('-', ' ')}</Text>
          {deal.business?.address && (
            <Text style={styles.locationText}>
              {deal.business.address.city}, {deal.business.address.state}
            </Text>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
};

export const DealsScreen: React.FC = () => {
  const {
    deals,
    isLoading,
    isLoadingMore,
    hasMore,
    error,
    searchQuery,
    selectedCategory,
    selectedDealType,
    discoverDeals,
    searchDeals,
    filterDeals,
    loadMoreDeals,
    refreshDeals,
    setSearchQuery,
    clearFilters,
  } = useDealDiscoveryStore();

  const [localSearchQuery, setLocalSearchQuery] = useState(searchQuery);
  const [showFilters, setShowFilters] = useState(false);

  const categories = [
    { value: null, label: 'All Categories' },
    { value: 'new-customer', label: 'New Customer' },
    { value: 'returning', label: 'Returning' },
    { value: 'seasonal', label: 'Seasonal' },
    { value: 'flash-sale', label: 'Flash Sale' },
    { value: 'group', label: 'Group' },
    { value: 'referral', label: 'Referral' },
  ] as const;

  const dealTypes = [
    { value: null, label: 'All Types' },
    { value: 'percentage', label: 'Percentage Off' },
    { value: 'fixed', label: 'Fixed Amount' },
    { value: 'bogo', label: 'Buy One Get One' },
    { value: 'package', label: 'Package Deal' },
    { value: 'loyalty', label: 'Loyalty' },
    { value: 'time-based', label: 'Limited Time' },
  ] as const;

  useEffect(() => {
    // Load deals when screen loads
    if (deals.length === 0) {
      loadDeals();
    }
  }, []);

  useEffect(() => {
    // Sync local search with store
    setLocalSearchQuery(searchQuery);
  }, [searchQuery]);

  const loadDeals = async () => {
    await discoverDeals();
  };

  const handleSearch = useCallback(async () => {
    if (localSearchQuery.trim()) {
      await searchDeals(localSearchQuery.trim());
    } else {
      await loadDeals();
    }
  }, [localSearchQuery, searchDeals, loadDeals]);

  const handleCategoryFilter = async (category: typeof categories[number]['value']) => {
    const filters: CustomerDealFilters = {};
    if (category) filters.category = category;
    await filterDeals(filters);
  };

  const handleDealTypeFilter = async (dealType: typeof dealTypes[number]['value']) => {
    const filters: CustomerDealFilters = {};
    if (dealType) filters.dealType = dealType;
    await filterDeals(filters);
  };

  const handleClearFilters = async () => {
    setLocalSearchQuery('');
    clearFilters();
    await loadDeals();
  };

  const handleRefresh = async () => {
    await refreshDeals();
  };

  const handleLoadMore = async () => {
    if (hasMore && !isLoadingMore) {
      await loadMoreDeals();
    }
  };

  const handleDealPress = (deal: CustomerDeal) => {
    // TODO: Navigate to deal detail screen
    Alert.alert(
      deal.title,
      `${deal.description}\n\nBusiness: ${deal.business?.name || 'Unknown'}\nDiscount: ${deal.discountValue}${deal.dealType === 'percentage' ? '%' : '$'} off\n\nAddress: ${deal.business?.address ? `${deal.business.address.street}, ${deal.business.address.city}` : 'Not available'}`,
      [{ text: 'OK' }]
    );
  };

  const renderDealItem = ({ item }: { item: CustomerDeal }) => (
    <DealItem deal={item} onPress={() => handleDealPress(item)} />
  );

  const renderLoadMoreFooter = () => {
    if (!isLoadingMore) return null;
    
    return (
      <View style={styles.loadMoreContainer}>
        <ActivityIndicator size="small" color={theme.primary.main} />
        <Text style={styles.loadMoreText}>Loading more deals...</Text>
      </View>
    );
  };

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Icon 
        name={error ? 'warning-outline' : 'search-outline'} 
        size={48} 
        color={error ? theme.warning.main : theme.neutral[400]} 
        style={styles.emptyStateIcon}
      />
      <Text style={styles.emptyStateTitle}>
        {error ? 'Unable to load deals' : 'No deals found'}
      </Text>
      <Text style={styles.emptyStateText}>
        {error 
          ? 'Please check your connection and try again.' 
          : searchQuery || selectedCategory || selectedDealType
            ? 'Try adjusting your search or filters.'
            : 'Check back soon for amazing deals from local businesses!'
        }
      </Text>
      {error ? (
        <TouchableOpacity style={styles.retryButton} onPress={loadDeals}>
          <Text style={styles.retryButtonText}>Try Again</Text>
        </TouchableOpacity>
      ) : (searchQuery || selectedCategory || selectedDealType) ? (
        <TouchableOpacity style={styles.retryButton} onPress={handleClearFilters}>
          <Text style={styles.retryButtonText}>Clear Filters</Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Deals</Text>
        <TouchableOpacity 
          style={styles.filterToggle} 
          onPress={() => setShowFilters(!showFilters)}
        >
          <Icon 
            name={showFilters ? 'close-outline' : 'options-outline'} 
            size={20} 
            color={theme.primary.main} 
          />
        </TouchableOpacity>
      </View>

      {/* Search Bar */}
      <SearchBar
        value={localSearchQuery}
        onChangeText={setLocalSearchQuery}
        onSubmit={handleSearch}
        placeholder="Search deals, businesses..."
      />

      {/* Filters */}
      {showFilters && (
        <View style={styles.filtersContainer}>
          {/* Category Filters */}
          <View style={styles.filterSection}>
            <Text style={styles.filterSectionTitle}>Categories</Text>
            <FlatList
              horizontal
              data={categories}
              renderItem={({ item }) => (
                <FilterChip
                  label={item.label}
                  isSelected={selectedCategory === item.value}
                  onPress={() => handleCategoryFilter(item.value)}
                />
              )}
              keyExtractor={(item) => `category-${item.value || 'all'}`}
              showsHorizontalScrollIndicator={false}
              style={styles.filterList}
            />
          </View>

          {/* Deal Type Filters */}
          <View style={styles.filterSection}>
            <Text style={styles.filterSectionTitle}>Deal Types</Text>
            <FlatList
              horizontal
              data={dealTypes}
              renderItem={({ item }) => (
                <FilterChip
                  label={item.label}
                  isSelected={selectedDealType === item.value}
                  onPress={() => handleDealTypeFilter(item.value)}
                />
              )}
              keyExtractor={(item) => `dealtype-${item.value || 'all'}`}
              showsHorizontalScrollIndicator={false}
              style={styles.filterList}
            />
          </View>

          {/* Clear Filters */}
          {(searchQuery || selectedCategory || selectedDealType) && (
            <TouchableOpacity style={styles.clearFiltersButton} onPress={handleClearFilters}>
              <Text style={styles.clearFiltersText}>Clear All Filters</Text>
            </TouchableOpacity>
          )}
        </View>
      )}

      {/* Deals List */}
      <FlatList
        data={deals}
        renderItem={renderDealItem}
        keyExtractor={(item) => item.id}
        refreshControl={
          <RefreshControl refreshing={isLoading} onRefresh={handleRefresh} />
        }
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.5}
        ListFooterComponent={renderLoadMoreFooter}
        ListEmptyComponent={!isLoading ? renderEmptyState : null}
        contentContainerStyle={deals.length === 0 ? styles.emptyContainer : styles.listContainer}
        showsVerticalScrollIndicator={false}
      />

      {/* Loading State */}
      {isLoading && deals.length === 0 && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="large" color={theme.primary.main} />
          <Text style={styles.loadingText}>Finding amazing deals...</Text>
        </View>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.background.secondary,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.lg,
    backgroundColor: theme.background.primary,
    borderBottomWidth: 1,
    borderBottomColor: theme.neutral[200],
  },
  headerTitle: {
    ...typography.h2,
  },
  filterToggle: {
    padding: spacing.sm,
    borderRadius: borderRadius.sm,
    backgroundColor: theme.neutral[100],
  },
  searchContainer: {
    flexDirection: 'row',
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    backgroundColor: theme.background.primary,
    borderBottomWidth: 1,
    borderBottomColor: theme.neutral[200],
    gap: spacing.sm,
  },
  searchInput: {
    ...components.input,
    flex: 1,
  },
  searchButton: {
    ...components.button,
    width: 40,
    height: 40,
    paddingVertical: 0,
    paddingHorizontal: 0,
  },
  filtersContainer: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E7',
  },
  filterSection: {
    marginBottom: 12,
  },
  filterSectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: 8,
    paddingHorizontal: 20,
  },
  filterList: {
    paddingHorizontal: 16,
  },
  filterChip: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    marginHorizontal: 4,
    backgroundColor: '#F2F2F7',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E5E5E7',
  },
  filterChipSelected: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  filterChipText: {
    fontSize: 14,
    color: '#666666',
    fontWeight: '500',
  },
  filterChipTextSelected: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  clearFiltersButton: {
    marginHorizontal: 20,
    paddingVertical: 8,
    alignItems: 'center',
  },
  clearFiltersText: {
    fontSize: 14,
    color: '#FF3B30',
    fontWeight: '600',
  },
  listContainer: {
    padding: 16,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  dealItem: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E5E5E7',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  dealHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  dealTitleContainer: {
    flex: 1,
    marginRight: 12,
  },
  dealTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1A1A1A',
    marginBottom: 4,
  },
  businessName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666666',
  },
  dealBadgeContainer: {
    alignItems: 'flex-end',
  },
  discountBadge: {
    backgroundColor: '#FF3B30',
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 6,
    marginBottom: 4,
  },
  discountText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  redemptionText: {
    fontSize: 11,
    color: '#666666',
    fontWeight: '500',
  },
  dealDescription: {
    fontSize: 14,
    color: '#666666',
    marginBottom: 12,
    lineHeight: 20,
  },
  dealFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  priceText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#007AFF',
  },
  dealMeta: {
    alignItems: 'flex-end',
  },
  categoryChip: {
    backgroundColor: '#F2F2F7',
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 6,
    fontSize: 12,
    color: '#666666',
    textTransform: 'capitalize',
    marginBottom: 2,
  },
  locationText: {
    fontSize: 11,
    color: '#999999',
  },
  loadMoreContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 16,
    gap: 8,
  },
  loadMoreText: {
    fontSize: 14,
    color: '#666666',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: spacing.huge,
    paddingHorizontal: spacing.xxl,
  },
  emptyStateIcon: {
    marginBottom: spacing.lg,
  },
  emptyStateTitle: {
    ...typography.h3,
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  emptyStateText: {
    fontSize: 16,
    color: '#666666',
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 22,
  },
  retryButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(248, 249, 250, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666666',
    textAlign: 'center',
  },
});
