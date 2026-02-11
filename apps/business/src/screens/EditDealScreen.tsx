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
import { useAuthStore } from '../stores/authStore';
import { scale } from '../utils/responsive';
import { dealCreationStyles } from './DealCreationScreen.styles';
import { DealService, type CreateDealRequest } from '../services/dealService';
import { theme, typography, spacing, borderRadius, shadows, components, iconSizes } from '../theme';

interface EditDealScreenProps {
  navigation: any;
  route: any;
}

// Deal types based on business categories with professional icons
const getDealTypes = () => [
  { id: 'percentage', label: 'Percentage Discount', icon: 'percent', description: 'e.g., 20% off services' },
  { id: 'fixed', label: 'Fixed Amount Off', icon: 'cash', description: 'e.g., $10 off total' },
  { id: 'bogo', label: 'Buy One Get One', icon: 'gift', description: 'e.g., BOGO free services' },
  { id: 'package', label: 'Package Deal', icon: 'cube', description: 'e.g., Bundle services' },
  { id: 'loyalty', label: 'Loyalty Reward', icon: 'star', description: 'e.g., 5th visit free' },
  { id: 'time-based', label: 'Time-Based Deal', icon: 'time', description: 'e.g., Happy hour pricing' },
];

// Deal categories with business theme colors
const getDealCategories = () => [
  { id: 'new-customer', label: 'New Customer', color: theme.success.main },
  { id: 'returning', label: 'Returning Customer', color: theme.primary.main },
  { id: 'seasonal', label: 'Seasonal', color: theme.warning.main },
  { id: 'flash-sale', label: 'Flash Sale', color: theme.error.main },
  { id: 'group', label: 'Group Discount', color: theme.primary.dark },
  { id: 'referral', label: 'Referral Bonus', color: theme.neutral[600] },
];

export const EditDealScreen: React.FC<EditDealScreenProps> = ({ navigation, route }) => {
  const { dealData } = route.params;
  const { user } = useAuthStore();
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  
  // Pre-populate form with existing deal data
  const [formData, setFormData] = useState({
    title: dealData?.title || '',
    description: dealData?.description || '',
    dealType: dealData?.dealType || '',
    category: dealData?.category || '',
    discountValue: dealData?.discountValue?.toString() || '',
    originalPrice: dealData?.originalPrice?.toString() || '',
    finalPrice: dealData?.finalPrice?.toString() || '',
    maxRedemptions: dealData?.maxRedemptions?.toString() || '',
    startDate: dealData?.startDate || '',
    endDate: dealData?.endDate || '',
    terms: dealData?.terms || '',
    isActive: dealData?.isActive ?? true,
  });

  const dealTypes = getDealTypes();
  const categories = getDealCategories();

  // Pre-calculate final price on load if we have the data
  useEffect(() => {
    if (formData.originalPrice && formData.discountValue && formData.dealType) {
      const original = parseFloat(formData.originalPrice);
      const discount = parseFloat(formData.discountValue);
      
      if (original && discount) {
        let final = 0;
        if (formData.dealType === 'percentage') {
          final = original - (original * discount / 100);
        } else if (formData.dealType === 'fixed') {
          final = original - discount;
        }
        
        if (final !== parseFloat(formData.finalPrice)) {
          setFormData(prev => ({
            ...prev,
            finalPrice: final.toFixed(2),
          }));
        }
      }
    }
  }, []);

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value,
    }));
    
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: '',
      }));
    }

    // Auto-calculate final price for percentage discounts
    if (field === 'discountValue' || field === 'originalPrice') {
      const original = parseFloat(field === 'originalPrice' ? value : formData.originalPrice);
      const discount = parseFloat(field === 'discountValue' ? value : formData.discountValue);
      
      if (original && discount && formData.dealType === 'percentage') {
        const final = original - (original * discount / 100);
        setFormData(prev => ({
          ...prev,
          finalPrice: final.toFixed(2),
        }));
      } else if (original && discount && formData.dealType === 'fixed') {
        const final = original - discount;
        setFormData(prev => ({
          ...prev,
          finalPrice: Math.max(0, final).toFixed(2),
        }));
      }
    }
  };

  const validateForm = () => {
    const newErrors: { [key: string]: string } = {};
    
    if (!formData.title.trim()) {
      newErrors.title = 'Deal title is required';
    }
    
    if (!formData.description.trim()) {
      newErrors.description = 'Deal description is required';
    }
    
    if (!formData.dealType) {
      newErrors.dealType = 'Please select a deal type';
    }
    
    if (!formData.category) {
      newErrors.category = 'Please select a category';
    }
    
    if (!formData.discountValue.trim()) {
      newErrors.discountValue = 'Discount value is required';
    } else {
      const value = parseFloat(formData.discountValue);
      if (isNaN(value) || value <= 0) {
        newErrors.discountValue = 'Please enter a valid discount value';
      }
      if (formData.dealType === 'percentage' && value > 100) {
        newErrors.discountValue = 'Percentage cannot exceed 100%';
      }
    }
    
    if (formData.originalPrice && isNaN(parseFloat(formData.originalPrice))) {
      newErrors.originalPrice = 'Please enter a valid price';
    }
    
    if (formData.maxRedemptions && isNaN(parseInt(formData.maxRedemptions))) {
      newErrors.maxRedemptions = 'Please enter a valid number';
    }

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
      console.log('Updating deal:', { id: dealData.id, ...formData });
      
      // Prepare deal data for API
      const dealUpdateData: Partial<CreateDealRequest> = {
        title: formData.title.trim(),
        description: formData.description.trim(),
        dealType: formData.dealType as CreateDealRequest['dealType'],
        category: formData.category as CreateDealRequest['category'],
        discountValue: parseFloat(formData.discountValue),
        isActive: formData.isActive,
      };
      
      // Add optional fields only if they have values
      if (formData.originalPrice) {
        dealUpdateData.originalPrice = parseFloat(formData.originalPrice);
      }
      
      if (formData.finalPrice) {
        dealUpdateData.finalPrice = parseFloat(formData.finalPrice);
      }
      
      if (formData.maxRedemptions) {
        dealUpdateData.maxRedemptions = parseInt(formData.maxRedemptions);
      }
      
      if (formData.startDate) {
        dealUpdateData.startDate = new Date(formData.startDate).toISOString();
      }
      
      if (formData.endDate) {
        dealUpdateData.endDate = new Date(formData.endDate).toISOString();
      }
      
      if (formData.terms.trim()) {
        dealUpdateData.terms = formData.terms.trim();
      }
      
      console.log('📋 Sending deal update data to API:', dealUpdateData);
      
      // Call the backend API to update the deal
      const response = await DealService.updateDeal(dealData.id, dealUpdateData);
      
      console.log('📋 API response:', response);
      
      if (response.success) {
        Alert.alert(
          'Deal Updated!',
          'Your deal has been updated successfully.',
          [
            {
              text: 'OK',
              onPress: () => {
                // Navigate back to deals list
                navigation.goBack();
              },
            },
          ]
        );
      } else {
        Alert.alert('Error', response.message || 'Failed to update deal. Please try again.');
      }
      
    } catch (error: any) {
      console.error('Error updating deal:', error);
      Alert.alert('Error', error.message || 'Failed to update deal. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const renderDealTypeSelector = () => (
    <View style={dealCreationStyles.selectorContainer}>
      <Text style={dealCreationStyles.selectorTitle}>Deal Type</Text>
      <View style={dealCreationStyles.optionsGrid}>
        {dealTypes.map((type) => (
          <TouchableOpacity
            key={type.id}
            style={[
              dealCreationStyles.optionCard,
              formData.dealType === type.id && dealCreationStyles.optionCardSelected,
            ]}
            onPress={() => handleInputChange('dealType', type.id)}
          >
            <Icon name={type.icon as any} size={iconSizes.lg} style={dealCreationStyles.optionIcon} />
            <Text style={dealCreationStyles.optionLabel}>{type.label}</Text>
            <Text style={dealCreationStyles.optionDescription}>{type.description}</Text>
          </TouchableOpacity>
        ))}
      </View>
      {errors.dealType && <Text style={dealCreationStyles.errorText}>{errors.dealType}</Text>}
    </View>
  );

  const renderCategorySelector = () => (
    <View style={dealCreationStyles.selectorContainer}>
      <Text style={dealCreationStyles.selectorTitle}>Deal Category</Text>
      <View style={dealCreationStyles.categoryGrid}>
        {categories.map((category) => (
          <TouchableOpacity
            key={category.id}
            style={[
              dealCreationStyles.categoryCard,
              { borderColor: category.color },
              formData.category === category.id && { backgroundColor: category.color, borderWidth: 2 },
            ]}
            onPress={() => handleInputChange('category', category.id)}
          >
            <Text style={[
              dealCreationStyles.categoryLabel,
              formData.category === category.id && { color: theme.text.inverse },
            ]}>
              {category.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
      {errors.category && <Text style={dealCreationStyles.errorText}>{errors.category}</Text>}
    </View>
  );

  const renderFormField = (
    field: string,
    label: string,
    placeholder: string,
    multiline = false,
    keyboardType: any = 'default'
  ) => {
    const hasError = !!errors[field];
    
    return (
      <View style={dealCreationStyles.fieldContainer}>
        <Text style={dealCreationStyles.fieldLabel}>
          {label}
          <Text style={dealCreationStyles.required}> *</Text>
        </Text>
        <TextInput
          style={[
            multiline ? dealCreationStyles.textArea : dealCreationStyles.input,
            hasError && dealCreationStyles.inputError,
          ]}
          placeholder={placeholder}
          placeholderTextColor={theme.text.tertiary}
          value={formData[field as keyof typeof formData] as string}
          onChangeText={(text) => handleInputChange(field, text)}
          multiline={multiline}
          numberOfLines={multiline ? 4 : 1}
          textAlignVertical={multiline ? "top" : "center"}
          keyboardType={keyboardType}
        />
        {hasError && <Text style={dealCreationStyles.errorText}>{errors[field]}</Text>}
      </View>
    );
  };

  return (
    <View style={dealCreationStyles.container}>
      <SafeAreaView style={dealCreationStyles.safeArea}>
        {/* Header */}
        <View style={dealCreationStyles.header}>
          <TouchableOpacity
            style={dealCreationStyles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Text style={dealCreationStyles.backButtonText}>← Back</Text>
          </TouchableOpacity>
          <Text style={dealCreationStyles.headerTitle}>Edit Deal</Text>
          <View style={dealCreationStyles.headerSpacer} />
        </View>

        <KeyboardAvoidingView
          style={dealCreationStyles.keyboardContainer}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <ScrollView
            style={dealCreationStyles.scrollView}
            contentContainerStyle={dealCreationStyles.scrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <View style={dealCreationStyles.content}>
              {/* Business Info */}
              <View style={dealCreationStyles.businessInfo}>
                <Text style={dealCreationStyles.businessName}>{user?.businessName || 'Your Business'}</Text>
                <Text style={dealCreationStyles.businessSubtext}>
                  Editing deal: {dealData?.title || 'Unknown Deal'}
                </Text>
              </View>

              {/* Deal Type Selector */}
              {renderDealTypeSelector()}

              {/* Category Selector */}
              {renderCategorySelector()}

              {/* Basic Information */}
              <View style={dealCreationStyles.section}>
                <Text style={dealCreationStyles.sectionTitle}>Deal Information</Text>
                {renderFormField('title', 'Deal Title', 'Enter a catchy title for your deal')}
                {renderFormField('description', 'Description', 'Describe what customers get with this deal', true)}
                {renderFormField('terms', 'Terms & Conditions', 'Any restrictions or conditions (optional)', true)}
              </View>

              {/* Pricing */}
              <View style={dealCreationStyles.section}>
                <Text style={dealCreationStyles.sectionTitle}>Pricing</Text>
                <View style={dealCreationStyles.priceRow}>
                  <View style={{ flex: 1, marginRight: scale(6) }}>
                    {renderFormField('originalPrice', 'Original Price', '0.00', false, 'numeric')}
                  </View>
                  <View style={{ flex: 1, marginLeft: scale(6) }}>
                    {renderFormField('discountValue', 
                      formData.dealType === 'percentage' ? 'Discount %' : 'Discount $', 
                      formData.dealType === 'percentage' ? '20' : '10.00', 
                      false, 'numeric')}
                  </View>
                </View>
                {formData.finalPrice && (
                  <View style={dealCreationStyles.finalPriceContainer}>
                    <Text style={dealCreationStyles.finalPriceLabel}>Final Price:</Text>
                    <Text style={dealCreationStyles.finalPrice}>${formData.finalPrice}</Text>
                  </View>
                )}
              </View>

              {/* Deal Settings */}
              <View style={dealCreationStyles.section}>
                <Text style={dealCreationStyles.sectionTitle}>Deal Settings</Text>
                {renderFormField('maxRedemptions', 'Max Redemptions', 'Leave empty for unlimited', false, 'numeric')}
                {renderFormField('startDate', 'Start Date', 'YYYY-MM-DD (optional)')}
                {renderFormField('endDate', 'End Date', 'YYYY-MM-DD (optional)')}
              </View>

              {/* Submit Button */}
              <View style={dealCreationStyles.submitContainer}>
                <TouchableOpacity
                  style={[dealCreationStyles.submitButton, isLoading && { opacity: 0.7 }]}
                  onPress={handleSubmit}
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <ActivityIndicator color={theme.text.inverse} />
                  ) : (
                    <Text style={dealCreationStyles.submitButtonText}>Update Deal</Text>
                  )}
                </TouchableOpacity>
              </View>

              {/* Bottom spacing */}
              <View style={dealCreationStyles.bottomSpacing} />
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}; 