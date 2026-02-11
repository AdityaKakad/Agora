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
import { useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/Ionicons';
import { DealDiscoveryService } from '../services/dealDiscoveryService';
import { useAuthStore } from '../stores/authStore';
import { theme, typography, spacing, borderRadius, components } from '../theme';

interface Redemption {
  userId: string;
  redemptionId: string;
  dealId: string;
  businessId: string;
  status: 'PENDING' | 'VALIDATED' | 'EXPIRED' | 'CANCELLED';
  redemptionCode: string;
  redemptionDate: string;
  validationDate?: string;
  expiryDate: string;
  deal?: any;
}

export const RedemptionsScreen: React.FC = () => {
  const navigation = useNavigation();
  const { user } = useAuthStore();
  const [redemptions, setRedemptions] = useState<Redemption[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadRedemptions = async () => {
    try {
      console.log('📋 Loading redemptions...');
      const result = await DealDiscoveryService.getRedemptions();
      if (result.success && result.data) {
        setRedemptions(result.data.redemptions || []);
        console.log('✅ Loaded redemptions:', result.data.redemptions?.length || 0);
      } else {
        console.warn('Failed to load redemptions:', result.message);
        setRedemptions([]);
      }
    } catch (error) {
      console.error('Error loading redemptions:', error);
      setRedemptions([]);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadRedemptions();
    setRefreshing(false);
  };

  useEffect(() => {
    if (user) {
      loadRedemptions();
    } else {
      setLoading(false);
    }
  }, [user]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PENDING':
        return theme.warning.main;
      case 'VALIDATED':
        return theme.success.main;
      case 'EXPIRED':
        return theme.error.main;
      case 'CANCELLED':
        return theme.neutral[500];
      default:
        return theme.neutral[800];
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'PENDING':
        return 'time-outline';
      case 'VALIDATED':
        return 'checkmark-circle-outline';
      case 'EXPIRED':
        return 'close-circle-outline';
      case 'CANCELLED':
        return 'ban-outline';
      default:
        return 'help-circle-outline';
    }
  };

  const copyRedemptionCode = (code: string) => {
    // TODO: Add clipboard functionality
    Alert.alert('Code Copied', `Redemption code ${code} copied to clipboard!`);
    console.log('Copying redemption code:', code);
  };

  const renderRedemption = ({ item }: { item: Redemption }) => (
    <View style={styles.redemptionCard}>
      <View style={styles.redemptionHeader}>
        <Text style={styles.dealTitle} numberOfLines={2}>
          {item.deal?.title || 'Deal'}
        </Text>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
          <Icon name={getStatusIcon(item.status)} size={12} color="white" style={styles.statusIcon} />
          <Text style={styles.statusText}>{item.status}</Text>
        </View>
      </View>

      <View style={styles.redemptionDetails}>
        <Text style={styles.businessName}>{item.deal?.businessName || 'Business'}</Text>
        <Text style={styles.redemptionDate}>
          Redeemed: {new Date(item.redemptionDate).toLocaleDateString()}
        </Text>
        {item.validationDate && (
          <Text style={styles.validationDate}>
            Used: {new Date(item.validationDate).toLocaleDateString()}
          </Text>
        )}
        <Text style={styles.expiryDate}>
          Expires: {new Date(item.expiryDate).toLocaleDateString()}
        </Text>
      </View>

      <View style={styles.redemptionCode}>
        <Text style={styles.codeLabel}>Redemption Code:</Text>
        <TouchableOpacity 
          style={styles.codeButton}
          onPress={() => copyRedemptionCode(item.redemptionCode)}
        >
          <Text style={styles.codeText}>{item.redemptionCode}</Text>
          <Icon name="copy-outline" size={16} color={theme.primary.main} />
        </TouchableOpacity>
      </View>

      {item.deal?.description && (
        <Text style={styles.dealDescription} numberOfLines={2}>
          {item.deal.description}
        </Text>
      )}
    </View>
  );

  if (!user) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.emptyState}>
          <Text style={styles.emptyTitle}>Please Log In</Text>
          <Text style={styles.emptyMessage}>
            You need to be logged in to view your redemptions.
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.primary.main} />
          <Text style={styles.loadingText}>Loading redemptions...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>My Redemptions</Text>
        <Text style={styles.subtitle}>
          {redemptions.length} {redemptions.length === 1 ? 'redemption' : 'redemptions'}
        </Text>
      </View>

      {redemptions.length === 0 ? (
        <View style={styles.emptyState}>
          <Icon name="ticket-outline" size={64} color={theme.neutral[400]} style={styles.emptyIcon} />
          <Text style={styles.emptyTitle}>No Redemptions Yet</Text>
          <Text style={styles.emptyMessage}>
            When you redeem deals, they'll appear here with their redemption codes.
          </Text>
          <TouchableOpacity 
            style={styles.browseButton}
            onPress={() => navigation.navigate('Home' as never)}
          >
            <Text style={styles.browseButtonText}>Browse Deals</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={redemptions}
          renderItem={renderRedemption}
          keyExtractor={(item) => item.redemptionId}
          contentContainerStyle={styles.listContainer}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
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
    backgroundColor: theme.background.primary,
    borderBottomWidth: 1,
    borderBottomColor: theme.neutral[200],
  },
  title: {
    ...typography.h2,
  },
  subtitle: {
    ...typography.body1,
    color: theme.text.secondary,
    marginTop: spacing.xs,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: spacing.lg,
    ...typography.body1,
    color: theme.text.secondary,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xxl,
  },
  emptyIcon: {
    marginBottom: spacing.xl,
  },
  emptyTitle: {
    ...typography.h3,
    marginBottom: spacing.md,
  },
  emptyMessage: {
    ...typography.body1,
    color: theme.text.secondary,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: spacing.huge,
  },
  browseButton: {
    ...components.button.primary,
  },
  browseButtonText: {
    color: theme.text.inverse,
    fontSize: typography.body1.fontSize,
    fontWeight: '600',
  },
  listContainer: {
    padding: spacing.lg,
  },
  redemptionCard: {
    ...components.card,
    padding: spacing.lg,
    marginBottom: spacing.lg,
  },
  redemptionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.md,
  },
  dealTitle: {
    flex: 1,
    ...typography.h4,
    marginRight: spacing.md,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.lg,
  },
  statusIcon: {
    marginRight: spacing.xs,
  },
  statusText: {
    color: theme.text.inverse,
    fontSize: 12,
    fontWeight: '600',
  },
  redemptionDetails: {
    marginBottom: spacing.md,
  },
  businessName: {
    ...typography.body1,
    fontWeight: '600',
    color: theme.primary.main,
    marginBottom: spacing.xs,
  },
  redemptionDate: {
    ...typography.body2,
    color: theme.text.secondary,
    marginBottom: spacing.xs,
  },
  validationDate: {
    ...typography.body2,
    color: theme.success.main,
    marginBottom: spacing.xs,
  },
  expiryDate: {
    ...typography.body2,
    color: theme.warning.main,
  },
  redemptionCode: {
    marginBottom: spacing.md,
  },
  codeLabel: {
    ...typography.body2,
    fontWeight: '600',
    marginBottom: spacing.xs,
  },
  codeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.neutral[100],
    padding: spacing.md,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: theme.neutral[200],
  },
  codeText: {
    flex: 1,
    ...typography.body1,
    fontWeight: 'bold',
    fontFamily: 'monospace',
  },
  dealDescription: {
    ...typography.body2,
    color: theme.text.secondary,
    lineHeight: 20,
  },
}); 