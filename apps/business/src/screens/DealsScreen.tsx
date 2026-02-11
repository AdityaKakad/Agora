import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  FlatList,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import type { NavigationProp } from '@react-navigation/native';
import type { DealsStackParamList } from '../types/navigation';
import { scale } from '../utils/responsive';
import { DealService, type Deal, type DealStats } from '../services/dealService';
import { useAuthStore } from '../stores/authStore';
import { theme, typography, spacing, borderRadius, shadows, components, businessColors } from '../theme';

export const DealsScreen = (): React.ReactElement => {
  const navigation = useNavigation<NavigationProp<DealsStackParamList>>();
  const { user, isAuthenticated, accessToken, idToken, checkAuthStatus } = useAuthStore();
  const [searchText, setSearchText] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'inactive'>('all');
  const [deals, setDeals] = useState<Deal[]>([]);
  const [stats, setStats] = useState<DealStats>({
    total: 0,
    active: 0,
    inactive: 0,
    totalRedemptions: 0,
    avgRedemptions: 0,
  });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Debug logging to help identify navigation issues
  React.useEffect(() => {
    console.log('🎯 DealsScreen mounted - this should be the DEALS LIST screen, not create screen');
    console.log('📱 Current route:', navigation.getState());
  }, []);

  // Load deals from backend
  const loadDeals = async (showLoading = true) => {
    try {
      if (showLoading) setLoading(true);
      setError(null);

      console.log('🔄 Loading deals...');
      
      // Debug auth store state
      console.log('🔍 Auth Store State:', {
        isAuthenticated,
        hasUser: !!user,
        userEmail: user?.email,
        businessId: user?.businessId,
        businessName: user?.businessName,
        hasAccessToken: !!accessToken,
        hasIdToken: !!idToken,
      });

      // First test authentication
      console.log('🧪 Testing authentication before loading deals...');
      const authTest = await DealService.testAuth();
      console.log('🧪 Auth test result:', authTest);

      if (!authTest.success) {
        console.log('🔄 Authentication failed, checking auth status...');
        
        // Try to refresh auth status from Amplify
        await checkAuthStatus();
        
        // Check if auth status changed after refresh
        const currentState = useAuthStore.getState();
        console.log('🔍 Auth state after refresh:', {
          isAuthenticated: currentState.isAuthenticated,
          hasTokens: !!(currentState.accessToken || currentState.idToken),
        });
        
        if (!currentState.isAuthenticated) {
          setError('You need to login again. Please go to Profile and login.');
          console.error('❌ Authentication test failed, user needs to login');
          return;
        }
        
        // Try authentication test again after refresh
        console.log('🔄 Retrying authentication test...');
        const retryAuthTest = await DealService.testAuth();
        
        if (!retryAuthTest.success) {
          setError(`Authentication failed: ${retryAuthTest.message}. Please login again.`);
          console.error('❌ Authentication test failed after refresh, cannot load deals');
          return;
        }
        
        console.log('✅ Authentication test passed after refresh');
      }

      const filters: any = {};
      
      if (searchText) {
        filters.search = searchText;
      }
      
      if (filterStatus !== 'all') {
        filters.isActive = filterStatus === 'active';
      }

      console.log('📋 Loading deals with filters:', filters);
      
      const response = await DealService.getDeals(filters);
      console.log('📋 Deals response:', response);
      
      if (response.success && response.data) {
        console.log('✅ Deals loaded successfully:', response.data.deals.length, 'deals');
        setDeals(response.data.deals);
        setStats(response.data.stats);
      } else {
        setError(response.message || 'Failed to load deals');
        console.error('❌ Failed to load deals:', response);
      }
    } catch (err: any) {
      const errorMessage = err.message || 'Failed to load deals';
      setError(errorMessage);
      console.error('❌ Error loading deals:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // Load deals when screen focuses
  useFocusEffect(
    useCallback(() => {
      loadDeals();
    }, [searchText, filterStatus])
  );

  // Refresh function for pull-to-refresh
  const onRefresh = () => {
    setRefreshing(true);
    loadDeals(false);
  };
  
  // Filter deals on frontend for immediate feedback
  const filteredDeals = deals.filter(deal => {
    const matchesSearch = !searchText || 
                         deal.title.toLowerCase().includes(searchText.toLowerCase()) ||
                         deal.description.toLowerCase().includes(searchText.toLowerCase());
    const matchesStatus = filterStatus === 'all' || 
                         (filterStatus === 'active' && deal.isActive) ||
                         (filterStatus === 'inactive' && !deal.isActive);
    return matchesSearch && matchesStatus;
  });

  const handleCreateDeal = () => {
    navigation.navigate('CreateDeal');
  };

  const handleEditDeal = (dealId: string) => {
    // Find the deal data by ID
    const dealToEdit = deals.find((deal: Deal) => deal.id === dealId);
    if (dealToEdit) {
      navigation.navigate('EditDeal', { dealData: dealToEdit });
    } else {
      Alert.alert('Error', 'Deal not found. Please try again.');
    }
  };

  const handleDeleteDeal = async (dealId: string, dealTitle: string) => {
    Alert.alert(
      'Delete Deal',
      `Are you sure you want to delete "${dealTitle}"? This action cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              const response = await DealService.deleteDeal(dealId);
              if (response.success) {
                Alert.alert('Success', 'Deal deleted successfully');
                loadDeals(); // Reload deals
              } else {
                Alert.alert('Error', response.message || 'Failed to delete deal');
              }
            } catch (error: any) {
              Alert.alert('Error', error.message || 'Failed to delete deal');
            }
          },
        },
      ]
    );
  };

  const handleToggleStatus = async (dealId: string, currentStatus: boolean) => {
    const action = currentStatus ? 'deactivate' : 'activate';
    Alert.alert(
      `${action.charAt(0).toUpperCase() + action.slice(1)} Deal`,
      `Are you sure you want to ${action} this deal?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: action.charAt(0).toUpperCase() + action.slice(1),
          onPress: async () => {
            try {
              const response = await DealService.toggleDealStatus(dealId);
              if (response.success) {
                Alert.alert('Success', `Deal ${action}d successfully`);
                loadDeals(); // Reload deals
              } else {
                Alert.alert('Error', response.message || 'Failed to update deal status');
              }
            } catch (error: any) {
              Alert.alert('Error', error.message || 'Failed to update deal status');
            }
          },
        },
      ]
    );
  };

  const renderStatsCard = (title: string, value: string | number, color = theme.primary.main) => (
    <View style={[styles.statsCard, { borderTopColor: color }]}>
      <Text style={styles.statsValue}>{value}</Text>
      <Text style={styles.statsTitle}>{title}</Text>
    </View>
  );

  const renderFilterButton = (status: 'all' | 'active' | 'inactive', label: string) => (
    <TouchableOpacity
      style={[
        styles.filterButton,
        filterStatus === status && styles.filterButtonActive,
      ]}
      onPress={() => setFilterStatus(status)}
    >
      <Text style={[
        styles.filterButtonText,
        filterStatus === status && styles.filterButtonTextActive,
      ]}>
        {label}
      </Text>
    </TouchableOpacity>
  );

  const renderDealCard = ({ item: deal }: { item: Deal }) => (
    <View style={styles.dealCard}>
      {/* Deal Header */}
      <View style={styles.dealHeader}>
        <View style={styles.dealTitleContainer}>
          <Text style={styles.dealTitle}>{deal.title}</Text>
          <View style={[
            styles.statusBadge,
            { backgroundColor: deal.isActive ? theme.success.main : theme.error.main }
          ]}>
            <Text style={styles.statusText}>
              {deal.isActive ? 'Active' : 'Inactive'}
            </Text>
          </View>
        </View>
        <Text style={styles.dealType}>
          {deal.dealType === 'percentage' ? `${deal.discountValue}% Off` :
           deal.dealType === 'fixed' ? `$${deal.discountValue} Off` :
           deal.dealType === 'bogo' ? 'BOGO' :
           deal.dealType === 'time-based' ? 'Time-Based' :
           deal.dealType}
        </Text>
      </View>

      {/* Deal Description */}
      <Text style={styles.dealDescription}>{deal.description}</Text>

      {/* Deal Metrics */}
      <View style={styles.dealMetrics}>
        <View style={styles.metric}>
          <Text style={styles.metricValue}>${deal.finalPrice}</Text>
          <Text style={styles.metricLabel}>Final Price</Text>
        </View>
        <View style={styles.metric}>
          <Text style={styles.metricValue}>
            {deal.currentRedemptions}{deal.maxRedemptions ? `/${deal.maxRedemptions}` : ''}
          </Text>
          <Text style={styles.metricLabel}>Redemptions</Text>
        </View>
        <View style={styles.metric}>
          <Text style={styles.metricValue}>
            {deal.endDate ? Math.ceil((new Date(deal.endDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)) : '-'}d
          </Text>
          <Text style={styles.metricLabel}>Days Left</Text>
        </View>
      </View>

      {/* Deal Actions */}
      <View style={styles.dealActions}>
        <TouchableOpacity
          style={[styles.actionButton, styles.editButton]}
          onPress={() => handleEditDeal(deal.id)}
        >
          <Text style={styles.actionButtonText}>Edit</Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.actionButton, deal.isActive ? styles.deactivateButton : styles.activateButton]}
          onPress={() => handleToggleStatus(deal.id, deal.isActive)}
        >
          <Text style={styles.actionButtonText}>
            {deal.isActive ? 'Deactivate' : 'Activate'}
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.actionButton, styles.deleteButton]}
          onPress={() => handleDeleteDeal(deal.id, deal.title)}
        >
          <Text style={styles.actionButtonText}>Delete</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>📋 Deal Management</Text>
          <Text style={[styles.headerSubtitle, { fontSize: scale(12), color: '#666', marginTop: 2 }]}>
            Deals List Screen {__DEV__ && '(Debug: This is NOT Create Deal screen)'}
          </Text>
        </View>
        <TouchableOpacity style={styles.createButton} onPress={handleCreateDeal}>
          <Text style={styles.createButtonText}>+ Create Deal</Text>
        </TouchableOpacity>
      </View>

      {/* Search */}
      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search deals..."
          placeholderTextColor="#666666"
          value={searchText}
          onChangeText={setSearchText}
        />
      </View>

      {/* Statistics */}
      <View style={styles.statsContainer}>
        {renderStatsCard('Total Deals', stats.total, theme.primary.main)}
        {renderStatsCard('Active', stats.active, theme.success.main)}
        {renderStatsCard('Inactive', stats.inactive, theme.error.main)}
        {renderStatsCard('Avg. Redemptions', stats.avgRedemptions, theme.warning.main)}
      </View>

      {/* Filters */}
      <View style={styles.filtersContainer}>
        {renderFilterButton('all', 'All')}
        {renderFilterButton('active', 'Active')}
        {renderFilterButton('inactive', 'Inactive')}
      </View>

      {/* Loading State */}
      {loading && (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.primary.main} />
          <Text style={styles.loadingText}>Loading deals...</Text>
        </View>
      )}

      {/* Error State */}
      {error && !loading && (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{error}</Text>
          <View style={styles.errorButtonsContainer}>
            <TouchableOpacity style={styles.retryButton} onPress={() => loadDeals()}>
              <Text style={styles.retryButtonText}>Retry</Text>
            </TouchableOpacity>
            {error.toLowerCase().includes('login') && (
              <TouchableOpacity style={styles.loginButton} onPress={() => navigation.navigate('Profile' as any)}>
                <Text style={styles.loginButtonText}>Go to Profile</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      )}

      {/* Deals List */}
      {!loading && !error && (
        <FlatList
          data={filteredDeals}
          renderItem={renderDealCard}
          keyExtractor={(item) => item.id}
          style={styles.dealsList}
          contentContainerStyle={styles.dealsListContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={[theme.primary.main]}
            />
          }
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Text style={styles.emptyStateTitle}>
                📋 Your Deals Dashboard
              </Text>
              <Text style={styles.emptyStateText}>
                {searchText ? 'No deals match your search criteria' : 'You haven\'t created any deals yet'}
              </Text>
              <Text style={styles.emptyStateSubtext}>
                {searchText ? 'Try adjusting your search or filters' : 'Create your first deal to start attracting customers!'}
              </Text>
              {!searchText && (
                <TouchableOpacity style={styles.emptyStateButton} onPress={handleCreateDeal}>
                  <Text style={styles.emptyStateButtonText}>+ Create Your First Deal</Text>
                </TouchableOpacity>
              )}
            </View>
          }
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
    paddingBottom: spacing.lg,
    backgroundColor: theme.background.primary,
    borderBottomWidth: 1,
    borderBottomColor: theme.neutral[200],
    ...shadows.sm,
  },
  headerTitle: {
    ...typography.h3,
    color: theme.text.primary,
  },
  headerSubtitle: {
    fontSize: scale(12),
    color: '#666',
    marginTop: 2,
  },
  createButton: {
    backgroundColor: theme.primary.main,
    borderRadius: borderRadius.md,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
    ...shadows.sm,
  },
  createButtonText: {
    ...typography.button,
    fontSize: 14,
    color: theme.text.inverse,
  },
  searchContainer: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
    backgroundColor: theme.background.primary,
  },
  searchInput: {
    ...components.input,
    backgroundColor: theme.background.primary,
    borderColor: theme.neutral[200],
    color: theme.text.primary,
    fontSize: typography.body1.fontSize,
  },
  statsContainer: {
    flexDirection: 'row',
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
    justifyContent: 'space-between',
    backgroundColor: theme.background.primary,
  },
  statsCard: {
    backgroundColor: theme.background.primary,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    alignItems: 'center',
    borderTopWidth: 3,
    flex: 1,
    marginHorizontal: spacing.xs,
    ...shadows.sm,
  },
  statsValue: {
    fontSize: scale(20),
    fontWeight: '700',
    color: '#212529',
  },
  statsTitle: {
    fontSize: scale(12),
    color: '#6c757d',
    marginTop: scale(4),
  },
  filtersContainer: {
    flexDirection: 'row',
    paddingHorizontal: scale(20),
    paddingTop: scale(15),
    justifyContent: 'space-around',
  },
  filterButton: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e9ecef',
    borderRadius: scale(20),
    paddingVertical: scale(8),
    paddingHorizontal: scale(20),
  },
  filterButtonActive: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  filterButtonText: {
    fontSize: scale(14),
    color: '#6c757d',
    fontWeight: '600',
  },
  filterButtonTextActive: {
    color: '#ffffff',
  },
  dealsList: {
    flex: 1,
    paddingTop: scale(15),
  },
  dealsListContent: {
    paddingHorizontal: scale(20),
    paddingBottom: scale(20),
  },
  dealCard: {
    backgroundColor: '#ffffff',
    borderRadius: scale(12),
    padding: scale(16),
    marginBottom: scale(12),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  dealHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: scale(8),
  },
  dealTitleContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  dealTitle: {
    fontSize: scale(16),
    fontWeight: '700',
    color: '#212529',
    flex: 1,
  },
  statusBadge: {
    borderRadius: scale(12),
    paddingVertical: scale(4),
    paddingHorizontal: scale(8),
    marginLeft: scale(8),
  },
  statusText: {
    fontSize: scale(12),
    fontWeight: '600',
    color: '#ffffff',
  },
  dealType: {
    fontSize: scale(14),
    fontWeight: '600',
    color: '#007AFF',
    marginLeft: scale(8),
  },
  dealDescription: {
    fontSize: scale(14),
    color: '#6c757d',
    marginBottom: scale(12),
    lineHeight: scale(20),
  },
  dealMetrics: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: scale(16),
    paddingVertical: scale(12),
    borderTopWidth: 1,
    borderTopColor: '#e9ecef',
  },
  metric: {
    alignItems: 'center',
  },
  metricValue: {
    fontSize: scale(16),
    fontWeight: '700',
    color: '#212529',
  },
  metricLabel: {
    fontSize: scale(12),
    color: '#6c757d',
    marginTop: scale(2),
  },
  dealActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  actionButton: {
    flex: 1,
    borderRadius: scale(8),
    paddingVertical: scale(8),
    paddingHorizontal: scale(12),
    alignItems: 'center',
    marginHorizontal: scale(2),
  },
  editButton: {
    backgroundColor: '#17a2b8',
  },
  activateButton: {
    backgroundColor: '#28a745',
  },
  deactivateButton: {
    backgroundColor: '#ffc107',
  },
  deleteButton: {
    backgroundColor: '#dc3545',
  },
  actionButtonText: {
    fontSize: scale(12),
    fontWeight: '600',
    color: '#ffffff',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: scale(40),
  },
  emptyStateTitle: {
    fontSize: scale(20),
    fontWeight: '700',
    color: '#2c3e50',
    marginBottom: scale(8),
    textAlign: 'center',
  },
  emptyStateText: {
    fontSize: scale(16),
    color: '#6c757d',
    marginBottom: scale(8),
    textAlign: 'center',
  },
  emptyStateSubtext: {
    fontSize: scale(14),
    color: '#95a5a6',
    marginBottom: scale(20),
    textAlign: 'center',
    lineHeight: scale(20),
  },
  emptyStateButton: {
    backgroundColor: '#007AFF',
    borderRadius: scale(8),
    paddingVertical: scale(12),
    paddingHorizontal: scale(24),
  },
  emptyStateButtonText: {
    fontSize: scale(14),
    fontWeight: '600',
    color: '#ffffff',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: scale(40),
  },
  loadingText: {
    fontSize: scale(16),
    color: '#6c757d',
    marginTop: scale(12),
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: scale(40),
    paddingHorizontal: scale(20),
  },
  errorText: {
    fontSize: scale(16),
    color: '#F44336',
    textAlign: 'center',
    marginBottom: scale(16),
  },
  retryButton: {
    backgroundColor: '#007AFF',
    borderRadius: scale(8),
    paddingVertical: scale(12),
    paddingHorizontal: scale(20),
  },
  retryButtonText: {
    color: '#ffffff',
    fontSize: scale(16),
    fontWeight: '600',
  },
  errorButtonsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: scale(12),
  },
  loginButton: {
    backgroundColor: '#28a745',
    borderRadius: scale(8),
    paddingVertical: scale(12),
    paddingHorizontal: scale(20),
  },
  loginButtonText: {
    color: '#ffffff',
    fontSize: scale(16),
    fontWeight: '600',
  },
}); 