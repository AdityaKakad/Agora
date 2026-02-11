import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  Alert,
  FlatList,
  ActivityIndicator,
  RefreshControl
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/Ionicons';
import { DealDiscoveryService, CustomerDeal } from '../services/dealDiscoveryService';
import { CustomerBookingService, BookingBusiness } from '../services/customerBookingService';
import { useDealDiscoveryStore } from '../stores/dealDiscoveryStore';
import { useAuthStore } from '../stores/authStore';
import { theme, typography, spacing, borderRadius, components } from '../theme';

interface DealCardProps {
  deal: CustomerDeal;
  onPress: () => void;
}

interface BookingBusinessCardProps {
  business: BookingBusiness;
  onPress: () => void;
}

const BookingBusinessCard: React.FC<BookingBusinessCardProps> = ({ business, onPress }) => {
  const getAvailabilityIndicator = () => {
    if (business.availableToday) {
              return {
          text: business.nextAvailableSlot ? `Next: ${business.nextAvailableSlot}` : 'Available Today',
          color: theme.success.dark,
          bgColor: theme.success.background,
        };
      } else {
        return {
          text: 'Fully Booked Today',
          color: theme.warning.dark,
          bgColor: theme.warning.background,
        };
    }
  };

  const getBookingTypeDisplay = () => {
    const typeMap = {
      'individual-appointments': '👤 Appointments',
      'class-and-training': '🏋️ Classes',
      'table-reservations': '🍽️ Tables',
      'event-venue': '🎉 Events',
      'resource-reservation': '💼 Resources',
    };
    return typeMap[business.bookingType as keyof typeof typeMap] || '📅 Bookings';
  };

  const getOccupancyDisplay = () => {
    if (business.totalSlots && business.bookedSlots !== undefined) {
      const occupancy = Math.round((business.bookedSlots / business.totalSlots) * 100);
      return `${occupancy}% booked`;
    }
    return null;
  };

  const availability = getAvailabilityIndicator();
  const occupancy = getOccupancyDisplay();

  return (
    <TouchableOpacity style={styles.bookingBusinessCard} onPress={onPress}>
      {/* Business Header */}
      <View style={styles.businessHeader}>
        <View style={styles.bookingBusinessInfo}>
          <Text style={styles.bookingBusinessName}>{business.businessName}</Text>
          <Text style={styles.bookingBusinessCategory}>{business.category}</Text>
        </View>
        
        {/* Availability Badge */}
        <View style={[styles.availabilityBadge, { backgroundColor: availability.bgColor }]}>
          <Text style={[styles.availabilityText, { color: availability.color }]}>
            {availability.text}
          </Text>
        </View>
      </View>

      {/* Business Details */}
      {business.description && (
        <Text style={styles.businessDescription} numberOfLines={2}>
          {business.description}
        </Text>
      )}

      {/* Booking Info */}
              <View style={styles.businessDetails}>
        <View style={styles.bookingTypeContainer}>
          <Text style={styles.bookingType}>{getBookingTypeDisplay()}</Text>
          {occupancy && (
            <Text style={styles.occupancyText}>{occupancy}</Text>
          )}
        </View>
        
        <TouchableOpacity style={styles.bookButton}>
          <Text style={styles.bookButtonText}>Book Now</Text>
        </TouchableOpacity>
      </View>

      {/* Rating and Address */}
      <View style={styles.businessFooter}>
        <View style={styles.ratingContainer}>
          {business.rating && (
            <Text style={styles.ratingText}>⭐ {business.rating.toFixed(1)}</Text>
          )}
        </View>
        {business.address && (
          <Text style={styles.addressText} numberOfLines={1}>📍 {business.address}</Text>
        )}
      </View>
    </TouchableOpacity>
  );
};

const DealCard: React.FC<DealCardProps> = ({ deal, onPress }) => {
  const navigation = useNavigation();
  const [isFavorited, setIsFavorited] = useState(false);
  const [favoriteLoading, setFavoriteLoading] = useState(false);

  // Check favorite status when component mounts
  useEffect(() => {
    checkFavoriteStatus();
  }, [deal.id]);

  // Check favorite status when screen comes into focus
  useEffect(
    useCallback(() => {
      checkFavoriteStatus();
    }, [deal.id])
  );

  const checkFavoriteStatus = async () => {
    try {
      const result = await DealDiscoveryService.getFavoriteStatus(deal.id);
      if (result.success && result.data) {
        setIsFavorited(result.data.isFavorite);
      }
    } catch (error) {
      console.error('Error checking favorite status:', error);
    }
  };

  const handleFavoritePress = async (e: any) => {
    e.stopPropagation(); // Prevent card press

    try {
      setFavoriteLoading(true);

      if (isFavorited) {
        console.log('🗑️ Removing favorite with deal ID:', deal.id);
        const result = await DealDiscoveryService.removeFavorite(deal.id);
        if (result.success) {
          setIsFavorited(false);
          Alert.alert('Success', 'Deal removed from favorites');
        } else {
          Alert.alert('Error', result.message || 'Failed to remove from favorites');
        }
      } else {
        console.log('❤️ Adding favorite with deal ID:', deal.id, 'business ID:', deal.businessId);
        console.log('📋 Full deal object:', JSON.stringify(deal, null, 2));
        const result = await DealDiscoveryService.addFavorite(deal.id, deal.businessId);
        console.log('✅ Add favorite result:', result);
        if (result.success) {
          setIsFavorited(true);
          Alert.alert('Success', 'Deal added to favorites', [
            {
              text: 'OK',
              onPress: () => {},
            },
            {
              text: 'View Favorites',
              onPress: () => {
                // Navigate to favorites tab to see the added deal
                navigation.navigate('Favorites' as never);
              },
            },
          ]);
        } else {
          Alert.alert('Error', result.message || 'Failed to add to favorites');
        }
      }
    } catch (error: any) {
      console.error('❌ Favorite action error:', error);
      Alert.alert('Error', error.message || 'Something went wrong');
    } finally {
      setFavoriteLoading(false);
    }
  };

  const handleRedeemPress = async (e: any) => {
    e.stopPropagation(); // Prevent card press
    
    try {
      console.log('🎫 Redeeming deal with ID:', deal.id);
      const result = await DealDiscoveryService.redeemDeal(deal.id, deal.businessId);
      console.log('✅ Redeem result:', result);
      
      if (result.success) {
        Alert.alert(
          'Deal Redeemed!',
          'Your deal has been successfully redeemed. Check your redemptions for the QR code.',
          [
            {
              text: 'OK',
              onPress: () => {},
            },
            {
              text: 'View Redemptions',
              onPress: () => {
                navigation.navigate('Redemptions' as never);
              },
            },
          ]
        );
      } else {
        Alert.alert('Redemption Failed', result.message || 'Unable to redeem deal. Please try again.');
      }
    } catch (error: any) {
      console.error('❌ Redemption error:', error);
      Alert.alert('Error', error.message || 'Something went wrong during redemption');
    }
  };

  const getPriceText = () => {
    if (deal.dealType === 'percentage') {
      return `${deal.discountValue}% OFF`;
    } else if (deal.dealType === 'fixed') {
      return `$${deal.discountValue} OFF`;
    } else if (deal.dealType === 'bogo') {
      return 'Buy One Get One';
    } else if (deal.dealType === 'package') {
      return 'Package Deal';
    }
    return 'Special Deal';
  };

  return (
    <TouchableOpacity style={styles.dealCard} onPress={onPress}>
      <View style={styles.dealHeader}>
        <Text style={styles.dealTitle} numberOfLines={2}>
          {deal.title}
        </Text>
        <TouchableOpacity
          style={styles.favoriteButton}
          onPress={handleFavoritePress}
          disabled={favoriteLoading}
        >
          {favoriteLoading ? (
            <ActivityIndicator size="small" color="#1B365D" />
          ) : (
            <Icon 
              name={isFavorited ? 'heart' : 'heart-outline'} 
              size={20} 
              color={isFavorited ? '#1B365D' : '#A3A3A3'} 
            />
          )}
        </TouchableOpacity>
      </View>

      <View style={styles.dealHeaderActions}>
        <TouchableOpacity
          style={styles.redeemButton}
          onPress={handleRedeemPress}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Icon name="ticket-outline" size={14} color="white" style={{ marginRight: 4 }} />
            <Text style={styles.redeemButtonText}>Redeem</Text>
          </View>
        </TouchableOpacity>
      </View>

      <Text style={styles.dealDescription} numberOfLines={2}>
        {deal.description}
      </Text>

      {deal.business && (
        <View style={styles.businessInfo}>
          <Text style={styles.businessName}>{deal.business.name}</Text>
          <Text style={styles.businessCategory}>{deal.business.category}</Text>
        </View>
      )}

      <View style={styles.dealFooter}>
        <Text style={styles.priceText}>{getPriceText()}</Text>
        <Text style={styles.categoryChip}>{deal.category.replace('-', ' ')}</Text>
      </View>
    </TouchableOpacity>
  );
};

export const HomeScreen: React.FC = () => {
  const navigation = useNavigation();
  const { user } = useAuthStore();
  const { 
    featuredDeals, 
    isLoading,
    error
  } = useDealDiscoveryStore();

  const [refreshing, setRefreshing] = useState(false);
  const [bookingBusinesses, setBookingBusinesses] = useState<Business[]>([]);
  const [loadingBookingBusinesses, setLoadingBookingBusinesses] = useState(true);

  const loadFeaturedDeals = async () => {
    try {
      console.log('Loading featured deals...');
      const result = await DealDiscoveryService.discoverDeals();
      if (result.success && result.data) {
        // Update the store or local state with the deals
        console.log('Featured deals loaded:', result.data.deals.length);
      }
    } catch (error) {
      console.error('Error loading featured deals:', error);
    }
  };

  const loadBookingBusinesses = async () => {
    try {
      console.log('Loading booking businesses...');
      setLoadingBookingBusinesses(true);
      
      const result = await CustomerBookingService.discoverBookingBusinesses({
        availableOnly: false, // Show all booking businesses
      });
      
      if (result.success && result.data) {
        console.log('Booking businesses loaded:', result.data.length);
        // Sort by availability and rating
        const sortedBusinesses = result.data.sort((a, b) => {
          // Available businesses first
          if (a.availableToday && !b.availableToday) return -1;
          if (!a.availableToday && b.availableToday) return 1;
          // Then by rating
          if (a.rating && b.rating) return b.rating - a.rating;
          return 0;
        });
        setBookingBusinesses(sortedBusinesses.slice(0, 5)); // Show top 5
      }
    } catch (error) {
      console.error('Error loading booking businesses:', error);
    } finally {
      setLoadingBookingBusinesses(false);
    }
  };

  useEffect(() => {
    if (user) {
      // Load both deals and booking businesses when screen loads
      loadFeaturedDeals();
      loadBookingBusinesses();
    }
  }, [user]);

  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all([loadFeaturedDeals(), loadBookingBusinesses()]);
    setRefreshing(false);
  };

  const handleDealPress = (deal: Deal) => {
    // TODO: Navigate to deal detail screen
    Alert.alert(
      deal.title,
      `${deal.description}\n\nBusiness: ${deal.business?.name || 'Unknown'}\nDiscount: ${deal.discountValue}${deal.dealType === 'percentage' ? '%' : '$'} off`,
      [{ text: 'OK' }]
    );
  };

  const handleBookingBusinessPress = (business: Business) => {
    // Navigate to business booking screen
    (navigation as any).navigate('BusinessBooking', { businessId: business.businessId });
  };

  const handleViewAllDeals = () => {
    // Navigate to Deals tab
    navigation.navigate('Deals' as never);
  };

  const handleSearchDeals = () => {
    // Navigate to Deals tab with search focused
    navigation.navigate('Deals' as never);
  };

  const handleViewAllBookings = () => {
    // Navigate to booking discovery screen or bookings tab
    navigation.navigate('Bookings' as never);
  };

  if (isLoading && featuredDeals.length === 0 && loadingBookingBusinesses) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.primary.main} />
          <Text style={styles.loadingText}>Discovering amazing deals and services...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Quick Actions */}
      <View style={styles.quickActions}>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={handleSearchDeals}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="search-outline" size={18} color="white" style={{ marginRight: 8 }} />
            <Text style={styles.actionButtonText}>Search Deals</Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.actionButton}
          onPress={handleViewAllBookings}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="calendar-outline" size={18} color="white" style={{ marginRight: 8 }} />
            <Text style={styles.actionButtonText}>Book Now</Text>
          </View>
        </TouchableOpacity>
      </View>

      {/* Error State */}
      {error && (
        <View style={styles.errorContainer}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="warning-outline" size={16} color={theme.error.dark} style={{ marginRight: 8 }} />
            <Text style={styles.errorText}>{error}</Text>
          </View>
          <TouchableOpacity style={styles.retryButton} onPress={loadFeaturedDeals}>
            <Text style={styles.retryButtonText}>Try Again</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Book Appointments Section */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Book Appointments</Text>
          {bookingBusinesses.length > 0 && (
            <TouchableOpacity onPress={handleViewAllBookings}>
              <Text style={styles.viewAllText}>View All</Text>
            </TouchableOpacity>
          )}
        </View>

        {loadingBookingBusinesses ? (
          <View style={styles.loadingSection}>
            <ActivityIndicator size="small" color={theme.primary.main} />
            <Text style={styles.loadingSectionText}>Finding available appointments...</Text>
          </View>
        ) : bookingBusinesses.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateTitle}>No booking services available</Text>
            <Text style={styles.emptyStateText}>
              Businesses are setting up their booking systems. Check back soon!
            </Text>
          </View>
        ) : (
          <FlatList
            data={bookingBusinesses}
            renderItem={({ item }) => (
              <BookingBusinessCard
                business={item}
                onPress={() => handleBookingBusinessPress(item)}
              />
            )}
            keyExtractor={(item) => item.businessId}
            horizontal={false}
            showsVerticalScrollIndicator={false}
            scrollEnabled={false} // Disable FlatList scroll since we're in ScrollView
          />
        )}
      </View>

      {/* Featured Deals Section */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Featured Deals</Text>
          {featuredDeals.length > 0 && (
            <TouchableOpacity onPress={handleViewAllDeals}>
              <Text style={styles.viewAllText}>View All</Text>
            </TouchableOpacity>
          )}
        </View>

        {featuredDeals.length === 0 && !isLoading ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateTitle}>No deals available</Text>
            <Text style={styles.emptyStateText}>
              Check back soon for amazing deals from local businesses!
            </Text>
            <TouchableOpacity style={styles.retryButton} onPress={loadFeaturedDeals}>
              <Text style={styles.retryButtonText}>Refresh</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <FlatList
            data={featuredDeals}
            renderItem={({ item }) => (
              <DealCard
                deal={item}
                onPress={() => handleDealPress(item)}
              />
            )}
            keyExtractor={(item) => item.id}
            horizontal={false}
            showsVerticalScrollIndicator={false}
            scrollEnabled={false} // Disable FlatList scroll since we're in ScrollView
          />
        )}
      </View>

      {/* Call to Action */}
      {(featuredDeals.length > 0 || bookingBusinesses.length > 0) && (
        <View style={styles.ctaSection}>
          <Text style={styles.ctaTitle}>Ready to save money and book services?</Text>
          <Text style={styles.ctaText}>Browse all available deals and appointments!</Text>
          <View style={styles.ctaButtons}>
            <TouchableOpacity style={styles.ctaButton} onPress={handleViewAllDeals}>
              <Text style={styles.ctaButtonText}>Explore Deals</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.ctaButton} onPress={handleViewAllBookings}>
              <Text style={styles.ctaButtonText}>Book Services</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  scrollView: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: theme.text.secondary,
    textAlign: 'center',
  },

  quickActions: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 16,
    gap: 12,
  },
  actionButton: {
    flex: 1,
    backgroundColor: theme.primary.main,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.md,
    alignItems: 'center',
  },
  actionButtonText: {
    color: theme.text.inverse,
    fontSize: typography.body1.fontSize,
    fontWeight: '600',
  },
  errorContainer: {
    margin: spacing.md,
    padding: spacing.md,
    backgroundColor: theme.error.background,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: theme.error.light,
  },
  errorText: {
    color: theme.error.dark,
    fontSize: typography.body2.fontSize,
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  retryButton: {
    backgroundColor: theme.error.main,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.sm,
    alignSelf: 'center',
  },
  retryButtonText: {
    color: theme.text.inverse,
    fontSize: typography.body2.fontSize,
    fontWeight: '600',
  },
  section: {
    marginTop: spacing.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  sectionTitle: {
    fontSize: typography.h3.fontSize,
    fontWeight: 'bold',
    color: theme.text.primary,
  },
  viewAllText: {
    fontSize: typography.body1.fontSize,
    color: theme.primary.main,
    fontWeight: '600',
  },
  dealCard: {
    backgroundColor: theme.background.primary,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: theme.neutral[200],
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  dealHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.sm,
  },
  dealHeaderActions: {
    flexDirection: 'row',
    marginBottom: spacing.sm,
  },
  dealTitle: {
    flex: 1,
    fontSize: typography.h4.fontSize,
    fontWeight: 'bold',
    color: theme.text.primary,
    marginRight: spacing.md,
  },
  discountBadge: {
    backgroundColor: theme.error.main,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.sm,
    borderRadius: borderRadius.sm,
  },
  discountText: {
    color: theme.text.inverse,
    fontSize: typography.caption.fontSize,
    fontWeight: 'bold',
  },
  dealDescription: {
    fontSize: typography.body2.fontSize,
    color: theme.text.secondary,
    marginBottom: spacing.md,
    lineHeight: 20,
  },
  businessInfo: {
    marginBottom: spacing.md,
  },
  businessName: {
    fontSize: typography.body1.fontSize,
    fontWeight: '600',
    color: theme.text.primary,
    marginBottom: 2,
  },
  businessCategory: {
    fontSize: typography.body2.fontSize,
    color: theme.text.secondary,
    textTransform: 'capitalize',
  },
  dealFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  priceText: {
    fontSize: typography.body1.fontSize,
    fontWeight: '600',
    color: theme.primary.main,
  },
  categoryChip: {
    backgroundColor: theme.neutral[100],
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.sm,
    borderRadius: borderRadius.sm,
    fontSize: typography.caption.fontSize,
    color: theme.text.secondary,
    textTransform: 'capitalize',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: spacing.huge,
  },
  emptyStateTitle: {
    fontSize: typography.h4.fontSize,
    fontWeight: '600',
    color: theme.text.primary,
    marginBottom: spacing.sm,
  },
  emptyStateText: {
    fontSize: typography.body2.fontSize,
    color: theme.text.secondary,
    textAlign: 'center',
    marginBottom: spacing.md,
    lineHeight: 20,
  },
  ctaSection: {
    margin: spacing.md,
    padding: spacing.xxl,
    backgroundColor: theme.primary.main,
    borderRadius: borderRadius.lg,
    alignItems: 'center',
  },
  ctaTitle: {
    fontSize: typography.h3.fontSize,
    fontWeight: 'bold',
    color: theme.text.inverse,
    marginBottom: spacing.sm,
  },
  ctaText: {
    fontSize: typography.body1.fontSize,
    color: theme.text.inverse,
    textAlign: 'center',
    marginBottom: spacing.md,
    opacity: 0.9,
  },
  ctaButtons: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  ctaButton: {
    backgroundColor: theme.background.primary,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xl,
    borderRadius: borderRadius.md,
  },
  ctaButtonText: {
    color: theme.primary.main,
    fontSize: typography.body1.fontSize,
    fontWeight: '600',
  },
  favoriteButton: {
    padding: spacing.sm,
    marginLeft: spacing.sm,
  },
  favoriteIcon: {
    fontSize: 20,
  },
  redeemButton: {
    backgroundColor: '#10B981',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginLeft: 8,
  },
  redeemButtonText: {
    color: theme.text.inverse,
    fontSize: typography.body2.fontSize,
    fontWeight: '600',
  },
  bookingBusinessCard: {
    backgroundColor: theme.background.primary,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: theme.neutral[200],
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  businessHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  bookingBusinessInfo: {
    flex: 1,
  },
  bookingBusinessName: {
    fontSize: typography.h4.fontSize,
    fontWeight: 'bold',
    color: theme.text.primary,
    marginBottom: 2,
  },
  bookingBusinessCategory: {
    fontSize: typography.body2.fontSize,
    color: theme.text.secondary,
    textTransform: 'capitalize',
  },
  availabilityBadge: {
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.sm,
    borderRadius: borderRadius.sm,
  },
  availabilityText: {
    fontSize: typography.caption.fontSize,
    fontWeight: 'bold',
  },
  businessDescription: {
    fontSize: typography.body2.fontSize,
    color: theme.text.secondary,
    marginBottom: spacing.md,
    lineHeight: 20,
  },
  businessDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  bookingTypeContainer: {
    flex: 1,
  },
  bookingType: {
    fontSize: typography.body1.fontSize,
    fontWeight: '600',
    color: theme.text.primary,
    marginRight: spacing.sm,
  },
  occupancyText: {
    fontSize: typography.caption.fontSize,
    color: theme.text.secondary,
  },
  bookButton: {
    backgroundColor: theme.warning.main,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.lg,
  },
  bookButtonText: {
    color: theme.text.inverse,
    fontSize: typography.body2.fontSize,
    fontWeight: '600',
  },
  businessFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  ratingContainer: {
    backgroundColor: theme.neutral[200],
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.sm,
    borderRadius: borderRadius.sm,
  },
  ratingText: {
    fontSize: typography.body2.fontSize,
    color: theme.text.primary,
    fontWeight: 'bold',
  },
  addressText: {
    fontSize: typography.body2.fontSize,
    color: theme.text.secondary,
    textAlign: 'right',
  },
  loadingSection: {
    alignItems: 'center',
    paddingVertical: spacing.md,
  },
  loadingSectionText: {
    fontSize: typography.body1.fontSize,
    color: theme.text.secondary,
    marginTop: spacing.sm,
  },
});
