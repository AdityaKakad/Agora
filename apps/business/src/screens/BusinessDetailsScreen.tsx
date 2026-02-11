import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import type { AuthStackParamList } from '../types/navigation';
import { DealConstellationBackground } from '../components/DealConstellationBackground';
import { scale, getFontSize as fontSize } from '../utils/responsive';
import { businessDetailsStyles } from './BusinessDetailsScreen.styles';
import { useAuthStore } from '../stores/authStore';
import { theme, typography, spacing, borderRadius, shadows, components, iconSizes } from '../theme';

interface BusinessDetailsScreenProps {
  navigation: any;
  route: any;
}

// Category-specific form fields
const getCategoryFields = (categoryId: string) => {
  switch (categoryId) {
    case 'apartments':
      return [
        { id: 'businessName', label: 'Apartment Complex Name', type: 'text', required: true },
        { id: 'address', label: 'Property Address', type: 'text', required: true },
        { id: 'phone', label: 'Leasing Office Phone', type: 'phone', required: true },
        { id: 'email', label: 'Leasing Office Email', type: 'email', required: true },
        { id: 'website', label: 'Website', type: 'url', required: false },
        { id: 'description', label: 'Property Description', type: 'textarea', required: false, placeholder: 'Brief description of your apartment complex...' },
      ];
    case 'hair-salons':
      return [
        { id: 'businessName', label: 'Salon Name', type: 'text', required: true },
        { id: 'address', label: 'Address', type: 'text', required: true },
        { id: 'phone', label: 'Phone Number', type: 'phone', required: true },
        { id: 'email', label: 'Business Email', type: 'email', required: true },
        { id: 'website', label: 'Website', type: 'url', required: false },
        { id: 'services', label: 'Services Offered', type: 'textarea', required: true, placeholder: 'e.g., Haircuts, Coloring, Styling, Treatments' },
        { id: 'staffCount', label: 'Number of Staff', type: 'number', required: true },
        { id: 'operatingHours', label: 'Operating Hours', type: 'text', required: true, placeholder: 'e.g., Mon-Fri 9AM-7PM, Sat 9AM-5PM' },
        { id: 'description', label: 'Salon Description', type: 'textarea', required: false, placeholder: 'Tell customers about your salon...' },
      ];
    case 'fitness':
      return [
        { id: 'businessName', label: 'Gym/Fitness Center Name', type: 'text', required: true },
        { id: 'address', label: 'Address', type: 'text', required: true },
        { id: 'phone', label: 'Phone Number', type: 'phone', required: true },
        { id: 'email', label: 'Business Email', type: 'email', required: true },
        { id: 'website', label: 'Website', type: 'url', required: false },
        { id: 'facilityType', label: 'Facility Type', type: 'text', required: true, placeholder: 'e.g., Full Gym, Yoga Studio, CrossFit Box' },
        { id: 'equipment', label: 'Equipment Available', type: 'textarea', required: true, placeholder: 'e.g., Cardio machines, Weight training, Pool, Classes' },
        { id: 'capacity', label: 'Maximum Capacity', type: 'number', required: true },
        { id: 'operatingHours', label: 'Operating Hours', type: 'text', required: true, placeholder: 'e.g., Mon-Sun 5AM-11PM' },
        { id: 'description', label: 'Facility Description', type: 'textarea', required: false, placeholder: 'Describe your fitness facility...' },
      ];
    case 'restaurants':
      return [
        { id: 'businessName', label: 'Restaurant Name', type: 'text', required: true },
        { id: 'address', label: 'Address', type: 'text', required: true },
        { id: 'phone', label: 'Phone Number', type: 'phone', required: true },
        { id: 'email', label: 'Business Email', type: 'email', required: true },
        { id: 'website', label: 'Website', type: 'url', required: false },
        { id: 'cuisineType', label: 'Cuisine Type', type: 'text', required: true, placeholder: 'e.g., Italian, Mexican, American' },
        { id: 'serviceType', label: 'Service Type', type: 'text', required: true, placeholder: 'e.g., Dine-in, Takeout, Delivery' },
        { id: 'seatingCapacity', label: 'Seating Capacity', type: 'number', required: true },
        { id: 'priceRange', label: 'Price Range', type: 'text', required: true, placeholder: 'e.g., $10-25 per person' },
        { id: 'operatingHours', label: 'Operating Hours', type: 'text', required: true, placeholder: 'e.g., Mon-Sun 11AM-10PM' },
        { id: 'description', label: 'Restaurant Description', type: 'textarea', required: false, placeholder: 'Tell customers about your restaurant...' },
      ];
    case 'entertainment':
      return [
        { id: 'businessName', label: 'Business Name', type: 'text', required: true },
        { id: 'address', label: 'Address', type: 'text', required: true },
        { id: 'phone', label: 'Phone Number', type: 'phone', required: true },
        { id: 'email', label: 'Business Email', type: 'email', required: true },
        { id: 'website', label: 'Website', type: 'url', required: false },
        { id: 'venueType', label: 'Venue Type', type: 'text', required: true, placeholder: 'e.g., Bar, Club, Bowling Alley, Arcade' },
        { id: 'capacity', label: 'Maximum Capacity', type: 'number', required: true },
        { id: 'amenities', label: 'Amenities', type: 'textarea', required: true, placeholder: 'e.g., Live music, Gaming, Food service, Private rooms' },
        { id: 'operatingHours', label: 'Operating Hours', type: 'text', required: true, placeholder: 'e.g., Wed-Sat 6PM-2AM' },
        { id: 'description', label: 'Venue Description', type: 'textarea', required: false, placeholder: 'Describe your entertainment venue...' },
      ];
    case 'coworking':
      return [
        { id: 'businessName', label: 'Coworking Space Name', type: 'text', required: true },
        { id: 'address', label: 'Address', type: 'text', required: true },
        { id: 'phone', label: 'Phone Number', type: 'phone', required: true },
        { id: 'email', label: 'Business Email', type: 'email', required: true },
        { id: 'website', label: 'Website', type: 'url', required: false },
        { id: 'spaceType', label: 'Space Type', type: 'text', required: true, placeholder: 'e.g., Open desk, Private office, Meeting rooms' },
        { id: 'capacity', label: 'Total Capacity', type: 'number', required: true },
        { id: 'amenities', label: 'Amenities', type: 'textarea', required: true, placeholder: 'e.g., High-speed WiFi, Printing, Coffee, Conference rooms' },
        { id: 'operatingHours', label: 'Operating Hours', type: 'text', required: true, placeholder: 'e.g., Mon-Fri 8AM-8PM, Sat 9AM-5PM' },
        { id: 'description', label: 'Space Description', type: 'textarea', required: false, placeholder: 'Describe your coworking space...' },
      ];
    default:
      return [
        { id: 'businessName', label: 'Business Name', type: 'text', required: true },
        { id: 'address', label: 'Address', type: 'text', required: true },
        { id: 'phone', label: 'Phone Number', type: 'phone', required: true },
        { id: 'email', label: 'Business Email', type: 'email', required: true },
        { id: 'operatingHours', label: 'Operating Hours', type: 'text', required: true },
        { id: 'description', label: 'Business Description', type: 'textarea', required: false },
      ];
  }
};

export const BusinessDetailsScreen: React.FC<BusinessDetailsScreenProps> = ({ navigation, route }) => {
  const { categoryId, categoryName } = route.params;
  const [formData, setFormData] = useState<{ [key: string]: string }>({});
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  
  const { completeBusinessSetup, isBusinessSetupComplete } = useAuthStore();

  const fields = getCategoryFields(categoryId);

  // Listen for setup completion and handle navigation
  useEffect(() => {
    if (isBusinessSetupComplete) {
      console.log('🎯 Business setup completed, navigation should happen automatically');
      // The AppNavigator should handle navigation automatically
      // But if it doesn't work, we might need to add a manual trigger here
    }
  }, [isBusinessSetupComplete]);

  // Manual navigation is not needed - AppNavigator handles it automatically

  const handleInputChange = (fieldId: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [fieldId]: value,
    }));
    
    // Clear error when user starts typing
    if (errors[fieldId]) {
      setErrors(prev => ({
        ...prev,
        [fieldId]: '',
      }));
    }
  };

  const validateForm = () => {
    const newErrors: { [key: string]: string } = {};
    
    fields.forEach(field => {
      if (field.required && !formData[field.id]?.trim()) {
        newErrors[field.id] = `${field.label} is required`;
      }
      
      // Email validation
      if (field.type === 'email' && formData[field.id] && !/\S+@\S+\.\S+/.test(formData[field.id] || '')) {
        newErrors[field.id] = 'Please enter a valid email address';
      }
      
      // Phone validation
      if (field.type === 'phone' && formData[field.id] && !/^\+?[\d\s\-\(\)]+$/.test(formData[field.id] || '')) {
        newErrors[field.id] = 'Please enter a valid phone number';
      }
      
      // URL validation
      if (field.type === 'url' && formData[field.id] && !/^https?:\/\/.+/.test(formData[field.id] || '')) {
        newErrors[field.id] = 'Please enter a valid URL (include http:// or https://)';
      }
      
      // Number validation
      if (field.type === 'number' && formData[field.id] && isNaN(Number(formData[field.id]))) {
        newErrors[field.id] = 'Please enter a valid number';
      }
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      Alert.alert('Validation Error', 'Please fix the errors in the form before submitting.');
      return;
    }

    setIsLoading(true);
    
    try {
      const businessData = {
        categoryId,
        categoryName,
        ...formData,
      };
      
      console.log('Business Details:', businessData);
      
      // Complete business setup through auth store
      const success = await completeBusinessSetup(businessData);
      
      if (success) {
        // Show success message and let navigation happen automatically
        Alert.alert(
          'Success!',
          'Your business profile has been set up successfully. Taking you to the dashboard...',
          [
            {
              text: 'OK',
                              onPress: () => {
                  // Navigation should happen automatically
                  console.log('🎯 Business setup completed, state should trigger navigation');
                  // The AppNavigator will handle the navigation automatically
                },
            },
          ]
        );
      } else {
        Alert.alert('Error', 'Failed to save business details. Please try again.');
      }
      
    } catch (error) {
      console.error('Error saving business details:', error);
      Alert.alert('Error', 'Failed to save business details. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const renderField = (field: any) => {
    const hasError = !!errors[field.id];
    
    if (field.type === 'textarea') {
      return (
        <View key={field.id} style={businessDetailsStyles.fieldContainer}>
          <Text style={businessDetailsStyles.fieldLabel}>
            {field.label}
            {field.required && <Text style={businessDetailsStyles.required}> *</Text>}
          </Text>
          <TextInput
            style={[
              businessDetailsStyles.textArea,
              hasError && businessDetailsStyles.inputError,
            ]}
            placeholder={field.placeholder || `Enter ${field.label.toLowerCase()}`}
            placeholderTextColor={theme.text.tertiary}
            value={formData[field.id] || ''}
            onChangeText={(text) => handleInputChange(field.id, text)}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />
          {hasError && <Text style={businessDetailsStyles.errorText}>{errors[field.id]}</Text>}
        </View>
      );
    }

    return (
      <View key={field.id} style={businessDetailsStyles.fieldContainer}>
        <Text style={businessDetailsStyles.fieldLabel}>
          {field.label}
          {field.required && <Text style={businessDetailsStyles.required}> *</Text>}
        </Text>
        <TextInput
          style={[
            businessDetailsStyles.input,
            hasError && businessDetailsStyles.inputError,
          ]}
          placeholder={field.placeholder || `Enter ${field.label.toLowerCase()}`}
          placeholderTextColor={theme.text.tertiary}
          value={formData[field.id] || ''}
          onChangeText={(text) => handleInputChange(field.id, text)}
          keyboardType={field.type === 'email' ? 'email-address' : field.type === 'phone' ? 'phone-pad' : field.type === 'number' ? 'numeric' : field.type === 'url' ? 'url' : 'default'}
          autoCapitalize={field.type === 'email' || field.type === 'url' ? 'none' : 'sentences'}
          autoCorrect={field.type === 'email' || field.type === 'url' ? false : true}
        />
        {hasError && <Text style={businessDetailsStyles.errorText}>{errors[field.id]}</Text>}
      </View>
    );
  };

  return (
    <View style={businessDetailsStyles.container}>
      <DealConstellationBackground />
      
      <SafeAreaView style={businessDetailsStyles.safeArea}>
        <KeyboardAvoidingView
          style={businessDetailsStyles.keyboardContainer}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <ScrollView
            style={businessDetailsStyles.scrollView}
            contentContainerStyle={businessDetailsStyles.scrollContent}
            keyboardShouldPersistTaps="handled"
          >
            <View style={businessDetailsStyles.content}>
              {/* Header */}
              <View style={businessDetailsStyles.header}>
                <Text style={businessDetailsStyles.title}>Business Details</Text>
                <Text style={businessDetailsStyles.subtitle}>{categoryName}</Text>
                <Text style={businessDetailsStyles.description}>
                  Please provide your business information to complete your profile setup.
                </Text>
              </View>

              {/* Form Fields */}
              <View style={businessDetailsStyles.formContainer}>
                {fields.map(renderField)}
              </View>

              {/* Actions */}
              <View style={businessDetailsStyles.actions}>
                <TouchableOpacity
                  style={businessDetailsStyles.backButton}
                  onPress={() => navigation.goBack()}
                >
                  <Text style={businessDetailsStyles.backButtonText}>Back</Text>
                </TouchableOpacity>
                
                <TouchableOpacity
                  style={[businessDetailsStyles.submitButton, isLoading && { opacity: 0.7 }]}
                  onPress={handleSubmit}
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <ActivityIndicator color={theme.text.inverse} />
                  ) : (
                    <Text style={businessDetailsStyles.submitButtonText}>Complete Setup</Text>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}; 