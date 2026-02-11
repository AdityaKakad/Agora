import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/Ionicons';
import { DealDiscoveryService, CustomerDeal } from '../services/dealDiscoveryService';
import { useAuthStore } from '../stores/authStore';
import { theme, typography, spacing, borderRadius, components } from '../theme';

interface FavoriteItemProps {
  deal: CustomerDeal;
  onPress: () => void;
  onRemove: (dealId: string) => void;
}

const FavoriteItem: React.FC<FavoriteItemProps> = ({ deal, onPress, onRemove }) => {
  const [removing, setRemoving] = useState(false);

  const handleRemove = async () => {
    try {
      setRemoving(true);
      const result = await DealDiscoveryService.removeFavorite(deal.id);
      if (result.success) {
        onRemove(deal.id);
        Alert.alert('Success', 'Deal removed from favorites');
      } else {
        Alert.alert('Error', result.message || 'Failed to remove from favorites');
      }
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Something went wrong');
    } finally {
      setRemoving(false);
    }
  };

  const getDiscountText = () => {
    if (deal.dealType === 'percentage') {
      return `${deal.discountValue}% OFF`;
    } else if (deal.dealType === 'fixed') {
      return `$${deal.discountValue} OFF`;
    } else if (deal.dealType === 'bogo') {
      return 'BUY ONE GET ONE';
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

  return (
    <TouchableOpacity style={styles.favoriteItem} onPress={onPress}>
      <View style={styles.itemContent}>
        <View style={styles.itemHeader}>
          <Text style={styles.dealTitle} numberOfLines={2}>
            {deal.title}
          </Text>
          <TouchableOpacity 
            style={styles.removeButton}
            onPress={handleRemove}
            disabled={removing}
          >
            {removing ? (
              <ActivityIndicator size="small" color={theme.error.main} />
            ) : (
              <Icon name="close-circle-outline" size={24} color={theme.error.main} />
            )}
          </TouchableOpacity>
        </View>
        
        <View style={styles.businessInfo}>
          <Text style={styles.businessName}>
            {deal.business?.name || 'Business'}
          </Text>
          {deal.business?.address && (
            <Text style={styles.businessLocation} numberOfLines={1}>
              {deal.business.address.city}, {deal.business.address.state}
            </Text>
          )}
        </View>

        <View style={styles.dealInfo}>
          <View style={styles.discountBadge}>
            <Text style={styles.discountText}>{getDiscountText()}</Text>
          </View>
          <Text style={styles.priceText}>{getPriceText()}</Text>
        </View>

        <Text style={styles.description} numberOfLines={2}>
          {deal.description}
        </Text>
      </View>
    </TouchableOpacity>
  );
};

const EmptyState: React.FC<{ onBrowseDeals: () => void }> = ({ onBrowseDeals }) => (
  <View style={styles.emptyState}>
    <Icon name="heart-outline" size={64} color={theme.neutral[400]} style={styles.emptyIcon} />
    <Text style={styles.emptyTitle}>No Favorites Yet</Text>
    <Text style={styles.emptySubtitle}>
      Start browsing deals and tap the heart icon to save your favorites here
    </Text>
    <TouchableOpacity style={styles.browseButton} onPress={onBrowseDeals}>
      <Text style={styles.browseButtonText}>Browse Deals</Text>
    </TouchableOpacity>
  </View>
);

export const FavoritesScreen: React.FC = () => {
  const navigation = useNavigation();
  const { isAuthenticated } = useAuthStore();
  const [favorites, setFavorites] = useState<CustomerDeal[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadFavorites = async (showLoading = true) => {
    try {
      if (showLoading) setLoading(true);
      setError(null);

      if (!isAuthenticated) {
        setError('Please log in to view your favorites');
        return;
      }

      console.log('📥 Loading favorites...');
      const result = await DealDiscoveryService.getFavorites();
      console.log('📥 Favorites API result:', result);
      
      if (result.success && result.data) {
        console.log('✅ Favorites loaded:', result.data.favorites.length, 'deals');
        console.log('📋 Favorites data:', JSON.stringify(result.data.favorites, null, 2));
        setFavorites(result.data.favorites);
      } else {
        console.error('❌ Failed to load favorites:', result.message);
        setError(result.message || 'Failed to load favorites');
      }
    } catch (error: any) {
      console.error('❌ Load favorites error:', error);
      setError(error.message || 'Something went wrong');
    } finally {
      if (showLoading) setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadFavorites(false);
    setRefreshing(false);
  };

  const handleRemoveFavorite = async (dealId: string) => {
    try {
      console.log('🗑️ Removing favorite:', dealId);
      const result = await DealDiscoveryService.removeFavorite(dealId);
      if (result.success) {
        console.log('✅ Favorite removed successfully');
        // Remove from local state immediately
        setFavorites(prev => prev.filter(deal => deal.id !== dealId));
        Alert.alert('Success', 'Deal removed from favorites');
      } else {
        Alert.alert('Error', result.message || 'Failed to remove favorite');
      }
    } catch (error) {
      console.error('❌ Error removing favorite:', error);
      Alert.alert('Error', 'Failed to remove favorite');
    }
  };

  const handleDealPress = (deal: CustomerDeal) => {
    // Navigate to deal details (implement when deal details screen exists)
    Alert.alert('Deal Details', `Selected: ${deal.title}`);
  };

  const handleBrowseDeals = () => {
    navigation.navigate('Deals' as never);
  };

  useEffect(() => {
    loadFavorites();
  }, [isAuthenticated]);

  // Reload favorites when screen comes into focus
  useFocusEffect(
    React.useCallback(() => {
      if (isAuthenticated) {
        console.log('🔄 Favorites screen focused, reloading favorites...');
        loadFavorites();
      }
    }, [isAuthenticated])
  );

  if (!isAuthenticated) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>My Favorites</Text>
        </View>
        <View style={styles.emptyState}>
          <Icon name="lock-closed-outline" size={64} color={theme.neutral[400]} style={styles.emptyIcon} />
          <Text style={styles.emptyTitle}>Login Required</Text>
          <Text style={styles.emptySubtitle}>
            Please log in to view your favorite deals
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>My Favorites</Text>
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.primary.main} />
          <Text style={styles.loadingText}>Loading your favorites...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>My Favorites</Text>
        </View>
        <View style={styles.emptyState}>
          <Icon name="warning-outline" size={64} color={theme.warning.main} style={styles.emptyIcon} />
          <Text style={styles.emptyTitle}>Something went wrong</Text>
          <Text style={styles.emptySubtitle}>{error}</Text>
          <TouchableOpacity style={styles.browseButton} onPress={() => loadFavorites()}>
            <Text style={styles.browseButtonText}>Try Again</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Favorites</Text>
        <Text style={styles.headerSubtitle}>
          {favorites.length} {favorites.length === 1 ? 'deal' : 'deals'} saved
        </Text>
      </View>

      {favorites.length === 0 ? (
        <EmptyState onBrowseDeals={handleBrowseDeals} />
      ) : (
        <FlatList
          data={favorites}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <FavoriteItem
              deal={item}
              onPress={() => handleDealPress(item)}
              onRemove={handleRemoveFavorite}
            />
          )}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              colors={[theme.primary.main]}
              tintColor={theme.primary.main}
            />
          }
          showsVerticalScrollIndicator={false}
        />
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
    padding: spacing.xl,
    borderBottomWidth: 1,
    borderBottomColor: theme.neutral[200],
    backgroundColor: theme.background.primary,
  },
  headerTitle: {
    ...typography.h2,
    marginBottom: spacing.xs,
  },
  headerSubtitle: {
    ...typography.body2,
    color: theme.text.secondary,
  },
  listContent: {
    padding: spacing.lg,
  },
  favoriteItem: {
    ...components.card,
    marginBottom: spacing.lg,
  },
  itemContent: {
    padding: spacing.lg,
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.sm,
  },
  dealTitle: {
    ...typography.h4,
    flex: 1,
    marginRight: spacing.md,
  },
  removeButton: {
    padding: spacing.xs,
  },
  businessInfo: {
    marginBottom: spacing.md,
  },
  businessName: {
    ...typography.body2,
    fontWeight: '500',
    color: theme.primary.main,
    marginBottom: spacing.xs,
  },
  businessLocation: {
    ...typography.caption,
    color: theme.text.secondary,
  },
  dealInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  discountBadge: {
    backgroundColor: theme.error.main,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.sm,
  },
  discountText: {
    color: theme.text.inverse,
    fontWeight: '600',
    fontSize: 12,
  },
  priceText: {
    ...typography.body2,
    color: theme.success.main,
    fontWeight: '500',
  },
  description: {
    ...typography.body2,
    color: theme.text.secondary,
    lineHeight: 20,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
  },
  loadingText: {
    ...typography.body1,
    color: theme.text.secondary,
    marginTop: spacing.md,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xxl,
  },
  emptyIcon: {
    marginBottom: spacing.lg,
  },
  emptyTitle: {
    ...typography.h3,
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  emptySubtitle: {
    ...typography.body1,
    color: theme.text.secondary,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: spacing.xxl,
  },
  browseButton: {
    ...components.button.primary,
  },
  browseButtonText: {
    color: theme.text.inverse,
    fontSize: typography.body1.fontSize,
    fontWeight: '600',
  },
}); 