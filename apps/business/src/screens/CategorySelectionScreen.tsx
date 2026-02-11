import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import type { AuthStackParamList } from '../types/navigation';
import { DealConstellationBackground } from '../components/DealConstellationBackground';
import { scale, getFontSize as fontSize } from '../utils/responsive';
import { categorySelectionStyles } from './CategorySelectionScreen.styles';
import { theme, typography, spacing, borderRadius, shadows, components, iconSizes } from '../theme';

// Business categories data with professional icons
const BUSINESS_CATEGORIES = [
  {
    id: 'apartments',
    name: 'Apartment Complex & Rentals',
    description: 'Apartment complexes, rental properties, and residential communities',
    icon: 'home',
  },
  {
    id: 'hair-salons',
    name: 'Hair Salons & Beauty',
    description: 'Hair salons, barbershops, beauty parlors, and personal care services',
    icon: 'cut',
  },
  {
    id: 'fitness',
    name: 'Fitness Centers & Gyms',
    description: 'Gyms, fitness studios, personal training, and wellness centers',
    icon: 'fitness',
  },
  {
    id: 'restaurants',
    name: 'Restaurants & Food Service',
    description: 'Restaurants, cafes, food trucks, and catering services',
    icon: 'restaurant',
  },
  {
    id: 'entertainment',
    name: 'Entertainment & Events',
    description: 'Bowling alleys, escape rooms, event venues, and entertainment centers',
    icon: 'game-controller',
  },
  {
    id: 'coworking',
    name: 'Co-working Spaces & Services',
    description: 'Co-working spaces, meeting rooms, and professional services',
    icon: 'business',
  },
];

interface CategorySelectionScreenProps {
  navigation: any;
}

export const CategorySelectionScreen: React.FC<CategorySelectionScreenProps> = ({ navigation }) => {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleCategorySelect = (categoryId: string) => {
    setSelectedCategory(categoryId);
  };

  const handleContinue = async () => {
    if (!selectedCategory) {
      Alert.alert('Selection Required', 'Please select a business category to continue.');
      return;
    }

    setIsLoading(true);
    
    try {
      // TODO: API call to save category selection
      // const response = await BusinessService.saveCategorySelection({
      //   businessId: user.businessId,
      //   categoryId: selectedCategory,
      // });

      // Simulate API call for now
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Special handling for apartments - skip business details and go directly to dashboard
      if (selectedCategory === 'apartments') {
        // For apartments, we'll store the category and mark business as partially set up
        // This will allow them to go to the dashboard with the setup button
        // TODO: Set apartment category in auth store and navigate to dashboard
        console.log('🏢 Apartment category selected - navigating to dashboard with setup flow');
        
        // For now, navigate to business details but we'll change this to dashboard later
        navigation.navigate('BusinessDetails', { 
          categoryId: selectedCategory,
          categoryName: BUSINESS_CATEGORIES.find(cat => cat.id === selectedCategory)?.name || '',
          skipToSetup: true, // Flag to indicate apartment setup flow
        });
      } else {
        // Navigate to business details screen for other categories
        navigation.navigate('BusinessDetails', { 
          categoryId: selectedCategory,
          categoryName: BUSINESS_CATEGORIES.find(cat => cat.id === selectedCategory)?.name || '',
        });
      }
    } catch (error: any) {
      Alert.alert('Error', 'Failed to save category selection. Please try again.');
      console.error('Category selection error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const selectedCategoryData = BUSINESS_CATEGORIES.find(cat => cat.id === selectedCategory);

  return (
    <SafeAreaView style={categorySelectionStyles.container}>
      <DealConstellationBackground />
      
      <ScrollView 
        style={categorySelectionStyles.scrollView}
        contentContainerStyle={categorySelectionStyles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={categorySelectionStyles.content}>
          {/* Header */}
          <View style={categorySelectionStyles.header}>
            <Text style={categorySelectionStyles.title}>
              Choose Your Business Category
            </Text>
            <Text style={categorySelectionStyles.subtitle}>
              Select the category that best describes your business
            </Text>
          </View>

          {/* Category Cards */}
          <View style={categorySelectionStyles.categoriesContainer}>
            {BUSINESS_CATEGORIES.map((category) => (
              <TouchableOpacity
                key={category.id}
                style={[
                  categorySelectionStyles.categoryCard,
                  selectedCategory === category.id && categorySelectionStyles.categoryCardSelected,
                ]}
                onPress={() => handleCategorySelect(category.id)}
                activeOpacity={0.8}
              >
                <View style={[
                  categorySelectionStyles.categoryIcon,
                  selectedCategory === category.id && categorySelectionStyles.categoryIconSelected,
                ]}>
                  <Icon 
                    name={category.icon as any} 
                    size={iconSizes.lg} 
                    color={theme.primary.main} 
                  />
                </View>
                
                <View style={categorySelectionStyles.categoryContent}>
                  <Text style={[
                    categorySelectionStyles.categoryName,
                    selectedCategory === category.id && categorySelectionStyles.categoryNameSelected,
                  ]}>
                    {category.name}
                  </Text>
                  <Text style={[
                    categorySelectionStyles.categoryDescription,
                    selectedCategory === category.id && categorySelectionStyles.categoryDescriptionSelected,
                  ]}>
                    {category.description}
                  </Text>
                </View>
                
                {selectedCategory === category.id && (
                  <View style={categorySelectionStyles.selectedIndicator}>
                    <Text style={categorySelectionStyles.selectedIndicatorText}>✓</Text>
                  </View>
                )}
              </TouchableOpacity>
            ))}
          </View>

          {/* Selected Category Preview */}
          {selectedCategoryData && (
            <View style={categorySelectionStyles.previewContainer}>
              <Text style={categorySelectionStyles.previewTitle}>
                Selected Category:
              </Text>
              <View style={categorySelectionStyles.previewCard}>
                <Icon 
                  name={selectedCategoryData.icon as any} 
                  size={iconSizes.lg} 
                  color={theme.primary.main} 
                />
                <Text style={categorySelectionStyles.previewName}>
                  {selectedCategoryData.name}
                </Text>
              </View>
            </View>
          )}

          {/* Continue Button */}
          <TouchableOpacity
            style={[
              categorySelectionStyles.continueButton,
              !selectedCategory && categorySelectionStyles.continueButtonDisabled,
            ]}
            onPress={handleContinue}
            disabled={!selectedCategory || isLoading}
            activeOpacity={0.8}
          >
            {isLoading ? (
              <ActivityIndicator color={theme.text.inverse} size="small" />
            ) : (
              <Text style={categorySelectionStyles.continueButtonText}>
                Continue to Business Details
              </Text>
            )}
          </TouchableOpacity>

          {/* Skip Option */}
          <TouchableOpacity
            style={categorySelectionStyles.skipButton}
            onPress={() => {
              Alert.alert(
                'Skip Category Selection?',
                'You can set up your business category later in settings.',
                [
                  { text: 'Cancel', style: 'cancel' },
                  { 
                    text: 'Skip', 
                    onPress: () => navigation.navigate('Main'),
                  },
                ]
              );
            }}
          >
            <Text style={categorySelectionStyles.skipButtonText}>
              Skip for now
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}; 