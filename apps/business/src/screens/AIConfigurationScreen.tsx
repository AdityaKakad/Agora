import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Switch,
  Alert,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useAuthStore } from '../stores/authStore';
import { theme, typography, spacing, borderRadius, shadows, components, iconSizes } from '../theme';

interface BusinessAIConfig {
  // Pricing Configuration
  pricing: {
    minimumDiscountPercent: number;
    maximumDiscountPercent: number;
    profitMarginThreshold: number;
    competitivePricingEnabled: boolean;
    dynamicPricingEnabled: boolean;
  };
  
  // Bundling Strategy
  bundling: {
    enabled: boolean;
    upsellAggressiveness: number; // 1-10 scale
    crossSellEnabled: boolean;
    bundleDiscountPercent: number;
    suggestedBundles: BundleConfiguration[];
  };
  
  // AI Personality
  personality: {
    communicationStyle: 'professional' | 'friendly' | 'casual' | 'luxury';
    responseSpeed: 'instant' | 'thoughtful' | 'deliberate';
    aggressiveness: number; // 1-10 scale for negotiation
    brandVoice: string;
    useEmojis: boolean;
    formalLanguage: boolean;
  };
  
  // Escalation Rules
  escalation: {
    priceDeviationThreshold: number; // % below cost
    highValueThreshold: number; // $ amount
    vipCustomerOverride: boolean;
    manualApprovalRequired: string[]; // service types requiring approval
    timeoutMinutes: number; // max negotiation time before escalation
  };
  
  // Time-based Rules
  timeBased: {
    peakHourSurcharge: number;
    offPeakDiscount: number;
    lastMinuteDiscountEnabled: boolean;
    advanceBookingDiscount: number;
    weekendPricing: boolean;
  };
  
  // Customer Segmentation
  customerRules: {
    newCustomerDiscount: number;
    loyalCustomerBonus: number;
    vipTierBenefits: boolean;
    studentDiscountEnabled: boolean;
    seniorDiscountEnabled: boolean;
  };
}

interface BundleConfiguration {
  id: string;
  name: string;
  services: string[];
  discountPercent: number;
  conditions: string[];
}

export default function AIConfigurationScreen() {
  const navigation = useNavigation();
  const { user } = useAuthStore();
  
  const [config, setConfig] = useState<BusinessAIConfig>({
    pricing: {
      minimumDiscountPercent: 5,
      maximumDiscountPercent: 25,
      profitMarginThreshold: 20,
      competitivePricingEnabled: true,
      dynamicPricingEnabled: false,
    },
    bundling: {
      enabled: true,
      upsellAggressiveness: 6,
      crossSellEnabled: true,
      bundleDiscountPercent: 15,
      suggestedBundles: [
        {
          id: '1',
          name: 'Complete Makeover',
          services: ['Hair Cut', 'Hair Color', 'Hair Styling'],
          discountPercent: 20,
          conditions: ['Same day booking', 'Premium services']
        },
        {
          id: '2',
          name: 'Monthly Maintenance',
          services: ['Hair Cut', 'Hair Wash', 'Conditioning Treatment'],
          discountPercent: 10,
          conditions: ['Recurring monthly']
        }
      ]
    },
    personality: {
      communicationStyle: 'friendly',
      responseSpeed: 'thoughtful',
      aggressiveness: 6,
      brandVoice: 'We pride ourselves on quality service and customer satisfaction.',
      useEmojis: true,
      formalLanguage: false,
    },
    escalation: {
      priceDeviationThreshold: 30,
      highValueThreshold: 200,
      vipCustomerOverride: true,
      manualApprovalRequired: ['Wedding packages', 'Group bookings'],
      timeoutMinutes: 10,
    },
    timeBased: {
      peakHourSurcharge: 10,
      offPeakDiscount: 15,
      lastMinuteDiscountEnabled: true,
      advanceBookingDiscount: 5,
      weekendPricing: true,
    },
    customerRules: {
      newCustomerDiscount: 10,
      loyalCustomerBonus: 5,
      vipTierBenefits: true,
      studentDiscountEnabled: true,
      seniorDiscountEnabled: true,
    }
  });
  
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const loadConfiguration = async () => {
    setIsRefreshing(true);
    try {
      // TODO: Load from actual API
      await new Promise(resolve => setTimeout(resolve, 1000));
    } catch (error) {
      console.error('Failed to load configuration:', error);
    }
    setIsRefreshing(false);
  };

  const saveConfiguration = async () => {
    setIsSaving(true);
    try {
      // TODO: Save to actual API
      await new Promise(resolve => setTimeout(resolve, 1000));
      Alert.alert('Success', 'AI configuration saved successfully!');
    } catch (error) {
      console.error('Failed to save configuration:', error);
      Alert.alert('Error', 'Failed to save configuration. Please try again.');
    }
    setIsSaving(false);
  };

  const updateConfig = (section: keyof BusinessAIConfig, field: string, value: any) => {
    setConfig(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value
      }
    }));
  };

  const renderSlider = (
    title: string,
    description: string,
    value: number,
    onValueChange: (value: number) => void,
    min: number = 1,
    max: number = 10
  ) => (
    <View style={styles.sliderContainer}>
      <View style={styles.sliderHeader}>
        <Text style={styles.sliderTitle}>{title}</Text>
        <View style={styles.sliderValueContainer}>
          <Text style={styles.sliderValue}>{value}/{max}</Text>
        </View>
      </View>
      <Text style={styles.sliderDescription}>{description}</Text>
      
      <View style={styles.sliderTrack}>
        <View style={styles.sliderSegments}>
          {Array.from({ length: max - min + 1 }, (_, i) => i + min).map(segment => (
            <TouchableOpacity
              key={segment}
              style={[
                styles.sliderSegment,
                segment <= value && styles.sliderSegmentActive
              ]}
              onPress={() => onValueChange(segment)}
            />
          ))}
        </View>
      </View>
    </View>
  );

  const renderToggle = (
    title: string,
    description: string,
    value: boolean,
    onValueChange: (value: boolean) => void
  ) => (
    <View style={styles.toggleContainer}>
      <View style={styles.toggleContent}>
        <View style={styles.toggleTextContainer}>
          <Text style={styles.toggleTitle}>{title}</Text>
          <Text style={styles.toggleDescription}>{description}</Text>
        </View>
        <Switch
          value={value}
          onValueChange={onValueChange}
          trackColor={{ false: '#E5E5E7', true: '#007AFF' }}
          thumbColor={value ? '#FFFFFF' : '#FFFFFF'}
        />
      </View>
    </View>
  );

  const renderNumberInput = (
    title: string,
    description: string,
    value: number,
    onValueChange: (value: number) => void,
    suffix: string = ''
  ) => (
    <View style={styles.inputContainer}>
      <Text style={styles.inputTitle}>{title}</Text>
      <Text style={styles.inputDescription}>{description}</Text>
      <View style={styles.inputWrapper}>
        <TextInput
          style={styles.numberInput}
          value={value.toString()}
          onChangeText={(text) => {
            const num = parseFloat(text) || 0;
            onValueChange(num);
          }}
          keyboardType="numeric"
          placeholder="0"
        />
        {suffix && <Text style={styles.inputSuffix}>{suffix}</Text>}
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView 
        style={styles.scrollView}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={loadConfiguration}
            tintColor="#007AFF"
          />
        }
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>⚙️ AI Agent Configuration</Text>
          <Text style={styles.subtitle}>Customize your AI's behavior and pricing strategy</Text>
        </View>

        {/* Pricing Rules */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>💰 Pricing Rules</Text>
          
          {renderNumberInput(
            'Minimum Discount %',
            'Smallest discount your AI can offer',
            config.pricing.minimumDiscountPercent,
            (value) => updateConfig('pricing', 'minimumDiscountPercent', value),
            '%'
          )}
          
          {renderNumberInput(
            'Maximum Discount %',
            'Largest discount your AI can offer',
            config.pricing.maximumDiscountPercent,
            (value) => updateConfig('pricing', 'maximumDiscountPercent', value),
            '%'
          )}
          
          {renderNumberInput(
            'Profit Margin Threshold %',
            'Minimum profit margin to maintain',
            config.pricing.profitMarginThreshold,
            (value) => updateConfig('pricing', 'profitMarginThreshold', value),
            '%'
          )}
          
          {renderToggle(
            'Competitive Pricing',
            'Allow AI to match competitor prices when detected',
            config.pricing.competitivePricingEnabled,
            (value) => updateConfig('pricing', 'competitivePricingEnabled', value)
          )}
          
          {renderToggle(
            'Dynamic Pricing',
            'Adjust prices based on demand, time, and availability',
            config.pricing.dynamicPricingEnabled,
            (value) => updateConfig('pricing', 'dynamicPricingEnabled', value)
          )}
        </View>

        {/* Bundling Strategy */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📦 Bundling & Upselling</Text>
          
          {renderToggle(
            'Enable Smart Bundling',
            'AI suggests service bundles to increase order value',
            config.bundling.enabled,
            (value) => updateConfig('bundling', 'enabled', value)
          )}
          
          {renderSlider(
            'Upsell Aggressiveness',
            'How actively should AI suggest additional services?',
            config.bundling.upsellAggressiveness,
            (value) => updateConfig('bundling', 'upsellAggressiveness', value)
          )}
          
          {renderToggle(
            'Cross-sell Related Services',
            'Suggest complementary services during negotiation',
            config.bundling.crossSellEnabled,
            (value) => updateConfig('bundling', 'crossSellEnabled', value)
          )}
          
          {renderNumberInput(
            'Bundle Discount %',
            'Default discount for service bundles',
            config.bundling.bundleDiscountPercent,
            (value) => updateConfig('bundling', 'bundleDiscountPercent', value),
            '%'
          )}
        </View>

        {/* AI Personality */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🤖 AI Personality</Text>
          
          <View style={styles.personalityContainer}>
            <Text style={styles.personalityTitle}>Communication Style</Text>
            <View style={styles.personalityOptions}>
              {(['professional', 'friendly', 'casual', 'luxury'] as const).map((style) => (
                <TouchableOpacity
                  key={style}
                  style={[
                    styles.personalityOption,
                    config.personality.communicationStyle === style && styles.personalityOptionActive
                  ]}
                  onPress={() => updateConfig('personality', 'communicationStyle', style)}
                >
                  <Text style={[
                    styles.personalityOptionText,
                    config.personality.communicationStyle === style && styles.personalityOptionTextActive
                  ]}>
                    {style.charAt(0).toUpperCase() + style.slice(1)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
          
          {renderSlider(
            'Negotiation Aggressiveness',
            'How assertively should AI negotiate for your business?',
            config.personality.aggressiveness,
            (value) => updateConfig('personality', 'aggressiveness', value)
          )}
          
          {renderToggle(
            'Use Emojis',
            'Include emojis in AI responses for friendlier tone',
            config.personality.useEmojis,
            (value) => updateConfig('personality', 'useEmojis', value)
          )}
          
          <View style={styles.inputContainer}>
            <Text style={styles.inputTitle}>Brand Voice</Text>
            <Text style={styles.inputDescription}>
              Key message about your business that AI should convey
            </Text>
            <TextInput
              style={styles.textInput}
              value={config.personality.brandVoice}
              onChangeText={(value) => updateConfig('personality', 'brandVoice', value)}
              placeholder="e.g., We pride ourselves on quality service..."
              multiline
              numberOfLines={3}
            />
          </View>
        </View>

        {/* Escalation Rules */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🚨 Escalation Rules</Text>
          
          {renderNumberInput(
            'Price Deviation Threshold %',
            'Escalate when customer offer is this % below cost',
            config.escalation.priceDeviationThreshold,
            (value) => updateConfig('escalation', 'priceDeviationThreshold', value),
            '%'
          )}
          
          {renderNumberInput(
            'High Value Threshold',
            'Escalate negotiations above this amount',
            config.escalation.highValueThreshold,
            (value) => updateConfig('escalation', 'highValueThreshold', value),
            '$'
          )}
          
          {renderNumberInput(
            'Negotiation Timeout',
            'Escalate if negotiation exceeds this duration',
            config.escalation.timeoutMinutes,
            (value) => updateConfig('escalation', 'timeoutMinutes', value),
            ' min'
          )}
          
          {renderToggle(
            'VIP Customer Override',
            'Give VIP customers special consideration in pricing',
            config.escalation.vipCustomerOverride,
            (value) => updateConfig('escalation', 'vipCustomerOverride', value)
          )}
        </View>

        {/* Time-based Pricing */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>⏰ Time-based Pricing</Text>
          
          {renderNumberInput(
            'Peak Hour Surcharge %',
            'Additional charge during busy hours',
            config.timeBased.peakHourSurcharge,
            (value) => updateConfig('timeBased', 'peakHourSurcharge', value),
            '%'
          )}
          
          {renderNumberInput(
            'Off-peak Discount %',
            'Discount during slow periods',
            config.timeBased.offPeakDiscount,
            (value) => updateConfig('timeBased', 'offPeakDiscount', value),
            '%'
          )}
          
          {renderToggle(
            'Last-minute Discounts',
            'Offer discounts for same-day bookings',
            config.timeBased.lastMinuteDiscountEnabled,
            (value) => updateConfig('timeBased', 'lastMinuteDiscountEnabled', value)
          )}
          
          {renderToggle(
            'Weekend Pricing',
            'Apply different pricing for weekends',
            config.timeBased.weekendPricing,
            (value) => updateConfig('timeBased', 'weekendPricing', value)
          )}
        </View>

        {/* Customer Segmentation */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>👥 Customer Segmentation</Text>
          
          {renderNumberInput(
            'New Customer Discount %',
            'Special offer for first-time customers',
            config.customerRules.newCustomerDiscount,
            (value) => updateConfig('customerRules', 'newCustomerDiscount', value),
            '%'
          )}
          
          {renderNumberInput(
            'Loyal Customer Bonus %',
            'Extra discount for returning customers',
            config.customerRules.loyalCustomerBonus,
            (value) => updateConfig('customerRules', 'loyalCustomerBonus', value),
            '%'
          )}
          
          {renderToggle(
            'Student Discounts',
            'Offer discounts to students with valid ID',
            config.customerRules.studentDiscountEnabled,
            (value) => updateConfig('customerRules', 'studentDiscountEnabled', value)
          )}
          
          {renderToggle(
            'Senior Discounts',
            'Offer discounts to senior citizens',
            config.customerRules.seniorDiscountEnabled,
            (value) => updateConfig('customerRules', 'seniorDiscountEnabled', value)
          )}
        </View>

        {/* Save Button */}
        <View style={styles.saveSection}>
          <TouchableOpacity
            style={[styles.saveButton, isSaving && styles.saveButtonDisabled]}
            onPress={saveConfiguration}
            disabled={isSaving}
          >
            <Text style={styles.saveButtonText}>
              {isSaving ? '💾 Saving...' : '💾 Save AI Configuration'}
            </Text>
          </TouchableOpacity>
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
  
  // Sections
  section: {
    margin: 20,
    marginTop: 0,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#000000',
    marginBottom: 20,
  },
  
  // Sliders
  sliderContainer: {
    marginBottom: 24,
  },
  sliderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  sliderTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000000',
    flex: 1,
  },
  sliderValueContainer: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  sliderValue: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  sliderDescription: {
    fontSize: 14,
    color: '#666666',
    marginBottom: 16,
    lineHeight: 18,
  },
  sliderTrack: {
    marginTop: 8,
  },
  sliderSegments: {
    flexDirection: 'row',
    height: 6,
    borderRadius: 3,
    backgroundColor: '#E5E5E7',
    overflow: 'hidden',
  },
  sliderSegment: {
    flex: 1,
    backgroundColor: '#E5E5E7',
    marginRight: 1,
  },
  sliderSegmentActive: {
    backgroundColor: '#007AFF',
  },
  
  // Toggles
  toggleContainer: {
    marginBottom: 16,
  },
  toggleContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  toggleTextContainer: {
    flex: 1,
    marginRight: 16,
  },
  toggleTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000000',
    marginBottom: 4,
  },
  toggleDescription: {
    fontSize: 14,
    color: '#666666',
    lineHeight: 18,
  },
  
  // Inputs
  inputContainer: {
    marginBottom: 20,
  },
  inputTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000000',
    marginBottom: 4,
  },
  inputDescription: {
    fontSize: 14,
    color: '#666666',
    marginBottom: 12,
    lineHeight: 18,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F2F2F7',
    borderRadius: 10,
    paddingHorizontal: 16,
  },
  numberInput: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 16,
    color: '#000000',
  },
  inputSuffix: {
    fontSize: 16,
    color: '#666666',
    marginLeft: 8,
  },
  textInput: {
    backgroundColor: '#F2F2F7',
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: '#000000',
    minHeight: 80,
    textAlignVertical: 'top',
  },
  
  // Personality
  personalityContainer: {
    marginBottom: 20,
  },
  personalityTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000000',
    marginBottom: 12,
  },
  personalityOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  personalityOption: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: '#F2F2F7',
    borderWidth: 2,
    borderColor: '#E5E5E7',
  },
  personalityOptionActive: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  personalityOptionText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666666',
  },
  personalityOptionTextActive: {
    color: '#FFFFFF',
  },
  
  // Save Button
  saveSection: {
    padding: 20,
    paddingBottom: 40,
  },
  saveButton: {
    backgroundColor: '#34C759',
    paddingVertical: 18,
    borderRadius: 16,
    alignItems: 'center',
    shadowColor: '#34C759',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  saveButtonDisabled: {
    backgroundColor: '#A3A3A3',
    shadowOpacity: 0.1,
  },
  saveButtonText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
  },
}); 