import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
  Alert,
  SafeAreaView,
  TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { theme, spacing } from '../theme';

interface Partnership {
  partnershipId: string;
  partnerBusinessId: string;
  partnerBusinessName: string;
  partnerCategory: string;
  status: 'active' | 'inactive' | 'suspended';
  establishedAt: string;
  revenueShare: number;
  performance: {
    totalRevenue: number;
    bundlesSold: number;
    averageRating: number;
    lastMonthRevenue: number;
    trend: 'up' | 'down' | 'stable';
  };
  compatibility: number;
}

interface CrossBusinessBundle {
  bundleId: string;
  name: string;
  description: string;
  status: 'draft' | 'pending_approval' | 'active' | 'inactive';
  totalPrice: number;
  savings: number;
  components: Array<{
    businessName: string;
    serviceName: string;
    price: number;
  }>;
  performance: {
    views: number;
    purchases: number;
    conversionRate: number;
    revenue: number;
  };
}

interface BundleRequest {
  partnershipId: string;
  bundleName: string;
  description: string;
  components: Array<{
    serviceName: string;
    originalPrice: number;
    bundlePrice: number;
  }>;
}

export default function PartnershipManagementScreen() {
  const [activeTab, setActiveTab] = useState<'partnerships' | 'bundles' | 'analytics'>('partnerships');
  const [partnerships, setPartnerships] = useState<Partnership[]>([]);
  const [crossBundles, setCrossBundles] = useState<CrossBusinessBundle[]>([]);
  const [selectedPartnership, setSelectedPartnership] = useState<Partnership | null>(null);
  const [bundleModalVisible, setBundleModalVisible] = useState(false);
  const [loading, setLoading] = useState(false);

  // Bundle creation form state
  const [bundleName, setBundleName] = useState('');
  const [bundleDescription, setBundleDescription] = useState('');
  const [myService, setMyService] = useState({ name: '', originalPrice: 0, bundlePrice: 0 });
  const [partnerService, setPartnerService] = useState({ name: '', originalPrice: 0, bundlePrice: 0 });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      // Mock data for demonstration
      const mockPartnerships: Partnership[] = [
        {
          partnershipId: 'p1',
          partnerBusinessId: 'bus_1',
          partnerBusinessName: 'Zen Wellness Spa',
          partnerCategory: 'wellness',
          status: 'active',
          establishedAt: '2024-01-15',
          revenueShare: 60,
          performance: {
            totalRevenue: 4200,
            bundlesSold: 28,
            averageRating: 4.6,
            lastMonthRevenue: 1400,
            trend: 'up'
          },
          compatibility: 87
        },
        {
          partnershipId: 'p2',
          partnerBusinessId: 'bus_2',
          partnerBusinessName: 'FitCore Gym',
          partnerCategory: 'fitness',
          status: 'active',
          establishedAt: '2024-02-03',
          revenueShare: 55,
          performance: {
            totalRevenue: 2800,
            bundlesSold: 15,
            averageRating: 4.4,
            lastMonthRevenue: 900,
            trend: 'stable'
          },
          compatibility: 75
        }
      ];

      const mockBundles: CrossBusinessBundle[] = [
        {
          bundleId: 'cb1',
          name: 'Beauty & Wellness Package',
          description: 'Complete relaxation experience with beauty treatment and spa services',
          status: 'active',
          totalPrice: 180,
          savings: 45,
          components: [
            { businessName: 'Your Business', serviceName: 'Premium Facial', price: 95 },
            { businessName: 'Zen Wellness Spa', serviceName: 'Deep Tissue Massage', price: 85 }
          ],
          performance: {
            views: 156,
            purchases: 23,
            conversionRate: 14.7,
            revenue: 4140
          }
        },
        {
          bundleId: 'cb2',
          name: 'Fitness & Beauty Combo',
          description: 'Look good, feel good package combining fitness and beauty services',
          status: 'pending_approval',
          totalPrice: 140,
          savings: 30,
          components: [
            { businessName: 'Your Business', serviceName: 'Hair Styling', price: 75 },
            { businessName: 'FitCore Gym', serviceName: 'Personal Training Session', price: 65 }
          ],
          performance: {
            views: 0,
            purchases: 0,
            conversionRate: 0,
            revenue: 0
          }
        }
      ];

      setPartnerships(mockPartnerships);
      setCrossBundles(mockBundles);
    } catch (error) {
      console.error('Error loading data:', error);
      Alert.alert('Error', 'Failed to load partnership data');
    } finally {
      setLoading(false);
    }
  };

  const createCrossBusinessBundle = async () => {
    if (!selectedPartnership || !bundleName || !bundleDescription) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    try {
      const bundleRequest: BundleRequest = {
        partnershipId: selectedPartnership.partnershipId,
        bundleName,
        description: bundleDescription,
        components: [
          {
            serviceName: myService.name,
            originalPrice: myService.originalPrice,
            bundlePrice: myService.bundlePrice
          },
          {
            serviceName: partnerService.name,
            originalPrice: partnerService.originalPrice,
            bundlePrice: partnerService.bundlePrice
          }
        ]
      };

      console.log('Creating cross-business bundle:', bundleRequest);

      Alert.alert(
        'Bundle Created!',
        'Your cross-business bundle proposal has been sent to your partner for approval.',
        [{ text: 'OK', onPress: () => {
          setBundleModalVisible(false);
          resetBundleForm();
          loadData();
        }}]
      );
    } catch (error) {
      console.error('Error creating bundle:', error);
      Alert.alert('Error', 'Failed to create bundle');
    }
  };

  const resetBundleForm = () => {
    setBundleName('');
    setBundleDescription('');
    setMyService({ name: '', originalPrice: 0, bundlePrice: 0 });
    setPartnerService({ name: '', originalPrice: 0, bundlePrice: 0 });
    setSelectedPartnership(null);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return theme.success[500];
      case 'pending_approval': return theme.warning[500];
      case 'inactive': return theme.error[500];
      default: return theme.text.secondary;
    }
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up': return 'trending-up';
      case 'down': return 'trending-down';
      default: return 'remove';
    }
  };

  const getTrendColor = (trend: string) => {
    switch (trend) {
      case 'up': return theme.success[500];
      case 'down': return theme.error[500];
      default: return theme.text.secondary;
    }
  };

  const renderPartnershipCard = (partnership: Partnership) => (
    <View key={partnership.partnershipId} style={styles.partnershipCard}>
      <View style={styles.cardHeader}>
        <View style={styles.partnerInfo}>
          <Text style={styles.partnerName}>{partnership.partnerBusinessName}</Text>
          <Text style={styles.partnerCategory}>{partnership.partnerCategory}</Text>
          <View style={styles.statusContainer}>
            <View style={[styles.statusDot, { backgroundColor: getStatusColor(partnership.status) }]} />
            <Text style={[styles.statusText, { color: getStatusColor(partnership.status) }]}>
              {partnership.status}
            </Text>
          </View>
        </View>
        <View style={styles.compatibilityBadge}>
          <Text style={styles.compatibilityScore}>{partnership.compatibility}%</Text>
          <Text style={styles.compatibilityLabel}>Match</Text>
        </View>
      </View>

      <View style={styles.performanceGrid}>
        <View style={styles.performanceItem}>
          <Text style={styles.performanceValue}>${partnership.performance.totalRevenue.toLocaleString()}</Text>
          <Text style={styles.performanceLabel}>Total Revenue</Text>
        </View>
        <View style={styles.performanceItem}>
          <Text style={styles.performanceValue}>{partnership.performance.bundlesSold}</Text>
          <Text style={styles.performanceLabel}>Bundles Sold</Text>
        </View>
        <View style={styles.performanceItem}>
          <View style={styles.trendContainer}>
            <Text style={styles.performanceValue}>${partnership.performance.lastMonthRevenue}</Text>
            <Ionicons 
              name={getTrendIcon(partnership.performance.trend)} 
              size={16} 
              color={getTrendColor(partnership.performance.trend)} 
            />
          </View>
          <Text style={styles.performanceLabel}>Last Month</Text>
        </View>
        <View style={styles.performanceItem}>
          <View style={styles.ratingContainer}>
            <Ionicons name="star" size={16} color={theme.warning[500]} />
            <Text style={styles.performanceValue}>{partnership.performance.averageRating}</Text>
          </View>
          <Text style={styles.performanceLabel}>Rating</Text>
        </View>
      </View>

      <View style={styles.cardActions}>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => {
            setSelectedPartnership(partnership);
            setBundleModalVisible(true);
          }}
        >
          <Ionicons name="add-circle-outline" size={18} color={theme.primary[500]} />
          <Text style={styles.actionButtonText}>Create Bundle</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.actionButton}>
          <Ionicons name="analytics-outline" size={18} color={theme.text.secondary} />
          <Text style={[styles.actionButtonText, { color: theme.text.secondary }]}>View Details</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderBundleCard = (bundle: CrossBusinessBundle) => (
    <View key={bundle.bundleId} style={styles.bundleCard}>
      <View style={styles.bundleHeader}>
        <View style={styles.bundleInfo}>
          <Text style={styles.bundleName}>{bundle.name}</Text>
          <Text style={styles.bundleDescription}>{bundle.description}</Text>
          <View style={styles.bundleStatus}>
            <View style={[styles.statusDot, { backgroundColor: getStatusColor(bundle.status) }]} />
            <Text style={[styles.statusText, { color: getStatusColor(bundle.status) }]}>
              {bundle.status.replace('_', ' ')}
            </Text>
          </View>
        </View>
        <View style={styles.bundlePricing}>
          <Text style={styles.bundlePrice}>${bundle.totalPrice}</Text>
          <Text style={styles.bundleSavings}>Save ${bundle.savings}</Text>
        </View>
      </View>

      <View style={styles.bundleComponents}>
        {bundle.components.map((component, index) => (
          <View key={index} style={styles.componentItem}>
            <Text style={styles.componentBusiness}>{component.businessName}</Text>
            <Text style={styles.componentService}>{component.serviceName}</Text>
            <Text style={styles.componentPrice}>${component.price}</Text>
          </View>
        ))}
      </View>

      {bundle.status === 'active' && (
        <View style={styles.bundlePerformance}>
          <View style={styles.performanceRow}>
            <View style={styles.performanceMetric}>
              <Text style={styles.metricValue}>{bundle.performance.views}</Text>
              <Text style={styles.metricLabel}>Views</Text>
            </View>
            <View style={styles.performanceMetric}>
              <Text style={styles.metricValue}>{bundle.performance.purchases}</Text>
              <Text style={styles.metricLabel}>Purchases</Text>
            </View>
            <View style={styles.performanceMetric}>
              <Text style={styles.metricValue}>{bundle.performance.conversionRate.toFixed(1)}%</Text>
              <Text style={styles.metricLabel}>Conversion</Text>
            </View>
            <View style={styles.performanceMetric}>
              <Text style={styles.metricValue}>${bundle.performance.revenue.toLocaleString()}</Text>
              <Text style={styles.metricLabel}>Revenue</Text>
            </View>
          </View>
        </View>
      )}

      <View style={styles.bundleActions}>
        <TouchableOpacity style={styles.actionButton}>
          <Ionicons name="pencil-outline" size={18} color={theme.text.secondary} />
          <Text style={[styles.actionButtonText, { color: theme.text.secondary }]}>Edit</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.actionButton}>
          <Ionicons name="analytics-outline" size={18} color={theme.text.secondary} />
          <Text style={[styles.actionButtonText, { color: theme.text.secondary }]}>Analytics</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderAnalytics = () => (
    <View style={styles.analyticsContainer}>
      <View style={styles.analyticsHeader}>
        <Text style={styles.analyticsTitle}>Partnership Performance</Text>
        <Text style={styles.analyticsSubtitle}>Revenue and growth metrics across all partnerships</Text>
      </View>

      <View style={styles.analyticsGrid}>
        <View style={styles.analyticsCard}>
          <Text style={styles.analyticsValue}>$7,000</Text>
          <Text style={styles.analyticsLabel}>Total Revenue</Text>
          <View style={styles.analyticsChange}>
            <Ionicons name="trending-up" size={16} color={theme.success[500]} />
            <Text style={[styles.analyticsChangeText, { color: theme.success[500] }]}>+23%</Text>
          </View>
        </View>

        <View style={styles.analyticsCard}>
          <Text style={styles.analyticsValue}>43</Text>
          <Text style={styles.analyticsLabel}>Bundles Sold</Text>
          <View style={styles.analyticsChange}>
            <Ionicons name="trending-up" size={16} color={theme.success[500]} />
            <Text style={[styles.analyticsChangeText, { color: theme.success[500] }]}>+15%</Text>
          </View>
        </View>

        <View style={styles.analyticsCard}>
          <Text style={styles.analyticsValue}>12.4%</Text>
          <Text style={styles.analyticsLabel}>Avg Conversion</Text>
          <View style={styles.analyticsChange}>
            <Ionicons name="remove" size={16} color={theme.text.secondary} />
            <Text style={[styles.analyticsChangeText, { color: theme.text.secondary }]}>±0%</Text>
          </View>
        </View>

        <View style={styles.analyticsCard}>
          <Text style={styles.analyticsValue}>4.5</Text>
          <Text style={styles.analyticsLabel}>Avg Rating</Text>
          <View style={styles.analyticsChange}>
            <Ionicons name="trending-up" size={16} color={theme.success[500]} />
            <Text style={[styles.analyticsChangeText, { color: theme.success[500] }]}>+0.2</Text>
          </View>
        </View>
      </View>

      <View style={styles.topPartners}>
        <Text style={styles.sectionTitle}>Top Performing Partnerships</Text>
        {partnerships.map((partnership, index) => (
          <View key={partnership.partnershipId} style={styles.topPartnerItem}>
            <View style={styles.rankBadge}>
              <Text style={styles.rankText}>{index + 1}</Text>
            </View>
            <View style={styles.topPartnerInfo}>
              <Text style={styles.topPartnerName}>{partnership.partnerBusinessName}</Text>
              <Text style={styles.topPartnerRevenue}>${partnership.performance.totalRevenue.toLocaleString()}</Text>
            </View>
            <View style={styles.topPartnerTrend}>
              <Ionicons 
                name={getTrendIcon(partnership.performance.trend)} 
                size={20} 
                color={getTrendColor(partnership.performance.trend)} 
              />
            </View>
          </View>
        ))}
      </View>
    </View>
  );

  const TabButton = ({ title, isActive, onPress }: { title: string; isActive: boolean; onPress: () => void }) => (
    <TouchableOpacity
      style={[styles.tabButton, isActive && styles.tabButtonActive]}
      onPress={onPress}
    >
      <Text style={[styles.tabButtonText, isActive && styles.tabButtonTextActive]}>
        {title}
      </Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Partnership Hub</Text>
        <Text style={styles.subtitle}>Manage partnerships and cross-business bundles</Text>
      </View>

      <View style={styles.tabContainer}>
        <TabButton 
          title="Partnerships" 
          isActive={activeTab === 'partnerships'} 
          onPress={() => setActiveTab('partnerships')} 
        />
        <TabButton 
          title="Bundles" 
          isActive={activeTab === 'bundles'} 
          onPress={() => setActiveTab('bundles')} 
        />
        <TabButton 
          title="Analytics" 
          isActive={activeTab === 'analytics'} 
          onPress={() => setActiveTab('analytics')} 
        />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {activeTab === 'partnerships' && (
          <View>
            {partnerships.length > 0 ? (
              partnerships.map(renderPartnershipCard)
            ) : (
              <View style={styles.emptyContainer}>
                <Ionicons name="business-outline" size={48} color={theme.text.tertiary} />
                <Text style={styles.emptyTitle}>No Partnerships Yet</Text>
                <Text style={styles.emptySubtitle}>
                  Start by discovering potential business partners
                </Text>
              </View>
            )}
          </View>
        )}

        {activeTab === 'bundles' && (
          <View>
            {crossBundles.length > 0 ? (
              crossBundles.map(renderBundleCard)
            ) : (
              <View style={styles.emptyContainer}>
                <Ionicons name="gift-outline" size={48} color={theme.text.tertiary} />
                <Text style={styles.emptyTitle}>No Cross-Business Bundles</Text>
                <Text style={styles.emptySubtitle}>
                  Create your first bundle with an active partner
                </Text>
              </View>
            )}
          </View>
        )}

        {activeTab === 'analytics' && renderAnalytics()}
      </ScrollView>

      {/* Bundle Creation Modal */}
      <Modal
        visible={bundleModalVisible}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setBundleModalVisible(false)}
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setBundleModalVisible(false)}>
              <Ionicons name="close" size={24} color={theme.text.primary} />
            </TouchableOpacity>
            <Text style={styles.modalTitle}>Create Cross-Business Bundle</Text>
            <TouchableOpacity onPress={createCrossBusinessBundle}>
              <Text style={styles.createButton}>Create</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalContent}>
            {selectedPartnership && (
              <View style={styles.partnershipPreview}>
                <Text style={styles.previewTitle}>Partnership with {selectedPartnership.partnerBusinessName}</Text>
                <Text style={styles.previewDetails}>
                  {selectedPartnership.compatibility}% compatibility • {selectedPartnership.revenueShare}% revenue share
                </Text>
              </View>
            )}

            <View style={styles.formSection}>
              <Text style={styles.formLabel}>Bundle Information</Text>
              <TextInput
                style={styles.textInput}
                placeholder="Bundle name (e.g., Beauty & Wellness Package)"
                value={bundleName}
                onChangeText={setBundleName}
                placeholderTextColor={theme.text.secondary}
              />
              <TextInput
                style={[styles.textInput, styles.textArea]}
                placeholder="Describe what customers get with this bundle..."
                value={bundleDescription}
                onChangeText={setBundleDescription}
                multiline
                numberOfLines={3}
                placeholderTextColor={theme.text.secondary}
              />
            </View>

            <View style={styles.formSection}>
              <Text style={styles.formLabel}>Your Service</Text>
              <TextInput
                style={styles.textInput}
                placeholder="Service name"
                value={myService.name}
                onChangeText={(text) => setMyService(prev => ({ ...prev, name: text }))}
                placeholderTextColor={theme.text.secondary}
              />
              <View style={styles.priceRow}>
                <TextInput
                  style={[styles.textInput, styles.priceInput]}
                  placeholder="Original price"
                  value={myService.originalPrice.toString()}
                  onChangeText={(text) => setMyService(prev => ({ ...prev, originalPrice: parseFloat(text) || 0 }))}
                  keyboardType="numeric"
                  placeholderTextColor={theme.text.secondary}
                />
                <TextInput
                  style={[styles.textInput, styles.priceInput]}
                  placeholder="Bundle price"
                  value={myService.bundlePrice.toString()}
                  onChangeText={(text) => setMyService(prev => ({ ...prev, bundlePrice: parseFloat(text) || 0 }))}
                  keyboardType="numeric"
                  placeholderTextColor={theme.text.secondary}
                />
              </View>
            </View>

            <View style={styles.formSection}>
              <Text style={styles.formLabel}>Partner Service</Text>
              <TextInput
                style={styles.textInput}
                placeholder="Partner service name"
                value={partnerService.name}
                onChangeText={(text) => setPartnerService(prev => ({ ...prev, name: text }))}
                placeholderTextColor={theme.text.secondary}
              />
              <View style={styles.priceRow}>
                <TextInput
                  style={[styles.textInput, styles.priceInput]}
                  placeholder="Original price"
                  value={partnerService.originalPrice.toString()}
                  onChangeText={(text) => setPartnerService(prev => ({ ...prev, originalPrice: parseFloat(text) || 0 }))}
                  keyboardType="numeric"
                  placeholderTextColor={theme.text.secondary}
                />
                <TextInput
                  style={[styles.textInput, styles.priceInput]}
                  placeholder="Bundle price"
                  value={partnerService.bundlePrice.toString()}
                  onChangeText={(text) => setPartnerService(prev => ({ ...prev, bundlePrice: parseFloat(text) || 0 }))}
                  keyboardType="numeric"
                  placeholderTextColor={theme.text.secondary}
                />
              </View>
            </View>

            {myService.originalPrice > 0 && partnerService.originalPrice > 0 && (
              <View style={styles.bundlePreview}>
                <Text style={styles.previewSectionTitle}>Bundle Preview</Text>
                <View style={styles.bundlePricingPreview}>
                  <View style={styles.pricingRow}>
                    <Text style={styles.pricingLabel}>Original Total:</Text>
                    <Text style={styles.pricingValue}>
                      ${(myService.originalPrice + partnerService.originalPrice).toFixed(2)}
                    </Text>
                  </View>
                  <View style={styles.pricingRow}>
                    <Text style={styles.pricingLabel}>Bundle Total:</Text>
                    <Text style={styles.pricingValue}>
                      ${(myService.bundlePrice + partnerService.bundlePrice).toFixed(2)}
                    </Text>
                  </View>
                  <View style={styles.pricingRow}>
                    <Text style={[styles.pricingLabel, { color: theme.success[500] }]}>Total Savings:</Text>
                    <Text style={[styles.pricingValue, { color: theme.success[500] }]}>
                      ${((myService.originalPrice + partnerService.originalPrice) - 
                         (myService.bundlePrice + partnerService.bundlePrice)).toFixed(2)}
                    </Text>
                  </View>
                </View>
              </View>
            )}
          </ScrollView>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.background.primary,
  },
  header: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: theme.text.primary,
    marginBottom: spacing.xs,
  },
  subtitle: {
    fontSize: 16,
    color: theme.text.secondary,
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: theme.neutral[100],
    margin: spacing.lg,
    borderRadius: 12,
    padding: spacing.xs,
  },
  tabButton: {
    flex: 1,
    paddingVertical: spacing.sm,
    borderRadius: 8,
    alignItems: 'center',
  },
  tabButtonActive: {
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  tabButtonText: {
    fontSize: 16,
    fontWeight: '500',
    color: theme.text.secondary,
  },
  tabButtonTextActive: {
    color: theme.text.primary,
    fontWeight: '600',
  },
  content: {
    flex: 1,
    paddingHorizontal: spacing.lg,
  },
  // Partnership cards
  partnershipCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: spacing.lg,
    marginBottom: spacing.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.md,
  },
  partnerInfo: {
    flex: 1,
  },
  partnerName: {
    fontSize: 18,
    fontWeight: '600',
    color: theme.text.primary,
    marginBottom: spacing.xs,
  },
  partnerCategory: {
    fontSize: 14,
    color: theme.primary[500],
    textTransform: 'capitalize',
    marginBottom: spacing.sm,
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: spacing.xs,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '500',
    textTransform: 'capitalize',
  },
  compatibilityBadge: {
    alignItems: 'center',
    backgroundColor: theme.neutral[50],
    borderRadius: 12,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  compatibilityScore: {
    fontSize: 16,
    fontWeight: '700',
    color: theme.success[500],
  },
  compatibilityLabel: {
    fontSize: 10,
    color: theme.text.tertiary,
  },
  performanceGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  performanceItem: {
    alignItems: 'center',
    flex: 1,
  },
  performanceValue: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.text.primary,
  },
  performanceLabel: {
    fontSize: 12,
    color: theme.text.tertiary,
    marginTop: spacing.xs,
  },
  trendContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cardActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: theme.neutral[200],
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: 8,
    backgroundColor: theme.neutral[50],
    flex: 1,
    marginHorizontal: spacing.xs,
    justifyContent: 'center',
  },
  actionButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: theme.primary[500],
    marginLeft: spacing.xs,
  },
  // Bundle cards
  bundleCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: spacing.lg,
    marginBottom: spacing.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  bundleHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.md,
  },
  bundleInfo: {
    flex: 1,
    marginRight: spacing.md,
  },
  bundleName: {
    fontSize: 18,
    fontWeight: '600',
    color: theme.text.primary,
    marginBottom: spacing.xs,
  },
  bundleDescription: {
    fontSize: 14,
    color: theme.text.secondary,
    marginBottom: spacing.sm,
  },
  bundleStatus: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  bundlePricing: {
    alignItems: 'flex-end',
  },
  bundlePrice: {
    fontSize: 20,
    fontWeight: '700',
    color: theme.text.primary,
  },
  bundleSavings: {
    fontSize: 12,
    color: theme.success[500],
    fontWeight: '500',
  },
  bundleComponents: {
    marginBottom: spacing.md,
  },
  componentItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: theme.neutral[100],
  },
  componentBusiness: {
    fontSize: 12,
    color: theme.text.tertiary,
    flex: 1,
  },
  componentService: {
    fontSize: 14,
    color: theme.text.primary,
    flex: 2,
    marginLeft: spacing.sm,
  },
  componentPrice: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.text.primary,
  },
  bundlePerformance: {
    backgroundColor: theme.neutral[50],
    borderRadius: 12,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  performanceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  performanceMetric: {
    alignItems: 'center',
    flex: 1,
  },
  metricValue: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.text.primary,
  },
  metricLabel: {
    fontSize: 12,
    color: theme.text.tertiary,
    marginTop: spacing.xs,
  },
  bundleActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  // Analytics
  analyticsContainer: {
    paddingBottom: spacing.xl,
  },
  analyticsHeader: {
    marginBottom: spacing.lg,
  },
  analyticsTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: theme.text.primary,
    marginBottom: spacing.xs,
  },
  analyticsSubtitle: {
    fontSize: 14,
    color: theme.text.secondary,
  },
  analyticsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: spacing.lg,
  },
  analyticsCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: spacing.md,
    width: '48%',
    marginBottom: spacing.sm,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  analyticsValue: {
    fontSize: 24,
    fontWeight: '700',
    color: theme.text.primary,
  },
  analyticsLabel: {
    fontSize: 12,
    color: theme.text.tertiary,
    marginVertical: spacing.xs,
  },
  analyticsChange: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  analyticsChangeText: {
    fontSize: 12,
    fontWeight: '500',
    marginLeft: spacing.xs,
  },
  topPartners: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: spacing.lg,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: theme.text.primary,
    marginBottom: spacing.md,
  },
  topPartnerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
  },
  rankBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: theme.primary[500],
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  rankText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  topPartnerInfo: {
    flex: 1,
  },
  topPartnerName: {
    fontSize: 16,
    fontWeight: '500',
    color: theme.text.primary,
  },
  topPartnerRevenue: {
    fontSize: 14,
    color: theme.text.secondary,
  },
  topPartnerTrend: {
    marginLeft: spacing.sm,
  },
  // Empty states
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: spacing.xl,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: theme.text.primary,
    marginTop: spacing.md,
    marginBottom: spacing.sm,
  },
  emptySubtitle: {
    fontSize: 15,
    color: theme.text.secondary,
    textAlign: 'center',
    paddingHorizontal: spacing.lg,
  },
  // Modal styles
  modalContainer: {
    flex: 1,
    backgroundColor: theme.background.primary,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: theme.neutral[200],
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: theme.text.primary,
  },
  createButton: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.primary[500],
  },
  modalContent: {
    flex: 1,
    paddingHorizontal: spacing.lg,
  },
  partnershipPreview: {
    backgroundColor: theme.primary[50],
    borderRadius: 12,
    padding: spacing.md,
    marginVertical: spacing.md,
  },
  previewTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.text.primary,
    marginBottom: spacing.xs,
  },
  previewDetails: {
    fontSize: 14,
    color: theme.text.secondary,
  },
  formSection: {
    marginBottom: spacing.lg,
  },
  formLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.text.primary,
    marginBottom: spacing.sm,
  },
  textInput: {
    backgroundColor: theme.neutral[100],
    borderRadius: 12,
    padding: spacing.md,
    fontSize: 16,
    color: theme.text.primary,
    marginBottom: spacing.md,
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  priceInput: {
    width: '48%',
  },
  bundlePreview: {
    backgroundColor: theme.neutral[50],
    borderRadius: 12,
    padding: spacing.md,
    marginBottom: spacing.lg,
  },
  previewSectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.text.primary,
    marginBottom: spacing.md,
  },
  bundlePricingPreview: {
    paddingVertical: spacing.sm,
  },
  pricingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  pricingLabel: {
    fontSize: 14,
    color: theme.text.secondary,
  },
  pricingValue: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.text.primary,
  },
}); 