import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Linking,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import { useAuthStore } from '../stores/authStore';
import { BookingService, Booking } from '../services/bookingService';
import { scale, getFontSize as fontSize } from '../utils/responsive';
import { theme, typography, spacing, borderRadius, shadows, components, iconSizes } from '../theme';

interface BookingDetailsScreenProps {
  navigation: any;
  route: {
    params: {
      bookingId: string;
    };
  };
}

export const BookingDetailsScreen: React.FC<BookingDetailsScreenProps> = ({ navigation, route }) => {
  const { user } = useAuthStore();
  const { bookingId } = route.params;
  const [booking, setBooking] = useState<Booking | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);

  /**
   * Load booking details
   */
  const loadBookingDetails = async () => {
    if (!user?.businessId) return;

    setIsLoading(true);
    try {
      // Since we don't have a getBookingById endpoint, we'll get all bookings and filter
      const response = await BookingService.getBusinessBookings(user.businessId, {});
      
      if (response.success && response.data) {
        const foundBooking = response.data.find(b => b.bookingId === bookingId);
        if (foundBooking) {
          setBooking(foundBooking);
        } else {
          Alert.alert('Error', 'Booking not found');
          navigation.goBack();
        }
      }
    } catch (error) {
      console.error('Error loading booking details:', error);
      Alert.alert('Error', 'Failed to load booking details');
    }
    setIsLoading(false);
  };

  useEffect(() => {
    loadBookingDetails();
  }, [bookingId, user?.businessId]);

  /**
   * Handle booking status update
   */
  const handleStatusUpdate = async (newStatus: 'confirmed' | 'cancelled' | 'completed') => {
    if (!user?.businessId || !booking) return;

    Alert.alert(
      `${newStatus.charAt(0).toUpperCase() + newStatus.slice(1)} Booking`,
      `Are you sure you want to mark this booking as ${newStatus}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Confirm',
          onPress: async () => {
            setIsUpdating(true);
            try {
              const response = await BookingService.updateBookingStatus(
                user.businessId!,
                booking.bookingId,
                newStatus
              );

              if (response.success) {
                setBooking(prev => prev ? { ...prev, status: newStatus } : null);
                Alert.alert('Success', `Booking ${newStatus} successfully`);
              } else {
                Alert.alert('Error', response.message || `Failed to ${newStatus} booking`);
              }
            } catch (error) {
              console.error('Error updating booking status:', error);
              Alert.alert('Error', `Failed to ${newStatus} booking`);
            }
            setIsUpdating(false);
          },
        },
      ]
    );
  };

  /**
   * Handle customer contact
   */
  const handleContact = (method: 'call' | 'email') => {
    if (!booking) return;

    if (method === 'call' && booking.customerPhone) {
      Linking.openURL(`tel:${booking.customerPhone}`);
    } else if (method === 'email' && booking.customerEmail) {
      Linking.openURL(`mailto:${booking.customerEmail}`);
    }
  };

  /**
   * Get status color
   */
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed': return '#4CAF50';
      case 'pending': return '#FF9800';
      case 'cancelled': return '#F44336';
      case 'completed': return '#2196F3';
      default: return '#9E9E9E';
    }
  };

  /**
   * Get status text color
   */
  const getStatusTextColor = (status: string) => {
    switch (status) {
      case 'pending': return '#E65100';
      default: return '#FFFFFF';
    }
  };

  /**
   * Format date display
   */
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const today = new Date();
    const tomorrow = new Date(today.getTime() + 24 * 60 * 60 * 1000);

    if (dateString === today.toISOString().split('T')[0]) {
      return 'Today';
    } else if (dateString === tomorrow.toISOString().split('T')[0]) {
      return 'Tomorrow';
    } else {
      return date.toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });
    }
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#007AFF" />
          <Text style={styles.loadingText}>Loading booking details...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!booking) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Booking not found</Text>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.backButtonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const isToday = booking.date === new Date().toISOString().split('T')[0];
  const isPending = booking.status === 'pending';
  const isConfirmed = booking.status === 'confirmed';
  const isCancelled = booking.status === 'cancelled';
  const isCompleted = booking.status === 'completed';

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.headerBackButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.headerBackText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Booking Details</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView style={styles.scrollView}>
        {/* Booking Overview Card */}
        <View style={styles.overviewCard}>
          <View style={styles.overviewHeader}>
            <Text style={styles.overviewTitle}>Appointment Overview</Text>
            <View style={[styles.statusBadge, { backgroundColor: getStatusColor(booking.status) }]}>
              <Text style={[styles.statusText, { color: getStatusTextColor(booking.status) }]}>
                {booking.status.toUpperCase()}
              </Text>
            </View>
          </View>

          <View style={styles.timeInfo}>
            <Text style={styles.dateText}>{formatDate(booking.date)}</Text>
            <Text style={styles.timeText}>
              {booking.startTime} - {booking.endTime}
            </Text>
            {isToday && <Text style={styles.todayBadge}>TODAY</Text>}
          </View>

          {booking.bookingData && (
            <View style={styles.bookingMeta}>
              {booking.bookingData.participants && (
                <Text style={styles.metaText}>👥 {booking.bookingData.participants} participants</Text>
              )}
              {booking.bookingData.specialRequests && (
                <Text style={styles.metaText}>📝 {booking.bookingData.specialRequests}</Text>
              )}
            </View>
          )}
        </View>

        {/* Customer Information Card */}
        <View style={styles.customerCard}>
          <Text style={styles.cardTitle}>Customer Information</Text>
          
          <View style={styles.customerInfo}>
            <Text style={styles.customerName}>{booking.customerName}</Text>
            <Text style={styles.customerEmail}>{booking.customerEmail}</Text>
            {booking.customerPhone && (
              <Text style={styles.customerPhone}>{booking.customerPhone}</Text>
            )}
          </View>

          {/* Contact Actions */}
          <View style={styles.contactActions}>
            {booking.customerPhone && (
              <TouchableOpacity
                style={styles.contactButton}
                onPress={() => handleContact('call')}
              >
                <Text style={styles.contactButtonText}>📞 Call</Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity
              style={styles.contactButton}
              onPress={() => handleContact('email')}
            >
              <Text style={styles.contactButtonText}>✉️ Email</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Booking Actions Card */}
        {!isCancelled && !isCompleted && (
          <View style={styles.actionsCard}>
            <Text style={styles.cardTitle}>Actions</Text>
            
            <View style={styles.actionButtons}>
              {isPending && (
                <TouchableOpacity
                  style={[styles.actionButton, styles.confirmAction]}
                  onPress={() => handleStatusUpdate('confirmed')}
                  disabled={isUpdating}
                >
                  {isUpdating ? (
                    <ActivityIndicator size="small" color="#FFF" />
                  ) : (
                    <Text style={styles.actionButtonText}>✓ Confirm Booking</Text>
                  )}
                </TouchableOpacity>
              )}

              {(isPending || isConfirmed) && (
                <TouchableOpacity
                  style={[styles.actionButton, styles.cancelAction]}
                  onPress={() => handleStatusUpdate('cancelled')}
                  disabled={isUpdating}
                >
                  <Text style={styles.actionButtonText}>✕ Cancel Booking</Text>
                </TouchableOpacity>
              )}

              {isConfirmed && isToday && (
                <TouchableOpacity
                  style={[styles.actionButton, styles.completeAction]}
                  onPress={() => handleStatusUpdate('completed')}
                  disabled={isUpdating}
                >
                  <Text style={styles.actionButtonText}>✓ Mark Complete</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        )}

        {/* Booking History/Notes */}
        <View style={styles.historyCard}>
          <Text style={styles.cardTitle}>Booking Information</Text>
          
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Booking ID:</Text>
            <Text style={styles.infoValue}>{booking.bookingId}</Text>
          </View>
          
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Created:</Text>
            <Text style={styles.infoValue}>
              {new Date(booking.createdAt).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              })}
            </Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Last Updated:</Text>
            <Text style={styles.infoValue}>
              {new Date(booking.updatedAt).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              })}
            </Text>
          </View>
        </View>
      </ScrollView>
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
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
  },
  errorText: {
    ...typography.h4,
    color: theme.text.secondary,
    marginBottom: spacing.xl,
    textAlign: 'center',
  },
  backButton: {
    ...components.button.primary,
    backgroundColor: theme.primary.main,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
  },
  backButtonText: {
    ...typography.button,
    color: theme.text.inverse,
  },
  scrollView: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.xl,
    backgroundColor: theme.background.primary,
    borderBottomWidth: 1,
    borderBottomColor: theme.neutral[200],
    ...shadows.sm,
  },
  headerBackButton: {
    padding: spacing.xs,
  },
  headerBackText: {
    ...typography.body1,
    color: theme.primary.main,
  },
  headerTitle: {
    ...typography.h4,
    color: theme.text.primary,
  },
  headerSpacer: {
    width: 50,
  },

  // Cards
  overviewCard: {
    ...components.card,
    backgroundColor: theme.background.primary,
    margin: spacing.xl,
    borderRadius: borderRadius.lg,
    padding: spacing.xl,
    ...shadows.sm,
  },
  customerCard: {
    ...components.card,
    backgroundColor: theme.background.primary,
    marginHorizontal: spacing.xl,
    marginBottom: spacing.xl,
    borderRadius: borderRadius.lg,
    padding: spacing.xl,
    ...shadows.sm,
  },
  actionsCard: {
    ...components.card,
    backgroundColor: theme.background.primary,
    marginHorizontal: spacing.xl,
    marginBottom: spacing.xl,
    borderRadius: borderRadius.lg,
    padding: spacing.xl,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  historyCard: {
    backgroundColor: '#fff',
    marginHorizontal: scale(20),
    marginBottom: scale(20),
    borderRadius: scale(12),
    padding: scale(20),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardTitle: {
    fontSize: fontSize(18),
    fontWeight: '600',
    color: '#333',
    marginBottom: scale(15),
  },

  // Overview
  overviewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: scale(15),
  },
  overviewTitle: {
    fontSize: fontSize(18),
    fontWeight: '600',
    color: '#333',
  },
  statusBadge: {
    borderRadius: scale(8),
    paddingHorizontal: scale(12),
    paddingVertical: scale(6),
  },
  statusText: {
    fontSize: fontSize(12),
    fontWeight: 'bold',
  },
  timeInfo: {
    marginBottom: scale(15),
  },
  dateText: {
    fontSize: fontSize(20),
    fontWeight: '600',
    color: '#333',
    marginBottom: scale(5),
  },
  timeText: {
    fontSize: fontSize(18),
    color: '#666',
    marginBottom: scale(5),
  },
  todayBadge: {
    fontSize: fontSize(12),
    fontWeight: 'bold',
    color: '#007AFF',
    backgroundColor: '#E3F2FD',
    paddingHorizontal: scale(8),
    paddingVertical: scale(4),
    borderRadius: scale(4),
    alignSelf: 'flex-start',
  },
  bookingMeta: {
    gap: scale(8),
  },
  metaText: {
    fontSize: fontSize(14),
    color: '#666',
  },

  // Customer Info
  customerInfo: {
    marginBottom: scale(15),
  },
  customerName: {
    fontSize: fontSize(18),
    fontWeight: '600',
    color: '#333',
    marginBottom: scale(5),
  },
  customerEmail: {
    fontSize: fontSize(16),
    color: '#666',
    marginBottom: scale(5),
  },
  customerPhone: {
    fontSize: fontSize(16),
    color: '#666',
  },
  contactActions: {
    flexDirection: 'row',
    gap: scale(10),
  },
  contactButton: {
    flex: 1,
    backgroundColor: '#F8F9FA',
    borderRadius: scale(8),
    paddingVertical: scale(12),
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E9ECEF',
  },
  contactButtonText: {
    fontSize: fontSize(14),
    color: '#495057',
    fontWeight: '600',
  },

  // Actions
  actionButtons: {
    gap: scale(12),
  },
  actionButton: {
    borderRadius: scale(8),
    paddingVertical: scale(15),
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmAction: {
    backgroundColor: theme.success.main,
  },
  cancelAction: {
    backgroundColor: theme.error.main,
  },
  completeAction: {
    backgroundColor: theme.primary.main,
  },
  actionButtonText: {
    color: '#fff',
    fontSize: fontSize(16),
    fontWeight: '600',
  },

  // Info
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: scale(8),
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  infoLabel: {
    fontSize: fontSize(14),
    color: '#666',
    fontWeight: '500',
  },
  infoValue: {
    fontSize: fontSize(14),
    color: '#333',
    textAlign: 'right',
    flex: 1,
    marginLeft: scale(10),
  },
}); 