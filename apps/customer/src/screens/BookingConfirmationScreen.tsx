import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { RouteProp, useRoute, useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import Icon from 'react-native-vector-icons/Ionicons';
import { RootStackParamList } from '../types/navigation';
import { CustomerBookingService } from '../services/customerBookingService';
import { styles } from './BookingConfirmationScreen.styles';
import { theme } from '../theme';

type BookingConfirmationScreenRouteProp = RouteProp<RootStackParamList, 'BookingConfirmation'>;
type BookingConfirmationScreenNavigationProp = StackNavigationProp<RootStackParamList, 'BookingConfirmation'>;

interface BookingConfirmationScreenProps {}

const BookingConfirmationScreen: React.FC<BookingConfirmationScreenProps> = () => {
  const route = useRoute<BookingConfirmationScreenRouteProp>();
  const navigation = useNavigation<BookingConfirmationScreenNavigationProp>();
  const { bookingDetails } = route.params;

  const [isConfirming, setIsConfirming] = useState(false);

  const handleConfirmBooking = async () => {
    try {
      setIsConfirming(true);

      // Create the booking using the service
      const bookingFormData = {
        businessId: bookingDetails.businessId,
        businessName: bookingDetails.businessName,
        date: bookingDetails.date,
        startTime: bookingDetails.startTime,
        endTime: bookingDetails.endTime,
        customerName: bookingDetails.customerDetails.name,
        customerEmail: bookingDetails.customerDetails.email,
        customerPhone: bookingDetails.customerDetails.phone,
        partySize: bookingDetails.customerDetails.partySize,
        participants: bookingDetails.customerDetails.participants,
        selectedService: bookingDetails.customerDetails.selectedService,
        specialRequests: bookingDetails.customerDetails.specialRequests,
        dietaryRestrictions: bookingDetails.customerDetails.dietaryRestrictions,
        amenities: bookingDetails.customerDetails.amenities,
        price: bookingDetails.price,
      };

      const response = await CustomerBookingService.createBooking(bookingFormData);
      
      if (!response.success) {
        throw new Error(response.message);
      }

      // Show success message
      Alert.alert(
        'Booking Confirmed!',
        `Your appointment at ${bookingDetails.businessName} has been confirmed for ${new Date(bookingDetails.date).toLocaleDateString()} at ${bookingDetails.startTime}.`,
        [
          {
            text: 'View My Bookings',
            onPress: () => {
              // Navigate to main tabs and switch to bookings
              navigation.reset({
                index: 0,
                routes: [{ name: 'Main' }],
              });
              // Use timeout to ensure navigation is complete before switching tabs
              setTimeout(() => {
                (navigation as any).navigate('Main', { 
                  screen: 'Bookings' 
                });
              }, 100);
            },
          },
          {
            text: 'Go Home',
            onPress: () => {
              navigation.reset({
                index: 0,
                routes: [{ name: 'Main' }],
              });
            },
            style: 'cancel',
          },
        ]
      );

    } catch (error) {
      console.error('Error confirming booking:', error);
      Alert.alert('Error', 'Failed to confirm booking. Please try again.');
    } finally {
      setIsConfirming(false);
    }
  };

  const renderCustomerInfo = () => (
    <View style={styles.sectionCard}>
      <Text style={styles.sectionTitle}>Customer Information</Text>
      <View style={styles.infoRow}>
        <Text style={styles.infoLabel}>Name:</Text>
        <Text style={styles.infoValue}>{bookingDetails.customerDetails.name}</Text>
      </View>
      <View style={styles.infoRow}>
        <Text style={styles.infoLabel}>Email:</Text>
        <Text style={styles.infoValue}>{bookingDetails.customerDetails.email}</Text>
      </View>
      {bookingDetails.customerDetails.phone && (
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Phone:</Text>
          <Text style={styles.infoValue}>{bookingDetails.customerDetails.phone}</Text>
        </View>
      )}
    </View>
  );

  const renderBookingSpecificInfo = () => {
    const { customerDetails } = bookingDetails;
    
    return (
      <View style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>Booking Details</Text>
        
        {customerDetails.selectedService && (
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Service:</Text>
            <Text style={styles.infoValue}>{customerDetails.selectedService}</Text>
          </View>
        )}
        
        {customerDetails.participants && (
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Participants:</Text>
            <Text style={styles.infoValue}>{customerDetails.participants}</Text>
          </View>
        )}
        
        {customerDetails.partySize && (
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Party Size:</Text>
            <Text style={styles.infoValue}>{customerDetails.partySize}</Text>
          </View>
        )}
        
        {customerDetails.dietaryRestrictions && (
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Dietary Restrictions:</Text>
            <Text style={styles.infoValue}>{customerDetails.dietaryRestrictions}</Text>
          </View>
        )}
        
        {customerDetails.amenities && customerDetails.amenities.length > 0 && (
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Amenities:</Text>
            <Text style={styles.infoValue}>{customerDetails.amenities.join(', ')}</Text>
          </View>
        )}
        
        {customerDetails.specialRequests && (
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Special Requests:</Text>
            <Text style={styles.infoValue}>{customerDetails.specialRequests}</Text>
          </View>
        )}
      </View>
    );
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Confirm Your Booking</Text>
        <Text style={styles.headerSubtitle}>Please review your appointment details</Text>
      </View>

      {/* Business & Appointment Info */}
      <View style={styles.appointmentCard}>
        <Text style={styles.businessName}>{bookingDetails.businessName}</Text>
        <Text style={styles.appointmentDate}>
          {new Date(bookingDetails.date).toLocaleDateString('en-US', { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
          })}
        </Text>
        <Text style={styles.appointmentTime}>
          {bookingDetails.startTime} - {bookingDetails.endTime}
        </Text>
        {bookingDetails.price && bookingDetails.price > 0 && (
          <View style={styles.priceContainer}>
            <Text style={styles.priceLabel}>Total Amount:</Text>
            <Text style={styles.priceValue}>${bookingDetails.price}</Text>
          </View>
        )}
      </View>

      {/* Customer Information */}
      {renderCustomerInfo()}

      {/* Booking-Specific Information */}
      {renderBookingSpecificInfo()}

      {/* Important Notice */}
      <View style={styles.noticeCard}>
        <View style={styles.noticeTitleRow}>
          <Icon name="information-circle" size={20} color={theme.warning.main} style={styles.noticeIcon} />
          <Text style={styles.noticeTitle}>Important Notes</Text>
        </View>
        <Text style={styles.noticeText}>
          • Please arrive 5-10 minutes early{'\n'}
          • Bring a valid ID for verification{'\n'}
          • You'll receive a confirmation email shortly{'\n'}
          • Cancellations must be made 24 hours in advance
        </Text>
      </View>

      {/* Action Buttons */}
      <View style={styles.actionButtons}>
        <TouchableOpacity
          style={styles.editButton}
          onPress={() => navigation.goBack()}
          disabled={isConfirming}
        >
          <Text style={styles.editButtonText}>Edit Details</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.confirmButton, isConfirming && styles.confirmButtonDisabled]}
          onPress={handleConfirmBooking}
          disabled={isConfirming}
        >
          {isConfirming ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="small" color={theme.text.inverse} />
              <Text style={styles.confirmButtonText}>Confirming...</Text>
            </View>
          ) : (
            <Text style={styles.confirmButtonText}>Confirm Booking</Text>
          )}
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

export default BookingConfirmationScreen; 