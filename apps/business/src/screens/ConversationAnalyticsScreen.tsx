import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/Ionicons';
import { theme, typography, spacing, borderRadius, shadows, components, iconSizes } from '../theme';

interface ConversationOutcome {
  id: string;
  customerName: string;
  startTime: string;
  endTime: string;
  duration: string;
  outcome: 'booking' | 'failed' | 'abandoned';
  finalPrice: number;
  originalPrice: number;
  discountGiven: number;
  service: string;
  reasonForFailure?: string;
  aiConfidence: number;
}

interface AnalyticsData {
  totalConversations: number;
  successfulBookings: number;
  failedNegotiations: number;
  averageDiscount: number;
  totalRevenue: number;
  avgNegotiationTime: string;
  conversionRate: number;
  topFailureReasons: { reason: string; count: number }[];
  recentOutcomes: ConversationOutcome[];
}

export default function ConversationAnalyticsScreen() {
  const navigation = useNavigation();
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [selectedPeriod, setSelectedPeriod] = useState<'today' | 'week' | 'month'>('today');
  
  const [analytics, setAnalytics] = useState<AnalyticsData>({
    totalConversations: 45,
    successfulBookings: 30,
    failedNegotiations: 15,
    averageDiscount: 12.5,
    totalRevenue: 3750,
    avgNegotiationTime: '3.8 min',
    conversionRate: 67,
    topFailureReasons: [
      { reason: 'Price too high', count: 8 },
      { reason: 'Time not available', count: 4 },
      { reason: 'Service not desired', count: 2 },
      { reason: 'Customer changed mind', count: 1 }
    ],
    recentOutcomes: [
      {
        id: '1',
        customerName: 'Sarah M.',
        startTime: '2:30 PM',
        endTime: '2:34 PM',
        duration: '4 min',
        outcome: 'booking',
        finalPrice: 85,
        originalPrice: 100,
        discountGiven: 15,
        service: 'Hair Cut & Style',
        aiConfidence: 92
      },
      {
        id: '2',
        customerName: 'Mike D.',
        startTime: '1:45 PM',
        endTime: '1:50 PM',
        duration: '5 min',
        outcome: 'failed',
        finalPrice: 0,
        originalPrice: 75,
        discountGiven: 0,
        service: 'Hair Cut',
        reasonForFailure: 'Price too high',
        aiConfidence: 45
      },
      {
        id: '3',
        customerName: 'Emma K.',
        startTime: '1:15 PM',
        endTime: '1:19 PM',
        duration: '4 min',
        outcome: 'booking',
        finalPrice: 120,
        originalPrice: 140,
        discountGiven: 20,
        service: 'Full Color Treatment',
        aiConfidence: 88
      },
      {
        id: '4',
        customerName: 'James R.',
        startTime: '12:55 PM',
        endTime: '1:02 PM',
        duration: '7 min',
        outcome: 'abandoned',
        finalPrice: 0,
        originalPrice: 65,
        discountGiven: 0,
        service: 'Hair Cut',
        reasonForFailure: 'Customer left negotiation',
        aiConfidence: 38
      }
    ]
  });

  const loadAnalytics = async () => {
    setIsRefreshing(true);
    try {
      // TODO: Integrate with real analytics service
      // For now, just refresh the existing data without changes
      await new Promise(resolve => setTimeout(resolve, 500));
      console.log('Analytics refreshed - real integration pending');
    } catch (error) {
      console.error('Failed to load analytics:', error);
    }
    setIsRefreshing(false);
  };

  const getOutcomeColor = (outcome: ConversationOutcome['outcome']) => {
    switch (outcome) {
      case 'booking': return '#34C759';
      case 'failed': return '#FF3B30';
      case 'abandoned': return '#FF9500';
      default: return '#666666';
    }
  };

  const getOutcomeIcon = (outcome: ConversationOutcome['outcome']) => {
    switch (outcome) {
      case 'booking': return '✅';
      case 'failed': return '❌';
      case 'abandoned': return '⚠️';
      default: return '?';
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView 
        style={styles.scrollView}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={loadAnalytics}
            tintColor="#007AFF"
          />
        }
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>📊 Conversation Analytics</Text>
          <Text style={styles.subtitle}>Track negotiation success and failure patterns</Text>
        </View>

        {/* Period Selector */}
        <View style={styles.periodContainer}>
          <View style={styles.periodSelector}>
            {(['today', 'week', 'month'] as const).map((period) => (
              <TouchableOpacity
                key={period}
                style={[
                  styles.periodButton,
                  selectedPeriod === period && styles.periodButtonActive
                ]}
                onPress={() => setSelectedPeriod(period)}
              >
                <Text style={[
                  styles.periodButtonText,
                  selectedPeriod === period && styles.periodButtonTextActive
                ]}>
                  {period.charAt(0).toUpperCase() + period.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Key Metrics */}
        <View style={styles.metricsContainer}>
          <Text style={styles.sectionTitle}>🎯 Key Metrics</Text>
          
          <View style={styles.metricsGrid}>
            <View style={styles.metricCard}>
              <Text style={styles.metricNumber}>{analytics.conversionRate}%</Text>
              <Text style={styles.metricLabel}>Conversion Rate</Text>
            </View>
            <View style={styles.metricCard}>
              <Text style={styles.metricNumber}>${analytics.totalRevenue}</Text>
              <Text style={styles.metricLabel}>Total Revenue</Text>
            </View>
            <View style={styles.metricCard}>
              <Text style={styles.metricNumber}>{analytics.avgNegotiationTime}</Text>
              <Text style={styles.metricLabel}>Avg Duration</Text>
            </View>
            <View style={styles.metricCard}>
              <Text style={styles.metricNumber}>{analytics.averageDiscount}%</Text>
              <Text style={styles.metricLabel}>Avg Discount</Text>
            </View>
          </View>
        </View>

        {/* Success vs Failure */}
        <View style={styles.outcomeContainer}>
          <Text style={styles.sectionTitle}>📈 Outcome Breakdown</Text>
          
          <View style={styles.outcomeStats}>
            <View style={[styles.outcomeCard, { backgroundColor: '#34C759' }]}>
              <Text style={styles.outcomeNumber}>{analytics.successfulBookings}</Text>
              <Text style={styles.outcomeLabel}>Successful Bookings</Text>
            </View>
            <View style={[styles.outcomeCard, { backgroundColor: '#FF3B30' }]}>
              <Text style={styles.outcomeNumber}>{analytics.failedNegotiations}</Text>
              <Text style={styles.outcomeLabel}>Failed Negotiations</Text>
            </View>
          </View>
        </View>

        {/* Failure Reasons */}
        <View style={styles.reasonsContainer}>
          <Text style={styles.sectionTitle}>🔍 Top Failure Reasons</Text>
          
          {analytics.topFailureReasons.map((reason, index) => (
            <View key={index} style={styles.reasonCard}>
              <View style={styles.reasonContent}>
                <Text style={styles.reasonText}>{reason.reason}</Text>
                <Text style={styles.reasonCount}>{reason.count} occurrences</Text>
              </View>
              <View style={styles.reasonBar}>
                <View 
                  style={[
                    styles.reasonBarFill, 
                    { width: `${analytics.topFailureReasons[0] ? (reason.count / analytics.topFailureReasons[0].count) * 100 : 0}%` }
                  ]} 
                />
              </View>
            </View>
          ))}
        </View>

        {/* Recent Conversations */}
        <View style={styles.conversationsContainer}>
          <Text style={styles.sectionTitle}>💬 Recent Conversations</Text>
          
          {analytics.recentOutcomes.map((conversation) => (
            <TouchableOpacity 
              key={conversation.id} 
              style={styles.conversationCard}
              onPress={() => {
                // TODO: Navigate to conversation details
                console.log('View conversation details:', conversation.id);
              }}
            >
              <View style={styles.conversationHeader}>
                <View style={styles.conversationInfo}>
                  <Text style={styles.conversationCustomer}>{conversation.customerName}</Text>
                  <Text style={styles.conversationTime}>{conversation.startTime} - {conversation.endTime}</Text>
                </View>
                <View style={[
                  styles.conversationOutcome,
                  { backgroundColor: getOutcomeColor(conversation.outcome) }
                ]}>
                  <Text style={styles.conversationOutcomeText}>
                    {getOutcomeIcon(conversation.outcome)} {conversation.outcome.toUpperCase()}
                  </Text>
                </View>
              </View>
              
              <View style={styles.conversationDetails}>
                <Text style={styles.conversationService}>{conversation.service}</Text>
                <View style={styles.conversationMetrics}>
                  <Text style={styles.conversationMetric}>
                    💰 ${conversation.originalPrice} → ${conversation.finalPrice}
                  </Text>
                  <Text style={styles.conversationMetric}>
                    ⏱️ {conversation.duration}
                  </Text>
                  <Text style={styles.conversationMetric}>
                    🤖 {conversation.aiConfidence}% confidence
                  </Text>
                </View>
                {conversation.reasonForFailure && (
                  <Text style={styles.failureReason}>❌ {conversation.reasonForFailure}</Text>
                )}
              </View>
            </TouchableOpacity>
          ))}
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
  },
  
  // Period Selector
  periodContainer: {
    padding: 20,
    backgroundColor: '#FFFFFF',
  },
  periodSelector: {
    flexDirection: 'row',
    backgroundColor: '#F2F2F7',
    borderRadius: 12,
    padding: 4,
  },
  periodButton: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 8,
  },
  periodButtonActive: {
    backgroundColor: '#007AFF',
  },
  periodButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666666',
  },
  periodButtonTextActive: {
    color: '#FFFFFF',
  },
  
  // Metrics
  metricsContainer: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#000000',
    marginBottom: 16,
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  metricCard: {
    width: '48%',
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    alignItems: 'center',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  metricNumber: {
    fontSize: 24,
    fontWeight: '800',
    color: '#007AFF',
    marginBottom: 4,
  },
  metricLabel: {
    fontSize: 12,
    color: '#666666',
    textAlign: 'center',
  },
  
  // Outcomes
  outcomeContainer: {
    padding: 20,
    paddingTop: 0,
  },
  outcomeStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  outcomeCard: {
    flex: 1,
    padding: 20,
    borderRadius: 12,
    marginHorizontal: 6,
    alignItems: 'center',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  outcomeNumber: {
    fontSize: 28,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  outcomeLabel: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.9)',
    textAlign: 'center',
  },
  
  // Failure Reasons
  reasonsContainer: {
    padding: 20,
    paddingTop: 0,
  },
  reasonCard: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 8,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  reasonContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  reasonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#000000',
  },
  reasonCount: {
    fontSize: 12,
    color: '#666666',
  },
  reasonBar: {
    height: 4,
    backgroundColor: '#F2F2F7',
    borderRadius: 2,
  },
  reasonBarFill: {
    height: '100%',
    backgroundColor: '#FF3B30',
    borderRadius: 2,
  },
  
  // Conversations
  conversationsContainer: {
    padding: 20,
    paddingTop: 0,
  },
  conversationCard: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  conversationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  conversationInfo: {
    flex: 1,
  },
  conversationCustomer: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000000',
    marginBottom: 2,
  },
  conversationTime: {
    fontSize: 12,
    color: '#666666',
  },
  conversationOutcome: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  conversationOutcomeText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  conversationDetails: {
    borderTopWidth: 1,
    borderTopColor: '#F2F2F7',
    paddingTop: 12,
  },
  conversationService: {
    fontSize: 14,
    fontWeight: '500',
    color: '#000000',
    marginBottom: 8,
  },
  conversationMetrics: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  conversationMetric: {
    fontSize: 12,
    color: '#666666',
  },
  failureReason: {
    fontSize: 12,
    color: '#FF3B30',
    marginTop: 8,
    fontStyle: 'italic',
  },
}); 