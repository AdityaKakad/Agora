import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Modal,
  Alert,
  SafeAreaView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { theme, spacing } from '../theme';

interface BusinessProfile {
  businessId: string;
  businessName: string;
  category: string;
  description: string;
  location: {
    city: string;
    state: string;
    distance: number;
  };
  rating: number;
  totalReviews: number;
  averageServicePrice: number;
}

interface CompatibilityAnalysis {
  compatibilityScore: number;
  geographic: { score: number; distance: number; sameArea: boolean };
  demographic: { score: number; ageOverlap: number; interestOverlap: string[] };
  complementary: { score: number; serviceAlignment: number };
  business: { score: number; ratingAlignment: number };
}

interface PartnerCandidate {
  profile: BusinessProfile;
  compatibility: CompatibilityAnalysis;
  suggestedBundleTypes: string[];
  projectedRevenue: { monthly: number; confidence: number };
}

export default function PartnershipDiscoveryScreen() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [compatibilityThreshold, setCompatibilityThreshold] = useState(60);
  const [partners, setPartners] = useState<PartnerCandidate[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedPartner, setSelectedPartner] = useState<PartnerCandidate | null>(null);
  const [inviteModalVisible, setInviteModalVisible] = useState(false);
  const [inviteMessage, setInviteMessage] = useState('');
  const [proposedRevenueShare, setProposedRevenueShare] = useState(50);

  const categories = [
    'all', 'beauty', 'wellness', 'fitness', 'food', 'entertainment', 'education', 'retail'
  ];

  useEffect(() => {
    discoverPartners();
  }, [selectedCategory, compatibilityThreshold]);

  const discoverPartners = async () => {
    setLoading(true);
    try {
      // Mock data for demonstration
      const mockPartners: PartnerCandidate[] = [
        {
          profile: {
            businessId: 'bus_1',
            businessName: 'Zen Wellness Spa',
            category: 'wellness',
            description: 'Luxury spa offering massage therapy and wellness treatments',
            location: { city: 'San Francisco', state: 'CA', distance: 0.8 },
            rating: 4.7,
            totalReviews: 156,
            averageServicePrice: 120
          },
          compatibility: {
            compatibilityScore: 87,
            geographic: { score: 95, distance: 0.8, sameArea: true },
            demographic: { score: 82, ageOverlap: 0.75, interestOverlap: ['wellness', 'beauty', 'relaxation'] },
            complementary: { score: 90, serviceAlignment: 88 },
            business: { score: 85, ratingAlignment: 92 }
          },
          suggestedBundleTypes: ['premium-experience', 'wellness-package'],
          projectedRevenue: { monthly: 2400, confidence: 89 }
        },
        {
          profile: {
            businessId: 'bus_2',
            businessName: 'FitCore Gym',
            category: 'fitness',
            description: 'Modern fitness center with personal training and group classes',
            location: { city: 'San Francisco', state: 'CA', distance: 1.2 },
            rating: 4.5,
            totalReviews: 203,
            averageServicePrice: 80
          },
          compatibility: {
            compatibilityScore: 75,
            geographic: { score: 88, distance: 1.2, sameArea: true },
            demographic: { score: 70, ageOverlap: 0.6, interestOverlap: ['fitness', 'health'] },
            complementary: { score: 82, serviceAlignment: 85 },
            business: { score: 78, ratingAlignment: 88 }
          },
          suggestedBundleTypes: ['health-wellness', 'lifestyle-bundle'],
          projectedRevenue: { monthly: 1800, confidence: 76 }
        },
        {
          profile: {
            businessId: 'bus_3',
            businessName: 'Bistro Verde',
            category: 'food',
            description: 'Farm-to-table restaurant specializing in healthy organic cuisine',
            location: { city: 'San Francisco', state: 'CA', distance: 0.5 },
            rating: 4.6,
            totalReviews: 89,
            averageServicePrice: 65
          },
          compatibility: {
            compatibilityScore: 68,
            geographic: { score: 98, distance: 0.5, sameArea: true },
            demographic: { score: 65, ageOverlap: 0.55, interestOverlap: ['healthy eating', 'organic'] },
            complementary: { score: 70, serviceAlignment: 72 },
            business: { score: 82, ratingAlignment: 90 }
          },
          suggestedBundleTypes: ['complete-experience', 'lifestyle-bundle'],
          projectedRevenue: { monthly: 1200, confidence: 68 }
        }
      ];

      setPartners(mockPartners.filter(p => p.compatibility.compatibilityScore >= compatibilityThreshold));
    } catch (error) {
      console.error('Error discovering partners:', error);
      Alert.alert('Error', 'Failed to discover potential partners');
    } finally {
      setLoading(false);
    }
  };

  const sendPartnershipInvitation = async () => {
    if (!selectedPartner) return;

    try {
      // Mock API call
      console.log('Sending partnership invitation:', {
        toBusinessId: selectedPartner.profile.businessId,
        message: inviteMessage,
        proposedRevenueShare
      });

      Alert.alert(
        'Invitation Sent!',
        `Partnership invitation sent to ${selectedPartner.profile.businessName}`,
        [{ text: 'OK', onPress: () => setInviteModalVisible(false) }]
      );

      setInviteMessage('');
      setProposedRevenueShare(50);
      setSelectedPartner(null);
    } catch (error) {
      console.error('Error sending invitation:', error);
      Alert.alert('Error', 'Failed to send partnership invitation');
    }
  };

  const getCompatibilityColor = (score: number) => {
    if (score >= 80) return theme.success.main;
    if (score >= 60) return theme.warning.main;
    return theme.error.main;
  };

  const renderPartnerCard = (partner: PartnerCandidate) => (
    <View key={partner.profile.businessId} style={styles.partnerCard}>
      <View style={styles.cardHeader}>
        <View style={styles.businessInfo}>
          <Text style={styles.businessName}>{partner.profile.businessName}</Text>
          <Text style={styles.businessCategory}>{partner.profile.category}</Text>
          <View style={styles.locationRow}>
            <Ionicons name="location-outline" size={14} color={theme.text.secondary} />
            <Text style={styles.locationText}>
              {partner.profile.location.distance} mi • {partner.profile.location.city}
            </Text>
          </View>
        </View>
        <View style={styles.compatibilityBadge}>
          <Text style={[styles.compatibilityScore, { color: getCompatibilityColor(partner.compatibility.compatibilityScore) }]}>
            {partner.compatibility.compatibilityScore}%
          </Text>
          <Text style={styles.compatibilityLabel}>Match</Text>
        </View>
      </View>

      <Text style={styles.businessDescription}>{partner.profile.description}</Text>

      <View style={styles.metricsRow}>
        <View style={styles.metric}>
          <View style={styles.metricIcon}>
            <Ionicons name="star" size={16} color={theme.warning.main} />
          </View>
          <Text style={styles.metricText}>{partner.profile.rating} ({partner.profile.totalReviews})</Text>
        </View>
        <View style={styles.metric}>
          <View style={styles.metricIcon}>
            <Ionicons name="cash-outline" size={16} color={theme.success.main} />
          </View>
          <Text style={styles.metricText}>${partner.profile.averageServicePrice} avg</Text>
        </View>
        <View style={styles.metric}>
          <View style={styles.metricIcon}>
            <Ionicons name="trending-up-outline" size={16} color={theme.primary.main} />
          </View>
          <Text style={styles.metricText}>${partner.projectedRevenue.monthly}/mo</Text>
        </View>
      </View>

      <View style={styles.compatibilityBreakdown}>
        <Text style={styles.breakdownTitle}>Compatibility Analysis</Text>
        <View style={styles.breakdownGrid}>
          <View style={styles.breakdownItem}>
            <Text style={styles.breakdownLabel}>Geographic</Text>
            <Text style={[styles.breakdownScore, { color: getCompatibilityColor(partner.compatibility.geographic.score) }]}>
              {partner.compatibility.geographic.score}%
            </Text>
          </View>
          <View style={styles.breakdownItem}>
            <Text style={styles.breakdownLabel}>Demographic</Text>
            <Text style={[styles.breakdownScore, { color: getCompatibilityColor(partner.compatibility.demographic.score) }]}>
              {partner.compatibility.demographic.score}%
            </Text>
          </View>
          <View style={styles.breakdownItem}>
            <Text style={styles.breakdownLabel}>Complementary</Text>
            <Text style={[styles.breakdownScore, { color: getCompatibilityColor(partner.compatibility.complementary.score) }]}>
              {partner.compatibility.complementary.score}%
            </Text>
          </View>
          <View style={styles.breakdownItem}>
            <Text style={styles.breakdownLabel}>Business</Text>
            <Text style={[styles.breakdownScore, { color: getCompatibilityColor(partner.compatibility.business.score) }]}>
              {partner.compatibility.business.score}%
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.bundleTypes}>
        <Text style={styles.bundleTypesTitle}>Suggested Bundle Types:</Text>
        <View style={styles.bundleTagsContainer}>
          {partner.suggestedBundleTypes.map((type, index) => (
            <View key={index} style={styles.bundleTag}>
              <Text style={styles.bundleTagText}>{type}</Text>
            </View>
          ))}
        </View>
      </View>

      <TouchableOpacity
        style={styles.inviteButton}
        onPress={() => {
          setSelectedPartner(partner);
          setInviteModalVisible(true);
        }}
      >
        <Ionicons name="paper-plane-outline" size={18} color="#FFFFFF" />
        <Text style={styles.inviteButtonText}>Send Partnership Invitation</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Discover Partners</Text>
        <Text style={styles.subtitle}>Find businesses to create cross-promotions with</Text>
      </View>

      <View style={styles.filterSection}>
        <View style={styles.searchContainer}>
          <Ionicons name="search-outline" size={20} color={theme.text.secondary} style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search businesses..."
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholderTextColor={theme.text.secondary}
          />
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryFilter}>
          {categories.map(category => (
            <TouchableOpacity
              key={category}
              style={[
                styles.categoryChip,
                selectedCategory === category && styles.categoryChipActive
              ]}
              onPress={() => setSelectedCategory(category)}
            >
              <Text style={[
                styles.categoryChipText,
                selectedCategory === category && styles.categoryChipTextActive
              ]}>
                {category}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <View style={styles.thresholdContainer}>
          <Text style={styles.thresholdLabel}>Min Compatibility: {compatibilityThreshold}%</Text>
          <View style={styles.thresholdButtons}>
            <TouchableOpacity
              style={styles.thresholdButton}
              onPress={() => setCompatibilityThreshold(Math.max(0, compatibilityThreshold - 10))}
            >
              <Ionicons name="remove" size={20} color={theme.primary[500]} />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.thresholdButton}
              onPress={() => setCompatibilityThreshold(Math.min(100, compatibilityThreshold + 10))}
            >
              <Ionicons name="add" size={20} color={theme.primary[500]} />
            </TouchableOpacity>
          </View>
        </View>
      </View>

      <ScrollView style={styles.partnersContainer} showsVerticalScrollIndicator={false}>
        {loading ? (
          <View style={styles.loadingContainer}>
            <Text style={styles.loadingText}>Discovering potential partners...</Text>
          </View>
        ) : partners.length > 0 ? (
          partners.map(renderPartnerCard)
        ) : (
          <View style={styles.emptyContainer}>
            <Ionicons name="business-outline" size={48} color={theme.text.tertiary} />
            <Text style={styles.emptyTitle}>No Partners Found</Text>
            <Text style={styles.emptySubtitle}>
              Try adjusting your compatibility threshold or search criteria
            </Text>
          </View>
        )}
      </ScrollView>

      {/* Invitation Modal */}
      <Modal
        visible={inviteModalVisible}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setInviteModalVisible(false)}
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setInviteModalVisible(false)}>
              <Ionicons name="close" size={24} color={theme.text.primary} />
            </TouchableOpacity>
            <Text style={styles.modalTitle}>Partnership Invitation</Text>
            <TouchableOpacity onPress={sendPartnershipInvitation}>
              <Text style={styles.sendButton}>Send</Text>
            </TouchableOpacity>
          </View>

          {selectedPartner && (
            <ScrollView style={styles.modalContent}>
              <View style={styles.partnerPreview}>
                <Text style={styles.partnerPreviewName}>{selectedPartner.profile.businessName}</Text>
                <Text style={styles.partnerPreviewCategory}>{selectedPartner.profile.category}</Text>
                <Text style={styles.compatibilityText}>
                  {selectedPartner.compatibility.compatibilityScore}% compatibility match
                </Text>
              </View>

              <View style={styles.formSection}>
                <Text style={styles.formLabel}>Personal Message</Text>
                <TextInput
                  style={styles.messageInput}
                  placeholder="Introduce yourself and explain why you'd like to partner..."
                  value={inviteMessage}
                  onChangeText={setInviteMessage}
                  multiline
                  numberOfLines={4}
                  placeholderTextColor={theme.text.secondary}
                />
              </View>

              <View style={styles.formSection}>
                <Text style={styles.formLabel}>Proposed Revenue Share</Text>
                <View style={styles.revenueShareContainer}>
                  <Text style={styles.revenueShareText}>{proposedRevenueShare}% for you</Text>
                  <Text style={styles.revenueShareText}>{100 - proposedRevenueShare}% for partner</Text>
                </View>
                <View style={styles.sliderContainer}>
                  <TouchableOpacity
                    style={styles.sliderButton}
                    onPress={() => setProposedRevenueShare(Math.max(10, proposedRevenueShare - 5))}
                  >
                    <Text style={styles.sliderButtonText}>-5%</Text>
                  </TouchableOpacity>
                  <View style={styles.sliderTrack}>
                    <View style={[styles.sliderFill, { width: `${proposedRevenueShare}%` }]} />
                  </View>
                  <TouchableOpacity
                    style={styles.sliderButton}
                    onPress={() => setProposedRevenueShare(Math.min(90, proposedRevenueShare + 5))}
                  >
                    <Text style={styles.sliderButtonText}>+5%</Text>
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.projectedBenefits}>
                <Text style={styles.benefitsTitle}>Projected Benefits</Text>
                <View style={styles.benefitItem}>
                  <Ionicons name="cash-outline" size={20} color={theme.success[500]} />
                  <Text style={styles.benefitText}>
                    ${selectedPartner.projectedRevenue.monthly}/month additional revenue
                  </Text>
                </View>
                <View style={styles.benefitItem}>
                  <Ionicons name="people-outline" size={20} color={theme.primary[500]} />
                  <Text style={styles.benefitText}>Access to complementary customer base</Text>
                </View>
                <View style={styles.benefitItem}>
                  <Ionicons name="trending-up-outline" size={20} color={theme.warning[500]} />
                  <Text style={styles.benefitText}>
                    {selectedPartner.projectedRevenue.confidence}% confidence in success
                  </Text>
                </View>
              </View>
            </ScrollView>
          )}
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
  filterSection: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: theme.neutral[200],
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.neutral[100],
    borderRadius: 12,
    paddingHorizontal: spacing.md,
    marginBottom: spacing.md,
  },
  searchIcon: {
    marginRight: spacing.sm,
  },
  searchInput: {
    flex: 1,
    height: 48,
    fontSize: 16,
    color: theme.text.primary,
  },
  categoryFilter: {
    marginBottom: spacing.md,
  },
  categoryChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: theme.neutral[100],
    borderRadius: 20,
    marginRight: spacing.sm,
  },
  categoryChipActive: {
    backgroundColor: theme.primary[500],
  },
  categoryChipText: {
    fontSize: 14,
    fontWeight: '500',
    color: theme.text.primary,
    textTransform: 'capitalize',
  },
  categoryChipTextActive: {
    color: '#FFFFFF',
  },
  thresholdContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  thresholdLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: theme.text.primary,
  },
  thresholdButtons: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  thresholdButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: theme.neutral[100],
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: spacing.sm,
  },
  partnersContainer: {
    flex: 1,
    paddingHorizontal: spacing.lg,
  },
  partnerCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: spacing.lg,
    marginVertical: spacing.sm,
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
  businessInfo: {
    flex: 1,
  },
  businessName: {
    fontSize: 20,
    fontWeight: '600',
    color: theme.text.primary,
    marginBottom: spacing.xs,
  },
  businessCategory: {
    fontSize: 14,
    fontWeight: '500',
    color: theme.primary[500],
    textTransform: 'capitalize',
    marginBottom: spacing.xs,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  locationText: {
    fontSize: 14,
    color: theme.text.secondary,
    marginLeft: spacing.xs,
  },
  compatibilityBadge: {
    alignItems: 'center',
    backgroundColor: theme.neutral[50],
    borderRadius: 12,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  compatibilityScore: {
    fontSize: 18,
    fontWeight: '700',
  },
  compatibilityLabel: {
    fontSize: 12,
    color: theme.text.tertiary,
    fontWeight: '500',
  },
  businessDescription: {
    fontSize: 15,
    color: theme.text.secondary,
    lineHeight: 22,
    marginBottom: spacing.md,
  },
  metricsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  metric: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  metricIcon: {
    marginRight: spacing.xs,
  },
  metricText: {
    fontSize: 14,
    fontWeight: '500',
    color: theme.text.primary,
  },
  compatibilityBreakdown: {
    marginBottom: spacing.md,
  },
  breakdownTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.text.primary,
    marginBottom: spacing.sm,
  },
  breakdownGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  breakdownItem: {
    alignItems: 'center',
    flex: 1,
  },
  breakdownLabel: {
    fontSize: 12,
    color: theme.text.tertiary,
    marginBottom: spacing.xs,
  },
  breakdownScore: {
    fontSize: 16,
    fontWeight: '600',
  },
  bundleTypes: {
    marginBottom: spacing.lg,
  },
  bundleTypesTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.text.primary,
    marginBottom: spacing.sm,
  },
  bundleTagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  bundleTag: {
    backgroundColor: theme.primary[100],
    borderRadius: 8,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    marginRight: spacing.sm,
    marginBottom: spacing.xs,
  },
  bundleTagText: {
    fontSize: 12,
    fontWeight: '500',
    color: theme.primary[700],
  },
  inviteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.primary[500],
    borderRadius: 12,
    paddingVertical: spacing.md,
  },
  inviteButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    marginLeft: spacing.sm,
  },
  loadingContainer: {
    alignItems: 'center',
    paddingVertical: spacing.xl,
  },
  loadingText: {
    fontSize: 16,
    color: theme.text.secondary,
  },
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
  sendButton: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.primary[500],
  },
  modalContent: {
    flex: 1,
    paddingHorizontal: spacing.lg,
  },
  partnerPreview: {
    alignItems: 'center',
    paddingVertical: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: theme.neutral[200],
    marginBottom: spacing.lg,
  },
  partnerPreviewName: {
    fontSize: 20,
    fontWeight: '600',
    color: theme.text.primary,
    marginBottom: spacing.xs,
  },
  partnerPreviewCategory: {
    fontSize: 14,
    color: theme.primary[500],
    textTransform: 'capitalize',
    marginBottom: spacing.sm,
  },
  compatibilityText: {
    fontSize: 14,
    color: theme.success[500],
    fontWeight: '500',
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
  messageInput: {
    backgroundColor: theme.neutral[100],
    borderRadius: 12,
    padding: spacing.md,
    fontSize: 16,
    color: theme.text.primary,
    textAlignVertical: 'top',
    minHeight: 100,
  },
  revenueShareContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  revenueShareText: {
    fontSize: 16,
    fontWeight: '500',
    color: theme.text.primary,
  },
  sliderContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sliderButton: {
    backgroundColor: theme.neutral[100],
    borderRadius: 8,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
  },
  sliderButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: theme.primary[500],
  },
  sliderTrack: {
    flex: 1,
    height: 8,
    backgroundColor: theme.neutral[200],
    borderRadius: 4,
    marginHorizontal: spacing.md,
  },
  sliderFill: {
    height: '100%',
    backgroundColor: theme.primary[500],
    borderRadius: 4,
  },
  projectedBenefits: {
    backgroundColor: theme.success[50],
    borderRadius: 12,
    padding: spacing.lg,
    marginBottom: spacing.lg,
  },
  benefitsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.text.primary,
    marginBottom: spacing.md,
  },
  benefitItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  benefitText: {
    fontSize: 14,
    color: theme.text.primary,
    marginLeft: spacing.sm,
    flex: 1,
  },
}); 