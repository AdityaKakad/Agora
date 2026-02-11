import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  RefreshControl,
  FlatList,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useAuthStore } from '../stores/authStore';
import { CustomerBookingService, CustomerBooking } from '../services/customerBookingService';
import { theme, typography, spacing, borderRadius, components } from '../theme';

export const BookingsScreen: React.FC = () => {
  const { user } = useAuthStore();
  const [bookings, setBookings] = useState<CustomerBooking[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isCancelling, setIsCancelling] = useState<string | null>(null);
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'upcoming' | 'past' | 'pending'>('upcoming');

  /**
   * Load customer bookings
   */
  const loadBookings = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await CustomerBookingService.getCustomerBookings();
      
      if (response.success && response.data) {
        // Sort bookings by date and time (newest first)
        const sortedBookings = response.data.sort((a, b) => {
          const dateComparison = b.date.localeCompare(a.date);
          if (dateComparison !== 0) return dateComparison;
          return b.startTime.localeCompare(a.startTime);
        });
        setBookings(sortedBookings);
      }
    } catch (error) {
      console.error('Error loading bookings:', error);
      Alert.alert('Error', 'Failed to load your bookings');
    }
    setIsLoading(false);
  }, []);

  /**
   * Handle booking cancellation
   */
  const handleCancelBooking = async (booking: CustomerBooking) => {
    // Check if booking can be cancelled
    if (!CustomerBookingService.canCancelBooking(booking)) {
      Alert.alert(
        'Cannot Cancel',
        'This booking cannot be cancelled. It may be too close to the appointment time or already completed.'
      );
      return;
    }

    Alert.alert(
      'Cancel Booking',
      `Are you sure you want to cancel your appointment at ${booking.businessName} on ${formatDate(booking.date)} at ${booking.startTime}?`,
      [
        { text: 'Keep Booking', style: 'cancel' },
        {
          text: 'Cancel Booking',
          style: 'destructive',
          onPress: async () => {
            setIsCancelling(booking.bookingId);
            try {
              const response = await CustomerBookingService.cancelBooking(
                booking.bookingId,
                'Customer cancelled'
              );

              if (response.success) {
                Alert.alert('Booking Cancelled', 'Your booking has been cancelled successfully.');
                await loadBookings(); // Refresh bookings
              } else {
                Alert.alert('Error', response.message || 'Failed to cancel booking');
              }
            } catch (error) {
              console.error('Error cancelling booking:', error);
              Alert.alert('Error', 'Failed to cancel booking');
            }
            setIsCancelling(null);
          },
        },
      ]
    );
  };

  /**
   * Refresh bookings
   */
  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    await loadBookings();
    setIsRefreshing(false);
  }, [loadBookings]);

  /**
   * Load data on screen focus
   */
  useFocusEffect(
    useCallback(() => {
      loadBookings();
    }, [loadBookings])
  );

  /**
   * Filter bookings based on selected filter
   */
  const getFilteredBookings = (): CustomerBooking[] => {
    const today = new Date().toISOString().substring(0, 10); // YYYY-MM-DD format
    
    switch (selectedFilter) {
      case 'upcoming':
        return bookings.filter(
          b => b.date >= today && b.status !== 'cancelled' && b.status !== 'completed'
        );
      case 'past':
        return bookings.filter(
          b => b.date < today || b.status === 'completed'
        );
      case 'pending':
        return bookings.filter(b => b.status === 'pending');
      default:
        return bookings;
    }
  };

  /**
   * Format date for display
   */
  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    const today = new Date();
    const tomorrow = new Date(today.getTime() + 24 * 60 * 60 * 1000);

    if (dateString === today.toISOString().split('T')[0]) {
      return 'Today';
    } else if (dateString === tomorrow.toISOString().split('T')[0]) {
      return 'Tomorrow';
    } else {
      return date.toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
      });
    }
  };

  /**
   * Get time until booking
   */
  const getTimeUntilBooking = (booking: CustomerBooking): string => {
    const bookingDateTime = new Date(`${booking.date}T${booking.startTime}`);
    const now = new Date();
    const diffMs = bookingDateTime.getTime() - now.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffHours / 24);

    if (diffDays > 0) {
      return `in ${diffDays} day${diffDays > 1 ? 's' : ''}`;
    } else if (diffHours > 0) {
      return `in ${diffHours} hour${diffHours > 1 ? 's' : ''}`;
    } else if (diffMs > 0) {
      return 'soon';
    } else {
      return 'now';
    }
  };

  /**
   * Render booking card
   */
  const renderBookingCard = ({ item: booking }: { item: CustomerBooking }) => {
    const statusDisplay = CustomerBookingService.formatBookingStatus(booking.status);
    const canCancel = CustomerBookingService.canCancelBooking(booking);
    const isToday = booking.date === new Date().toISOString().split('T')[0];
    const timeUntil = getTimeUntilBooking(booking);

    return (
      <View style={[
        styles.bookingCard,
        isToday && styles.todayBooking,
        booking.status === 'pending' && styles.pendingBooking
      ]}>
        {/* Booking Header */}
        <View style={styles.bookingHeader}>
          <View style={styles.bookingTimeInfo}>
            <Text style={styles.bookingDate}>{formatDate(booking.date)}</Text>
            <Text style={styles.bookingTime}>
              {booking.startTime} - {booking.endTime}
            </Text>
            {booking.status === 'confirmed' && timeUntil !== 'now' && (
              <Text style={styles.timeUntilText}>{timeUntil}</Text>
            )}
          </View>
          
          <View style={[styles.statusBadge, { backgroundColor: statusDisplay.color }]}>
            <Text style={styles.statusText}>{statusDisplay.text}</Text>
          </View>
        </View>

        {/* Business Info */}
        <View style={styles.businessSection}>
          <Text style={styles.businessName}>{booking.businessName}</Text>
          
          {/* Booking Details */}
          {booking.bookingData && (
            <View style={styles.bookingDetails}>
              {booking.bookingData.participants && (
                <View style={styles.detailRow}>
                  <Icon name="people-outline" size={16} color={theme.text.secondary} style={styles.detailIcon} />
                  <Text style={styles.detailText}>{booking.bookingData.participants} participants</Text>
                </View>
              )}
              {booking.bookingData.specialRequests && (
                <View style={styles.detailRow}>
                  <Icon name="document-text-outline" size={16} color={theme.text.secondary} style={styles.detailIcon} />
                  <Text style={styles.detailText}>{booking.bookingData.specialRequests}</Text>
                </View>
              )}
            </View>
          )}
        </View>

        {/* Action Buttons */}
        <View style={styles.actionButtons}>
          {canCancel && (
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={() => handleCancelBooking(booking)}
              disabled={isCancelling === booking.bookingId}
            >
              {isCancelling === booking.bookingId ? (
                <ActivityIndicator size="small" color="#FF3B30" />
              ) : (
                <Text style={styles.cancelButtonText}>Cancel</Text>
              )}
            </TouchableOpacity>
          )}
          
          <TouchableOpacity
            style={styles.detailsButton}
            onPress={() => {
              Alert.alert(
                'Booking Details',
                `Booking ID: ${booking.bookingId}\nBusiness: ${booking.businessName}\nDate: ${booking.date}\nTime: ${booking.startTime} - ${booking.endTime}\nStatus: ${statusDisplay.text}\nCreated: ${new Date(booking.createdAt).toLocaleDateString()}`,
                [{ text: 'OK' }]
              );
            }}
          >
            <Text style={styles.detailsButtonText}>Details</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  /**
   * Render filter tabs
   */
  const renderFilterTabs = () => (
    <View style={styles.filterTabs}>
      {[
        { key: 'upcoming', label: 'Upcoming' },
        { key: 'pending', label: 'Pending' },
        { key: 'past', label: 'Past' },
        { key: 'all', label: 'All' },
      ].map((filter) => (
        <TouchableOpacity
          key={filter.key}
          style={[
            styles.filterTab,
            selectedFilter === filter.key && styles.activeFilterTab
          ]}
          onPress={() => setSelectedFilter(filter.key as typeof selectedFilter)}
        >
          <Text style={[
            styles.filterTabText,
            selectedFilter === filter.key && styles.activeFilterTabText
          ]}>
            {filter.label}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.primary.main} />
          <Text style={styles.loadingText}>Loading your bookings...</Text>
        </View>
      </SafeAreaView>
    );
  }

  const filteredBookings = getFilteredBookings();

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>My Bookings</Text>
        <Text style={styles.subtitle}>Manage your appointments</Text>
      </View>

      {/* Filter Tabs */}
      {renderFilterTabs()}

      {/* Bookings List */}
      <FlatList
        data={filteredBookings}
        renderItem={renderBookingCard}
        keyExtractor={(item) => item.bookingId}
        style={styles.bookingsList}
        contentContainerStyle={styles.bookingsListContent}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            colors={[theme.primary.main]}
            tintColor={theme.primary.main}
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateTitle}>
              {selectedFilter === 'upcoming' && 'No upcoming bookings'}
              {selectedFilter === 'pending' && 'No pending bookings'}
              {selectedFilter === 'past' && 'No past bookings'}
              {selectedFilter === 'all' && 'No bookings yet'}
            </Text>
            <Text style={styles.emptyStateText}>
              {selectedFilter === 'upcoming' && 'Your confirmed appointments will appear here.'}
              {selectedFilter === 'pending' && 'Bookings awaiting business confirmation will show here.'}
              {selectedFilter === 'past' && 'Your completed appointments will be listed here.'}
              {selectedFilter === 'all' && 'Book your first appointment to get started!'}
            </Text>
          </View>
        }
      />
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
    marginTop: spacing.lg,
    ...typography.body1,
    color: theme.text.secondary,
  },
  header: {
    padding: spacing.xl,
    backgroundColor: theme.background.primary,
    borderBottomWidth: 1,
    borderBottomColor: theme.neutral[200],
  },
  title: {
    ...typography.h2,
    marginBottom: spacing.xs,
  },
  subtitle: {
    ...typography.body1,
    color: theme.text.secondary,
  },
  filterTabs: {
    flexDirection: 'row',
    backgroundColor: theme.background.primary,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: theme.neutral[200],
  },
  filterTab: {
    flex: 1,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.lg,
    alignItems: 'center',
    marginHorizontal: spacing.xs,
  },
  activeFilterTab: {
    backgroundColor: theme.primary.main,
  },
  filterTabText: {
    ...typography.body2,
    color: theme.text.secondary,
    fontWeight: '500',
  },
  activeFilterTabText: {
    color: theme.text.inverse,
    fontWeight: '600',
  },
  bookingsList: {
    flex: 1,
  },
  bookingsListContent: {
    padding: 20,
  },
  bookingCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  todayBooking: {
    borderLeftWidth: 4,
    borderLeftColor: '#007AFF',
  },
  pendingBooking: {
    borderLeftWidth: 4,
    borderLeftColor: '#FF9800',
  },
  bookingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  bookingTimeInfo: {
    flex: 1,
  },
  bookingDate: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 2,
  },
  bookingTime: {
    fontSize: 14,
    color: '#666',
    marginBottom: 2,
  },
  timeUntilText: {
    fontSize: 12,
    color: '#007AFF',
    fontWeight: '500',
  },
  statusBadge: {
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  statusText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#fff',
  },
  businessSection: {
    marginBottom: 12,
  },
  businessName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  bookingDetails: {
    gap: spacing.xs,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  detailIcon: {
    marginRight: spacing.xs,
  },
  detailText: {
    ...typography.body2,
    color: theme.text.secondary,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  cancelButton: {
    flex: 1,
    backgroundColor: '#FFF2F2',
    borderWidth: 1,
    borderColor: '#FF3B30',
    borderRadius: 8,
    paddingVertical: 8,
    alignItems: 'center',
  },
  cancelButtonText: {
    color: '#FF3B30',
    fontSize: 14,
    fontWeight: '600',
  },
  detailsButton: {
    flex: 1,
    backgroundColor: '#F0F0F0',
    borderRadius: 8,
    paddingVertical: 8,
    alignItems: 'center',
  },
  detailsButtonText: {
    color: '#333',
    fontSize: 14,
    fontWeight: '600',
  },
  emptyState: {
    padding: 40,
    alignItems: 'center',
  },
  emptyStateTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
    textAlign: 'center',
  },
  emptyStateText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    lineHeight: 20,
  },
});
