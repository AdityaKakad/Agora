import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  ScrollView,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import { theme, typography } from '../theme';
import { useNavigation } from '@react-navigation/native';

// Types for store discovery
interface CustomerStoreProfile {
  businessId: string;
  businessName: string;
  category: string;
  location: {
    address: string;
    city: string;
    state: string;
    distance?: number;
  };
  rating?: number;
  description: string;
  currentInventory?: InventoryItemSummary[];
  featuredInventory?: InventoryItemSummary[];
  matchingItems?: InventoryItemSummary[];
  availableItemCount?: number;
  priceRange: {
    min: number;
    max: number;
  };
  isOpen: boolean;
}

interface InventoryItemSummary {
  itemId: string;
  name: string;
  category: string;
  currentStock: number;
  salePrice: number;
  featured: boolean;
  isUrgent?: boolean;
}

interface StoreDiscoveryResult {
  stores: CustomerStoreProfile[];
  totalCount: number;
  facets: {
    categories: string[];
    itemCategories: string[];
    priceRanges: { min: number; max: number };
  };
}

export default function StoreDiscoveryScreen() {
  const navigation = useNavigation();
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [stores, setStores] = useState<CustomerStoreProfile[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchMode, setSearchMode] = useState<'category' | 'items'>('category');
  
  // Mock data for demonstration
  const [mockStores] = useState<CustomerStoreProfile[]>([
    {
      businessId: 'store-001',
      businessName: 'Green Valley Cafe',
      category: 'cafe',
      location: {
        address: '123 Main St',
        city: 'San Francisco',
        state: 'CA',
        distance: 0.3
      },
      rating: 4.5,
      description: 'Cozy neighborhood cafe with fresh pastries and specialty coffee',
      priceRange: { min: 3, max: 15 },
      isOpen: true,
      currentInventory: [
        {
          itemId: 'inv-001',
          name: 'Premium Coffee Beans',
          category: 'beverage',
          currentStock: 25,
          salePrice: 15.99,
          featured: true
        },
        {
          itemId: 'inv-002',
          name: 'Chocolate Croissant',
          category: 'food',
          currentStock: 8,
          salePrice: 3.50,
          featured: false,
          isUrgent: true
        }
      ],
      availableItemCount: 12
    },
    {
      businessId: 'store-002',
      businessName: 'FitLife Gym',
      category: 'gym',
      location: {
        address: '456 Oak Ave',
        city: 'San Francisco',
        state: 'CA',
        distance: 0.7
      },
      rating: 4.3,
      description: 'Modern fitness center with premium equipment and supplements',
      priceRange: { min: 20, max: 80 },
      isOpen: true,
      currentInventory: [
        {
          itemId: 'inv-003',
          name: 'Protein Powder - Vanilla',
          category: 'supplement',
          currentStock: 3,
          salePrice: 45.99,
          featured: true
        },
        {
          itemId: 'inv-004',
          name: 'Yoga Mat - Premium',
          category: 'equipment',
          currentStock: 12,
          salePrice: 29.99,
          featured: true
        }
      ],
      availableItemCount: 8
    },
    {
      businessId: 'store-003',
      businessName: 'Urban Wellness Spa',
      category: 'wellness',
      location: {
        address: '789 Pine St',
        city: 'San Francisco',
        state: 'CA',
        distance: 1.2
      },
      rating: 4.7,
      description: 'Relaxing spa with organic products and holistic treatments',
      priceRange: { min: 15, max: 120 },
      isOpen: true,
      featuredInventory: [
        {
          itemId: 'inv-005',
          name: 'Organic Face Mask Set',
          category: 'skincare',
          currentStock: 6,
          salePrice: 35.00,
          featured: true
        }
      ],
      availableItemCount: 5
    }
  ]);

  const categories = [
    { id: 'all', name: 'All Stores', icon: 'storefront-outline' },
    { id: 'cafe', name: 'Cafes', icon: 'cafe-outline' },
    { id: 'gym', name: 'Fitness', icon: 'fitness-outline' },
    { id: 'wellness', name: 'Wellness', icon: 'leaf-outline' },
    { id: 'retail', name: 'Retail', icon: 'bag-outline' },
  ];

  useEffect(() => {
    loadStores();
  }, [selectedCategory]);

  const loadStores = async () => {
    setLoading(true);
    try {
      console.log('🔄 Loading stores for category:', selectedCategory);
      
      // Filter mock stores by category
      let filteredStores = mockStores;
      if (selectedCategory !== 'all') {
        filteredStores = mockStores.filter(store => store.category === selectedCategory);
      }
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 500));
      
      setStores(filteredStores);
      console.log(`✅ Loaded ${filteredStores.length} stores`);
    } catch (error) {
      console.log('ℹ️ Error loading stores:', error);
      Alert.alert('Error', 'Failed to load stores');
    } finally {
      setLoading(false);
    }
  };

  const searchStoresWithItems = async () => {
    if (!searchQuery.trim()) {
      loadStores();
      return;
    }

    setLoading(true);
    try {
      console.log('🔍 Searching for stores with items:', searchQuery);
      
      // Filter stores that have matching items
      const searchTerms = searchQuery.toLowerCase().split(' ');
      const matchingStores = mockStores.filter(store => {
        const hasMatchingInventory = store.currentInventory?.some(item =>
          searchTerms.some(term => item.name.toLowerCase().includes(term))
        ) || store.featuredInventory?.some(item =>
          searchTerms.some(term => item.name.toLowerCase().includes(term))
        );
        
        return hasMatchingInventory;
      });

      setStores(matchingStores);
      console.log(`✅ Found ${matchingStores.length} stores with matching items`);
    } catch (error) {
      console.log('ℹ️ Error searching stores:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStorePress = (store: CustomerStoreProfile) => {
    console.log('📱 Opening store profile:', store.businessName);
    Alert.alert(
      store.businessName,
      `${store.description}\n\nAvailable items: ${store.availableItemCount}\nDistance: ${store.location.distance} miles`,
      [{ text: 'OK' }]
    );
  };

  const renderStoreCard = ({ item: store }: { item: CustomerStoreProfile }) => {
    const inventoryToShow = store.matchingItems || store.currentInventory || store.featuredInventory || [];
    
    return (
      <TouchableOpacity style={styles.storeCard} onPress={() => handleStorePress(store)}>
        <View style={styles.storeHeader}>
          <View style={styles.storeInfo}>
            <Text style={styles.storeName}>{store.businessName}</Text>
            <View style={styles.storeMetaRow}>
              <Text style={styles.storeCategory}>{store.category.toUpperCase()}</Text>
              {store.rating && (
                <View style={styles.ratingContainer}>
                  <Icon name="star" size={14} color={theme.warning.main} />
                  <Text style={styles.rating}>{store.rating}</Text>
                </View>
              )}
            </View>
            <Text style={styles.storeLocation}>
              {store.location.address} • {store.location.distance} mi
            </Text>
          </View>
          
          <View style={styles.storeStatus}>
            <View style={[styles.statusBadge, store.isOpen ? styles.openBadge : styles.closedBadge]}>
              <Text style={[styles.statusText, store.isOpen ? styles.openText : styles.closedText]}>
                {store.isOpen ? 'Open' : 'Closed'}
              </Text>
            </View>
          </View>
        </View>

        <Text style={styles.storeDescription}>{store.description}</Text>

        {/* Inventory Preview */}
        {inventoryToShow.length > 0 && (
          <View style={styles.inventorySection}>
            <View style={styles.inventoryHeader}>
              <Text style={styles.inventoryTitle}>Available Items ({store.availableItemCount})</Text>
              <Text style={styles.priceRange}>
                ${store.priceRange.min} - ${store.priceRange.max}
              </Text>
            </View>
            
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.inventoryScroll}>
              {inventoryToShow.slice(0, 3).map((item) => (
                <View key={item.itemId} style={styles.inventoryItem}>
                  <Text style={styles.itemName}>{item.name}</Text>
                  <Text style={styles.itemPrice}>${item.salePrice}</Text>
                  <View style={styles.itemMeta}>
                    <Text style={styles.stockText}>{item.currentStock} in stock</Text>
                    {item.isUrgent && (
                      <View style={styles.urgentBadge}>
                        <Text style={styles.urgentText}>Urgent</Text>
                      </View>
                    )}
                    {item.featured && (
                      <Icon name="star" size={12} color={theme.warning.main} />
                    )}
                  </View>
                </View>
              ))}
            </ScrollView>
          </View>
        )}

        <View style={styles.storeActions}>
          <TouchableOpacity style={styles.actionButton}>
            <Icon name="location-outline" size={16} color={theme.primary.main} />
            <Text style={styles.actionText}>Directions</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionButton}>
            <Icon name="call-outline" size={16} color={theme.primary.main} />
            <Text style={styles.actionText}>Call</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.primaryAction}>
            <Text style={styles.primaryActionText}>View Store</Text>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    );
  };

  const renderCategoryFilter = () => (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryContainer}>
      {categories.map((category) => (
        <TouchableOpacity
          key={category.id}
          style={[
            styles.categoryButton,
            selectedCategory === category.id && styles.activeCategoryButton,
          ]}
          onPress={() => setSelectedCategory(category.id)}
        >
          <Icon 
            name={category.icon} 
            size={18} 
            color={selectedCategory === category.id ? theme.text.inverse : theme.primary.main} 
          />
          <Text style={[
            styles.categoryText,
            selectedCategory === category.id && styles.activeCategoryText,
          ]}>
            {category.name}
          </Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Discover Stores</Text>
        <TouchableOpacity style={styles.headerAction}>
          <Icon name="options-outline" size={24} color={theme.primary.main} />
        </TouchableOpacity>
      </View>

      {/* Search Section */}
      <View style={styles.searchSection}>
        <View style={styles.searchModeToggle}>
          <TouchableOpacity
            style={[styles.modeButton, searchMode === 'category' && styles.activeModeButton]}
            onPress={() => setSearchMode('category')}
          >
            <Text style={[styles.modeText, searchMode === 'category' && styles.activeModeText]}>
              By Category
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.modeButton, searchMode === 'items' && styles.activeModeButton]}
            onPress={() => setSearchMode('items')}
          >
            <Text style={[styles.modeText, searchMode === 'items' && styles.activeModeText]}>
              Find Items
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.searchContainer}>
          <Icon name="search-outline" size={20} color={theme.neutral[400]} />
          <TextInput
            style={styles.searchInput}
            placeholder={searchMode === 'items' ? "Search for items (e.g., 'coffee', 'protein')" : "Search stores..."}
            value={searchQuery}
            onChangeText={setSearchQuery}
            onSubmitEditing={searchMode === 'items' ? searchStoresWithItems : loadStores}
            returnKeyType="search"
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => {
              setSearchQuery('');
              loadStores();
            }}>
              <Icon name="close-circle" size={20} color={theme.neutral[400]} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Category Filters (shown in category mode) */}
      {searchMode === 'category' && renderCategoryFilter()}

      {/* Results */}
      <View style={styles.resultsContainer}>
        <View style={styles.resultsHeader}>
          <Text style={styles.resultsTitle}>
            {searchQuery ? `Results for "${searchQuery}"` : 'Nearby Stores'}
          </Text>
          <Text style={styles.resultsCount}>
            {stores.length} {stores.length === 1 ? 'store' : 'stores'}
          </Text>
        </View>

        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={theme.primary.main} />
            <Text style={styles.loadingText}>Finding stores...</Text>
          </View>
        ) : (
          <FlatList
            data={stores}
            renderItem={renderStoreCard}
            keyExtractor={(item) => item.businessId}
            style={styles.storesList}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 100 }}
          />
        )}
      </View>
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
    borderBottomWidth: 1,
    borderBottomColor: theme.neutral[200],
  },
  headerTitle: {
    ...typography.h2,
    color: theme.text.primary,
  },
  headerAction: {
    padding: 4,
  },
  searchSection: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: theme.background.secondary,
  },
  searchModeToggle: {
    flexDirection: 'row',
    backgroundColor: theme.neutral[100],
    borderRadius: 8,
    padding: 2,
    marginBottom: 12,
  },
  modeButton: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 6,
  },
  activeModeButton: {
    backgroundColor: theme.primary.main,
  },
  modeText: {
    ...typography.caption,
    color: theme.text.secondary,
  },
  activeModeText: {
    color: theme.text.inverse,
    fontWeight: '600',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.background.primary,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: theme.neutral[200],
  },
  searchInput: {
    flex: 1,
    marginLeft: 8,
    ...typography.body1,
    color: theme.text.primary,
  },
  categoryContainer: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: theme.background.secondary,
  },
  categoryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.background.primary,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
    borderWidth: 1,
    borderColor: theme.neutral[200],
  },
  activeCategoryButton: {
    backgroundColor: theme.primary.main,
    borderColor: theme.primary.main,
  },
  categoryText: {
    ...typography.caption,
    color: theme.primary.main,
    marginLeft: 6,
  },
  activeCategoryText: {
    color: theme.text.inverse,
    fontWeight: '600',
  },
  resultsContainer: {
    flex: 1,
    paddingHorizontal: 16,
  },
  resultsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
  },
  resultsTitle: {
    ...typography.h4,
    color: theme.text.primary,
  },
  resultsCount: {
    ...typography.body2,
    color: theme.text.secondary,
  },
  storesList: {
    flex: 1,
  },
  storeCard: {
    backgroundColor: theme.background.primary,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: theme.neutral[200],
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  storeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  storeInfo: {
    flex: 1,
  },
  storeName: {
    ...typography.h4,
    color: theme.text.primary,
    marginBottom: 4,
  },
  storeMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  storeCategory: {
    ...typography.caption,
    color: theme.primary.main,
    backgroundColor: theme.primary.light,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    marginRight: 8,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rating: {
    ...typography.caption,
    color: theme.text.secondary,
    marginLeft: 2,
  },
  storeLocation: {
    ...typography.body2,
    color: theme.text.secondary,
  },
  storeStatus: {
    alignItems: 'flex-end',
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
  storeDescription: {
    ...typography.body2,
    color: theme.text.secondary,
    marginBottom: 12,
  },
  inventorySection: {
    marginBottom: 12,
  },
  inventoryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  inventoryTitle: {
    ...typography.body2,
    color: theme.text.primary,
    fontWeight: '600',
  },
  priceRange: {
    ...typography.caption,
    color: theme.text.secondary,
  },
  inventoryScroll: {
    marginBottom: 4,
  },
  inventoryItem: {
    backgroundColor: theme.neutral[50],
    padding: 8,
    borderRadius: 8,
    marginRight: 8,
    minWidth: 120,
  },
  itemName: {
    ...typography.caption,
    color: theme.text.primary,
    fontWeight: '600',
    marginBottom: 2,
  },
  itemPrice: {
    ...typography.caption,
    color: theme.primary.main,
    marginBottom: 4,
  },
  itemMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  stockText: {
    ...typography.caption,
    color: theme.text.secondary,
    fontSize: 10,
  },
  urgentBadge: {
    backgroundColor: theme.error.main,
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderRadius: 4,
  },
  urgentText: {
    ...typography.caption,
    color: theme.text.inverse,
    fontSize: 8,
    fontWeight: '600',
  },
  storeActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: theme.neutral[200],
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
    paddingVertical: 8,
  },
  actionText: {
    ...typography.caption,
    color: theme.primary.main,
    marginLeft: 4,
  },
  primaryAction: {
    backgroundColor: theme.primary.main,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  primaryActionText: {
    ...typography.caption,
    color: theme.text.inverse,
    fontWeight: '600',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  loadingText: {
    ...typography.body1,
    color: theme.text.secondary,
    marginTop: 16,
  },
}); 