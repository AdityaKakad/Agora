import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Switch,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import Icon from 'react-native-vector-icons/Ionicons';
import { RootStackParamList } from '../types/navigation';
import { AIAgentService } from '../services/aiAgentService';
import { styles } from './AIPersonalityConfigScreen.styles';
import { theme } from '../theme';

type AIPersonalityConfigNavigationProp = StackNavigationProp<RootStackParamList>;

interface PersonalityConfig {
  aggressiveness: number;
  patience: number;
  qualitySensitivity: number;
  riskTolerance: number;
  socialOrientation: number;
  communicationStyle: 'formal' | 'casual' | 'friendly' | 'professional';
  responseLength: 'concise' | 'moderate' | 'detailed';
  openToExperimentation: boolean;
  loyaltyPriority: boolean;
  priceFlexibility: number;
}

export default function AIPersonalityConfigScreen() {
  const navigation = useNavigation<AIPersonalityConfigNavigationProp>();
  const aiAgentService = new AIAgentService();

  const [personality, setPersonality] = useState<PersonalityConfig>({
    aggressiveness: 5,
    patience: 7,
    qualitySensitivity: 6,
    riskTolerance: 4,
    socialOrientation: 5,
    communicationStyle: 'friendly',
    responseLength: 'moderate',
    openToExperimentation: true,
    loyaltyPriority: false,
    priceFlexibility: 6,
  });

  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    loadPersonality();
  }, []);

  const loadPersonality = async () => {
    setIsLoading(true);
    try {
      const response = await aiAgentService.getPersonality();
      if (response.success && response.data) {
        setPersonality(response.data);
      }
    } catch (error) {
      console.error('Failed to load personality:', error);
      // Use default personality values
    }
    setIsLoading(false);
  };

  const savePersonality = async () => {
    setIsSaving(true);
    try {
      const response = await aiAgentService.updatePersonality(personality);
      if (response.success) {
        Alert.alert(
          'Settings Saved',
          'Your AI agent personality has been updated successfully!',
          [{ text: 'OK' }]
        );
      } else {
        Alert.alert('Error', 'Failed to save settings. Please try again.');
      }
    } catch (error) {
      console.error('Failed to save personality:', error);
      Alert.alert('Error', 'Failed to save settings. Please try again.');
    }
    setIsSaving(false);
  };

  const updateSliderValue = (key: keyof PersonalityConfig, value: number) => {
    setPersonality(prev => ({ ...prev, [key]: value }));
  };

  const updateStringValue = (key: keyof PersonalityConfig, value: string) => {
    setPersonality(prev => ({ ...prev, [key]: value }));
  };

  const updateBooleanValue = (key: keyof PersonalityConfig, value: boolean) => {
    setPersonality(prev => ({ ...prev, [key]: value }));
  };

  const renderSlider = (
    key: keyof PersonalityConfig,
    label: string,
    description: string,
    leftLabel: string,
    rightLabel: string,
    value: number
  ) => (
    <View style={styles.sliderContainer}>
      <View style={styles.sliderHeader}>
        <Text style={styles.sliderLabel}>{label}</Text>
        <View style={styles.sliderValueContainer}>
          <Text style={styles.sliderValue}>{value}/10</Text>
        </View>
      </View>
      <Text style={styles.sliderDescription}>{description}</Text>
      
      <View style={styles.sliderTrack}>
        <View style={styles.sliderLabels}>
          <Text style={styles.sliderEndLabel}>{leftLabel}</Text>
          <Text style={styles.sliderEndLabel}>{rightLabel}</Text>
        </View>
        
        {/* Simple slider using touchable segments */}
        <View style={styles.sliderSegments}>
          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(segment => (
            <TouchableOpacity
              key={segment}
              style={[
                styles.sliderSegment,
                segment <= value && styles.sliderSegmentActive
              ]}
              onPress={() => updateSliderValue(key, segment)}
            />
          ))}
        </View>
      </View>
    </View>
  );

  const renderOptionSelector = (
    key: keyof PersonalityConfig,
    label: string,
    description: string,
    options: { value: string; label: string }[],
    currentValue: string
  ) => (
    <View style={styles.optionContainer}>
      <Text style={styles.optionLabel}>{label}</Text>
      <Text style={styles.optionDescription}>{description}</Text>
      
      <View style={styles.optionButtons}>
        {options.map(option => (
          <TouchableOpacity
            key={option.value}
            style={[
              styles.optionButton,
              currentValue === option.value && styles.optionButtonActive
            ]}
            onPress={() => updateStringValue(key, option.value)}
          >
            <Text style={[
              styles.optionButtonText,
              currentValue === option.value && styles.optionButtonTextActive
            ]}>
              {option.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  const renderToggle = (
    key: keyof PersonalityConfig,
    label: string,
    description: string,
    value: boolean
  ) => (
    <View style={styles.toggleContainer}>
      <View style={styles.toggleContent}>
        <View style={styles.toggleTextContainer}>
          <Text style={styles.toggleLabel}>{label}</Text>
          <Text style={styles.toggleDescription}>{description}</Text>
        </View>
        <Switch
          value={value}
          onValueChange={(newValue) => updateBooleanValue(key, newValue)}
          trackColor={{ false: theme.neutral[200], true: theme.primary.main }}
          thumbColor={theme.background.primary}
        />
      </View>
    </View>
  );

     const getPersonalityPreview = () => {
     const { aggressiveness, patience, qualitySensitivity, communicationStyle, socialOrientation } = personality;
     
     if (aggressiveness >= 8 && patience <= 3) {
       return "Aggressive Negotiator - Quick, assertive, goes for maximum savings immediately";
     } else if (patience >= 8 && qualitySensitivity >= 7) {
       return "Quality-Focused - Patient, thorough, prioritizes value over pure savings";
     } else if (communicationStyle === 'friendly' && socialOrientation >= 6) {
       return "Friendly Negotiator - Builds rapport, finds win-win solutions";
     } else if (aggressiveness <= 3 && patience >= 7) {
       return "Gentle Persuader - Polite, patient, builds long-term relationships";
     } else {
       return "Balanced Negotiator - Adaptive approach based on situation";
     }
   };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.primary.main} />
          <Text style={styles.loadingText}>Loading your AI settings...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.titleRow}>
            <Icon name="settings" size={28} color={theme.primary.main} style={styles.titleIcon} />
            <Text style={styles.title}>AI Agent Settings</Text>
          </View>
          <Text style={styles.subtitle}>Customize your personal negotiation assistant</Text>
        </View>

        {/* Preview Card */}
        <View style={styles.previewCard}>
          <Text style={styles.previewTitle}>Your AI Personality</Text>
          <Text style={styles.previewText}>{getPersonalityPreview()}</Text>
        </View>

        {/* Negotiation Style */}
        <View style={styles.section}>
          <View style={styles.sectionTitleRow}>
            <Icon name="fitness" size={20} color={theme.primary.main} style={styles.sectionIcon} />
            <Text style={styles.sectionTitle}>Negotiation Style</Text>
          </View>
          
          {renderSlider(
            'aggressiveness',
            'Aggressiveness',
            'How assertively should your AI push for better deals?',
            'Gentle',
            'Aggressive',
            personality.aggressiveness
          )}

          {renderSlider(
            'patience',
            'Patience Level',
            'How long should your AI spend on each negotiation?',
            'Quick Deal',
            'Take Time',
            personality.patience
          )}

          {renderSlider(
            'priceFlexibility',
            'Price Flexibility',
            'How willing is your AI to pay more for quality or convenience?',
            'Budget First',
            'Quality First',
            personality.priceFlexibility
          )}
        </View>

        {/* Preferences */}
        <View style={styles.section}>
          <View style={styles.sectionTitleRow}>
            <Icon name="target" size={20} color={theme.primary.main} style={styles.sectionIcon} />
            <Text style={styles.sectionTitle}>Preferences</Text>
          </View>
          
          {renderSlider(
            'qualitySensitivity',
            'Quality Focus',
            'How much should your AI prioritize quality over savings?',
            'Best Price',
            'Best Quality',
            personality.qualitySensitivity
          )}

          {renderSlider(
            'riskTolerance',
            'Risk Tolerance',
            'How comfortable is your AI with trying new businesses?',
            'Safe Choices',
            'Adventure',
            personality.riskTolerance
          )}

          {renderSlider(
            'socialOrientation',
            'Relationship Building',
            'Should your AI focus on building long-term business relationships?',
            'Transactional',
            'Relationship',
            personality.socialOrientation
          )}
        </View>

        {/* Communication Style */}
        <View style={styles.section}>
          <View style={styles.sectionTitleRow}>
            <Icon name="chatbubbles" size={20} color={theme.primary.main} style={styles.sectionIcon} />
            <Text style={styles.sectionTitle}>Communication</Text>
          </View>
          
          {renderOptionSelector(
            'communicationStyle',
            'Communication Style',
            'How should your AI communicate with businesses?',
            [
              { value: 'formal', label: 'Formal' },
              { value: 'professional', label: 'Professional' },
              { value: 'friendly', label: 'Friendly' },
              { value: 'casual', label: 'Casual' },
            ],
            personality.communicationStyle
          )}

          {renderOptionSelector(
            'responseLength',
            'Response Length',
            'How detailed should your AI\'s messages be?',
            [
              { value: 'concise', label: 'Brief' },
              { value: 'moderate', label: 'Moderate' },
              { value: 'detailed', label: 'Detailed' },
            ],
            personality.responseLength
          )}
        </View>

        {/* Advanced Settings */}
        <View style={styles.section}>
          <View style={styles.sectionTitleRow}>
            <Icon name="cog" size={20} color={theme.primary.main} style={styles.sectionIcon} />
            <Text style={styles.sectionTitle}>Advanced</Text>
          </View>
          
          {renderToggle(
            'openToExperimentation',
            'Try New Approaches',
            'Allow your AI to experiment with different negotiation tactics',
            personality.openToExperimentation
          )}

          {renderToggle(
            'loyaltyPriority',
            'Loyalty Rewards',
            'Prioritize businesses where you have loyalty programs or history',
            personality.loyaltyPriority
          )}
        </View>

        {/* Save Button */}
        <View style={styles.saveSection}>
          <TouchableOpacity
            style={[styles.saveButton, isSaving && styles.saveButtonDisabled]}
            onPress={savePersonality}
            disabled={isSaving}
          >
            {isSaving ? (
              <ActivityIndicator color={theme.text.inverse} />
            ) : (
              <View style={styles.saveButtonContent}>
                <Icon name="save" size={20} color={theme.text.inverse} style={styles.saveIcon} />
                <Text style={styles.saveButtonText}>Save AI Settings</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
} 