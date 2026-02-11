import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Dimensions,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import { theme, typography } from '../theme';
import { useNavigation, useRoute } from '@react-navigation/native';

const { width } = Dimensions.get('window');

interface StoreProfileData {
  businessId: string;
  businessName: string;
  category: string;
  description: string;
  location: {
    address: string;
    city: string;
    state: string;
    distance?: number;
    coordinates?: {
      latitude: number;
      longitude: number;
    };
  };
  rating: number;
  reviewCount: number;
  imageUrl?: string;
  coverImageUrl?: string;
  isOpen: boolean;
  operatingHours: {
    [key: string]: { open: string; close: string; closed?: boolean };
  };
  features: string[];
  currentInventory: InventoryItem[];
  featuredDeals: Deal[];
  priceRange: { min: number; max: number };
  contact: {
    phone?: string;
    website?: string;
    social?: {
      instagram?: string;
      facebook?: string;
    };
  };
}

interface InventoryItem {
  itemId: string;
  name: string;
  description: string;
  category: string;
  currentStock: number;
  salePrice: number;
  featured: boolean;
  expiryDate?: string;
  isUrgent?: boolean;
  images?: string[];
}

interface Deal {
  dealId: string;
  title: string;
  description: string;
  discountValue: number;
  dealType: 'percentage' | 'fixed';
  originalPrice: number;
  finalPrice: number;
  validUntil: string;
  isUrgent?: boolean;
}

export default function StoreProfileScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const { businessId } = route.params as { businessId: string };
  
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'inventory' | 'deals'>('overview');
  
  // Mock store data for demonstration
  const [storeData] = useState<StoreProfileData>({
    businessId: 'store-001',
    businessName: 'Green Valley Cafe',
    category: 'Cafe & Restaurant',
    description: 'A cozy neighborhood cafe serving freshly roasted coffee, artisanal pastries, and healthy breakfast options. We pride ourselves on using locally sourced ingredients and supporting sustainable farming practices.',
    location: {
      address: '123 Main Street',
      city: 'San Francisco',
      state: 'CA',
      distance: 0.3,
      coordinates: { latitude: 37.7749, longitude: -122.4194 }
    },
    rating: 4.5,
    reviewCount: 127,
    isOpen: true,
    operatingHours: {
      monday: { open: '7:00 AM', close: '6:00 PM' },
      tuesday: { open: '7:00 AM', close: '6:00 PM' },
      wednesday: { open: '7:00 AM', close: '6:00 PM' },
      thursday: { open: '7:00 AM', close: '6:00 PM' },
      friday: { open: '7:00 AM', close: '8:00 PM' },
      saturday: { open: '8:00 AM', close: '8:00 PM' },
      sunday: { open: '8:00 AM', close: '5:00 PM' },
    },
    features: ['Wi-Fi', 'Outdoor Seating', 'Takeout', 'Delivery', 'Pet Friendly'],
    priceRange: { min: 3, max: 18 },
    contact: {
      phone: '(555) 123-4567',
      website: 'greenvalleycafe.com',
      social: {
        instagram: '@greenvalleycafe',
        facebook: 'Green Valley Cafe'
      }
    },
    currentInventory: [
      {
        itemId: 'inv-001',
        name: 'Premium Coffee Beans - Colombia',
        description: 'High-quality arabica coffee beans from Colombian highlands',
        category: 'Beverage',
        currentStock: 25,
        salePrice: 15.99,
        featured: true
      },
      {
        itemId: 'inv-002',
        name: 'Chocolate Croissant',
        description: 'Fresh baked chocolate croissant made daily',
        category: 'Pastry',
        currentStock: 8,
        salePrice: 3.50,
        featured: false,
        isUrgent: true,
        expiryDate: '2024-01-15'
      },
      {
        itemId: 'inv-003',
        name: 'Avocado Toast',
        description: 'Artisanal sourdough with fresh avocado and tomatoes',
        category: 'Food',
        currentStock: 15,
        salePrice: 8.99,
        featured: true
      },
      {
        itemId: 'inv-004',
        name: 'Organic Green Tea',
        description: 'Premium organic green tea blend',
        category: 'Beverage',
        currentStock: 12,
        salePrice: 4.50,
        featured: false
      }
    ],
    featuredDeals: [
      {
        dealId: 'deal-001',
        title: 'Morning Special',
        description: 'Coffee + Pastry combo before 10 AM',
        discountValue: 20,
        dealType: 'percentage',
        originalPrice: 12.50,
        finalPrice: 10.00,
        validUntil: '2024-01-20',
        isUrgent: true
      },
      {
        dealId: 'deal-002',
        title: 'Buy 2 Get 1 Free Coffee Beans',
        description: 'Perfect for coffee lovers!',
        discountValue: 15.99,
        dealType: 'fixed',
        originalPrice: 47.97,
        finalPrice: 31.98,
        validUntil: '2024-01-25'
      }
    ]
  });

  useEffect(() => {
    loadStoreProfile();
  }, [businessId]);

  const loadStoreProfile = async () => {
    try {
      setLoading(true);
      console.log('🔄 Loading store profile for:', businessId);
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      console.log('✅ Store profile loaded');
    } catch (error) {
      console.log('ℹ️ Error loading store profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCall = () => {
    if (storeData.contact.phone) {
      Alert.alert('Call Store', `Call ${storeData.contact.phone}?`, [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Call', onPress: () => console.log('📞 Calling store') }
      ]);
    }
  };

  const handleDirections = () => {
    Alert.alert('Get Directions', `Navigate to ${storeData.businessName}?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Navigate', onPress: () => console.log('🗺️ Opening directions') }
    ]);
  };

  const handleBooking = () => {
    Alert.alert('Book Service', 'Booking functionality coming soon!');
  };

  const handleDealPress = (deal: Deal) => {
    Alert.alert(
      deal.title,
      `${deal.description}\n\nOriginal: $${deal.originalPrice}\nYour Price: $${deal.finalPrice}\nSave: ${deal.discountValue}${deal.dealType === 'percentage' ? '%' : '$'}`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Claim Deal', onPress: () => console.log('🎯 Claiming deal:', deal.dealId) }
      ]
    );
  };

  const renderOverviewTab = () => (
    <View style={styles.tabContent}>
      {/* Features */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Features</Text>
        <View style={styles.featuresContainer}>
          {storeData.features.map((feature, index) => (
            <View key={index} style={styles.featureTag}>
              <Text style={styles.featureText}>{feature}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* Operating Hours */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Hours</Text>
        <View style={styles.hoursContainer}>
          {Object.entries(storeData.operatingHours).map(([day, hours]) => (
            <View key={day} style={styles.hourRow}>
              <Text style={styles.dayText}>{day.charAt(0).toUpperCase() + day.slice(1)}</Text>
              <Text style={styles.timeText}>
                {hours.closed ? 'Closed' : `${hours.open} - ${hours.close}`}
              </Text>
            </View>
          ))}
        </View>
      </View>

      {/* Contact Info */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Contact</Text>
        <View style={styles.contactContainer}>
          {storeData.contact.phone && (
            <TouchableOpacity style={styles.contactRow} onPress={handleCall}>
              <Icon name="call-outline" size={20} color={theme.primary.main} />
              <Text style={styles.contactText}>{storeData.contact.phone}</Text>
            </TouchableOpacity>
          )}
          {storeData.contact.website && (
            <TouchableOpacity style={styles.contactRow}>
              <Icon name="globe-outline" size={20} color={theme.primary.main} />
              <Text style={styles.contactText}>{storeData.contact.website}</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </View>
  );

  const renderInventoryTab = () => (
    <View style={styles.tabContent}>
      <Text style={styles.sectionTitle}>Available Items ({storeData.currentInventory.length})</Text>
      {storeData.currentInventory.map((item) => (
        <View key={item.itemId} style={styles.inventoryCard}>
          <View style={styles.inventoryHeader}>
            <View style={styles.inventoryInfo}>
              <Text style={styles.itemName}>{item.name}</Text>
              <Text style={styles.itemCategory}>{item.category}</Text>
              <Text style={styles.itemDescription}>{item.description}</Text>
            </View>
            <View style={styles.inventoryMeta}>
              <Text style={styles.itemPrice}>${item.salePrice}</Text>
              <Text style={styles.stockText}>{item.currentStock} in stock</Text>
              {item.featured && (
                <View style={styles.featuredBadge}>
                  <Icon name="star" size={12} color={theme.warning.main} />
                  <Text style={styles.featuredText}>Featured</Text>
                </View>
              )}
              {item.isUrgent && (
                <View style={styles.urgentBadge}>
                  <Text style={styles.urgentText}>Limited Time</Text>
                </View>
              )}
            </View>
          </View>
        </View>
      ))}
    </View>
  );

  const renderDealsTab = () => (
    <View style={styles.tabContent}>
      <Text style={styles.sectionTitle}>Current Deals ({storeData.featuredDeals.length})</Text>
      {storeData.featuredDeals.map((deal) => (
        <TouchableOpacity key={deal.dealId} style={styles.dealCard} onPress={() => handleDealPress(deal)}>
          <View style={styles.dealHeader}>
            <View style={styles.dealInfo}>
              <Text style={styles.dealTitle}>{deal.title}</Text>
              <Text style={styles.dealDescription}>{deal.description}</Text>
            </View>
            {deal.isUrgent && (
              <View style={styles.urgentBadge}>
                <Text style={styles.urgentText}>Limited Time</Text>
              </View>
            )}
          </View>
          <View style={styles.dealPricing}>
            <View style={styles.priceContainer}>
              <Text style={styles.originalPrice}>${deal.originalPrice}</Text>
              <Text style={styles.finalPrice}>${deal.finalPrice}</Text>
            </View>
            <Text style={styles.savings}>
              Save {deal.discountValue}{deal.dealType === 'percentage' ? '%' : '$'}
            </Text>
          </View>
        </TouchableOpacity>
      ))}
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Icon name="arrow-back" size={24} color={theme.text.primary} />
        </TouchableOpacity>
        <TouchableOpacity style={styles.shareButton}>
          <Icon name="share-outline" size={24} color={theme.text.primary} />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Store Header */}
        <View style={styles.storeHeader}>
          <View style={styles.storeInfo}>
            <Text style={styles.storeName}>{storeData.businessName}</Text>
            <Text style={styles.storeCategory}>{storeData.category}</Text>
            
            <View style={styles.storeMetaRow}>
              <View style={styles.ratingContainer}>
                <Icon name="star" size={16} color={theme.warning.main} />
                <Text style={styles.rating}>{storeData.rating}</Text>
                <Text style={styles.reviewCount}>({storeData.reviewCount} reviews)</Text>
              </View>
              <Text style={styles.distance}>{storeData.location.distance} mi</Text>
            </View>

            <View style={styles.statusContainer}>
              <View style={[styles.statusBadge, storeData.isOpen ? styles.openBadge : styles.closedBadge]}>
                <Text style={[styles.statusText, storeData.isOpen ? styles.openText : styles.closedText]}>
                  {storeData.isOpen ? 'Open Now' : 'Closed'}
                </Text>
              </View>
              <Text style={styles.priceRangeText}>
                ${storeData.priceRange.min} - ${storeData.priceRange.max}
              </Text>
            </View>
          </View>
        </View>

        <Text style={styles.storeDescription}>{storeData.description}</Text>

        {/* Action Buttons */}
        <View style={styles.actionButtons}>
          <TouchableOpacity style={styles.actionButton} onPress={handleDirections}>
            <Icon name="location-outline" size={20} color={theme.primary.main} />
            <Text style={styles.actionText}>Directions</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionButton} onPress={handleCall}>
            <Icon name="call-outline" size={20} color={theme.primary.main} />
            <Text style={styles.actionText}>Call</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.primaryButton} onPress={handleBooking}>
            <Text style={styles.primaryButtonText}>Book Now</Text>
          </TouchableOpacity>
        </View>

        {/* Tabs */}
        <View style={styles.tabContainer}>
          {[
            { key: 'overview', label: 'Overview', icon: 'information-circle-outline' },
            { key: 'inventory', label: 'Items', icon: 'cube-outline' },
            { key: 'deals', label: 'Deals', icon: 'pricetag-outline' },
          ].map((tab) => (
            <TouchableOpacity
              key={tab.key}
              style={[styles.tab, activeTab === tab.key && styles.activeTab]}
              onPress={() => setActiveTab(tab.key as any)}
            >
              <Icon 
                name={tab.icon} 
                size={18} 
                color={activeTab === tab.key ? theme.primary.main : theme.text.secondary} 
              />
              <Text style={[
                styles.tabText,
                activeTab === tab.key && styles.activeTabText
              ]}>
                {tab.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Tab Content */}
        {activeTab === 'overview' && renderOverviewTab()}
        {activeTab === 'inventory' && renderInventoryTab()}
        {activeTab === 'deals' && renderDealsTab()}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.background.primary,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backButton: {
    padding: 4,
  },
  shareButton: {
    padding: 4,
  },
  content: {
    flex: 1,
  },
  storeHeader: {
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  storeInfo: {
    marginBottom: 12,
  },
  storeName: {
    ...typography.h2,
    color: theme.text.primary,
    marginBottom: 4,
  },
  storeCategory: {
    ...typography.body2,
    color: theme.text.secondary,
    marginBottom: 8,
  },
  storeMetaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rating: {
    ...typography.body2,
    color: theme.text.primary,
    marginLeft: 4,
    fontWeight: '600',
  },
  reviewCount: {
    ...typography.caption,
    color: theme.text.secondary,
    marginLeft: 4,
  },
  distance: {
    ...typography.body2,
    color: theme.text.secondary,
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  openBadge: {
    backgroundColor: theme.success.background,
  },
  closedBadge: {
    backgroundColor: theme.error.background,
  },
  statusText: {
    ...typography.caption,
    fontWeight: '600',
  },
  openText: {
    color: theme.success.main,
  },
  closedText: {
    color: theme.error.main,
  },
  priceRangeText: {
    ...typography.body2,
    color: theme.text.secondary,
  },
  storeDescription: {
    ...typography.body1,
    color: theme.text.secondary,
    lineHeight: 22,
    paddingHorizontal: 16,
    marginBottom: 20,
  },
  actionButtons: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    marginBottom: 20,
    gap: 12,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: theme.primary.main,
  },
  actionText: {
    ...typography.body2,
    color: theme.primary.main,
    marginLeft: 6,
    fontWeight: '600',
  },
  primaryButton: {
    flex: 1,
    backgroundColor: theme.primary.main,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButtonText: {
    ...typography.body2,
    color: theme.text.inverse,
    fontWeight: '600',
  },
  tabContainer: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: theme.neutral[200],
    paddingHorizontal: 16,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  activeTab: {
    borderBottomColor: theme.primary.main,
  },
  tabText: {
    ...typography.body2,
    color: theme.text.secondary,
    marginLeft: 6,
  },
  activeTabText: {
    color: theme.primary.main,
    fontWeight: '600',
  },
  tabContent: {
    padding: 16,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    ...typography.h4,
    color: theme.text.primary,
    marginBottom: 12,
  },
  featuresContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  featureTag: {
    backgroundColor: theme.neutral[100],
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  featureText: {
    ...typography.caption,
    color: theme.text.secondary,
  },
  hoursContainer: {
    backgroundColor: theme.background.secondary,
    borderRadius: 8,
    padding: 12,
  },
  hourRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  dayText: {
    ...typography.body2,
    color: theme.text.primary,
    textTransform: 'capitalize',
  },
  timeText: {
    ...typography.body2,
    color: theme.text.secondary,
  },
  contactContainer: {
    gap: 12,
  },
  contactRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  contactText: {
    ...typography.body2,
    color: theme.text.primary,
    marginLeft: 12,
  },
  inventoryCard: {
    backgroundColor: theme.background.secondary,
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },
  inventoryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  inventoryInfo: {
    flex: 1,
    marginRight: 12,
  },
  itemName: {
    ...typography.body1,
    color: theme.text.primary,
    fontWeight: '600',
    marginBottom: 2,
  },
  itemCategory: {
    ...typography.caption,
    color: theme.primary.main,
    marginBottom: 4,
  },
  itemDescription: {
    ...typography.body2,
    color: theme.text.secondary,
  },
  inventoryMeta: {
    alignItems: 'flex-end',
  },
  itemPrice: {
    ...typography.h4,
    color: theme.primary.main,
    marginBottom: 2,
  },
  stockText: {
    ...typography.caption,
    color: theme.text.secondary,
    marginBottom: 4,
  },
  featuredBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.warning.background,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    marginBottom: 4,
  },
  featuredText: {
    ...typography.caption,
    color: theme.warning.main,
    marginLeft: 2,
    fontSize: 10,
  },
  urgentBadge: {
    backgroundColor: theme.error.main,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  urgentText: {
    ...typography.caption,
    color: theme.text.inverse,
    fontSize: 10,
    fontWeight: '600',
  },
  dealCard: {
    backgroundColor: theme.background.secondary,
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: theme.primary.light,
  },
  dealHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  dealInfo: {
    flex: 1,
    marginRight: 12,
  },
  dealTitle: {
    ...typography.body1,
    color: theme.text.primary,
    fontWeight: '600',
    marginBottom: 2,
  },
  dealDescription: {
    ...typography.body2,
    color: theme.text.secondary,
  },
  dealPricing: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  originalPrice: {
    ...typography.body2,
    color: theme.text.secondary,
    textDecorationLine: 'line-through',
    marginRight: 8,
  },
  finalPrice: {
    ...typography.h4,
    color: theme.primary.main,
  },
  savings: {
    ...typography.caption,
    color: theme.success.main,
    fontWeight: '600',
  },
}); 