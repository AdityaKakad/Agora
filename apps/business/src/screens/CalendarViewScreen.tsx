import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Calendar, DateData } from 'react-native-calendars';
import { useFocusEffect } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useAuthStore } from '../stores/authStore';
import { BookingService, Booking, Availability } from '../services/bookingService';
import { scale, getFontSize as fontSize } from '../utils/responsive';
import { theme, typography, spacing, borderRadius, shadows, components, iconSizes } from '../theme';

interface CalendarViewScreenProps {
  navigation: any;
}

interface DayStats {
  totalSlots: number;
  bookedSlots: number;
  pendingSlots: number;
  availableSlots: number;
  revenue: number;
}

interface CalendarData {
  bookings: Record<string, Booking[]>;
  availability: Record<string, Availability[]>;
  stats: Record<string, DayStats>;
}

export const CalendarViewScreen: React.FC<CalendarViewScreenProps> = ({ navigation }) => {
  const { user } = useAuthStore();
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [calendarData, setCalendarData] = useState<CalendarData>({
    bookings: {},
    availability: {},
    stats: {},
  });
  const [isLoading, setIsLoading] = useState(true);
  const [currentMonth, setCurrentMonth] = useState<string>('');

  // Get current date and month
  const today = new Date().toISOString().split('T')[0];
  const currentMonthString = new Date().toISOString().substring(0, 7); // YYYY-MM

  /**
   * Load calendar data for the month
   */
  const loadCalendarData = useCallback(async (monthStr: string) => {
    if (!user?.businessId) return;

    setIsLoading(true);
    try {
      // Calculate month range
      const startDate = `${monthStr}-01`;
      const endDate = new Date(new Date(startDate).getFullYear(), new Date(startDate).getMonth() + 1, 0)
        .toISOString().split('T')[0];

      console.log(`Loading calendar data for ${monthStr}: ${startDate} to ${endDate}`);

      // Load bookings and availability for the month
      const [bookingsResponse, availabilityResponse] = await Promise.all([
        BookingService.getBusinessBookings(user.businessId, {
          startDate,
          endDate,
        }),
        BookingService.getAvailability(user.businessId, startDate, endDate),
      ]);

      // Process data
      const bookingsByDate: Record<string, Booking[]> = {};
      const availabilityByDate: Record<string, Availability[]> = {};
      const statsByDate: Record<string, DayStats> = {};

      // Group bookings by date
      if (bookingsResponse.success && bookingsResponse.data) {
        bookingsResponse.data.forEach(booking => {
          if (!bookingsByDate[booking.date]) {
            bookingsByDate[booking.date] = [];
          }
          bookingsByDate[booking.date].push(booking);
        });
      }

      // Group availability by date
      if (availabilityResponse.success && availabilityResponse.data) {
        availabilityResponse.data.forEach(slot => {
          if (!availabilityByDate[slot.date]) {
            availabilityByDate[slot.date] = [];
          }
          availabilityByDate[slot.date].push(slot);
        });
      }

      // Calculate daily statistics
      const allDatesInMonth = getDatesInMonth(monthStr);
      allDatesInMonth.forEach(date => {
        const dayBookings = bookingsByDate[date] || [];
        const dayAvailability = availabilityByDate[date] || [];

        const confirmedBookings = dayBookings.filter(b => b.status === 'confirmed');
        const pendingBookings = dayBookings.filter(b => b.status === 'pending');
        
        statsByDate[date] = {
          totalSlots: dayAvailability.length,
          bookedSlots: confirmedBookings.length,
          pendingSlots: pendingBookings.length,
          availableSlots: dayAvailability.filter(slot => slot.available).length,
          revenue: confirmedBookings.reduce((sum, booking) => sum + (booking.price || 0), 0),
        };
      });

      setCalendarData({
        bookings: bookingsByDate,
        availability: availabilityByDate,
        stats: statsByDate,
      });

    } catch (error) {
      console.error('Error loading calendar data:', error);
      Alert.alert('Error', 'Failed to load calendar data');
    }
    setIsLoading(false);
  }, [user?.businessId]);

  /**
   * Get all dates in a month
   */
  const getDatesInMonth = (monthStr: string): string[] => {
    const year = parseInt(monthStr.split('-')[0]);
    const month = parseInt(monthStr.split('-')[1]);
    const daysInMonth = new Date(year, month, 0).getDate();
    
    const dates = [];
    for (let day = 1; day <= daysInMonth; day++) {
      const dateStr = `${year}-${month.toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`;
      dates.push(dateStr);
    }
    return dates;
  };

  /**
   * Handle month change
   */
  const onMonthChange = (month: DateData) => {
    const monthStr = `${month.year}-${month.month.toString().padStart(2, '0')}`;
    setCurrentMonth(monthStr);
    loadCalendarData(monthStr);
  };

  /**
   * Load initial data
   */
  useFocusEffect(
    useCallback(() => {
      setSelectedDate(today);
      setCurrentMonth(currentMonthString);
      loadCalendarData(currentMonthString);
    }, [loadCalendarData, today, currentMonthString])
  );

  /**
   * Generate marked dates for calendar
   */
  const getMarkedDates = () => {
    const marked: any = {};

    Object.keys(calendarData.stats).forEach(date => {
      const stats = calendarData.stats[date];
      const bookings = calendarData.bookings[date] || [];
      
      let dotColor = '#E0E0E0'; // No activity (gray)
      let selectedColor = '#007AFF';

      if (stats.totalSlots > 0) {
        const occupancyRate = stats.bookedSlots / stats.totalSlots;
        
        if (occupancyRate === 0 && stats.pendingSlots > 0) {
          dotColor = '#FF9800'; // Only pending (orange)
        } else if (occupancyRate > 0.8) {
          dotColor = '#4CAF50'; // High occupancy (green)
        } else if (occupancyRate > 0.5) {
          dotColor = '#8BC34A'; // Medium occupancy (light green)
        } else if (occupancyRate > 0.2) {
          dotColor = '#FFEB3B'; // Low occupancy (yellow)
        } else if (stats.totalSlots > 0) {
          dotColor = '#FFC107'; // Available but not booked (amber)
        }
      }

      marked[date] = {
        selected: selectedDate === date,
        selectedColor: selectedDate === date ? selectedColor : undefined,
        marked: stats.totalSlots > 0 || bookings.length > 0,
        dotColor: dotColor,
        customStyles: {
          container: {
            backgroundColor: selectedDate === date ? selectedColor : undefined,
            borderRadius: 8,
          },
          text: {
            color: selectedDate === date ? '#FFFFFF' : '#000000',
            fontWeight: selectedDate === date ? 'bold' : 'normal',
          },
        },
      };
    });

    // Mark today with special indicator
    if (marked[today]) {
      marked[today] = {
        ...marked[today],
        customStyles: {
          ...marked[today].customStyles,
          container: {
            ...marked[today].customStyles?.container,
            borderWidth: 2,
            borderColor: '#007AFF',
          },
        },
      };
    }

    return marked;
  };

  /**
   * Get selected date statistics
   */
  const getSelectedDateStats = (): DayStats => {
    return calendarData.stats[selectedDate] || {
      totalSlots: 0,
      bookedSlots: 0,
      pendingSlots: 0,
      availableSlots: 0,
      revenue: 0,
    };
  };

  /**
   * Get selected date bookings
   */
  const getSelectedDateBookings = (): Booking[] => {
    return calendarData.bookings[selectedDate] || [];
  };

  /**
   * Calculate month statistics
   */
  const getMonthStats = () => {
    const stats = Object.values(calendarData.stats);
    return {
      totalDaysWithSlots: stats.filter(s => s.totalSlots > 0).length,
      totalBookings: stats.reduce((sum, s) => sum + s.bookedSlots, 0),
      totalPending: stats.reduce((sum, s) => sum + s.pendingSlots, 0),
      totalRevenue: stats.reduce((sum, s) => sum + s.revenue, 0),
      averageOccupancy: stats.length > 0 ? 
        stats.reduce((sum, s) => sum + (s.totalSlots > 0 ? s.bookedSlots / s.totalSlots : 0), 0) / stats.filter(s => s.totalSlots > 0).length * 100 : 0,
    };
  };

  /**
   * Render booking item
   */
  const renderBookingItem = (booking: Booking) => {
    const getStatusColor = (status: string) => {
      switch (status) {
        case 'confirmed': return '#4CAF50';
        case 'pending': return '#FF9800';
        case 'cancelled': return '#F44336';
        case 'completed': return '#2196F3';
        default: return '#9E9E9E';
      }
    };

    return (
      <TouchableOpacity
        key={booking.bookingId}
        style={styles.bookingItem}
        onPress={() => navigation.navigate('BookingDetails', { bookingId: booking.bookingId })}
      >
        <View style={styles.bookingTimeContainer}>
          <Text style={styles.bookingTime}>
            {booking.startTime} - {booking.endTime}
          </Text>
          <View style={[styles.bookingStatus, { backgroundColor: getStatusColor(booking.status) }]}>
            <Text style={styles.bookingStatusText}>
              {booking.status.charAt(0).toUpperCase()}
            </Text>
          </View>
        </View>
        <Text style={styles.bookingCustomer}>{booking.customerName}</Text>
        {booking.bookingData?.participants && (
          <Text style={styles.bookingMeta}>👥 {booking.bookingData.participants}</Text>
        )}
      </TouchableOpacity>
    );
  };

  /**
   * Format date for display
   */
  const formatSelectedDate = (dateString: string) => {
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
          <Text style={styles.loadingText}>Loading calendar...</Text>
        </View>
      </SafeAreaView>
    );
  }

  const selectedStats = getSelectedDateStats();
  const selectedBookings = getSelectedDateBookings();
  const monthStats = getMonthStats();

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
        <Text style={styles.title}>Calendar View</Text>
        <Text style={styles.subtitle}>Your booking schedule</Text>
      </View>

      {/* Month Statistics */}
      <View style={styles.monthStatsContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.monthStatsScroll}>
          <View style={styles.monthStatsCard}>
            <Text style={styles.monthStatsNumber}>{monthStats.totalBookings}</Text>
            <Text style={styles.monthStatsLabel}>Bookings</Text>
          </View>
          
          <View style={styles.monthStatsCard}>
            <Text style={styles.monthStatsNumber}>{monthStats.totalPending}</Text>
            <Text style={styles.monthStatsLabel}>Pending</Text>
          </View>
          
          <View style={styles.monthStatsCard}>
            <Text style={styles.monthStatsNumber}>${monthStats.totalRevenue.toFixed(0)}</Text>
            <Text style={styles.monthStatsLabel}>Revenue</Text>
          </View>
          
          <View style={styles.monthStatsCard}>
            <Text style={styles.monthStatsNumber}>{monthStats.averageOccupancy.toFixed(0)}%</Text>
            <Text style={styles.monthStatsLabel}>Occupancy</Text>
          </View>
        </ScrollView>
      </View>

      <ScrollView style={styles.scrollView}>
        {/* Calendar */}
        <View style={styles.calendarContainer}>
          <Calendar
            current={today}
            onDayPress={(day: DateData) => setSelectedDate(day.dateString)}
            onMonthChange={onMonthChange}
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

          {/* Legend */}
          <View style={styles.legend}>
            <Text style={styles.legendTitle}>Legend:</Text>
            <View style={styles.legendItems}>
              <View style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: '#4CAF50' }]} />
                <Text style={styles.legendText}>High occupancy</Text>
              </View>
              <View style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: '#FFEB3B' }]} />
                <Text style={styles.legendText}>Low occupancy</Text>
              </View>
              <View style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: '#FF9800' }]} />
                <Text style={styles.legendText}>Pending only</Text>
              </View>
              <View style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: '#E0E0E0' }]} />
                <Text style={styles.legendText}>No availability</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Selected Date Details */}
        {selectedDate && (
          <View style={styles.selectedDateContainer}>
            <View style={styles.selectedDateHeader}>
              <Text style={styles.selectedDateTitle}>
                {formatSelectedDate(selectedDate)}
              </Text>
              <TouchableOpacity
                style={styles.manageButton}
                onPress={() => navigation.navigate('AvailabilityManagement')}
              >
                <Text style={styles.manageButtonText}>Manage</Text>
              </TouchableOpacity>
            </View>

            {/* Day Statistics */}
            <View style={styles.dayStatsContainer}>
              <View style={styles.dayStatCard}>
                <Text style={styles.dayStatNumber}>{selectedStats.totalSlots}</Text>
                <Text style={styles.dayStatLabel}>Time Slots</Text>
              </View>
              <View style={styles.dayStatCard}>
                <Text style={styles.dayStatNumber}>{selectedStats.bookedSlots}</Text>
                <Text style={styles.dayStatLabel}>Booked</Text>
              </View>
              <View style={styles.dayStatCard}>
                <Text style={styles.dayStatNumber}>{selectedStats.pendingSlots}</Text>
                <Text style={styles.dayStatLabel}>Pending</Text>
              </View>
              <View style={styles.dayStatCard}>
                <Text style={styles.dayStatNumber}>{selectedStats.availableSlots}</Text>
                <Text style={styles.dayStatLabel}>Available</Text>
              </View>
            </View>

            {/* Bookings for Selected Date */}
            <View style={styles.bookingsSection}>
              <Text style={styles.bookingsSectionTitle}>
                Bookings ({selectedBookings.length})
              </Text>
              
              {selectedBookings.length === 0 ? (
                <View style={styles.noBookingsContainer}>
                  <Text style={styles.noBookingsText}>No bookings for this date</Text>
                  {selectedStats.totalSlots > 0 && (
                    <Text style={styles.noBookingsSubtext}>
                      {selectedStats.availableSlots} time slots available
                    </Text>
                  )}
                </View>
              ) : (
                <View style={styles.bookingsList}>
                  {selectedBookings.map(renderBookingItem)}
                </View>
              )}
            </View>
          </View>
        )}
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
    marginTop: scale(10),
    fontSize: fontSize(16),
    color: '#666',
  },
  scrollView: {
    flex: 1,
  },
  header: {
    padding: scale(20),
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  backButton: {
    marginBottom: scale(10),
  },
  backButtonText: {
    fontSize: fontSize(16),
    color: '#007AFF',
  },
  title: {
    fontSize: fontSize(28),
    fontWeight: 'bold',
    color: '#333',
    marginBottom: scale(5),
  },
  subtitle: {
    fontSize: fontSize(16),
    color: '#666',
  },

  // Month Statistics
  monthStatsContainer: {
    backgroundColor: '#fff',
    paddingVertical: scale(15),
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  monthStatsScroll: {
    paddingHorizontal: scale(20),
  },
  monthStatsCard: {
    alignItems: 'center',
    marginRight: scale(20),
    minWidth: scale(80),
  },
  monthStatsNumber: {
    fontSize: fontSize(20),
    fontWeight: 'bold',
    color: '#333',
  },
  monthStatsLabel: {
    fontSize: fontSize(12),
    color: '#666',
    marginTop: scale(2),
  },

  // Calendar
  calendarContainer: {
    backgroundColor: '#fff',
    margin: scale(20),
    borderRadius: scale(12),
    padding: scale(15),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },

  // Legend
  legend: {
    marginTop: scale(15),
    paddingTop: scale(15),
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  legendTitle: {
    fontSize: fontSize(14),
    fontWeight: '600',
    color: '#333',
    marginBottom: scale(8),
  },
  legendItems: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: scale(12),
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  legendDot: {
    width: scale(10),
    height: scale(10),
    borderRadius: scale(5),
    marginRight: scale(5),
  },
  legendText: {
    fontSize: fontSize(12),
    color: '#666',
  },

  // Selected Date
  selectedDateContainer: {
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
  selectedDateHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: scale(15),
  },
  selectedDateTitle: {
    fontSize: fontSize(20),
    fontWeight: '600',
    color: '#333',
    flex: 1,
  },
  manageButton: {
    backgroundColor: '#007AFF',
    borderRadius: scale(8),
    paddingHorizontal: scale(15),
    paddingVertical: scale(8),
  },
  manageButtonText: {
    color: '#fff',
    fontSize: fontSize(14),
    fontWeight: '600',
  },

  // Day Statistics
  dayStatsContainer: {
    flexDirection: 'row',
    marginBottom: scale(20),
    gap: scale(10),
  },
  dayStatCard: {
    flex: 1,
    backgroundColor: '#f8f9fa',
    borderRadius: scale(8),
    padding: scale(12),
    alignItems: 'center',
  },
  dayStatNumber: {
    fontSize: fontSize(18),
    fontWeight: 'bold',
    color: '#333',
    marginBottom: scale(2),
  },
  dayStatLabel: {
    fontSize: fontSize(11),
    color: '#666',
    textAlign: 'center',
  },

  // Bookings Section
  bookingsSection: {
    marginTop: scale(10),
  },
  bookingsSectionTitle: {
    fontSize: fontSize(16),
    fontWeight: '600',
    color: '#333',
    marginBottom: scale(12),
  },
  noBookingsContainer: {
    padding: scale(20),
    alignItems: 'center',
  },
  noBookingsText: {
    fontSize: fontSize(16),
    color: '#666',
    marginBottom: scale(5),
  },
  noBookingsSubtext: {
    fontSize: fontSize(14),
    color: '#888',
  },
  bookingsList: {
    gap: scale(8),
  },

  // Booking Items
  bookingItem: {
    backgroundColor: '#f8f9fa',
    borderRadius: scale(8),
    padding: scale(12),
    borderLeftWidth: scale(4),
    borderLeftColor: '#007AFF',
  },
  bookingTimeContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: scale(5),
  },
  bookingTime: {
    fontSize: fontSize(14),
    fontWeight: '600',
    color: '#333',
  },
  bookingStatus: {
    width: scale(20),
    height: scale(20),
    borderRadius: scale(10),
    alignItems: 'center',
    justifyContent: 'center',
  },
  bookingStatusText: {
    fontSize: fontSize(10),
    fontWeight: 'bold',
    color: '#fff',
  },
  bookingCustomer: {
    fontSize: fontSize(14),
    color: '#666',
    marginBottom: scale(2),
  },
  bookingMeta: {
    fontSize: fontSize(12),
    color: '#888',
  },
}); 