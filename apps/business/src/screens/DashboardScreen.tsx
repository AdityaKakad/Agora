import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, ScrollView, Dimensions, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import { useAuthStore } from '../stores/authStore';
import { scale } from '../utils/responsive';
import { useNavigation } from '@react-navigation/native';
import { AnalyticsService, BusinessOverview } from '../services/analyticsService';
import { theme, typography, spacing, borderRadius, shadows, components, businessColors, iconSizes } from '../theme';
import { MainTabParamList } from '../types/navigation';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';

type DashboardNavigationProp = BottomTabNavigationProp<MainTabParamList, 'Dashboard'>;

const { width } = Dimensions.get('window');

// Quick action buttons data with Ionicon names
const getQuickActions = () => [
  { id: 'create-deal', title: 'Create Deal', icon: 'add-circle', color: theme.success.main },
  { id: 'view-bookings', title: 'View Bookings', icon: 'calendar', color: theme.primary.main },
  { id: 'manage-availability', title: 'Availability', icon: 'time', color: theme.warning.main },
  { id: 'customer-messages', title: 'Messages', icon: 'chatbubbles', color: theme.primary.light },
  { id: 'analytics', title: 'Analytics', icon: 'bar-chart', color: businessColors.revenue },
  { id: 'settings', title: 'Settings', icon: 'settings', color: theme.neutral[600] },
];

export default function DashboardScreen() {
  const navigation = useNavigation<DashboardNavigationProp>();
  const { user, logout } = useAuthStore();
  const quickActions = getQuickActions();
  
  // Analytics state
  const [analytics, setAnalytics] = useState<BusinessOverview | null>(null);
  const [isLoadingAnalytics, setIsLoadingAnalytics] = useState(true);
  const [analyticsError, setAnalyticsError] = useState<string | null>(null);

  // Load analytics data
  useEffect(() => {
    loadAnalytics();
  }, [user?.businessId]);

  const loadAnalytics = async () => {
    if (!user?.businessId) {
      setIsLoadingAnalytics(false);
      return;
    }

    try {
      setIsLoadingAnalytics(true);
      setAnalyticsError(null);

      const response = await AnalyticsService.getQuickStats(user.businessId);
      
      if (response.success && response.data) {
        setAnalytics(response.data);
      } else {
        throw new Error(response.message || 'Failed to load analytics');
      }
    } catch (error: any) {
      console.error('Error loading analytics:', error);
      setAnalyticsError(error.message);
      // Use fallback data on error
      setAnalytics({
        totalRevenue: 12450,
        totalBookings: 156,
        totalDeals: 23,
        totalCustomers: 89,
        averageRating: 4.6,
        repeatCustomerRate: 67.8,
        growthRate: 15.2
      });
    } finally {
      setIsLoadingAnalytics(false);
    }
  };

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            try {
              await logout();
            } catch (error) {
              console.error('Logout error:', error);
            }
          },
        },
      ]
    );
  };

  const handleQuickAction = (actionId: string) => {
    switch (actionId) {
      case 'create-deal':
        // Navigate to the Deals tab and then to Create Deal screen
        navigation.navigate('Deals', { 
          screen: 'CreateDeal' 
        } as any);
        break;
      case 'view-bookings':
        navigation.navigate('Bookings');
        break;
      case 'customer-messages':
        navigation.navigate('Chat');
        break;
      case 'analytics':
      case 'manage-availability':
      case 'settings':
      default:
        Alert.alert('Coming Soon', `${actionId} feature will be implemented next!`);
        break;
    }
  };

  const renderAnalyticsCard = (title: string, value: string | number, subtitle?: string, color = theme.primary.main) => (
    <View style={[styles.analyticsCard, { borderTopColor: color }]}>
      <Text style={styles.cardTitle}>{title}</Text>
      <Text style={styles.cardValue}>{value}</Text>
      {subtitle && <Text style={styles.cardSubtitle}>{subtitle}</Text>}
    </View>
  );

  const renderQuickAction = (action: any) => (
    <TouchableOpacity
      key={action.id}
      style={[styles.quickActionCard, { backgroundColor: action.color }]}
      onPress={() => handleQuickAction(action.id)}
      activeOpacity={0.7}
    >
      <Icon name={action.icon} size={iconSizes.xl} color={theme.text.inverse} style={styles.quickActionIcon} />
      <Text style={styles.quickActionTitle}>{action.title}</Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Apartment Setup Button - Full Width */}
        {/* TODO: Replace with user?.businessCategory === 'apartments' */}
        {true && (
          <View style={styles.apartmentSetupSection}>
            <TouchableOpacity 
              style={styles.apartmentSetupButton}
              onPress={() => {
                // TODO: Navigate to apartment setup flow
                console.log('🏢 Starting apartment setup flow');
                Alert.alert('Apartment Setup', 'Starting apartment setup flow...');
              }}
              activeOpacity={0.8}
            >
              <View style={styles.apartmentSetupContent}>
                <Icon name="home" size={28} color={theme.text.inverse} style={styles.apartmentSetupIcon} />
                <View style={styles.apartmentSetupTextContainer}>
                  <Text style={styles.apartmentSetupTitle}>Complete your apartment setup</Text>
                  <Text style={styles.apartmentSetupSubtitle}>Set up your units, pricing, and availability</Text>
                </View>
                <Icon name="chevron-forward" size={24} color={theme.text.inverse} />
              </View>
            </TouchableOpacity>
          </View>
        )}

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.quickActionsContainer}>
            {/* AI & Bundles Row */}
            <View style={styles.quickActionsRow}>
              <TouchableOpacity 
                style={styles.quickActionCard}
                onPress={() => navigation.navigate('AIAgent', { screen: 'AIAgentHome' })}
              >
                <Icon name="sparkles-outline" size={24} color={theme.primary.main} />
                <Text style={styles.quickActionTitle}>AI Agent</Text>
                <Text style={styles.quickActionSubtitle}>Configure & Monitor</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={styles.quickActionCard}
                onPress={() => navigation.navigate('AIAgent', { screen: 'BundleManagement' })}
              >
                <Icon name="gift-outline" size={24} color={theme.primary.main} />
                <Text style={styles.quickActionTitle}>Bundles</Text>
                <Text style={styles.quickActionSubtitle}>Create & Manage</Text>
              </TouchableOpacity>
            </View>

            {/* Partnership Row */}
            <View style={styles.quickActionsRow}>
              <TouchableOpacity 
                style={styles.quickActionCard}
                onPress={() => navigation.navigate('AIAgent', { screen: 'PartnershipDiscovery' })}
              >
                <Icon name="search-outline" size={24} color={theme.primary.main} />
                <Text style={styles.quickActionTitle}>Discover Partners</Text>
                <Text style={styles.quickActionSubtitle}>Find Business Partners</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={styles.quickActionCard}
                onPress={() => navigation.navigate('AIAgent', { screen: 'PartnershipManagement' })}
              >
                <Icon name="business-outline" size={24} color={theme.primary.main} />
                <Text style={styles.quickActionTitle}>Partnership Hub</Text>
                <Text style={styles.quickActionSubtitle}>Manage Partnerships</Text>
              </TouchableOpacity>
            </View>

            {/* Inventory Row */}
            <View style={styles.quickActionsRow}>
              <TouchableOpacity 
                style={styles.quickActionCard}
                onPress={() => navigation.navigate('AIAgent', { screen: 'InventoryManagement' })}
              >
                <Icon name="cube-outline" size={24} color={theme.primary.main} />
                <Text style={styles.quickActionTitle}>Inventory</Text>
                <Text style={styles.quickActionSubtitle}>Manage Stock & Items</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={styles.quickActionCard}
                disabled={true}
              >
                <Icon name="analytics-outline" size={24} color={theme.neutral[400]} />
                <Text style={[styles.quickActionTitle, { color: theme.neutral[400] }]}>More Coming</Text>
                <Text style={[styles.quickActionSubtitle, { color: theme.neutral[400] }]}>Stay tuned</Text>
              </TouchableOpacity>
            </View>
            {quickActions.map(renderQuickAction)}
          </View>
        </View>

        {/* Analytics Overview */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Analytics Overview</Text>
          {isLoadingAnalytics ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color={theme.primary.main} />
              <Text style={styles.loadingText}>Loading analytics...</Text>
            </View>
          ) : analyticsError ? (
            <View style={styles.errorContainer}>
              <Text style={styles.errorText}>⚠️ Analytics temporarily unavailable</Text>
              <TouchableOpacity onPress={loadAnalytics} style={styles.retryButton}>
                <Text style={styles.retryText}>Retry</Text>
              </TouchableOpacity>
            </View>
          ) : analytics ? (
            <View style={styles.analyticsContainer}>
              {renderAnalyticsCard('Total Revenue', `$${analytics.totalRevenue.toLocaleString()}`, 'All time', businessColors.revenue)}
              {renderAnalyticsCard('Total Deals', analytics.totalDeals, 'Active deals', theme.primary.main)}
              {renderAnalyticsCard('Bookings', analytics.totalBookings, 'All time', theme.warning.main)}
              {renderAnalyticsCard('Customer Rating', `${analytics.averageRating}⭐`, `${Math.round(analytics.repeatCustomerRate)}% repeat customers`, theme.success.main)}
            </View>
          ) : (
            <View style={styles.errorContainer}>
              <Text style={styles.errorText}>No analytics data available</Text>
            </View>
          )}
        </View>

        {/* Recent Activity */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recent Activity</Text>
          <View style={styles.activityContainer}>
            <View style={styles.activityItem}>
              <Icon name="calendar" size={iconSizes.lg} color={theme.primary.main} style={styles.activityIcon} />
              <View style={styles.activityContent}>
                <Text style={styles.activityTitle}>New booking received</Text>
                <Text style={styles.activityTime}>2 hours ago</Text>
              </View>
            </View>
            <View style={styles.activityItem}>
              <Icon name="chatbubble" size={iconSizes.lg} color={theme.primary.main} style={styles.activityIcon} />
              <View style={styles.activityContent}>
                <Text style={styles.activityTitle}>Customer message</Text>
                <Text style={styles.activityTime}>4 hours ago</Text>
              </View>
            </View>
            <View style={styles.activityItem}>
              <Icon name="star" size={iconSizes.lg} color={theme.primary.main} style={styles.activityIcon} />
              <View style={styles.activityContent}>
                <Text style={styles.activityTitle}>New 5-star review</Text>
                <Text style={styles.activityTime}>1 day ago</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Business Summary */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Business Summary</Text>
          <View style={styles.summaryContainer}>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Status</Text>
              <Text style={[styles.summaryValue, { color: theme.success.main }]}>Active</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Category</Text>
              <Text style={styles.summaryValue}>Business Services</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Setup Complete</Text>
              <Text style={[styles.summaryValue, { color: theme.success.main }]}>✓ Yes</Text>
            </View>
          </View>
        </View>

        {/* Bottom spacing for tab bar */}
        <View style={styles.bottomSpacing} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.background.secondary,
  },
  scrollView: {
    flex: 1,
  },
  section: {
    marginTop: spacing.lg,
    paddingHorizontal: spacing.xl,
  },
  sectionTitle: {
    ...typography.h3,
    color: theme.text.primary,
    marginBottom: spacing.lg,
  },
  quickActionsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  quickActionCard: {
    width: (width - spacing.xl * 3) / 2,
    aspectRatio: 1.5,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.md,
  },
  quickActionIcon: {
    marginBottom: spacing.sm,
    textAlign: 'center',
  },
  quickActionTitle: {
    ...typography.h4,
    color: theme.text.primary,
    marginBottom: spacing.xs,
    textAlign: 'center',
  },
  quickActionSubtitle: {
    ...typography.caption,
    color: theme.text.secondary,
    textAlign: 'center',
    marginTop: spacing.xs,
  },
  analyticsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  analyticsCard: {
    width: (width - spacing.xl * 3) / 2,
    backgroundColor: theme.background.primary,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
    borderTopWidth: 4,
    ...shadows.sm,
  },
  cardTitle: {
    ...typography.overline,
    color: theme.text.secondary,
    marginBottom: spacing.xs,
  },
  cardValue: {
    ...typography.h2,
    fontSize: 24,
    color: theme.text.primary,
    marginBottom: spacing.xs,
  },
  cardSubtitle: {
    ...typography.caption,
    color: theme.text.secondary,
  },
  activityContainer: {
    backgroundColor: theme.background.primary,
    borderRadius: borderRadius.lg,
    ...shadows.sm,
  },
  activityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: theme.neutral[200],
  },
  activityIcon: {
    marginRight: spacing.md,
    width: 32,
    textAlign: 'center',
  },
  activityContent: {
    flex: 1,
  },
  activityTitle: {
    ...typography.body1,
    fontWeight: '600',
    color: theme.text.primary,
  },
  activityTime: {
    ...typography.caption,
    color: theme.text.secondary,
    marginTop: spacing.xs,
  },
  summaryContainer: {
    backgroundColor: theme.background.primary,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    ...shadows.sm,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: theme.neutral[200],
  },
  summaryLabel: {
    ...typography.body1,
    color: theme.text.secondary,
  },
  summaryValue: {
    ...typography.body1,
    fontWeight: '600',
    color: theme.text.primary,
  },
  bottomSpacing: {
    height: 120, // Extra space for bottom navigation
  },
  quickActionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  
  // Loading and error states
  loadingContainer: {
    ...components.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    ...typography.body1,
    marginTop: spacing.md,
    color: theme.text.secondary,
    textAlign: 'center',
  },
  errorContainer: {
    padding: spacing.xl,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.warning.background,
    borderRadius: borderRadius.lg,
    borderLeftWidth: 4,
    borderLeftColor: theme.warning.main,
  },
  errorText: {
    ...typography.body1,
    color: theme.warning.dark,
    textAlign: 'center',
    marginBottom: spacing.md,
  },
  retryButton: {
    ...components.button.secondary,
    backgroundColor: theme.primary.main,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.sm,
  },
  retryText: {
    ...typography.button,
    fontSize: 14,
    color: theme.text.inverse,
  },
  
  // Apartment Setup Button Styles
  apartmentSetupSection: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.md,
  },
  apartmentSetupButton: {
    backgroundColor: theme.primary.main,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    ...shadows.md,
    marginBottom: spacing.sm,
  },
  apartmentSetupContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  apartmentSetupIcon: {
    marginRight: spacing.md,
  },
  apartmentSetupTextContainer: {
    flex: 1,
    marginRight: spacing.md,
  },
  apartmentSetupTitle: {
    ...typography.h3,
    color: theme.text.inverse,
    fontWeight: '700',
    marginBottom: spacing.xs,
  },
  apartmentSetupSubtitle: {
    ...typography.body2,
    color: theme.text.inverse,
    opacity: 0.9,
  },
}); 