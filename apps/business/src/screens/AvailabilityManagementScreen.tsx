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
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Calendar, DateData } from 'react-native-calendars';
import { useFocusEffect } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useAuthStore } from '../stores/authStore';
import { 
  BookingService, 
  Availability, 
  ResourceType,
  TimeSlot
} from '../services/bookingService';
import { scale, getFontSize as fontSize } from '../utils/responsive';
import { theme, typography, spacing, borderRadius, shadows, components, iconSizes } from '../theme';

interface AvailabilityManagementScreenProps {
  navigation: any;
}

interface TimeSlotInput {
  startTime: string;
  endTime: string;
  price?: number;
  capacity?: number;
}

export const AvailabilityManagementScreen: React.FC<AvailabilityManagementScreenProps> = ({ navigation }) => {
  const { user } = useAuthStore();
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [availability, setAvailability] = useState<Record<string, Availability[]>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [showTimeSlotModal, setShowTimeSlotModal] = useState(false);
  const [newTimeSlot, setNewTimeSlot] = useState<TimeSlotInput>({
    startTime: '09:00',
    endTime: '10:00',
    price: 0,
    capacity: 1,
  });

  // Get current date and next 30 days for initial view
  const today = new Date().toISOString().split('T')[0];
  const thirtyDaysFromNow = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

  /**
   * Load availability data for the current month
   */
  const loadAvailability = useCallback(async () => {
    if (!user?.businessId) return;

    setIsLoading(true);
    try {
      const response = await BookingService.getAvailability(
        user.businessId,
        today,
        thirtyDaysFromNow
      );

      if (response.success && response.data && Array.isArray(response.data)) {
        // Group availability by date
        const availabilityByDate: Record<string, Availability[]> = {};
        response.data.forEach(slot => {
          if (!availabilityByDate[slot.date]) {
            availabilityByDate[slot.date] = [];
          }
          availabilityByDate[slot.date].push(slot);
        });
        setAvailability(availabilityByDate);
      }
    } catch (error) {
      console.error('Error loading availability:', error);
      Alert.alert('Error', 'Failed to load availability data');
    }
    setIsLoading(false);
  }, [user?.businessId, today, thirtyDaysFromNow]);

  // Load data on screen focus
  useFocusEffect(
    useCallback(() => {
      loadAvailability();
      if (!selectedDate && today) {
        setSelectedDate(today);
      }
    }, [loadAvailability, selectedDate, today])
  );

  /**
   * Add a new time slot for the selected date
   */
  const addTimeSlot = async () => {
    if (!user?.businessId || !selectedDate) return;

    setIsSaving(true);
    try {
      const timeSlots: TimeSlot[] = [{
        startTime: newTimeSlot.startTime,
        endTime: newTimeSlot.endTime,
        duration: calculateDuration(newTimeSlot.startTime, newTimeSlot.endTime),
      }];

      const response = await BookingService.setAvailability({
        businessId: user.businessId,
        startDate: selectedDate,
        endDate: selectedDate,
        resourceType: 'general' as ResourceType,
        timeSlots: timeSlots,
        price: newTimeSlot.price || 0,
      });

      if (response.success) {
        Alert.alert('Success', 'Time slot added successfully');
        setShowTimeSlotModal(false);
        await loadAvailability(); // Refresh data
        
        // Reset form
        setNewTimeSlot({
          startTime: '09:00',
          endTime: '10:00',
          price: 0,
          capacity: 1,
        });
      } else {
        Alert.alert('Error', response.message || 'Failed to add time slot');
      }
    } catch (error) {
      console.error('Error adding time slot:', error);
      Alert.alert('Error', 'Failed to add time slot');
    }
    setIsSaving(false);
  };

  /**
   * Calculate duration in minutes
   */
  const calculateDuration = (startTime: string, endTime: string): number => {
    const startParts = startTime.split(':').map(Number);
    const endParts = endTime.split(':').map(Number);
    
    if (startParts.length !== 2 || endParts.length !== 2) return 0;
    
    const [startHour, startMin] = startParts;
    const [endHour, endMin] = endParts;
    
    if (typeof startHour !== 'number' || typeof startMin !== 'number' || 
        typeof endHour !== 'number' || typeof endMin !== 'number') return 0;
    
    const startMinutes = startHour * 60 + startMin;
    const endMinutes = endHour * 60 + endMin;
    return endMinutes - startMinutes;
  };

  /**
   * Delete a time slot
   */
  const deleteTimeSlot = async (slot: Availability) => {
    Alert.alert(
      'Delete Time Slot',
      `Are you sure you want to delete the ${slot.startTime} - ${slot.endTime} slot?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            // Implementation would involve calling an API to delete the specific slot
            console.log('Delete slot:', slot);
            Alert.alert('Info', 'Delete functionality will be implemented in next iteration');
          },
        },
      ]
    );
  };

  /**
   * Generate calendar marked dates
   */
  const getMarkedDates = () => {
    const marked: any = {};
    
    // Mark today
    if (today) {
      marked[today] = {
        ...marked[today],
        selected: selectedDate === today,
        selectedColor: selectedDate === today ? '#007AFF' : undefined,
        marked: true,
        dotColor: '#007AFF',
      };
    }

    // Mark dates with availability
    Object.keys(availability).forEach(date => {
      const slots = availability[date] || [];
      const availableSlots = slots.filter(slot => slot.available).length;
      const totalSlots = slots.length;
      
      marked[date] = {
        ...marked[date],
        selected: selectedDate === date,
        selectedColor: selectedDate === date ? '#007AFF' : undefined,
        marked: totalSlots > 0,
        dotColor: availableSlots > 0 ? '#4CAF50' : '#FF9800',
        customStyles: {
          container: {
            backgroundColor: selectedDate === date ? '#007AFF' : undefined,
          },
          text: {
            color: selectedDate === date ? '#FFFFFF' : '#000000',
          },
        },
      };
    });

    return marked;
  };

  /**
   * Get availability for selected date
   */
  const getSelectedDateAvailability = (): Availability[] => {
    return availability[selectedDate] || [];
  };

  /**
   * Render time slot item
   */
  const renderTimeSlot = (slot: Availability) => (
    <View key={`${slot.date}-${slot.startTime}`} style={styles.timeSlotCard}>
      <View style={styles.timeSlotInfo}>
        <Text style={styles.timeSlotTime}>
          {slot.startTime} - {slot.endTime}
        </Text>
        <Text style={styles.timeSlotDuration}>
          {slot.duration} minutes
        </Text>
        {slot.price && slot.price > 0 && (
          <Text style={styles.timeSlotPrice}>${slot.price}</Text>
        )}
      </View>
      
      <View style={styles.timeSlotStatus}>
        <View style={[
          styles.statusIndicator,
          { backgroundColor: slot.available ? '#4CAF50' : '#FF9800' }
        ]} />
        <Text style={styles.statusText}>
          {slot.available ? 'Available' : 'Booked'}
        </Text>
      </View>

      <TouchableOpacity
        style={styles.deleteButton}
        onPress={() => deleteTimeSlot(slot)}
      >
        <Text style={styles.deleteButtonText}>✕</Text>
      </TouchableOpacity>
    </View>
  );

  /**
   * Render time slot modal
   */
  const renderTimeSlotModal = () => (
    <Modal
      visible={showTimeSlotModal}
      animationType="slide"
      presentationStyle="pageSheet"
    >
      <SafeAreaView style={styles.modalContainer}>
        <View style={styles.modalHeader}>
          <TouchableOpacity
            style={styles.modalCancelButton}
            onPress={() => setShowTimeSlotModal(false)}
          >
            <Text style={styles.modalCancelText}>Cancel</Text>
          </TouchableOpacity>
          <Text style={styles.modalTitle}>Add Time Slot</Text>
          <TouchableOpacity
            style={styles.modalSaveButton}
            onPress={addTimeSlot}
            disabled={isSaving}
          >
            {isSaving ? (
              <ActivityIndicator size="small" color="#007AFF" />
            ) : (
              <Text style={styles.modalSaveText}>Save</Text>
            )}
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.modalContent}>
          <Text style={styles.modalDate}>
            Adding slot for {selectedDate}
          </Text>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Start Time</Text>
            <TextInput
              style={styles.timeInput}
              value={newTimeSlot.startTime}
              onChangeText={(value) => setNewTimeSlot(prev => ({ ...prev, startTime: value }))}
              placeholder="09:00"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>End Time</Text>
            <TextInput
              style={styles.timeInput}
              value={newTimeSlot.endTime}
              onChangeText={(value) => setNewTimeSlot(prev => ({ ...prev, endTime: value }))}
              placeholder="10:00"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Price (optional)</Text>
            <TextInput
              style={styles.input}
              value={newTimeSlot.price?.toString()}
              onChangeText={(value) => setNewTimeSlot(prev => ({ ...prev, price: parseFloat(value) || 0 }))}
              placeholder="0"
              keyboardType="numeric"
            />
          </View>

          <View style={styles.durationInfo}>
            <Text style={styles.durationText}>
              Duration: {calculateDuration(newTimeSlot.startTime, newTimeSlot.endTime)} minutes
            </Text>
          </View>
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#007AFF" />
          <Text style={styles.loadingText}>Loading availability...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backButtonText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Availability Management</Text>
        <Text style={styles.subtitle}>Set your available time slots</Text>
      </View>

      <ScrollView style={styles.scrollView}>
        {/* Calendar */}
        <View style={styles.calendarContainer}>
                   <Calendar
           current={today || undefined}
           minDate={today || undefined}
           maxDate={thirtyDaysFromNow || undefined}
           onDayPress={(day: DateData) => setSelectedDate(day.dateString)}
           markedDates={getMarkedDates()}
            theme={{
              selectedDayBackgroundColor: '#007AFF',
              selectedDayTextColor: '#FFFFFF',
              todayTextColor: '#007AFF',
              dayTextColor: '#2d4150',
              textDisabledColor: '#d9e1e8',
              dotColor: '#00adf5',
              selectedDotColor: '#ffffff',
              arrowColor: '#007AFF',
              disabledArrowColor: '#d9e1e8',
              monthTextColor: '#2d4150',
              indicatorColor: '#007AFF',
              textDayFontFamily: 'System',
              textMonthFontFamily: 'System',
              textDayHeaderFontFamily: 'System',
              textDayFontSize: 16,
              textMonthFontSize: 16,
              textDayHeaderFontSize: 13,
            }}
          />
        </View>

        {/* Selected Date Section */}
        {selectedDate && (
          <View style={styles.selectedDateSection}>
            <View style={styles.selectedDateHeader}>
              <Text style={styles.selectedDateTitle}>
                {new Date(selectedDate).toLocaleDateString('en-US', {
                  weekday: 'long',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </Text>
              <TouchableOpacity
                style={styles.addButton}
                onPress={() => setShowTimeSlotModal(true)}
              >
                <Text style={styles.addButtonText}>+ Add Slot</Text>
              </TouchableOpacity>
            </View>

            {/* Time Slots */}
            <View style={styles.timeSlotsContainer}>
              {getSelectedDateAvailability().length === 0 ? (
                <View style={styles.emptyState}>
                  <Text style={styles.emptyStateText}>
                    No time slots set for this date
                  </Text>
                  <Text style={styles.emptyStateSubtext}>
                    Add time slots to allow customers to book appointments
                  </Text>
                </View>
              ) : (
                getSelectedDateAvailability().map(renderTimeSlot)
              )}
            </View>
          </View>
        )}
      </ScrollView>

      {/* Time Slot Modal */}
      {renderTimeSlotModal()}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.background.secondary,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    ...typography.body1,
    marginTop: spacing.md,
    color: theme.text.secondary,
  },
  scrollView: {
    flex: 1,
  },
  header: {
    padding: spacing.xl,
    backgroundColor: theme.background.primary,
    borderBottomWidth: 1,
    borderBottomColor: theme.neutral[200],
    ...shadows.sm,
  },
  backButton: {
    marginBottom: spacing.md,
  },
  backButtonText: {
    ...typography.body1,
    color: theme.primary.main,
  },
  title: {
    ...typography.h1,
    color: theme.text.primary,
    marginBottom: spacing.xs,
  },
  subtitle: {
    ...typography.body1,
    color: theme.text.secondary,
  },
  calendarContainer: {
    ...components.card,
    backgroundColor: theme.background.primary,
    margin: spacing.xl,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    ...shadows.sm,
  },
  selectedDateSection: {
    backgroundColor: '#fff',
    margin: scale(20),
    marginTop: 0,
    borderRadius: scale(12),
    padding: scale(20),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  selectedDateHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: scale(20),
  },
  selectedDateTitle: {
    fontSize: fontSize(18),
    fontWeight: '600',
    color: '#333',
    flex: 1,
  },
  addButton: {
    backgroundColor: '#007AFF',
    borderRadius: scale(8),
    paddingHorizontal: scale(15),
    paddingVertical: scale(8),
  },
  addButtonText: {
    color: '#fff',
    fontSize: fontSize(14),
    fontWeight: '600',
  },
  timeSlotsContainer: {
    gap: scale(10),
  },
  timeSlotCard: {
    backgroundColor: '#f8f9fa',
    borderRadius: scale(10),
    padding: scale(15),
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  timeSlotInfo: {
    flex: 1,
  },
  timeSlotTime: {
    fontSize: fontSize(16),
    fontWeight: '600',
    color: '#333',
    marginBottom: scale(2),
  },
  timeSlotDuration: {
    fontSize: fontSize(14),
    color: '#666',
  },
  timeSlotPrice: {
    fontSize: fontSize(14),
    color: '#28a745',
    fontWeight: '600',
    marginTop: scale(2),
  },
  timeSlotStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: scale(15),
  },
  statusIndicator: {
    width: scale(8),
    height: scale(8),
    borderRadius: scale(4),
    marginRight: scale(5),
  },
  statusText: {
    fontSize: fontSize(12),
    color: '#666',
  },
  deleteButton: {
    backgroundColor: '#FF3B30',
    borderRadius: scale(15),
    width: scale(30),
    height: scale(30),
    justifyContent: 'center',
    alignItems: 'center',
  },
  deleteButtonText: {
    color: '#fff',
    fontSize: fontSize(14),
    fontWeight: 'bold',
  },
  emptyState: {
    padding: scale(30),
    alignItems: 'center',
  },
  emptyStateText: {
    fontSize: fontSize(16),
    color: '#666',
    textAlign: 'center',
    marginBottom: scale(5),
  },
  emptyStateSubtext: {
    fontSize: fontSize(14),
    color: '#888',
    textAlign: 'center',
    lineHeight: scale(20),
  },
  // Modal Styles
  modalContainer: {
    flex: 1,
    backgroundColor: '#fff',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: scale(20),
    paddingVertical: scale(15),
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  modalCancelButton: {
    padding: scale(5),
  },
  modalCancelText: {
    fontSize: fontSize(16),
    color: '#007AFF',
  },
  modalTitle: {
    fontSize: fontSize(18),
    fontWeight: '600',
    color: '#333',
  },
  modalSaveButton: {
    padding: scale(5),
  },
  modalSaveText: {
    fontSize: fontSize(16),
    color: '#007AFF',
    fontWeight: '600',
  },
  modalContent: {
    flex: 1,
    padding: scale(20),
  },
  modalDate: {
    fontSize: fontSize(16),
    color: '#666',
    marginBottom: scale(20),
    textAlign: 'center',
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
  timeInput: {
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: scale(8),
    paddingHorizontal: scale(15),
    paddingVertical: scale(12),
    fontSize: fontSize(16),
    backgroundColor: '#fff',
    textAlign: 'center',
  },
  durationInfo: {
    backgroundColor: '#f8f9fa',
    borderRadius: scale(8),
    padding: scale(15),
    alignItems: 'center',
  },
  durationText: {
    fontSize: fontSize(14),
    color: '#666',
  },
}); 