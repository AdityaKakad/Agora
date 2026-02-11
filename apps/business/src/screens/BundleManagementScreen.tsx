import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Modal,
  TextInput,
  Switch,
  Alert,
  FlatList,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useAuthStore } from '../stores/authStore';
import { theme, typography, spacing, borderRadius, shadows } from '../theme';
import Icon from 'react-native-vector-icons/Ionicons';

// Types for Bundle Management
interface BundleComponent {
  id: string;
  type: 'primary_service' | 'addon_service' | 'physical_product' | 'digital_product';
  name: string;
  description: string;
  originalPrice: number;
  bundlePrice: number;
  discountValue: number;
  isRequired: boolean;
  isQuantifiable: boolean;
  maxQuantity?: number;
  isAvailable: boolean;
}

interface Bundle {
  id: string;
  businessId: string;
  name: string;
  description: string;
  tagline?: string;
  components: BundleComponent[];
  bundleType: 'fixed' | 'choose_any' | 'choose_minimum' | 'tiered';
  pricing: {
    totalOriginalPrice: number;
    totalBundlePrice: number;
    totalSavings: number;
    savingsPercentage: number;
  };
  marketing: {
    isPromoted: boolean;
    displayOrder: number;
    badgeText?: string;
  };
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export default function BundleManagementScreen() {
  const navigation = useNavigation();
  const { user } = useAuthStore();
  const [bundles, setBundles] = useState<Bundle[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedBundle, setSelectedBundle] = useState<Bundle | null>(null);
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    totalRedemptions: 0,
    avgOrderValue: 0,
  });

  // Create Bundle Modal State
  const [newBundle, setNewBundle] = useState({
    name: '',
    description: '',
    tagline: '',
    bundleType: 'fixed' as Bundle['bundleType'],
    components: [] as Omit<BundleComponent, 'id'>[],
    isPromoted: false,
  });

  useEffect(() => {
    loadBundles();
  }, []);

  const loadBundles = async () => {
    try {
      setLoading(true);
      // TODO: Replace with actual API call
      const mockBundles: Bundle[] = [
        {
          id: '1',
          businessId: user?.businessId || '',
          name: 'Complete Makeover Package',
          description: 'Full transformation experience with hair, nails, and styling',
          tagline: 'Transform your look completely',
          components: [
            {
              id: 'comp1',
              type: 'primary_service',
              name: 'Haircut & Style',
              description: 'Professional haircut with styling',
              originalPrice: 80,
              bundlePrice: 70,
              discountValue: 10,
              isRequired: true,
              isQuantifiable: false,
              isAvailable: true,
            },
            {
              id: 'comp2',
              type: 'addon_service',
              name: 'Manicure',
              description: 'Professional nail care',
              originalPrice: 40,
              bundlePrice: 30,
              discountValue: 10,
              isRequired: false,
              isQuantifiable: false,
              isAvailable: true,
            },
          ],
          bundleType: 'fixed',
          pricing: {
            totalOriginalPrice: 120,
            totalBundlePrice: 100,
            totalSavings: 20,
            savingsPercentage: 17,
          },
          marketing: {
            isPromoted: true,
            displayOrder: 1,
            badgeText: 'SAVE $20',
          },
          isActive: true,
          createdAt: '2024-01-15T10:00:00Z',
          updatedAt: '2024-01-15T10:00:00Z',
        },
      ];

      setBundles(mockBundles);
      setStats({
        total: mockBundles.length,
        active: mockBundles.filter(b => b.isActive).length,
        totalRedemptions: 25,
        avgOrderValue: 95,
      });
    } catch (error) {
      console.error('Error loading bundles:', error);
      Alert.alert('Error', 'Failed to load bundles');
    } finally {
      setLoading(false);
    }
  };

  const createBundle = async () => {
    try {
      if (!newBundle.name.trim() || !newBundle.description.trim()) {
        Alert.alert('Error', 'Please fill in all required fields');
        return;
      }

      if (newBundle.components.length === 0) {
        Alert.alert('Error', 'Please add at least one component to the bundle');
        return;
      }

      // TODO: Replace with actual API call
      console.log('Creating bundle:', newBundle);
      
      // Close modal and refresh
      setShowCreateModal(false);
      setNewBundle({
        name: '',
        description: '',
        tagline: '',
        bundleType: 'fixed',
        components: [],
        isPromoted: false,
      });
      
      Alert.alert('Success', 'Bundle created successfully!');
      loadBundles();
    } catch (error) {
      console.error('Error creating bundle:', error);
      Alert.alert('Error', 'Failed to create bundle');
    }
  };

  const toggleBundleStatus = async (bundleId: string, currentStatus: boolean) => {
    try {
      // TODO: Replace with actual API call
      setBundles(prev => 
        prev.map(bundle => 
          bundle.id === bundleId 
            ? { ...bundle, isActive: !currentStatus }
            : bundle
        )
      );
      
      Alert.alert('Success', `Bundle ${!currentStatus ? 'activated' : 'deactivated'} successfully`);
    } catch (error) {
      console.error('Error toggling bundle status:', error);
      Alert.alert('Error', 'Failed to update bundle status');
    }
  };

  const addComponent = () => {
    const newComponent: Omit<BundleComponent, 'id'> = {
      type: 'primary_service',
      name: '',
      description: '',
      originalPrice: 0,
      bundlePrice: 0,
      discountValue: 0,
      isRequired: false,
      isQuantifiable: false,
      isAvailable: true,
    };

    setNewBundle(prev => ({
      ...prev,
      components: [...prev.components, newComponent],
    }));
  };

  const updateComponent = (index: number, field: string, value: any) => {
    setNewBundle(prev => ({
      ...prev,
      components: prev.components.map((comp, i) =>
        i === index ? { ...comp, [field]: value } : comp
      ),
    }));
  };

  const removeComponent = (index: number) => {
    setNewBundle(prev => ({
      ...prev,
      components: prev.components.filter((_, i) => i !== index),
    }));
  };

  const renderBundleCard = ({ item: bundle }: { item: Bundle }) => (
    <View style={styles.bundleCard}>
      <View style={styles.bundleHeader}>
        <View style={styles.bundleInfo}>
          <Text style={styles.bundleName}>{bundle.name}</Text>
          {bundle.tagline && (
            <Text style={styles.bundleTagline}>{bundle.tagline}</Text>
          )}
          <Text style={styles.bundleDescription}>{bundle.description}</Text>
        </View>
        <View style={styles.bundleStatus}>
          <Switch
            value={bundle.isActive}
            onValueChange={() => toggleBundleStatus(bundle.id, bundle.isActive)}
            trackColor={{ false: theme.neutral[200], true: theme.primary.main }}
            thumbColor={bundle.isActive ? theme.background.primary : theme.text.tertiary}
          />
          <Text style={[styles.statusText, { color: bundle.isActive ? theme.success.main : theme.text.tertiary }]}>
            {bundle.isActive ? 'Active' : 'Inactive'}
          </Text>
        </View>
      </View>

      <View style={styles.bundlePricing}>
        <View style={styles.priceRow}>
          <Text style={styles.originalPrice}>${bundle.pricing.totalOriginalPrice}</Text>
          <Text style={styles.bundlePrice}>${bundle.pricing.totalBundlePrice}</Text>
          <View style={styles.savingsBadge}>
            <Text style={styles.savingsText}>SAVE ${bundle.pricing.totalSavings}</Text>
          </View>
        </View>
        <Text style={styles.savingsPercentage}>{bundle.pricing.savingsPercentage}% off</Text>
      </View>

      <View style={styles.bundleComponents}>
        <Text style={styles.componentHeader}>Components ({bundle.components.length}):</Text>
        {bundle.components.map((component, index) => (
          <View key={component.id} style={styles.componentItem}>
            <Text style={styles.componentName}>
              {component.isRequired ? '★ ' : '• '}{component.name}
            </Text>
            <Text style={styles.componentPrice}>
              ${component.originalPrice} → ${component.bundlePrice}
            </Text>
          </View>
        ))}
      </View>

      <View style={styles.bundleActions}>
        <TouchableOpacity 
          style={styles.editButton}
          onPress={() => setSelectedBundle(bundle)}
        >
          <Icon name="pencil-outline" size={16} color={theme.primary.main} />
          <Text style={styles.editButtonText}>Edit</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.analyticsButton}>
          <Icon name="analytics-outline" size={16} color={theme.text.primary} />
          <Text style={styles.analyticsButtonText}>Analytics</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderCreateModal = () => (
    <Modal visible={showCreateModal} animationType="slide" presentationStyle="pageSheet">
      <View style={styles.modalContainer}>
        <View style={styles.modalHeader}>
          <TouchableOpacity onPress={() => setShowCreateModal(false)}>
            <Text style={styles.cancelButton}>Cancel</Text>
          </TouchableOpacity>
          <Text style={styles.modalTitle}>Create Bundle</Text>
          <TouchableOpacity onPress={createBundle}>
            <Text style={styles.saveButton}>Save</Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.modalContent}>
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Basic Information</Text>
            
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Bundle Name *</Text>
              <TextInput
                style={styles.textInput}
                placeholder="e.g., Complete Makeover Package"
                value={newBundle.name}
                onChangeText={(text) => setNewBundle(prev => ({ ...prev, name: text }))}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Description *</Text>
              <TextInput
                style={[styles.textInput, styles.textArea]}
                placeholder="Describe what's included in this bundle..."
                value={newBundle.description}
                onChangeText={(text) => setNewBundle(prev => ({ ...prev, description: text }))}
                multiline
                numberOfLines={3}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Tagline</Text>
              <TextInput
                style={styles.textInput}
                placeholder="e.g., Transform your look completely"
                value={newBundle.tagline}
                onChangeText={(text) => setNewBundle(prev => ({ ...prev, tagline: text }))}
              />
            </View>
          </View>

          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Components</Text>
              <TouchableOpacity style={styles.addButton} onPress={addComponent}>
                <Text style={styles.addButtonText}>+ Add Component</Text>
              </TouchableOpacity>
            </View>

            {newBundle.components.map((component, index) => (
              <View key={index} style={styles.componentEditor}>
                <View style={styles.componentEditorHeader}>
                  <Text style={styles.componentNumber}>Component {index + 1}</Text>
                  <TouchableOpacity onPress={() => removeComponent(index)}>
                    <Icon name="trash-outline" size={18} color={theme.error.main} />
                  </TouchableOpacity>
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Name</Text>
                  <TextInput
                    style={styles.textInput}
                    placeholder="Component name"
                    value={component.name}
                    onChangeText={(text) => updateComponent(index, 'name', text)}
                  />
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Description</Text>
                  <TextInput
                    style={styles.textInput}
                    placeholder="Component description"
                    value={component.description}
                    onChangeText={(text) => updateComponent(index, 'description', text)}
                  />
                </View>

                <View style={styles.priceInputs}>
                  <View style={styles.priceInput}>
                    <Text style={styles.inputLabel}>Original Price</Text>
                    <TextInput
                      style={styles.textInput}
                      placeholder="$0"
                      value={component.originalPrice.toString()}
                      onChangeText={(text) => updateComponent(index, 'originalPrice', parseFloat(text) || 0)}
                      keyboardType="numeric"
                    />
                  </View>
                  <View style={styles.priceInput}>
                    <Text style={styles.inputLabel}>Bundle Price</Text>
                    <TextInput
                      style={styles.textInput}
                      placeholder="$0"
                      value={component.bundlePrice.toString()}
                      onChangeText={(text) => updateComponent(index, 'bundlePrice', parseFloat(text) || 0)}
                      keyboardType="numeric"
                    />
                  </View>
                </View>

                <View style={styles.switchRow}>
                  <Text style={styles.inputLabel}>Required Component</Text>
                  <Switch
                    value={component.isRequired}
                    onValueChange={(value) => updateComponent(index, 'isRequired', value)}
                  />
                </View>
              </View>
            ))}

            {newBundle.components.length === 0 && (
              <View style={styles.emptyState}>
                <Text style={styles.emptyStateText}>No components added yet</Text>
                <Text style={styles.emptyStateSubtext}>Add components to create your bundle</Text>
              </View>
            )}
          </View>
        </ScrollView>
      </View>
    </Modal>
  );

  if (loading) {
    return (
      <View style={styles.container}>
        <Text>Loading bundles...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Bundle Management</Text>
        <TouchableOpacity 
          style={styles.createButton}
          onPress={() => setShowCreateModal(true)}
        >
          <Icon name="add" size={18} color="#FFFFFF" />
          <Text style={{
            color: '#FFFFFF',
            fontSize: 16,
            fontWeight: '600',
            marginLeft: spacing.sm,
            backgroundColor: 'transparent',
            textDecorationLine: 'none',
            textShadowColor: 'transparent',
            textShadowOffset: { width: 0, height: 0 },
            textShadowRadius: 0,
          }}>Create Bundle</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{stats.total}</Text>
          <Text style={styles.statLabel}>Total Bundles</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{stats.active}</Text>
          <Text style={styles.statLabel}>Active</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{stats.totalRedemptions}</Text>
          <Text style={styles.statLabel}>Redemptions</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>${stats.avgOrderValue}</Text>
          <Text style={styles.statLabel}>Avg Order</Text>
        </View>
      </View>

      <FlatList
        data={bundles}
        renderItem={renderBundleCard}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.bundlesList}
        showsVerticalScrollIndicator={false}
      />

      {renderCreateModal()}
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
    padding: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: theme.neutral[200],
  },
  title: {
    ...typography.h2,
    color: theme.text.primary,
  },
  createButton: {
    backgroundColor: theme.primary.main,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  createButtonText: {
    ...typography.button,
    color: theme.text.inverse,
    marginLeft: spacing.sm,
    fontSize: 16,
    fontWeight: '600',
  },
  statsContainer: {
    flexDirection: 'row',
    padding: spacing.lg,
    gap: spacing.md,
  },
  statCard: {
    flex: 1,
    backgroundColor: theme.background.primary,
    padding: spacing.md,
    borderRadius: borderRadius.lg,
    alignItems: 'center',
    ...shadows.sm,
  },
  statValue: {
    ...typography.h3,
    color: theme.primary.main,
    marginBottom: spacing.xs,
  },
  statLabel: {
    ...typography.caption,
    color: theme.text.secondary,
  },
  bundlesList: {
    padding: spacing.lg,
  },
  bundleCard: {
    backgroundColor: theme.background.primary,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginBottom: spacing.lg,
    ...shadows.sm,
  },
  bundleHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  bundleInfo: {
    flex: 1,
    marginRight: spacing.md,
  },
  bundleName: {
    ...typography.h4,
    color: theme.text.primary,
    marginBottom: spacing.xs,
  },
  bundleTagline: {
    ...typography.body2,
    color: theme.primary.main,
    fontStyle: 'italic',
    marginBottom: spacing.xs,
  },
  bundleDescription: {
    ...typography.body2,
    color: theme.text.secondary,
  },
  bundleStatus: {
    alignItems: 'center',
  },
  statusText: {
    ...typography.caption,
    marginTop: spacing.xs,
  },
  bundlePricing: {
    backgroundColor: theme.background.secondary,
    padding: spacing.md,
    borderRadius: borderRadius.md,
    marginBottom: spacing.md,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  originalPrice: {
    ...typography.body1,
    color: theme.text.secondary,
    textDecorationLine: 'line-through',
    marginRight: spacing.md,
  },
  bundlePrice: {
    ...typography.h4,
    color: theme.success.main,
    marginRight: spacing.md,
  },
  savingsBadge: {
    backgroundColor: theme.error.main,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.sm,
  },
  savingsText: {
    ...typography.caption,
    color: theme.text.inverse,
    fontWeight: 'bold',
  },
  savingsPercentage: {
    ...typography.body2,
    color: theme.success.main,
    fontWeight: 'bold',
  },
  bundleComponents: {
    marginBottom: spacing.md,
  },
  componentHeader: {
    ...typography.body1,
    color: theme.text.primary,
    fontWeight: 'bold',
    marginBottom: spacing.sm,
  },
  componentItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.xs,
  },
  componentName: {
    ...typography.body2,
    color: theme.text.primary,
    flex: 1,
  },
  componentPrice: {
    ...typography.body2,
    color: theme.text.secondary,
  },
  bundleActions: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  editButton: {
    flex: 1,
    backgroundColor: theme.primary.light,
    padding: spacing.md,
    borderRadius: borderRadius.md,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
  },
  editButtonText: {
    ...typography.button,
    color: theme.primary.main,
    marginLeft: spacing.xs,
  },
  analyticsButton: {
    flex: 1,
    backgroundColor: theme.background.secondary,
    padding: spacing.md,
    borderRadius: borderRadius.md,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
  },
  analyticsButtonText: {
    ...typography.button,
    color: theme.text.primary,
    marginLeft: spacing.xs,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: theme.background.primary,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.lg,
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
    fontWeight: 'bold',
  },
  modalContent: {
    flex: 1,
    padding: spacing.lg,
  },
  section: {
    marginBottom: spacing.xl,
  },
  sectionTitle: {
    ...typography.h4,
    color: theme.text.primary,
    marginBottom: spacing.md,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  addButton: {
    backgroundColor: theme.primary.light,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.md,
  },
  addButtonText: {
    ...typography.body2,
    color: theme.primary.main,
    fontWeight: 'bold',
  },
  inputGroup: {
    marginBottom: spacing.md,
  },
  inputLabel: {
    ...typography.body2,
    color: theme.text.primary,
    marginBottom: spacing.sm,
    fontWeight: 'bold',
  },
  textInput: {
    borderWidth: 1,
    borderColor: theme.neutral[200],
    borderRadius: borderRadius.md,
    padding: spacing.md,
    backgroundColor: theme.background.primary,
    ...typography.body1,
    color: theme.text.primary,
  },
  textArea: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  componentEditor: {
    backgroundColor: theme.background.secondary,
    padding: spacing.md,
    borderRadius: borderRadius.md,
    marginBottom: spacing.md,
  },
  componentEditorHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  componentNumber: {
    ...typography.body1,
    color: theme.text.primary,
    fontWeight: 'bold',
  },
  removeButton: {
    fontSize: 18,
  },
  priceInputs: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  priceInput: {
    flex: 1,
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.md,
  },
  emptyState: {
    alignItems: 'center',
    padding: spacing.xl,
  },
  emptyStateText: {
    ...typography.body1,
    color: theme.text.secondary,
    marginBottom: spacing.xs,
  },
  emptyStateSubtext: {
    ...typography.body2,
    color: theme.text.tertiary,
  },
}); 