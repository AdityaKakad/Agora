import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import Icon from 'react-native-vector-icons/Ionicons';
import { RootStackParamList } from '../types/navigation';
import { useAuthStore } from '../stores/authStore';
import { theme, typography, spacing, borderRadius, components } from '../theme';

type AIAgentHomeNavigationProp = StackNavigationProp<RootStackParamList>;

export default function AIAgentHomeScreen() {
  const navigation = useNavigation<AIAgentHomeNavigationProp>();
  const { user, isAuthenticated, accessToken } = useAuthStore();

  // Debug authentication state
  useEffect(() => {
    console.log('🤖 AI Agent Home - Auth State:', {
      isAuthenticated,
      hasUser: !!user,
      hasAccessToken: !!accessToken,
      userEmail: user?.email
    });
  }, [isAuthenticated, user, accessToken]);

  const handleStartNegotiation = () => {
    console.log('Auth check:', { isAuthenticated, user: !!user, accessToken: !!accessToken });
    
    // Temporarily bypass auth check for testing
    // if (!isAuthenticated || !user || !accessToken) {
    //   Alert.alert(
    //     'Authentication Required',
    //     'Please log in to start AI negotiations.',
    //     [
    //       { text: 'Cancel', style: 'cancel' },
    //       { text: 'Go to Profile', onPress: () => console.log('Redirect to profile') }
    //     ]
    //   );
    //   return;
    // }

    navigation.navigate('AIAgentChat', {
      businessId: 'demo-business-1',
      businessName: 'Demo Hair Salon',
      dealId: 'demo-deal-1'
    });
  };

  const handleConfigureAI = () => {
    console.log('Auth check:', { isAuthenticated, user: !!user, accessToken: !!accessToken });
    
    // Temporarily bypass auth check for testing
    // if (!isAuthenticated || !user || !accessToken) {
    //   Alert.alert(
    //     'Authentication Required',
    //     'Please log in to configure your AI agent.',
    //     [
    //       { text: 'Cancel', style: 'cancel' },
    //       { text: 'Go to Profile', onPress: () => console.log('Redirect to profile for config') }
    //     ]
    //   );
    //   return;
    // }

    navigation.navigate('AIPersonalityConfig');
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.titleRow}>
            <Icon name="chatbubbles" size={32} color={theme.primary.main} style={styles.titleIcon} />
            <Text style={styles.title}>AI Agent</Text>
          </View>
          <Text style={styles.subtitle}>Your personal negotiation assistant</Text>
        </View>

        {/* Status Card */}
        <View style={styles.statusCard}>
          <View style={styles.statusRow}>
            <Icon 
              name={isAuthenticated ? 'checkmark-circle' : 'warning'} 
              size={20} 
              color={isAuthenticated ? theme.success.main : theme.warning.main} 
              style={styles.statusIcon} 
            />
            <Text style={styles.statusTitle}>
              {isAuthenticated ? 'Ready to Negotiate' : 'Login Required'}
            </Text>
          </View>
                     <Text style={styles.statusDescription}>
             {isAuthenticated 
               ? `Welcome ${user?.email || 'Agent'}! Your AI is ready to find the best deals.`
               : 'Please log in to start using your AI negotiation agent.'
             }
           </Text>
        </View>

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          
          <TouchableOpacity 
            style={[styles.actionCard, styles.primaryAction]}
            onPress={handleStartNegotiation}
          >
            <View style={styles.actionIcon}>
              <Icon name="chatbubble-ellipses" size={24} color="white" />
            </View>
            <View style={styles.actionContent}>
              <Text style={styles.actionTitle}>Start AI Negotiation</Text>
              <Text style={styles.actionDescription}>
                Let your AI agent negotiate the best deals for you
              </Text>
            </View>
            <Icon name="chevron-forward" size={20} color="white" />
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.actionCard, styles.secondaryAction]}
            onPress={handleConfigureAI}
          >
            <View style={styles.actionIcon}>
              <Icon name="settings" size={24} color="white" />
            </View>
            <View style={styles.actionContent}>
              <Text style={styles.actionTitle}>Configure AI Settings</Text>
              <Text style={styles.actionDescription}>
                Customize your AI's personality and negotiation style
              </Text>
            </View>
            <Icon name="chevron-forward" size={20} color="white" />
          </TouchableOpacity>
        </View>

        {/* Features Overview */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>AI Agent Features</Text>
          
          <View style={styles.featureGrid}>
            <View style={styles.featureCard}>
              <Icon name="target" size={32} color={theme.primary.main} style={styles.featureIcon} />
              <Text style={styles.featureTitle}>Smart Negotiation</Text>
              <Text style={styles.featureDescription}>
                AI analyzes deals and negotiates better prices automatically
              </Text>
            </View>

            <View style={styles.featureCard}>
              <Icon name="flash" size={32} color={theme.primary.main} style={styles.featureIcon} />
              <Text style={styles.featureTitle}>Real-time Chat</Text>
              <Text style={styles.featureDescription}>
                Watch live conversations between AI agents
              </Text>
            </View>

            <View style={styles.featureCard}>
              <Icon name="bulb" size={32} color={theme.primary.main} style={styles.featureIcon} />
              <Text style={styles.featureTitle}>Learning AI</Text>
              <Text style={styles.featureDescription}>
                AI learns your preferences and improves over time
              </Text>
            </View>

            <View style={styles.featureCard}>
              <Icon name="color-palette" size={32} color={theme.primary.main} style={styles.featureIcon} />
              <Text style={styles.featureTitle}>Customizable</Text>
              <Text style={styles.featureDescription}>
                Adjust personality, style, and negotiation approach
              </Text>
            </View>
          </View>
        </View>

        {/* Demo Notice */}
        <View style={styles.demoNotice}>
          <View style={styles.demoTitleRow}>
            <Icon name="rocket" size={16} color={theme.warning.dark} style={styles.demoIcon} />
            <Text style={styles.demoTitle}>Demo Mode</Text>
          </View>
          <Text style={styles.demoDescription}>
            Currently showcasing AI vs AI negotiations with Demo Hair Salon. 
            More businesses coming soon!
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.background.secondary,
  },
  scrollView: {
    flex: 1,
  },
  header: {
    paddingHorizontal: spacing.xxl,
    paddingVertical: spacing.huge,
    backgroundColor: theme.background.primary,
    borderBottomWidth: 1,
    borderBottomColor: theme.neutral[200],
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  titleIcon: {
    marginRight: spacing.md,
  },
  title: {
    ...typography.h1,
    fontSize: 32,
    fontWeight: '800',
  },
  subtitle: {
    ...typography.h4,
    color: theme.text.secondary,
    fontWeight: '500',
  },
  statusCard: {
    margin: spacing.xl,
    padding: spacing.xl,
    backgroundColor: theme.background.primary,
    borderRadius: borderRadius.lg,
    borderWidth: 2,
    borderColor: theme.primary.main,
    ...components.card.shadowColor,
    shadowColor: theme.primary.main,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  statusIcon: {
    marginRight: spacing.sm,
  },
  statusTitle: {
    ...typography.h4,
    color: theme.primary.main,
    fontWeight: '700',
  },
  statusDescription: {
    ...typography.body1,
    color: theme.text.secondary,
    lineHeight: 22,
  },
  section: {
    margin: 20,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#000000',
    marginBottom: 16,
  },
  actionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    borderRadius: 16,
    marginBottom: 12,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  primaryAction: {
    backgroundColor: '#007AFF',
  },
  secondaryAction: {
    backgroundColor: '#34C759',
  },
  actionIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  actionIconText: {
    fontSize: 24,
  },
  actionContent: {
    flex: 1,
  },
  actionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  actionDescription: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
    lineHeight: 18,
  },
  actionArrow: {
    fontSize: 24,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  featureGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  featureCard: {
    width: '48%',
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  featureIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  featureTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#000000',
    marginBottom: 6,
  },
  featureDescription: {
    fontSize: 13,
    color: '#666666',
    lineHeight: 18,
  },
  demoNotice: {
    margin: 20,
    padding: 16,
    backgroundColor: '#FFF3CD',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#FFE69C',
  },
  demoTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#856404',
    marginBottom: 6,
  },
  demoDescription: {
    fontSize: 14,
    color: '#856404',
    lineHeight: 18,
  },
}); 