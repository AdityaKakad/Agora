import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/Ionicons';
import { theme, typography, spacing, borderRadius, shadows, components, iconSizes } from '../theme';

interface InterventionRequest {
  id: string;
  customerName: string;
  customerAvatar: string;
  service: string;
  originalPrice: number;
  customerOffer: number;
  aiRecommendation: 'accept' | 'counter' | 'decline';
  aiCounterOffer?: number;
  aiReasoning: string;
  urgencyLevel: 'low' | 'medium' | 'high';
  timeRemaining: string;
  negotiationContext: {
    roundNumber: number;
    customerHistory: string;
    customerBudget?: number;
    alternativeOptions?: string[];
  };
  created: string;
}

export default function InterventionQueueScreen() {
  const navigation = useNavigation();
  const [isRefreshing, setIsRefreshing] = useState(false);
  
  const [interventions, setInterventions] = useState<InterventionRequest[]>([
    {
      id: '1',
      customerName: 'Sarah Miller',
      customerAvatar: '👩‍💼',
      service: 'Premium Hair Color & Style',
      originalPrice: 180,
      customerOffer: 130,
      aiRecommendation: 'counter',
      aiCounterOffer: 155,
      aiReasoning: 'Customer has history of booking premium services. Counter-offer maintains 14% margin while showing flexibility.',
      urgencyLevel: 'high',
      timeRemaining: '3 min',
      negotiationContext: {
        roundNumber: 3,
        customerHistory: 'VIP customer, 8 previous bookings, avg spend $160',
        customerBudget: 150,
        alternativeOptions: ['Basic color package', 'Style-only service']
      },
      created: '2 min ago'
    },
    {
      id: '2',
      customerName: 'Michael Chen',
      customerAvatar: '👨‍💻',
      service: 'Executive Haircut',
      originalPrice: 85,
      customerOffer: 60,
      aiRecommendation: 'decline',
      aiReasoning: 'Offer is 29% below cost. Customer is new with no history. AI suggests declining and offering alternative basic package.',
      urgencyLevel: 'medium',
      timeRemaining: '7 min',
      negotiationContext: {
        roundNumber: 2,
        customerHistory: 'New customer, no previous bookings',
        alternativeOptions: ['Basic haircut ($65)', 'Student discount available']
      },
      created: '5 min ago'
    },
    {
      id: '3',
      customerName: 'Emma Rodriguez',
      customerAvatar: '👩‍🎨',
      service: 'Wedding Package',
      originalPrice: 350,
      customerOffer: 300,
      aiRecommendation: 'accept',
      aiReasoning: 'High-value booking for wedding. 14% discount acceptable for guaranteed booking. Customer budget aligns.',
      urgencyLevel: 'low',
      timeRemaining: '15 min',
      negotiationContext: {
        roundNumber: 1,
        customerHistory: 'Returning customer, 2 previous bookings',
        customerBudget: 320,
        alternativeOptions: ['Payment plan option', 'Add-on services upsell']
      },
      created: '8 min ago'
    }
  ]);

  const loadInterventions = async () => {
    setIsRefreshing(true);
    try {
      // TODO: Replace with actual API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      // Mock refresh - could add new interventions
    } catch (error) {
      console.error('Failed to load interventions:', error);
    }
    setIsRefreshing(false);
  };

  const handleApprove = (intervention: InterventionRequest) => {
    Alert.alert(
      'Approve AI Recommendation',
      `Approve AI recommendation to ${intervention.aiRecommendation} ${intervention.customerName}'s offer?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Approve', 
          onPress: () => {
            setInterventions(prev => prev.filter(i => i.id !== intervention.id));
            Alert.alert('Success', 'AI has been instructed to proceed with the recommendation.');
          }
        }
      ]
    );
  };

  const handleOverride = (intervention: InterventionRequest) => {
    Alert.alert(
      'Override AI Decision',
      'What would you like to do instead?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Accept Customer Offer', 
          onPress: () => handleCustomOverride(intervention, 'accept')
        },
        { 
          text: 'Make Counter Offer', 
          onPress: () => handleCustomOverride(intervention, 'counter')
        },
        { 
          text: 'Decline Offer', 
          onPress: () => handleCustomOverride(intervention, 'decline')
        }
      ]
    );
  };

  const handleCustomOverride = (intervention: InterventionRequest, action: string) => {
    setInterventions(prev => prev.filter(i => i.id !== intervention.id));
    Alert.alert('Override Applied', `You've chosen to ${action} the offer. The customer will be notified.`);
  };

  const getUrgencyColor = (level: InterventionRequest['urgencyLevel']) => {
    switch (level) {
      case 'high': return '#FF3B30';
      case 'medium': return '#FF9500';
      case 'low': return '#34C759';
      default: return '#666666';
    }
  };

  const getRecommendationColor = (recommendation: InterventionRequest['aiRecommendation']) => {
    switch (recommendation) {
      case 'accept': return '#34C759';
      case 'counter': return '#FF9500';
      case 'decline': return '#FF3B30';
      default: return '#666666';
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView 
        style={styles.scrollView}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={loadInterventions}
            tintColor="#007AFF"
          />
        }
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>🚨 Intervention Queue</Text>
          <Text style={styles.subtitle}>Review and approve AI recommendations</Text>
          
          <View style={styles.queueStats}>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{interventions.length}</Text>
              <Text style={styles.statLabel}>Pending</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>
                {interventions.filter(i => i.urgencyLevel === 'high').length}
              </Text>
              <Text style={styles.statLabel}>Urgent</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>
                ${interventions.reduce((sum, i) => sum + i.originalPrice, 0)}
              </Text>
              <Text style={styles.statLabel}>Total Value</Text>
            </View>
          </View>
        </View>

        {/* Intervention Cards */}
        <View style={styles.interventionsContainer}>
          {interventions.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyIcon}>✅</Text>
              <Text style={styles.emptyTitle}>All Caught Up!</Text>
              <Text style={styles.emptyDescription}>
                No interventions needed. Your AI is handling all negotiations smoothly.
              </Text>
            </View>
          ) : (
            interventions.map((intervention) => (
              <View key={intervention.id} style={styles.interventionCard}>
                {/* Urgency Indicator */}
                <View style={[
                  styles.urgencyBadge,
                  { backgroundColor: getUrgencyColor(intervention.urgencyLevel) }
                ]}>
                  <Text style={styles.urgencyText}>
                    {intervention.urgencyLevel.toUpperCase()} • {intervention.timeRemaining} left
                  </Text>
                </View>

                {/* Customer Info */}
                <View style={styles.customerSection}>
                  <View style={styles.customerInfo}>
                    <Text style={styles.customerAvatar}>{intervention.customerAvatar}</Text>
                    <View style={styles.customerDetails}>
                      <Text style={styles.customerName}>{intervention.customerName}</Text>
                      <Text style={styles.customerMeta}>{intervention.negotiationContext.customerHistory}</Text>
                    </View>
                  </View>
                  <Text style={styles.timestamp}>{intervention.created}</Text>
                </View>

                {/* Deal Details */}
                <View style={styles.dealSection}>
                  <Text style={styles.serviceTitle}>{intervention.service}</Text>
                  <View style={styles.priceComparison}>
                    <View style={styles.priceItem}>
                      <Text style={styles.priceLabel}>Original</Text>
                      <Text style={styles.originalPrice}>${intervention.originalPrice}</Text>
                    </View>
                    <Text style={styles.priceArrow}>→</Text>
                    <View style={styles.priceItem}>
                      <Text style={styles.priceLabel}>Customer Offer</Text>
                      <Text style={styles.customerPrice}>${intervention.customerOffer}</Text>
                    </View>
                    {intervention.aiCounterOffer && (
                      <>
                        <Text style={styles.priceArrow}>→</Text>
                        <View style={styles.priceItem}>
                          <Text style={styles.priceLabel}>AI Counter</Text>
                          <Text style={styles.aiPrice}>${intervention.aiCounterOffer}</Text>
                        </View>
                      </>
                    )}
                  </View>
                </View>

                {/* AI Recommendation */}
                <View style={styles.aiSection}>
                  <View style={styles.aiRecommendation}>
                    <View style={[
                      styles.recommendationBadge,
                      { backgroundColor: getRecommendationColor(intervention.aiRecommendation) }
                    ]}>
                      <Text style={styles.recommendationText}>
                        AI RECOMMENDS: {intervention.aiRecommendation.toUpperCase()}
                      </Text>
                    </View>
                  </View>
                  <Text style={styles.aiReasoning}>{intervention.aiReasoning}</Text>
                </View>

                {/* Context Info */}
                <View style={styles.contextSection}>
                  <Text style={styles.contextTitle}>📊 Negotiation Context</Text>
                  <View style={styles.contextGrid}>
                    <View style={styles.contextItem}>
                      <Text style={styles.contextLabel}>Round</Text>
                      <Text style={styles.contextValue}>{intervention.negotiationContext.roundNumber}</Text>
                    </View>
                    {intervention.negotiationContext.customerBudget && (
                      <View style={styles.contextItem}>
                        <Text style={styles.contextLabel}>Customer Budget</Text>
                        <Text style={styles.contextValue}>${intervention.negotiationContext.customerBudget}</Text>
                      </View>
                    )}
                  </View>
                  {intervention.negotiationContext.alternativeOptions && (
                    <View style={styles.alternatives}>
                      <Text style={styles.alternativesTitle}>💡 Alternatives Available:</Text>
                      {intervention.negotiationContext.alternativeOptions.map((option, index) => (
                        <Text key={index} style={styles.alternativeOption}>• {option}</Text>
                      ))}
                    </View>
                  )}
                </View>

                {/* Action Buttons */}
                <View style={styles.actionSection}>
                  <TouchableOpacity 
                    style={[styles.actionButton, styles.approveButton]}
                    onPress={() => handleApprove(intervention)}
                  >
                    <Text style={styles.actionButtonText}>✅ Approve AI</Text>
                  </TouchableOpacity>
                  <TouchableOpacity 
                    style={[styles.actionButton, styles.overrideButton]}
                    onPress={() => handleOverride(intervention)}
                  >
                    <Text style={styles.actionButtonText}>⚠️ Override</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  scrollView: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 24,
    paddingVertical: 32,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E7',
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#000000',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#666666',
    fontWeight: '500',
    marginBottom: 20,
  },
  queueStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    padding: 16,
  },
  statItem: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 20,
    fontWeight: '700',
    color: '#007AFF',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#666666',
  },
  
  // Interventions
  interventionsContainer: {
    padding: 20,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#000000',
    marginBottom: 8,
  },
  emptyDescription: {
    fontSize: 14,
    color: '#666666',
    textAlign: 'center',
    lineHeight: 20,
  },
  
  // Intervention Card
  interventionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    marginBottom: 16,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    overflow: 'hidden',
  },
  urgencyBadge: {
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  urgencyText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FFFFFF',
    textAlign: 'center',
  },
  
  // Customer Section
  customerSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F2F2F7',
  },
  customerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  customerAvatar: {
    fontSize: 32,
    marginRight: 12,
  },
  customerDetails: {
    flex: 1,
  },
  customerName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000000',
    marginBottom: 2,
  },
  customerMeta: {
    fontSize: 12,
    color: '#666666',
  },
  timestamp: {
    fontSize: 12,
    color: '#999999',
  },
  
  // Deal Section
  dealSection: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F2F2F7',
  },
  serviceTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000000',
    marginBottom: 12,
  },
  priceComparison: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  priceItem: {
    alignItems: 'center',
    flex: 1,
  },
  priceLabel: {
    fontSize: 10,
    color: '#666666',
    marginBottom: 4,
  },
  originalPrice: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666666',
  },
  customerPrice: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FF3B30',
  },
  aiPrice: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FF9500',
  },
  priceArrow: {
    fontSize: 16,
    color: '#666666',
    marginHorizontal: 8,
  },
  
  // AI Section
  aiSection: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F2F2F7',
  },
  aiRecommendation: {
    marginBottom: 12,
  },
  recommendationBadge: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  recommendationText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  aiReasoning: {
    fontSize: 14,
    color: '#000000',
    lineHeight: 20,
    fontStyle: 'italic',
  },
  
  // Context Section
  contextSection: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F2F2F7',
  },
  contextTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#000000',
    marginBottom: 12,
  },
  contextGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 12,
  },
  contextItem: {
    alignItems: 'center',
  },
  contextLabel: {
    fontSize: 10,
    color: '#666666',
    marginBottom: 4,
  },
  contextValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#007AFF',
  },
  alternatives: {
    backgroundColor: '#F8F9FA',
    borderRadius: 8,
    padding: 12,
  },
  alternativesTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: '#000000',
    marginBottom: 6,
  },
  alternativeOption: {
    fontSize: 12,
    color: '#666666',
    marginBottom: 2,
  },
  
  // Actions
  actionSection: {
    flexDirection: 'row',
    padding: 16,
  },
  actionButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginHorizontal: 6,
  },
  approveButton: {
    backgroundColor: '#34C759',
  },
  overrideButton: {
    backgroundColor: '#FF9500',
  },
  actionButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
}); 