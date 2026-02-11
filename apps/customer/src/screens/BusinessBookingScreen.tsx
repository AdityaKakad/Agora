import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  FlatList,
  RefreshControl,
} from 'react-native';
import { RouteProp, useRoute, useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import Icon from 'react-native-vector-icons/Ionicons';
import { RootStackParamList } from '../types/navigation';
import { CustomerBookingService, BookingBusiness, TimeSlot } from '../services/customerBookingService';
import { styles } from './BusinessBookingScreen.styles';
import { theme } from '../theme';

type BusinessBookingScreenRouteProp = RouteProp<RootStackParamList, 'BusinessBooking'>;
type BusinessBookingScreenNavigationProp = StackNavigationProp<RootStackParamList, 'BusinessBooking'>;

interface BusinessBookingScreenProps {}

const BusinessBookingScreen: React.FC<BusinessBookingScreenProps> = () => {
  const route = useRoute<BusinessBookingScreenRouteProp>();
  const navigation = useNavigation<BusinessBookingScreenNavigationProp>();
  const { businessId } = route.params;

  const [business, setBusiness] = useState<BookingBusiness | null>(null);
  const [availableSlots, setAvailableSlots] = useState<TimeSlot[]>([]);
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().substring(0, 10));
  const [selectedSlot, setSelectedSlot] = useState<TimeSlot | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isLoadingSlots, setIsLoadingSlots] = useState(false);

  useEffect(() => {
    loadBusinessDetails();
  }, [businessId]);

  useEffect(() => {
    if (business) {
      loadAvailableSlots();
    }
  }, [selectedDate, business]);

  const loadBusinessDetails = async () => {
    try {
      setIsLoading(true);
      
      // Get business details from the discovery service
      const response = await CustomerBookingService.discoverBookingBusinesses();
      if (response.success && response.data) {
        const foundBusiness = response.data.find(b => b.businessId === businessId);
        if (foundBusiness) {
          setBusiness(foundBusiness);
        } else {
          Alert.alert('Error', 'Business not found');
          navigation.goBack();
        }
      } else {
        Alert.alert('Error', response.message || 'Failed to load business details');
      }
    } catch (error) {
      console.error('Error loading business details:', error);
      Alert.alert('Error', 'Failed to load business details');
    } finally {
      setIsLoading(false);
    }
  };

  const loadAvailableSlots = async () => {
    if (!business) return;
    
    try {
      setIsLoadingSlots(true);
      
      // Mock implementation - in production this would call the API
      console.log('🕐 Mock: Loading available slots for:', business.businessName, 'on', selectedDate);
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Generate mock time slots based on business type
      const mockSlots: TimeSlot[] = generateMockSlotsForBusiness(business, selectedDate);
      setAvailableSlots(mockSlots);
      
    } catch (error) {
      console.error('Error loading available slots:', error);
      Alert.alert('Error', 'Failed to load available time slots');
    } finally {
      setIsLoadingSlots(false);
    }
  };

  const generateMockSlotsForBusiness = (business: BookingBusiness, date: string): TimeSlot[] => {
    const slots: TimeSlot[] = [];
    const today = new Date().toISOString().substring(0, 10);
    const isToday = date === today;
    const currentHour = new Date().getHours();
    
    switch (business.bookingType) {
      case 'individual-appointments': // Hair salon
        for (let hour = 9; hour <= 17; hour++) {
          if (isToday && hour <= currentHour + 1) continue; // Skip past slots
          const isAvailable = Math.random() > 0.4; // 60% availability
          if (isAvailable) {
                       slots.push({
             startTime: `${hour.toString().padStart(2, '0')}:00`,
             endTime: `${(hour + 1).toString().padStart(2, '0')}:00`,
             available: true,
             price: 45 + Math.floor(Math.random() * 30), // $45-75
             capacity: 1,
             bookedCount: 0,
           });
          }
        }
        break;
        
      case 'class-and-training': // Gym
        const classTimes = ['06:00', '08:00', '10:00', '12:00', '14:00', '16:00', '18:00', '20:00'];
                 classTimes.forEach(time => {
           const timeParts = time.split(':');
           const hour = parseInt(timeParts[0] || '0');
           if (isToday && hour <= currentHour + 1) return;
           
           const isAvailable = Math.random() > 0.3; // 70% availability
           if (isAvailable) {
             const endHour = hour + 1;
             slots.push({
               startTime: time,
               endTime: `${endHour.toString().padStart(2, '0')}:00`,
               available: true,
               price: 25,
               capacity: 12,
               bookedCount: Math.floor(Math.random() * 8), // Random booking count
               className: 'Cardio Blast',
             });
           }
         });
        break;
        
      case 'table-reservations': // Restaurant
        const mealTimes = ['17:00', '17:30', '18:00', '18:30', '19:00', '19:30', '20:00', '20:30', '21:00'];
                 mealTimes.forEach(time => {
           const timeParts = time.split(':');
           const hour = parseInt(timeParts[0] || '0');
           if (isToday && hour <= currentHour + 1) return;
           
           const isAvailable = Math.random() > 0.6; // 40% availability (restaurants book up fast)
           if (isAvailable) {
             const startHour = parseInt(timeParts[0] || '0');
             const startMin = parseInt(timeParts[1] || '0');
             const endHour = startMin >= 30 ? startHour + 2 : startHour + 1;
             const endMin = startMin >= 30 ? startMin - 30 : startMin + 30;
             
             slots.push({
               startTime: time,
               endTime: `${endHour.toString().padStart(2, '0')}:${endMin.toString().padStart(2, '0')}`,
               available: true,
               price: 0, // No booking fee for restaurants
               capacity: 4,
               bookedCount: 0,
               tableType: 'Standard Table',
             });
           }
         });
        break;
        
      case 'resource-reservation': // Co-working space
        for (let hour = 8; hour <= 18; hour++) {
          if (isToday && hour <= currentHour + 1) continue;
          const isAvailable = Math.random() > 0.2; // 80% availability
          if (isAvailable) {
                       slots.push({
             startTime: `${hour.toString().padStart(2, '0')}:00`,
             endTime: `${(hour + 2).toString().padStart(2, '0')}:00`, // 2-hour slots
             available: true,
             price: 30,
             capacity: 6,
             bookedCount: Math.floor(Math.random() * 3),
             resourceType: 'Meeting Room',
           });
          }
        }
        break;
    }
    
    return slots.sort((a, b) => a.startTime.localeCompare(b.startTime));
  };

  const handleSlotSelect = (slot: TimeSlot) => {
    setSelectedSlot(slot);
  };

  const handleBookNow = () => {
    if (!selectedSlot || !business) {
      Alert.alert('Please select a time slot');
      return;
    }

         navigation.navigate('BookingForm', {
       businessId: business.businessId,
                selectedSlot: {
           date: selectedDate,
           startTime: selectedSlot.startTime,
           endTime: selectedSlot.endTime,
           price: selectedSlot.price || undefined,
         },
     });
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await Promise.all([loadBusinessDetails(), loadAvailableSlots()]);
    setIsRefreshing(false);
  };

  const getNextDates = (count: number = 7) => {
    const dates = [];
    for (let i = 0; i < count; i++) {
      const date = new Date();
      date.setDate(date.getDate() + i);
      dates.push({
        value: date.toISOString().substring(0, 10),
        label: i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }),
      });
    }
    return dates;
  };

     const renderTimeSlot = ({ item: slot }: { item: TimeSlot }) => {
     const isSelected = selectedSlot?.startTime === slot.startTime;
     const occupancyText = (slot.capacity && slot.bookedCount !== undefined) ? `${slot.bookedCount}/${slot.capacity}` : '';
    
    return (
      <TouchableOpacity
        style={[styles.timeSlot, isSelected && styles.selectedTimeSlot]}
        onPress={() => handleSlotSelect(slot)}
      >
        <View style={styles.timeSlotHeader}>
          <Text style={[styles.timeSlotTime, isSelected && styles.selectedTimeSlotText]}>
            {CustomerBookingService.formatTimeSlot(slot.startTime, slot.endTime)}
          </Text>
          {slot.price && slot.price > 0 && (
            <Text style={[styles.timeSlotPrice, isSelected && styles.selectedTimeSlotText]}>
              ${slot.price}
            </Text>
          )}
        </View>
        
        {slot.className && (
          <Text style={[styles.timeSlotClass, isSelected && styles.selectedTimeSlotText]}>
            {slot.className}
          </Text>
        )}
        
        {slot.resourceType && (
          <Text style={[styles.timeSlotResource, isSelected && styles.selectedTimeSlotText]}>
            {slot.resourceType}
          </Text>
        )}
        
        {slot.tableType && (
          <Text style={[styles.timeSlotTable, isSelected && styles.selectedTimeSlotText]}>
            {slot.tableType}
          </Text>
        )}
        
        {occupancyText && (
          <Text style={[styles.timeSlotOccupancy, isSelected && styles.selectedTimeSlotText]}>
            {occupancyText} spots
          </Text>
        )}
      </TouchableOpacity>
    );
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={theme.primary.main} />
        <Text style={styles.loadingText}>Loading business details...</Text>
      </View>
    );
  }

  if (!business) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Business not found</Text>
        <TouchableOpacity style={styles.retryButton} onPress={loadBusinessDetails}>
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} />}
    >
      {/* Business Header */}
      <View style={styles.businessHeader}>
        <Text style={styles.businessName}>{business.businessName}</Text>
        <Text style={styles.businessCategory}>{business.category}</Text>
        <Text style={styles.businessDescription}>{business.description}</Text>
        
        <View style={styles.businessDetails}>
          <Text style={styles.businessAddress}>{business.address}</Text>
          <Text style={styles.businessPhone}>{business.phone}</Text>
          {business.rating && (
            <View style={styles.ratingContainer}>
              <Icon name="star" size={16} color={theme.warning.main} style={styles.ratingIcon} />
              <Text style={styles.ratingText}>{business.rating}/5</Text>
            </View>
          )}
        </View>
      </View>

      {/* Date Selection */}
      <View style={styles.dateSection}>
        <Text style={styles.sectionTitle}>Select Date</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.dateScroll}>
          {getNextDates().map((dateOption) => (
            <TouchableOpacity
              key={dateOption.value}
              style={[
                styles.dateOption,
                selectedDate === dateOption.value && styles.selectedDateOption,
              ]}
              onPress={() => setSelectedDate(dateOption.value)}
            >
              <Text
                style={[
                  styles.dateOptionText,
                  selectedDate === dateOption.value && styles.selectedDateOptionText,
                ]}
              >
                {dateOption.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Available Time Slots */}
      <View style={styles.timeSlotsSection}>
        <Text style={styles.sectionTitle}>Available Time Slots</Text>
        {isLoadingSlots ? (
          <View style={styles.loadingSlots}>
            <ActivityIndicator size="small" color={theme.primary.main} />
            <Text style={styles.loadingSlotsText}>Loading available slots...</Text>
          </View>
        ) : availableSlots.length > 0 ? (
          <FlatList
            data={availableSlots}
            renderItem={renderTimeSlot}
            keyExtractor={(item) => `${selectedDate}-${item.startTime}`}
            numColumns={2}
            scrollEnabled={false}
            contentContainerStyle={styles.timeSlotsGrid}
          />
        ) : (
          <View style={styles.noSlotsContainer}>
            <Text style={styles.noSlotsText}>No available slots for this date</Text>
            <Text style={styles.noSlotsSubtext}>Try selecting a different date</Text>
          </View>
        )}
      </View>

      {/* Book Now Button */}
      {selectedSlot && (
        <View style={styles.bookingActions}>
          <TouchableOpacity style={styles.bookNowButton} onPress={handleBookNow}>
            <Text style={styles.bookNowButtonText}>
              Book {CustomerBookingService.formatTimeSlot(selectedSlot.startTime, selectedSlot.endTime)}
              {selectedSlot.price && selectedSlot.price > 0 && ` - $${selectedSlot.price}`}
            </Text>
          </TouchableOpacity>
        </View>
      )}
    </ScrollView>
  );
};

export default BusinessBookingScreen; 