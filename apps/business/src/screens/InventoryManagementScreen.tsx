import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Modal,
  TextInput,
  Alert,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import { theme, typography } from '../theme';
import { useAuthStore } from '../stores/authStore';
import inventoryAPI, { 
  InventoryItem, 
  CreateInventoryRequest,
  InventoryFilters
} from '../services/inventoryAPIService';

export default function InventoryManagementScreen() {
  const { user } = useAuthStore();
  const [inventoryItems, setInventoryItems] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);
  const [activeFilter, setActiveFilter] = useState<string>('all');
  
  const [formData, setFormData] = useState<CreateInventoryRequest>({
    name: '',
    description: '',
    category: 'product',
    costPrice: 0,
    salePrice: 0,
    currentStock: 0,
    reorderLevel: 5,
    bundleEligible: true,
    discountEligible: true,
    minMargin: 20,
    featured: false,
  });

  useEffect(() => {
    loadInventoryItems();
  }, [activeFilter]);

  const loadInventoryItems = async () => {
    if (!user?.businessId) {
      console.log('ℹ️ No businessId found, skipping inventory load');
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      console.log('🔄 Loading inventory items for business:', user.businessId);
      
      const filters: InventoryFilters = {};
      if (activeFilter === 'active') filters.isActive = true;
      if (activeFilter === 'low_stock') filters.stockBelowReorder = true;
      if (activeFilter === 'featured') filters.featured = true;
      
      const response = await inventoryAPI.getInventoryItems(user.businessId, filters);
      
      if (response.success && response.data) {
        setInventoryItems(response.data.items);
        console.log(`✅ Loaded ${response.data.items.length} inventory items`);
      } else {
        console.log('ℹ️ No inventory data available, using empty state');
        setInventoryItems([]);
      }
    } catch (error) {
      console.log('ℹ️ Error loading inventory, using fallback:', error);
      setInventoryItems([]);
    } finally {
      setLoading(false);
    }
  };

  const openEditModal = (item?: InventoryItem) => {
    if (item) {
      setEditingItem(item);
      setFormData({
        name: item.name,
        description: item.description,
        category: item.category,
        costPrice: item.costPrice,
        salePrice: item.salePrice,
        currentStock: item.currentStock,
        reorderLevel: item.reorderLevel,
        expiryDate: item.expiryDate,
        barcode: item.barcode,
        supplier: item.supplier,
        tags: item.tags,
        bundleEligible: item.bundleEligible,
        discountEligible: item.discountEligible,
        minMargin: item.minMargin,
        featured: item.featured,
      });
    } else {
      setEditingItem(null);
      setFormData({
        name: '',
        description: '',
        category: 'product',
        costPrice: 0,
        salePrice: 0,
        currentStock: 0,
        reorderLevel: 5,
        bundleEligible: true,
        discountEligible: true,
        minMargin: 20,
        featured: false,
      });
    }
    setModalVisible(true);
  };

  const saveInventoryItem = async () => {
    if (!user?.businessId) {
      Alert.alert('Error', 'Business information not available');
      return;
    }

    try {
      if (!formData.name || !formData.description || formData.salePrice <= 0) {
        Alert.alert('Error', 'Please fill in all required fields');
        return;
      }

      if (editingItem) {
        console.log('🔄 Updating item:', editingItem.itemId);
        const response = await inventoryAPI.updateInventoryItem(
          user.businessId, 
          editingItem.itemId, 
          formData
        );
        
        if (response.success) {
          console.log('✅ Item updated successfully');
        } else {
          console.log('ℹ️ Update response:', response.message);
        }
      } else {
        console.log('🔄 Creating new item:', formData.name);
        const response = await inventoryAPI.createInventoryItem(user.businessId, formData);
        
        if (response.success) {
          console.log('✅ Item created successfully');
        } else {
          console.log('ℹ️ Create response:', response.message);
        }
      }

      setModalVisible(false);
      await loadInventoryItems();
    } catch (error) {
      console.log('ℹ️ Error saving inventory item:', error);
      Alert.alert('Error', 'Failed to save inventory item');
    }
  };

  const getStockStatusColor = (item: InventoryItem) => {
    if (item.currentStock <= item.reorderLevel) return theme.error.main;
    if (item.currentStock <= item.reorderLevel * 1.5) return theme.warning.main;
    return theme.success.main;
  };

  const isExpiringSoon = (item: InventoryItem) => {
    if (!item.expiryDate) return false;
    const expiryDate = new Date(item.expiryDate);
    const now = new Date();
    const diffTime = expiryDate.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays <= 2;
  };

  const renderInventoryItem = ({ item }: { item: InventoryItem }) => (
    <TouchableOpacity style={styles.itemCard} onPress={() => openEditModal(item)}>
      <View style={styles.itemHeader}>
        <View style={styles.itemInfo}>
          <Text style={styles.itemName}>{item.name}</Text>
          <Text style={styles.itemDescription}>{item.description}</Text>
        </View>
        {isExpiringSoon(item) && (
          <View style={styles.expiryWarning}>
            <Icon name="warning" size={12} color={theme.error.main} />
            <Text style={styles.expiryText}>Expires soon</Text>
          </View>
        )}
      </View>

      <View style={styles.itemDetails}>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Stock:</Text>
          <Text style={[styles.detailValue, { color: getStockStatusColor(item) }]}>
            {item.currentStock} units
          </Text>
        </View>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Price:</Text>
          <Text style={styles.detailValue}>${item.salePrice.toFixed(2)}</Text>
        </View>
      </View>

      <View style={styles.itemActions}>
        <TouchableOpacity style={styles.editButton} onPress={() => openEditModal(item)}>
          <Icon name="create-outline" size={20} color={theme.primary.main} />
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

     const renderFilterButtons = () => (
     <View style={styles.filterContainer}>
       <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterScrollContent}>
         {[
           { key: 'all', label: 'All Items' },
           { key: 'active', label: 'Active' },
           { key: 'low_stock', label: 'Low Stock' },
           { key: 'featured', label: 'Featured' },
         ].map((filter) => (
           <TouchableOpacity
             key={filter.key}
             style={[
               styles.filterButton,
               activeFilter === filter.key && styles.activeFilterButton,
             ]}
             onPress={() => setActiveFilter(filter.key)}
           >
             <Text style={[
               styles.filterText,
               activeFilter === filter.key && styles.activeFilterText,
             ]}>
               {filter.label}
             </Text>
           </TouchableOpacity>
         ))}
       </ScrollView>
     </View>
   );

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.primary.main} />
          <Text style={styles.loadingText}>Loading inventory...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Inventory Management</Text>
        <TouchableOpacity style={styles.addButton} onPress={() => openEditModal()}>
          <Icon name="add" size={24} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      {/* Filters */}
      {renderFilterButtons()}

      {/* Inventory List */}
      {inventoryItems.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Icon name="cube-outline" size={64} color={theme.neutral[400]} />
          <Text style={styles.emptyTitle}>No inventory items</Text>
          <Text style={styles.emptySubtitle}>Add your first inventory item to get started</Text>
          <TouchableOpacity style={styles.emptyButton} onPress={() => openEditModal()}>
            <Text style={styles.emptyButtonText}>Add Item</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={inventoryItems}
          renderItem={renderInventoryItem}
          keyExtractor={(item) => item.itemId}
          style={styles.list}
          showsVerticalScrollIndicator={false}
        />
      )}

      {/* Add/Edit Modal */}
      <Modal visible={modalVisible} animationType="slide" presentationStyle="pageSheet">
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setModalVisible(false)}>
              <Text style={styles.cancelButton}>Cancel</Text>
            </TouchableOpacity>
            <Text style={styles.modalTitle}>
              {editingItem ? 'Edit Item' : 'Add Item'}
            </Text>
            <TouchableOpacity onPress={saveInventoryItem}>
              <Text style={styles.saveButton}>Save</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalContent}>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Item Name *</Text>
              <TextInput
                style={styles.input}
                value={formData.name}
                onChangeText={(text) => setFormData({ ...formData, name: text })}
                placeholder="Enter item name"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Description *</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                value={formData.description}
                onChangeText={(text) => setFormData({ ...formData, description: text })}
                placeholder="Enter description"
                multiline
                numberOfLines={3}
              />
            </View>

            <View style={styles.row}>
              <View style={[styles.inputGroup, { flex: 1, marginRight: 8 }]}>
                <Text style={styles.inputLabel}>Cost Price *</Text>
                <TextInput
                  style={styles.input}
                  value={formData.costPrice.toString()}
                  onChangeText={(text) => setFormData({ ...formData, costPrice: parseFloat(text) || 0 })}
                  placeholder="0.00"
                  keyboardType="numeric"
                />
              </View>

              <View style={[styles.inputGroup, { flex: 1, marginLeft: 8 }]}>
                <Text style={styles.inputLabel}>Sale Price *</Text>
                <TextInput
                  style={styles.input}
                  value={formData.salePrice.toString()}
                  onChangeText={(text) => setFormData({ ...formData, salePrice: parseFloat(text) || 0 })}
                  placeholder="0.00"
                  keyboardType="numeric"
                />
              </View>
            </View>

            <View style={styles.row}>
              <View style={[styles.inputGroup, { flex: 1, marginRight: 8 }]}>
                <Text style={styles.inputLabel}>Current Stock *</Text>
                <TextInput
                  style={styles.input}
                  value={formData.currentStock.toString()}
                  onChangeText={(text) => setFormData({ ...formData, currentStock: parseInt(text) || 0 })}
                  placeholder="0"
                  keyboardType="numeric"
                />
              </View>

              <View style={[styles.inputGroup, { flex: 1, marginLeft: 8 }]}>
                <Text style={styles.inputLabel}>Reorder Level</Text>
                <TextInput
                  style={styles.input}
                  value={formData.reorderLevel?.toString() || ''}
                  onChangeText={(text) => setFormData({ ...formData, reorderLevel: parseInt(text) || 5 })}
                  placeholder="5"
                  keyboardType="numeric"
                />
              </View>
            </View>
          </ScrollView>
        </SafeAreaView>
      </Modal>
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
  addButton: {
    backgroundColor: theme.primary.main,
    borderRadius: 8,
    padding: 8,
  },
     filterContainer: {
     paddingHorizontal: 16,
     paddingVertical: 12,
     height: 60,
   },
   filterScrollContent: {
     alignItems: 'center',
     paddingVertical: 4,
   },
   filterButton: {
     backgroundColor: theme.neutral[100],
     paddingHorizontal: 16,
     paddingVertical: 8,
     borderRadius: 20,
     marginRight: 8,
     height: 36,
     justifyContent: 'center',
   },
  activeFilterButton: {
    backgroundColor: theme.primary.main,
  },
  filterText: {
    ...typography.caption,
    color: theme.text.secondary,
  },
  activeFilterText: {
    ...typography.caption,
    color: theme.text.inverse,
  },
  list: {
    flex: 1,
    paddingHorizontal: 16,
  },
  itemCard: {
    backgroundColor: theme.background.primary,
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: theme.neutral[200],
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  itemInfo: {
    flex: 1,
  },
  itemName: {
    ...typography.h4,
    color: theme.text.primary,
    marginBottom: 4,
  },
  itemDescription: {
    ...typography.body2,
    color: theme.text.secondary,
  },
  expiryWarning: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.error.background,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  expiryText: {
    ...typography.caption,
    color: theme.error.main,
    marginLeft: 4,
  },
  itemDetails: {
    marginBottom: 12,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  detailLabel: {
    ...typography.body2,
    color: theme.text.secondary,
  },
  detailValue: {
    ...typography.body2,
    color: theme.text.primary,
  },
  itemActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: theme.neutral[200],
  },
  editButton: {
    backgroundColor: theme.neutral[100],
    padding: 8,
    borderRadius: 6,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    ...typography.body1,
    color: theme.text.secondary,
    marginTop: 16,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  emptyTitle: {
    ...typography.h3,
    color: theme.text.primary,
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtitle: {
    ...typography.body1,
    color: theme.text.secondary,
    textAlign: 'center',
    marginBottom: 24,
  },
  emptyButton: {
    backgroundColor: theme.primary.main,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  emptyButtonText: {
    ...typography.button,
    color: theme.text.inverse,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: theme.background.primary,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: theme.neutral[200],
  },
  modalTitle: {
    ...typography.h3,
    color: theme.text.primary,
  },
  cancelButton: {
    ...typography.body1,
    color: theme.text.secondary,
  },
  saveButton: {
    ...typography.body1,
    color: theme.primary.main,
  },
  modalContent: {
    flex: 1,
    padding: 16,
  },
  inputGroup: {
    marginBottom: 16,
  },
  inputLabel: {
    ...typography.body2,
    color: theme.text.primary,
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: theme.neutral[300],
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    ...typography.body1,
    color: theme.text.primary,
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  row: {
    flexDirection: 'row',
  },
}); 