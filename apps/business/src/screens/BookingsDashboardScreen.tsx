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
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useAuthStore } from '../stores/authStore';
import { BookingService, Booking, BookingConfiguration } from '../services/bookingService';
import { scale, getFontSize as fontSize } from '../utils/responsive';
import { theme, typography, spacing, borderRadius, shadows, components, iconSizes } from '../theme';

interface BookingsDashboardScreenProps {
  navigation: any;
}

interface BookingStats {
  totalToday: number;
  confirmedToday: number;
  pendingToday: number;
  totalUpcoming: number;
  pendingTotal: number;
}

export const BookingsDashboardScreen: React.FC<BookingsDashboardScreenProps> = ({ navigation }) => {
  const { user } = useAuthStore();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [bookingConfig, setBookingConfig] = useState<BookingConfiguration | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isUpdatingBooking, setIsUpdatingBooking] = useState<string | null>(null);

  // Calculate booking statistics
  const getBookingStats = useCallback((): BookingStats => {
    const today = new Date().toISOString().split('T')[0];
    const todayBookings = bookings.filter(booking => booking.date === today);
    const upcomingBookings = bookings.filter(booking => booking.date > today);
    const pendingBookings = bookings.filter(booking => booking.status === 'pending');

    return {
      totalToday: todayBookings.length,
      confirmedToday: todayBookings.filter(b => b.status === 'confirmed').length,
      pendingToday: todayBookings.filter(b => b.status === 'pending').length,
      totalUpcoming: upcomingBookings.length,
      pendingTotal: pendingBookings.length,
    };
  }, [bookings]);

  // Check if business supports booking
  const checkBookingSupport = useCallback(() => {
    const category = user?.industry;
    const doesSupportCategory = category && BookingService.doesCategorySupportBooking(category);
    const isUnspecified = category === 'Unspecified';
    const noCategory = !category;
    return doesSupportCategory || isUnspecified || noCategory;
  }, [user?.industry]);

  /**
   * Load booking configuration
   */
  const loadBookingConfiguration = useCallback(async () => {
    if (!user?.businessId) return;

    try {
      const configResponse = await BookingService.getBookingConfiguration(user.businessId);
      if (configResponse.success && configResponse.data) {
        setBookingConfig(configResponse.data);
      }
    } catch (error) {
      console.error('Error loading booking configuration:', error);
    }
  }, [user?.businessId]);

  /**
   * Load bookings with date filtering
   */
  const loadBookings = useCallback(async () => {
    if (!user?.businessId) return;

    try {
      const today = new Date().toISOString().split('T')[0];
      const futureDate = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
      
      const response = await BookingService.getBusinessBookings(user.businessId, {
        startDate: today,
        endDate: futureDate
      });

      if (response.success && response.data) {
        // Sort bookings by date and time
        const sortedBookings = response.data.sort((a, b) => {
          const dateComparison = a.date.localeCompare(b.date);
          if (dateComparison !== 0) return dateComparison;
          return a.startTime.localeCompare(b.startTime);
        });
        setBookings(sortedBookings);
      }
    } catch (error) {
      console.error('Error loading bookings:', error);
      Alert.alert('Error', 'Failed to load bookings');
    }
  }, [user?.businessId]);

  /**
   * Handle booking status updates
   */
  const handleBookingStatusUpdate = async (bookingId: string, newStatus: 'confirmed' | 'cancelled') => {
    setIsUpdatingBooking(bookingId);
    
    try {
      const response = await BookingService.updateBookingStatus(user.businessId!, bookingId, newStatus);
      
      if (response.success) {
        // Update local state
        setBookings(prevBookings =>
          prevBookings.map(booking =>
            booking.bookingId === bookingId
              ? { ...booking, status: newStatus }
              : booking
          )
        );
        
        Alert.alert(
          'Success',
          `Booking ${newStatus === 'confirmed' ? 'confirmed' : 'cancelled'} successfully`
        );
      } else {
        Alert.alert('Error', response.message || `Failed to ${newStatus === 'confirmed' ? 'confirm' : 'cancel'} booking`);
      }
    } catch (error) {
      console.error('Error updating booking status:', error);
      Alert.alert('Error', `Failed to ${newStatus === 'confirmed' ? 'confirm' : 'cancel'} booking`);
    }
    
    setIsUpdatingBooking(null);
  };

  /**
   * Refresh data
   */
  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    await Promise.all([loadBookingConfiguration(), loadBookings()]);
    setIsRefreshing(false);
  }, [loadBookingConfiguration, loadBookings]);

  /**
   * Load data on screen focus
   */
  useFocusEffect(
    useCallback(() => {
      const loadData = async () => {
        setIsLoading(true);
        await Promise.all([loadBookingConfiguration(), loadBookings()]);
        setIsLoading(false);
      };
      loadData();
    }, [loadBookingConfiguration, loadBookings])
  );

  /**
   * Render booking card
   */
  const renderBookingCard = (booking: Booking) => {
    const isToday = booking.date === new Date().toISOString().split('T')[0];
    const isPending = booking.status === 'pending';
    const isConfirmed = booking.status === 'confirmed';
    const isCancelled = booking.status === 'cancelled';
    const isUpdating = isUpdatingBooking === booking.bookingId;

    return (
      <View key={booking.bookingId} style={[
        styles.bookingCard,
        isToday && styles.todayBooking,
        isPending && styles.pendingBooking
      ]}>
        {/* Booking Header */}
        <View style={styles.bookingHeader}>
          <View style={styles.bookingTime}>
            <Text style={styles.timeText}>{booking.startTime} - {booking.endTime}</Text>
            {isToday && <Text style={styles.todayLabel}>TODAY</Text>}
          </View>
          <View style={[styles.statusBadge, 
            isPending && styles.pendingBadge,
            isConfirmed && styles.confirmedBadge,
            isCancelled && styles.cancelledBadge
          ]}>
            <Text style={[styles.statusText,
              isPending && styles.pendingText,
              isConfirmed && styles.confirmedText,
              isCancelled && styles.cancelledText
            ]}>
              {booking.status.toUpperCase()}
            </Text>
          </View>
        </View>

        {/* Customer Info */}
        <View style={styles.customerInfo}>
          <Text style={styles.customerName}>{booking.customerName}</Text>
          <Text style={styles.customerEmail}>{booking.customerEmail}</Text>
          {booking.customerPhone && (
            <Text style={styles.customerPhone}>{booking.customerPhone}</Text>
          )}
        </View>

        {/* Booking Details */}
        {booking.bookingData && (
          <View style={styles.bookingDetails}>
            {booking.bookingData.participants && (
              <Text style={styles.detailText}>Participants: {booking.bookingData.participants}</Text>
            )}
            {booking.bookingData.specialRequests && (
              <Text style={styles.detailText}>Notes: {booking.bookingData.specialRequests}</Text>
            )}
          </View>
        )}

        {/* Action Buttons */}
        {!isCancelled && (
          <View style={styles.actionButtons}>
            {isPending && (
              <>
                <TouchableOpacity
                  style={[styles.actionButton, styles.confirmButton]}
                  onPress={() => handleBookingStatusUpdate(booking.bookingId, 'confirmed')}
                  disabled={isUpdating}
                >
                  {isUpdating ? (
                    <ActivityIndicator size="small" color={theme.text.inverse} />
                  ) : (
                    <Text style={styles.confirmButtonText}>✓ Confirm</Text>
                  )}
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.actionButton, styles.cancelButton]}
                  onPress={() => handleBookingStatusUpdate(booking.bookingId, 'cancelled')}
                  disabled={isUpdating}
                >
                  <Text style={styles.cancelButtonText}>✕ Cancel</Text>
                </TouchableOpacity>
              </>
            )}
            
            <TouchableOpacity
              style={[styles.actionButton, styles.detailsButton]}
              onPress={() => navigation.navigate('BookingDetails', { bookingId: booking.bookingId })}
            >
              <Text style={styles.detailsButtonText}>View Details</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    );
  };

  /**
   * Render statistics cards
   */
  const renderStatsCards = () => {
    const stats = getBookingStats();
    
    return (
      <View style={styles.statsContainer}>
        <View style={styles.statsRow}>
          <View style={[styles.statCard, styles.todayCard]}>
            <Text style={styles.statNumber}>{stats.totalToday}</Text>
            <Text style={styles.statLabel}>Today's Bookings</Text>
          </View>
          <View style={[styles.statCard, styles.pendingCard]}>
            <Text style={styles.statNumber}>{stats.pendingTotal}</Text>
            <Text style={styles.statLabel}>Pending Approval</Text>
          </View>
        </View>
        <View style={styles.statsRow}>
          <View style={[styles.statCard, styles.upcomingCard]}>
            <Text style={styles.statNumber}>{stats.totalUpcoming}</Text>
            <Text style={styles.statLabel}>Upcoming</Text>
          </View>
          <View style={[styles.statCard, styles.confirmedCard]}>
            <Text style={styles.statNumber}>{stats.confirmedToday}</Text>
            <Text style={styles.statLabel}>Confirmed Today</Text>
          </View>
        </View>
      </View>
    );
  };

  /**
   * Render sections
   */
  const renderBookingSections = () => {
    const today = new Date().toISOString().split('T')[0];
    const pendingBookings = bookings.filter(b => b.status === 'pending');
    const todayBookings = bookings.filter(b => b.date === today && b.status !== 'cancelled');
    const upcomingBookings = bookings.filter(b => b.date > today && b.status !== 'cancelled');

    return (
      <>
        {/* Pending Bookings - Highest Priority */}
        {pendingBookings.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Icon name="notifications" size={iconSizes.md} color={theme.warning.main} style={{ marginRight: spacing.xs }} />
              <Text style={styles.sectionTitle}>Needs Your Attention</Text>
              <View style={styles.urgentBadge}>
                <Text style={styles.urgentText}>{pendingBookings.length}</Text>
              </View>
            </View>
            {pendingBookings.map(renderBookingCard)}
          </View>
        )}

        {/* Today's Bookings */}
        {todayBookings.length > 0 && (
          <View style={styles.section}>
            <Icon name="today" size={iconSizes.md} color={theme.primary.main} style={{ marginBottom: spacing.xs }} />
            <Text style={styles.sectionTitle}>Today's Schedule</Text>
            {todayBookings.map(renderBookingCard)}
          </View>
        )}

        {/* Upcoming Bookings */}
        {upcomingBookings.length > 0 && (
          <View style={styles.section}>
            <Icon name="calendar-outline" size={iconSizes.md} color={theme.success.main} style={{ marginBottom: spacing.xs }} />
            <Text style={styles.sectionTitle}>Upcoming Bookings</Text>
            {upcomingBookings.slice(0, 5).map(renderBookingCard)}
            {upcomingBookings.length > 5 && (
              <Text style={styles.moreText}>+ {upcomingBookings.length - 5} more upcoming</Text>
            )}
          </View>
        )}

        {/* Empty State */}
        {bookings.length === 0 && (
          <View style={styles.emptyState}>
            <Icon name="clipboard-outline" size={iconSizes.xl} color={theme.neutral[400]} style={{ marginBottom: spacing.md }} />
            <Text style={styles.emptyStateText}>No bookings yet</Text>
            <Text style={styles.emptyStateSubtext}>
              Customers will see your available time slots and can book appointments
            </Text>
          </View>
        )}
      </>
    );
  };

  // Loading state
  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.primary.main} />
          <Text style={styles.loadingText}>Loading bookings...</Text>
        </View>
      </SafeAreaView>
    );
  }

  // Business setup required
  if (!user?.businessId) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.setupContainer}>
          <Text style={styles.setupTitle}>Business Setup Required</Text>
          <Text style={styles.setupText}>
            Complete your business profile to access booking management
          </Text>
          <TouchableOpacity
            style={styles.setupButton}
            onPress={() => navigation.navigate('BusinessDetails')}
          >
            <Text style={styles.setupButtonText}>Complete Setup</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // Booking not supported
  if (!checkBookingSupport()) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.setupContainer}>
          <Text style={styles.setupTitle}>Booking System Not Available</Text>
          <Text style={styles.setupText}>
            Booking functionality is not available for your business category
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Booking Management</Text>
        <Text style={styles.subtitle}>Manage your appointments and schedule</Text>
      </View>

      <ScrollView 
        style={styles.scrollView}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
                    colors={[theme.primary.main]}
        tintColor={theme.primary.main}
          />
        }
      >
        {/* Statistics Cards */}
        {renderStatsCards()}

        {/* Quick Actions */}
        <View style={styles.quickActions}>
          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => navigation.navigate('CalendarView')}
          >
            <Icon name="calendar" size={iconSizes.xl} color={theme.primary.main} style={styles.actionIcon} />
            <Text style={styles.actionTitle}>Calendar View</Text>
            <Text style={styles.actionSubtitle}>Visual schedule</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => navigation.navigate('AvailabilityManagement')}
          >
            <Icon name="time" size={iconSizes.xl} color={theme.warning.main} style={styles.actionIcon} />
            <Text style={styles.actionTitle}>Availability</Text>
            <Text style={styles.actionSubtitle}>Set time slots</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => navigation.navigate('BookingConfiguration')}
          >
            <Icon name="settings" size={iconSizes.xl} color={theme.neutral[600]} style={styles.actionIcon} />
            <Text style={styles.actionTitle}>Settings</Text>
            <Text style={styles.actionSubtitle}>Configuration</Text>
          </TouchableOpacity>
        </View>

        {/* Booking Sections */}
        {renderBookingSections()}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.background.secondary,
  },
  scrollView: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: scale(10),
    fontSize: fontSize(16),
    color: theme.text.secondary,
  },
  setupContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: scale(20),
  },
  setupTitle: {
    fontSize: fontSize(24),
    fontWeight: 'bold',
    color: theme.text.primary,
    marginBottom: scale(10),
    textAlign: 'center',
  },
  setupText: {
    fontSize: fontSize(16),
    color: theme.text.secondary,
    textAlign: 'center',
    marginBottom: scale(20),
    lineHeight: scale(24),
  },
  header: {
    padding: scale(20),
    backgroundColor: theme.background.primary,
    borderBottomWidth: 1,
    borderBottomColor: theme.neutral[200],
    ...shadows.sm,
  },
  title: {
    fontSize: fontSize(28),
    fontWeight: 'bold',
    color: theme.text.primary,
    marginBottom: scale(5),
  },
  subtitle: {
    fontSize: fontSize(16),
    color: theme.text.secondary,
  },
  section: {
    marginTop: scale(20),
    paddingHorizontal: scale(20),
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: scale(10),
  },
  sectionTitle: {
    fontSize: fontSize(20),
    fontWeight: '600',
    color: theme.text.primary,
  },
  urgentBadge: {
    backgroundColor: theme.warning.main,
    borderRadius: scale(15),
    paddingHorizontal: scale(10),
    paddingVertical: scale(5),
  },
  urgentText: {
    color: theme.text.inverse,
    fontSize: fontSize(14),
    fontWeight: 'bold',
  },
  statsContainer: {
    marginTop: scale(20),
    paddingHorizontal: scale(20),
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: scale(15),
  },
  statCard: {
    backgroundColor: theme.background.primary,
    borderRadius: scale(12),
    padding: scale(15),
    flex: 1,
    marginHorizontal: scale(5),
    alignItems: 'center',
    ...shadows.md,
  },
  todayCard: {
    backgroundColor: theme.primary.background,
  },
  pendingCard: {
    backgroundColor: theme.warning.background,
  },
  upcomingCard: {
    backgroundColor: theme.success.background,
  },
  confirmedCard: {
    backgroundColor: theme.primary.background,
  },
  statNumber: {
    fontSize: fontSize(28),
    fontWeight: 'bold',
    color: theme.text.primary,
    marginBottom: scale(5),
  },
  statLabel: {
    fontSize: fontSize(14),
    color: theme.text.secondary,
  },
  quickActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: scale(20),
    marginTop: scale(20),
    marginBottom: scale(10),
  },
  actionCard: {
    alignItems: 'center',
    paddingVertical: scale(15),
    paddingHorizontal: scale(10),
    borderRadius: scale(12),
    backgroundColor: theme.background.primary,
    ...shadows.md,
  },
  actionIcon: {
    marginBottom: scale(5),
  },
  actionTitle: {
    fontSize: fontSize(16),
    fontWeight: '600',
    color: theme.text.primary,
    marginBottom: scale(3),
  },
  actionSubtitle: {
    fontSize: fontSize(12),
    color: theme.text.secondary,
  },
  bookingCard: {
    backgroundColor: theme.background.primary,
    borderRadius: scale(12),
    padding: scale(15),
    marginBottom: scale(10),
    ...shadows.sm,
  },
  todayBooking: {
    borderLeftWidth: scale(5),
    borderLeftColor: theme.primary.main,
  },
  pendingBooking: {
    borderLeftWidth: scale(5),
    borderLeftColor: theme.warning.main,
  },
  bookingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: scale(10),
  },
  bookingTime: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  timeText: {
    fontSize: fontSize(16),
    fontWeight: '600',
    color: theme.text.primary,
  },
  todayLabel: {
    fontSize: fontSize(12),
    fontWeight: 'bold',
    color: theme.primary.main,
    marginLeft: scale(5),
  },
  statusBadge: {
    paddingHorizontal: scale(8),
    paddingVertical: scale(4),
    borderRadius: scale(12),
  },
  pendingBadge: {
    backgroundColor: theme.warning.main,
  },
  confirmedBadge: {
    backgroundColor: theme.success.main,
  },
  cancelledBadge: {
    backgroundColor: theme.error.main,
  },
  statusText: {
    fontSize: fontSize(10),
    fontWeight: 'bold',
    color: theme.text.inverse,
  },
  pendingText: {
    color: theme.text.inverse,
  },
  confirmedText: {
    color: theme.text.inverse,
  },
  cancelledText: {
    color: theme.text.inverse,
  },
  customerInfo: {
    marginTop: scale(10),
  },
  customerName: {
    fontSize: fontSize(16),
    fontWeight: '600',
    color: theme.text.primary,
    marginBottom: scale(2),
  },
  customerEmail: {
    fontSize: fontSize(14),
    color: theme.text.secondary,
    marginBottom: scale(2),
  },
  customerPhone: {
    fontSize: fontSize(14),
    color: theme.text.secondary,
  },
  bookingDetails: {
    marginTop: scale(10),
    marginBottom: scale(10),
  },
  detailText: {
    fontSize: fontSize(14),
    color: theme.text.secondary,
    marginBottom: scale(2),
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: scale(10),
  },
  actionButton: {
    flex: 1,
    paddingVertical: scale(8),
    borderRadius: scale(8),
    alignItems: 'center',
    marginHorizontal: scale(5),
  },
  confirmButton: {
    backgroundColor: theme.success.main,
    flex: 1.5, // Make confirm button slightly larger
  },
  cancelButton: {
    backgroundColor: theme.error.main,
    flex: 1,
  },
  confirmButtonText: {
    color: theme.text.inverse,
    fontSize: fontSize(14),
    fontWeight: '600',
  },
  cancelButtonText: {
    color: theme.text.inverse,
    fontSize: fontSize(14),
    fontWeight: '600',
  },
  detailsButton: {
    backgroundColor: theme.primary.main,
    flex: 1,
  },
  detailsButtonText: {
    color: theme.text.inverse,
    fontSize: fontSize(14),
    fontWeight: '600',
  },
  emptyState: {
    backgroundColor: theme.background.primary,
    borderRadius: scale(12),
    padding: scale(30),
    alignItems: 'center',
    marginBottom: scale(15),
    ...shadows.sm,
  },
  emptyStateText: {
    fontSize: fontSize(16),
    color: theme.text.secondary,
    textAlign: 'center',
  },
  emptyStateSubtext: {
    fontSize: fontSize(14),
    color: theme.text.tertiary,
    textAlign: 'center',
    marginTop: scale(5),
  },
  setupButton: {
    backgroundColor: theme.primary.main,
    borderRadius: scale(12),
    paddingVertical: scale(12),
    paddingHorizontal: scale(30),
    marginTop: scale(20),
    ...shadows.md,
  },
  setupButtonText: {
    color: theme.text.inverse,
    fontSize: fontSize(16),
    fontWeight: '600',
    textAlign: 'center',
  },
}); 