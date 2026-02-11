import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { RouteProp, useRoute, useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import Icon from 'react-native-vector-icons/Ionicons';
import { RootStackParamList } from '../types/navigation';
import { CustomerBookingService, BookingBusiness } from '../services/customerBookingService';
import { useAuthStore } from '../stores/authStore';
import { styles } from './BookingFormScreen.styles';
import { theme } from '../theme';

type BookingFormScreenRouteProp = RouteProp<RootStackParamList, 'BookingForm'>;
type BookingFormScreenNavigationProp = StackNavigationProp<RootStackParamList, 'BookingForm'>;

interface BookingFormScreenProps {}

const BookingFormScreen: React.FC<BookingFormScreenProps> = () => {
  const route = useRoute<BookingFormScreenRouteProp>();
  const navigation = useNavigation<BookingFormScreenNavigationProp>();
  const { businessId, selectedSlot } = route.params;
  const { user } = useAuthStore();

  const [business, setBusiness] = useState<BookingBusiness | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form fields
  const [customerName, setCustomerName] = useState(user?.firstName + ' ' + user?.lastName || '');
  const [customerEmail, setCustomerEmail] = useState(user?.email || '');
  const [customerPhone, setCustomerPhone] = useState('');
  const [partySize, setPartySize] = useState('1');
  const [specialRequests, setSpecialRequests] = useState('');

  // Business-specific fields
  const [selectedService, setSelectedService] = useState('');
  const [participants, setParticipants] = useState('1');
  const [dietaryRestrictions, setDietaryRestrictions] = useState('');
  const [amenities, setAmenities] = useState<string[]>([]);

  useEffect(() => {
    loadBusinessDetails();
  }, [businessId]);

  const loadBusinessDetails = async () => {
    try {
      setIsLoading(true);
      
      // Get business details from the discovery service
      const response = await CustomerBookingService.discoverBookingBusinesses();
      if (response.success && response.data) {
        const foundBusiness = response.data.find(b => b.businessId === businessId);
        if (foundBusiness) {
          setBusiness(foundBusiness);
          
          // Set default values based on business type
          if (foundBusiness.bookingType === 'class-and-training') {
            setParticipants('1');
          } else if (foundBusiness.bookingType === 'table-reservations') {
            setPartySize('2');
          }
        } else {
          Alert.alert('Error', 'Business not found');
          navigation.goBack();
        }
      }
    } catch (error) {
      console.error('Error loading business details:', error);
      Alert.alert('Error', 'Failed to load business details');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async () => {
    if (!business || !selectedSlot) return;

    // Validation
    if (!customerName.trim()) {
      Alert.alert('Error', 'Please enter your name');
      return;
    }
    if (!customerEmail.trim()) {
      Alert.alert('Error', 'Please enter your email');
      return;
    }

    // Business-specific validation
    if (business.bookingType === 'individual-appointments' && !selectedService.trim()) {
      Alert.alert('Error', 'Please select a service');
      return;
    }

    try {
      setIsSubmitting(true);

             // Prepare booking details
       const bookingDetails = {
         businessId: business.businessId,
         businessName: business.businessName,
         date: selectedSlot.date,
         startTime: selectedSlot.startTime,
         endTime: selectedSlot.endTime,
         price: selectedSlot.price || undefined,
        customerDetails: {
          name: customerName.trim(),
          email: customerEmail.trim(),
          phone: customerPhone.trim() || undefined,
          partySize: business.bookingType === 'table-reservations' ? parseInt(partySize) : undefined,
          participants: business.bookingType === 'class-and-training' ? parseInt(participants) : undefined,
          selectedService: business.bookingType === 'individual-appointments' ? selectedService : undefined,
          specialRequests: specialRequests.trim() || undefined,
          dietaryRestrictions: business.bookingType === 'table-reservations' && dietaryRestrictions.trim() ? dietaryRestrictions.trim() : undefined,
          amenities: business.bookingType === 'resource-reservation' && amenities.length > 0 ? amenities : undefined,
        },
      };

             // Navigate to confirmation screen
       (navigation as any).navigate('BookingConfirmation', { bookingDetails });

    } catch (error) {
      console.error('Error preparing booking:', error);
      Alert.alert('Error', 'Failed to prepare booking details');
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleAmenity = (amenity: string) => {
    setAmenities(prev => 
      prev.includes(amenity) 
        ? prev.filter(a => a !== amenity)
        : [...prev, amenity]
    );
  };

  const getServicesForSalon = () => {
    return [
      'Haircut & Style',
      'Hair Color',
      'Highlights',
      'Perm/Relaxer',
      'Facial Treatment',
      'Manicure',
      'Pedicure',
      'Eyebrow Shaping',
    ];
  };

  const getAmenitiesForCoworking = () => {
    return [
      'Projector',
      'Whiteboard',
      'Video Conferencing',
      'Catering',
      'Audio System',
      'Flipchart',
    ];
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={theme.primary.main} />
        <Text style={styles.loadingText}>Loading booking form...</Text>
      </View>
    );
  }

  if (!business || !selectedSlot) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Booking information not found</Text>
        <TouchableOpacity style={styles.retryButton} onPress={() => navigation.goBack()}>
          <Text style={styles.retryButtonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView 
      style={styles.container} 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView style={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        {/* Booking Summary */}
        <View style={styles.summaryCard}>
          <View style={styles.summaryHeader}>
            <Icon name="calendar" size={20} color={theme.primary.main} style={styles.summaryIcon} />
            <Text style={styles.summaryTitle}>Booking Summary</Text>
          </View>
          <Text style={styles.businessName}>{business.businessName}</Text>
          <View style={styles.dateTimeRow}>
            <Icon name="calendar-outline" size={16} color={theme.text.secondary} style={styles.detailIcon} />
            <Text style={styles.bookingDateTime}>
              {new Date(selectedSlot.date).toLocaleDateString('en-US', { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })}
            </Text>
          </View>
          <View style={styles.dateTimeRow}>
            <Icon name="time-outline" size={16} color={theme.text.secondary} style={styles.detailIcon} />
            <Text style={styles.bookingTime}>
              {selectedSlot.startTime} - {selectedSlot.endTime}
            </Text>
          </View>
          {selectedSlot.price && selectedSlot.price > 0 && (
            <View style={styles.dateTimeRow}>
              <Icon name="pricetag-outline" size={16} color={theme.success.main} style={styles.detailIcon} />
              <Text style={styles.bookingPrice}>${selectedSlot.price}</Text>
            </View>
          )}
        </View>

        {/* Customer Information */}
        <View style={styles.formSection}>
          <View style={styles.sectionHeader}>
            <Icon name="person" size={20} color={theme.primary.main} style={styles.sectionIcon} />
            <Text style={styles.sectionTitle}>Your Information</Text>
          </View>
          
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Full Name *</Text>
            <TextInput
              style={styles.textInput}
              value={customerName}
              onChangeText={setCustomerName}
              placeholder="Enter your full name"
              autoCapitalize="words"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Email Address *</Text>
            <TextInput
              style={styles.textInput}
              value={customerEmail}
              onChangeText={setCustomerEmail}
              placeholder="Enter your email"
              keyboardType="email-address"
              autoCapitalize="none"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Phone Number</Text>
            <TextInput
              style={styles.textInput}
              value={customerPhone}
              onChangeText={setCustomerPhone}
              placeholder="Enter your phone number"
              keyboardType="phone-pad"
            />
          </View>
        </View>

        {/* Business-Specific Fields */}
        {business.bookingType === 'individual-appointments' && (
          <View style={styles.formSection}>
            <Text style={styles.sectionTitle}>Service Selection</Text>
            
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Select Service *</Text>
              <View style={styles.serviceGrid}>
                {getServicesForSalon().map((service) => (
                  <TouchableOpacity
                    key={service}
                    style={[
                      styles.serviceOption,
                      selectedService === service && styles.selectedServiceOption,
                    ]}
                    onPress={() => setSelectedService(service)}
                  >
                    <Text
                      style={[
                        styles.serviceOptionText,
                        selectedService === service && styles.selectedServiceOptionText,
                      ]}
                    >
                      {service}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </View>
        )}

        {business.bookingType === 'class-and-training' && (
          <View style={styles.formSection}>
            <Text style={styles.sectionTitle}>Class Details</Text>
            
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Number of Participants</Text>
              <TextInput
                style={styles.textInput}
                value={participants}
                onChangeText={setParticipants}
                placeholder="1"
                keyboardType="numeric"
              />
            </View>
          </View>
        )}

        {business.bookingType === 'table-reservations' && (
          <View style={styles.formSection}>
            <Text style={styles.sectionTitle}>Reservation Details</Text>
            
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Party Size</Text>
              <TextInput
                style={styles.textInput}
                value={partySize}
                onChangeText={setPartySize}
                placeholder="2"
                keyboardType="numeric"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Dietary Restrictions</Text>
              <TextInput
                style={styles.textInput}
                value={dietaryRestrictions}
                onChangeText={setDietaryRestrictions}
                placeholder="e.g., Vegetarian, Gluten-free, Allergies"
                multiline
              />
            </View>
          </View>
        )}

        {business.bookingType === 'resource-reservation' && (
          <View style={styles.formSection}>
            <Text style={styles.sectionTitle}>Meeting Room Setup</Text>
            
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Required Amenities</Text>
              <View style={styles.amenitiesGrid}>
                {getAmenitiesForCoworking().map((amenity) => (
                  <TouchableOpacity
                    key={amenity}
                    style={[
                      styles.amenityOption,
                      amenities.includes(amenity) && styles.selectedAmenityOption,
                    ]}
                    onPress={() => toggleAmenity(amenity)}
                  >
                    <Text
                      style={[
                        styles.amenityOptionText,
                        amenities.includes(amenity) && styles.selectedAmenityOptionText,
                      ]}
                    >
                      {amenity}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </View>
        )}

        {/* Special Requests */}
        <View style={styles.formSection}>
          <Text style={styles.sectionTitle}>Special Requests</Text>
          
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Additional Notes (Optional)</Text>
            <TextInput
              style={[styles.textInput, styles.multilineInput]}
              value={specialRequests}
              onChangeText={setSpecialRequests}
              placeholder="Any special requests or notes..."
              multiline
              numberOfLines={3}
            />
          </View>
        </View>

        {/* Submit Button */}
        <View style={styles.submitSection}>
          <TouchableOpacity
            style={[styles.submitButton, isSubmitting && styles.submitButtonDisabled]}
            onPress={handleSubmit}
            disabled={isSubmitting}
          >
            <Text style={styles.submitButtonText}>
              {isSubmitting ? 'Preparing...' : 'Continue to Confirmation'}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default BookingFormScreen; 