import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  TextInput,
  Switch,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import { useAuthStore } from '../stores/authStore';
import { 
  BookingService, 
  BookingConfiguration, 
  BookingType,
  WorkingHours,
  TimeSlot
} from '../services/bookingService';
import { scale, getFontSize as fontSize } from '../utils/responsive';
import { theme, typography, spacing, borderRadius, shadows, components, iconSizes } from '../theme';

interface BookingConfigurationScreenProps {
  navigation: any;
}

export const BookingConfigurationScreen: React.FC<BookingConfigurationScreenProps> = ({ navigation }) => {
  const { user } = useAuthStore();
  const [config, setConfig] = useState<Partial<BookingConfiguration> | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [bookingType, setBookingType] = useState<BookingType | null>(null);

  // Default working hours
  const defaultWorkingHours: WorkingHours = {
    monday: { open: '09:00', close: '18:00' },
    tuesday: { open: '09:00', close: '18:00' },
    wednesday: { open: '09:00', close: '18:00' },
    thursday: { open: '09:00', close: '18:00' },
    friday: { open: '09:00', close: '18:00' },
    saturday: { open: '10:00', close: '16:00' },
    sunday: { closed: true, open: '09:00', close: '18:00' }
  };

  /**
   * Load existing configuration or set defaults
   */
  const loadConfiguration = useCallback(async () => {
    if (!user?.businessId) {
      console.log('❌ No businessId found for booking configuration');
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    try {
      console.log('🔄 Loading booking configuration for businessId:', user.businessId);
      const response = await BookingService.getBookingConfiguration(user.businessId);
      
      if (response.success && response.data) {
        setConfig(response.data);
        setBookingType(response.data.bookingType);
      } else {
        // Get booking type from business category
        const category = user?.industry;
        let type = category ? BookingService.getBookingTypeFromCategory(category) : null;
        
        // For "Unspecified" or unknown categories, default to individual appointments
        if (!type && (category === 'Unspecified' || !category)) {
          type = 'individual-appointments'; // Most common booking type
        }
        
        console.log('🔍 BookingConfig Debug:', { category, type });
        
        if (type) {
          setBookingType(type);
          const defaults = BookingService.getDefaultConfiguration(type);
          setConfig({
            businessId: user.businessId,
            bookingEnabled: false,
            bookingType: type,
            configuration: {},
            workingHours: defaultWorkingHours,
            ...defaults,
          });
        }
      }
    } catch (error) {
      console.error('Error loading configuration:', error);
      Alert.alert('Error', 'Failed to load booking configuration');
    }
    setIsLoading(false);
  }, [user?.businessId]);

  useEffect(() => {
    loadConfiguration();
  }, [loadConfiguration]);

  /**
   * Save configuration
   */
  const saveConfiguration = async () => {
    if (!config || !user?.businessId) return;

    setIsSaving(true);
    try {
      const isUpdate = config.createdAt !== undefined;
      const response = isUpdate
        ? await BookingService.updateBookingConfiguration(config)
        : await BookingService.createBookingConfiguration(config);

      if (response.success) {
        Alert.alert('Success', 'Booking configuration saved successfully');
        navigation.goBack();
      } else {
        Alert.alert('Error', response.message || 'Failed to save configuration');
      }
    } catch (error) {
      console.error('Error saving configuration:', error);
      Alert.alert('Error', 'Failed to save configuration');
    }
    setIsSaving(false);
  };

  /**
   * Update configuration field
   */
  const updateConfig = (field: string, value: any) => {
    setConfig(prev => prev ? { ...prev, [field]: value } : null);
  };

  /**
   * Update working hours
   */
  const updateWorkingHours = (day: string, field: 'open' | 'close' | 'closed', value: string | boolean) => {
    setConfig(prev => {
      if (!prev?.workingHours) return prev;
      
      return {
        ...prev,
        workingHours: {
          ...prev.workingHours,
          [day]: {
            ...prev.workingHours[day],
            [field]: value
          }
        }
      };
    });
  };

  /**
   * Get category display name
   */
  const getCategoryDisplayName = (type: BookingType): string => {
    const names = {
      'individual-appointments': 'Hair Salons & Beauty',
      'class-and-training': 'Fitness Centers & Gyms', 
      'event-venue': 'Entertainment & Events',
      'resource-reservation': 'Co-working Spaces',
      'table-reservations': 'Restaurants & Food Service'
    };
    return names[type] || type;
  };

  /**
   * Render working hours section
   */
  const renderWorkingHours = () => {
    if (!config?.workingHours) return null;

    const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
    
    return (
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Working Hours</Text>
        
        {days.map(day => {
          const dayConfig = config.workingHours![day];
          if (!dayConfig) return null;
          
          return (
            <View key={day} style={styles.workingHourRow}>
              <View style={styles.dayHeader}>
                <Text style={styles.dayName}>
                  {day.charAt(0).toUpperCase() + day.slice(1)}
                </Text>
                <Switch
                  value={!dayConfig.closed}
                  onValueChange={(value) => updateWorkingHours(day, 'closed', !value)}
                  trackColor={{ false: '#767577', true: '#007AFF' }}
                  thumbColor={dayConfig.closed ? '#f4f3f4' : '#ffffff'}
                />
              </View>
              
              {!dayConfig.closed && (
                <View style={styles.timeInputs}>
                  <View style={styles.timeInput}>
                    <Text style={styles.timeLabel}>Open</Text>
                    <TextInput
                      style={styles.timeField}
                      value={dayConfig.open}
                      onChangeText={(value) => updateWorkingHours(day, 'open', value)}
                      placeholder="09:00"
                    />
                  </View>
                  <View style={styles.timeInput}>
                    <Text style={styles.timeLabel}>Close</Text>
                    <TextInput
                      style={styles.timeField}
                      value={dayConfig.close}
                      onChangeText={(value) => updateWorkingHours(day, 'close', value)}
                      placeholder="18:00"
                    />
                  </View>
                </View>
              )}
            </View>
          );
        })}
      </View>
    );
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#007AFF" />
          <Text style={styles.loadingText}>Loading configuration...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!bookingType || !config) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorTitle}>Configuration Not Available</Text>
          <Text style={styles.errorText}>
            Unable to determine booking configuration for your business category.
          </Text>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.backButtonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.backButtonText}>← Back</Text>
          </TouchableOpacity>
          <Text style={styles.title}>Booking Configuration</Text>
          <Text style={styles.subtitle}>
            {getCategoryDisplayName(bookingType)}
          </Text>
        </View>

        {/* Enable Booking System */}
        <View style={styles.section}>
          <View style={styles.switchRow}>
            <View style={styles.switchContent}>
              <Text style={styles.switchTitle}>Enable Booking System</Text>
              <Text style={styles.switchDescription}>
                Allow customers to book appointments online
              </Text>
            </View>
            <Switch
              value={config.bookingEnabled}
              onValueChange={(value) => updateConfig('bookingEnabled', value)}
              trackColor={{ false: '#767577', true: '#007AFF' }}
              thumbColor={config.bookingEnabled ? '#ffffff' : '#f4f3f4'}
            />
          </View>
        </View>

        {config.bookingEnabled && (
          <>
            {/* Basic Settings */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Basic Settings</Text>
              
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Time Slot Duration (minutes)</Text>
                <TextInput
                  style={styles.input}
                  value={config.timeSlotDuration?.toString()}
                  onChangeText={(value) => updateConfig('timeSlotDuration', parseInt(value) || 60)}
                  keyboardType="numeric"
                  placeholder="60"
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Buffer Time Between Bookings (minutes)</Text>
                <TextInput
                  style={styles.input}
                  value={config.bufferTime?.toString()}
                  onChangeText={(value) => updateConfig('bufferTime', parseInt(value) || 0)}
                  keyboardType="numeric"
                  placeholder="15"
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Advance Booking Days</Text>
                <TextInput
                  style={styles.input}
                  value={config.advanceBookingDays?.toString()}
                  onChangeText={(value) => updateConfig('advanceBookingDays', parseInt(value) || 30)}
                  keyboardType="numeric"
                  placeholder="30"
                />
                <Text style={styles.inputHint}>
                  How many days in advance customers can book
                </Text>
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Cancellation Hours</Text>
                <TextInput
                  style={styles.input}
                  value={config.cancellationHours?.toString()}
                  onChangeText={(value) => updateConfig('cancellationHours', parseInt(value) || 24)}
                  keyboardType="numeric"
                  placeholder="24"
                />
                <Text style={styles.inputHint}>
                  Hours before booking when cancellation is allowed
                </Text>
              </View>
            </View>

            {/* Advanced Settings */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Advanced Settings</Text>
              
              <View style={styles.switchRow}>
                <View style={styles.switchContent}>
                  <Text style={styles.switchTitle}>Auto-Confirm Bookings</Text>
                  <Text style={styles.switchDescription}>
                    Automatically confirm bookings without manual approval
                  </Text>
                </View>
                <Switch
                  value={config.autoConfirm}
                  onValueChange={(value) => updateConfig('autoConfirm', value)}
                  trackColor={{ false: theme.neutral[400], true: theme.primary.main }}
                  thumbColor={config.autoConfirm ? theme.text.inverse : theme.neutral[100]}
                />
              </View>

              <View style={styles.switchRow}>
                <View style={styles.switchContent}>
                  <Text style={styles.switchTitle}>Require Deposit</Text>
                  <Text style={styles.switchDescription}>
                    Require customers to pay a deposit when booking
                  </Text>
                </View>
                <Switch
                  value={config.requireDeposit}
                  onValueChange={(value) => updateConfig('requireDeposit', value)}
                  trackColor={{ false: theme.neutral[400], true: theme.primary.main }}
                  thumbColor={config.requireDeposit ? theme.text.inverse : theme.neutral[100]}
                />
              </View>

              {config.requireDeposit && (
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Deposit Percentage (%)</Text>
                  <TextInput
                    style={styles.input}
                    value={config.depositPercentage?.toString()}
                    onChangeText={(value) => updateConfig('depositPercentage', parseInt(value) || 20)}
                    keyboardType="numeric"
                    placeholder="20"
                  />
                </View>
              )}
            </View>

            {/* Working Hours */}
            {renderWorkingHours()}
          </>
        )}
      </ScrollView>

      {/* Save Button */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.saveButton, isSaving && styles.saveButtonDisabled]}
          onPress={saveConfiguration}
          disabled={isSaving}
        >
          {isSaving ? (
            <ActivityIndicator size="small" color="#ffffff" />
          ) : (
            <Text style={styles.saveButtonText}>Save Configuration</Text>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollView: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: scale(10),
    fontSize: fontSize(16),
    color: '#666',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: scale(20),
  },
  errorTitle: {
    fontSize: fontSize(24),
    fontWeight: 'bold',
    color: '#333',
    marginBottom: scale(10),
    textAlign: 'center',
  },
  errorText: {
    fontSize: fontSize(16),
    color: '#666',
    textAlign: 'center',
    marginBottom: scale(20),
    lineHeight: scale(24),
  },
  header: {
    padding: scale(20),
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  backButton: {
    marginBottom: scale(10),
  },
  backButtonText: {
    fontSize: fontSize(16),
    color: '#007AFF',
  },
  title: {
    fontSize: fontSize(28),
    fontWeight: 'bold',
    color: '#333',
    marginBottom: scale(5),
  },
  subtitle: {
    fontSize: fontSize(16),
    color: '#666',
  },
  section: {
    backgroundColor: '#fff',
    marginTop: scale(20),
    paddingHorizontal: scale(20),
    paddingVertical: scale(20),
  },
  sectionTitle: {
    fontSize: fontSize(20),
    fontWeight: '600',
    color: '#333',
    marginBottom: scale(20),
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: scale(20),
  },
  switchContent: {
    flex: 1,
    marginRight: scale(15),
  },
  switchTitle: {
    fontSize: fontSize(16),
    fontWeight: '600',
    color: '#333',
    marginBottom: scale(5),
  },
  switchDescription: {
    fontSize: fontSize(14),
    color: '#666',
    lineHeight: scale(20),
  },
  inputGroup: {
    marginBottom: scale(20),
  },
  inputLabel: {
    fontSize: fontSize(16),
    fontWeight: '600',
    color: '#333',
    marginBottom: scale(8),
  },
  input: {
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: scale(8),
    paddingHorizontal: scale(15),
    paddingVertical: scale(12),
    fontSize: fontSize(16),
    backgroundColor: '#fff',
  },
  inputHint: {
    fontSize: fontSize(14),
    color: '#888',
    marginTop: scale(5),
    lineHeight: scale(18),
  },
  workingHourRow: {
    marginBottom: scale(20),
    paddingBottom: scale(15),
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  dayHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: scale(10),
  },
  dayName: {
    fontSize: fontSize(16),
    fontWeight: '600',
    color: '#333',
  },
  timeInputs: {
    flexDirection: 'row',
    gap: scale(15),
  },
  timeInput: {
    flex: 1,
  },
  timeLabel: {
    fontSize: fontSize(14),
    color: '#666',
    marginBottom: scale(5),
  },
  timeField: {
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: scale(6),
    paddingHorizontal: scale(12),
    paddingVertical: scale(8),
    fontSize: fontSize(14),
    backgroundColor: '#fff',
  },
  footer: {
    padding: scale(20),
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  saveButton: {
    backgroundColor: '#007AFF',
    borderRadius: scale(12),
    paddingVertical: scale(16),
    alignItems: 'center',
  },
  saveButtonDisabled: {
    opacity: 0.6,
  },
  saveButtonText: {
    color: '#fff',
    fontSize: fontSize(18),
    fontWeight: '600',
  },
}); 