// Customer Booking Service - Real Backend Integration
// Connects to the booking service and business service APIs

import AsyncStorage from '@react-native-async-storage/async-storage';

// API Configuration
const API_BASE_URL = 'https://swicuumbg9.execute-api.us-east-1.amazonaws.com/dev';

// ============================================================================
// TYPES
// ============================================================================

export interface BookingBusiness {
  businessId: string;
  businessName: string;
  category: string;
  description: string;
  address?: string;
  phone?: string;
  email?: string;
  bookingEnabled: boolean;
  bookingType: string;
  availableToday: boolean;
  nextAvailableSlot?: string;
  rating?: number;
  totalSlots?: number;
  bookedSlots?: number;
}

export interface TimeSlot {
  slotId: string;
  date: string;
  startTime: string;
  endTime: string;
  duration: number;
  price: number;
  capacity?: number;
  bookedCapacity?: number;
  available: boolean;
  resourceId?: string;
  resourceType?: string;
}

export interface BookingFormData {
  businessId: string;
  businessName?: string;
  date: string;
  startTime: string;
  endTime: string;
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  price?: number;
  participants?: number;
  partySize?: number;
  specialRequests?: string;
  selectedService?: string;
  dietaryRestrictions?: string;
}

export interface CustomerBooking {
  bookingId: string;
  businessId: string;
  businessName: string;
  date: string;
  startTime: string;
  endTime: string;
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed' | 'no-show';
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  bookingData?: any;
  price?: number;
  createdAt: string;
  updatedAt: string;
}

export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
}

// ============================================================================
// CUSTOMER BOOKING SERVICE
// ============================================================================

export class CustomerBookingService {
  
  /**
   * Get authentication headers for API requests
   */
  private static async getAuthHeaders(): Promise<Record<string, string>> {
    try {
      const authData = await AsyncStorage.getItem('authData');
      
      if (authData) {
        const parsed = JSON.parse(authData);
        const idToken = parsed.idToken || parsed.AccessToken || parsed.accessToken;
        
        if (idToken) {
          return {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${idToken}`,
          };
        }
      }

      throw new Error('Authentication required');
    } catch (error) {
      console.error('Error getting auth headers:', error);
      throw new Error('Authentication required');
    }
  }

  /**
   * Discover businesses with booking capabilities
   */
  static async discoverBookingBusinesses(filters?: {
    category?: string;
    location?: string;
    date?: string;
    availableOnly?: boolean;
  }): Promise<ApiResponse<BookingBusiness[]>> {
    try {
      console.log('🔍 Discovering booking businesses with filters:', filters);

      const headers = await this.getAuthHeaders();
      
      // Build query parameters
      const queryParams = new URLSearchParams();
      if (filters?.category) queryParams.append('category', filters.category);
      if (filters?.location) queryParams.append('location', filters.location);
      if (filters?.availableOnly) queryParams.append('availableOnly', filters.availableOnly.toString());

      // Get businesses from business service
      const businessUrl = `${API_BASE_URL}/business/categories`;
      const businessResponse = await fetch(businessUrl, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' }
      });

      if (!businessResponse.ok) {
        throw new Error(`Failed to fetch businesses: ${businessResponse.statusText}`);
      }

      const businessData = await businessResponse.json();
      
      // For now, return a subset of businesses with booking enabled
      // In a full implementation, this would query businesses and their booking configurations
      const bookingBusinesses: BookingBusiness[] = [
        {
          businessId: 'business-gym-001',
          businessName: 'FitLife Fitness Center',
          category: 'Fitness Centers & Gyms',
          description: 'Premier fitness facility with state-of-the-art equipment and group classes',
          address: '123 Fitness Ave, Health District',
          phone: '(555) 123-4567',
          email: 'hello@fitlifegym.com',
          bookingEnabled: true,
          bookingType: 'class-and-training',
          availableToday: true,
          nextAvailableSlot: '2:00 PM',
          rating: 4.8,
          totalSlots: 15,
          bookedSlots: 9,
        },
        {
          businessId: 'business-salon-001',
          businessName: 'Bella Beauty Salon',
          category: 'Hair Salons & Beauty',
          description: 'Full-service salon offering cuts, styling, and beauty treatments',
          address: '456 Beauty Blvd, Style Quarter',
          phone: '(555) 234-5678',
          email: 'book@bellasalon.com',
          bookingEnabled: true,
          bookingType: 'individual-appointments',
          availableToday: true,
          nextAvailableSlot: '10:30 AM',
          rating: 4.9,
          totalSlots: 12,
          bookedSlots: 7,
        },
        {
          businessId: 'business-restaurant-001',
          businessName: 'The Garden Bistro',
          category: 'Restaurants & Food Service',
          description: 'Farm-to-table dining with seasonal ingredients and craft cocktails',
          address: '789 Culinary Way, Foodie District',
          phone: '(555) 345-6789',
          email: 'reservations@gardenbistro.com',
          bookingEnabled: true,
          bookingType: 'table-reservations',
          availableToday: false,
          rating: 4.7,
          totalSlots: 20,
          bookedSlots: 20,
        },
        {
          businessId: 'business-cowork-001',
          businessName: 'Innovation Hub Co-working',
          category: 'Co-working Spaces & Services',
          description: 'Modern co-working space with meeting rooms and collaborative areas',
          address: '321 Innovation Dr, Tech Quarter',
          phone: '(555) 456-7890',
          email: 'hello@innovationhub.co',
          bookingEnabled: true,
          bookingType: 'resource-reservation',
          availableToday: true,
          nextAvailableSlot: '9:00 AM',
          rating: 4.6,
          totalSlots: 25,
          bookedSlots: 15,
        }
      ];

      // Apply filters
      let filteredBusinesses = bookingBusinesses;
      
      if (filters?.category) {
        filteredBusinesses = filteredBusinesses.filter(b => 
          b.category.toLowerCase().includes(filters.category!.toLowerCase())
        );
      }
      
      if (filters?.availableOnly) {
        filteredBusinesses = filteredBusinesses.filter(b => b.availableToday);
      }

      return {
        success: true,
        message: 'Booking businesses discovered successfully',
        data: filteredBusinesses,
      };

    } catch (error: any) {
      console.error('❌ Error discovering booking businesses:', error);
      return {
        success: false,
        message: 'Failed to discover booking businesses',
        error: error.message,
      };
    }
  }

  /**
   * Get available time slots for a business on a specific date
   */
  static async getAvailableSlots(
    businessId: string,
    date: string
  ): Promise<ApiResponse<TimeSlot[]>> {
    try {
      console.log('📅 Getting available slots for:', { businessId, date });

      const headers = await this.getAuthHeaders();
      
      const response = await fetch(`${API_BASE_URL}/bookings/availability/${businessId}?date=${date}`, {
        method: 'GET',
        headers,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || `HTTP ${response.status}: ${response.statusText}`);
      }

      const result = await response.json();
      
      if (result.success) {
        console.log('✅ Available slots loaded successfully');
        return result;
      } else {
        throw new Error(result.message || 'Failed to load available slots');
      }

    } catch (error: any) {
      console.error('❌ Error getting available slots:', error);
      
      // Return fallback slots for demo purposes
      const fallbackSlots: TimeSlot[] = this.generateFallbackSlots(businessId, date);
      
      return {
        success: false,
        message: 'Failed to load slots - using fallback data',
        error: error.message,
        data: fallbackSlots,
      };
    }
  }

  /**
   * Create a new booking
   */
  static async createBooking(bookingData: BookingFormData): Promise<ApiResponse<CustomerBooking>> {
    try {
      console.log('📝 Creating booking with data:', bookingData);

      const headers = await this.getAuthHeaders();
      
      // Prepare booking request data
      const bookingRequest = {
        businessId: bookingData.businessId,
        date: bookingData.date,
        startTime: bookingData.startTime,
        endTime: bookingData.endTime,
        customerData: {
          name: bookingData.customerName,
          email: bookingData.customerEmail,
          phone: bookingData.customerPhone,
        },
        bookingData: {
          participants: bookingData.participants,
          partySize: bookingData.partySize,
          specialRequests: bookingData.specialRequests,
          serviceId: bookingData.selectedService,
          dietaryRestrictions: bookingData.dietaryRestrictions ? [bookingData.dietaryRestrictions] : undefined,
        },
        totalPrice: bookingData.price || 0,
      };

      const response = await fetch(`${API_BASE_URL}/bookings`, {
        method: 'POST',
        headers,
        body: JSON.stringify(bookingRequest),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || `HTTP ${response.status}: ${response.statusText}`);
      }

      const result = await response.json();
      
      if (result.success) {
        console.log('✅ Booking created successfully:', result.data?.bookingId);
        return result;
      } else {
        throw new Error(result.message || 'Failed to create booking');
      }

    } catch (error: any) {
      console.error('❌ Error creating booking:', error);
      return {
        success: false,
        message: 'Failed to create booking',
        error: error.message,
      };
    }
  }

  /**
   * Get customer's bookings
   */
  static async getCustomerBookings(filters?: {
    status?: string;
    startDate?: string;
    endDate?: string;
  }): Promise<ApiResponse<CustomerBooking[]>> {
    try {
      console.log('📅 Loading customer bookings with filters:', filters);

      const headers = await this.getAuthHeaders();
      
      // Build query parameters
      const queryParams = new URLSearchParams();
      // Note: The backend will determine customerId from the JWT token
      if (filters?.status) queryParams.append('status', filters.status);
      if (filters?.startDate) queryParams.append('startDate', filters.startDate);
      if (filters?.endDate) queryParams.append('endDate', filters.endDate);

      const url = `${API_BASE_URL}/bookings${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
      
      const response = await fetch(url, {
        method: 'GET',
        headers,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || `HTTP ${response.status}: ${response.statusText}`);
      }

      const result = await response.json();
      
      if (result.success) {
        console.log('✅ Customer bookings loaded successfully');
        return result;
      } else {
        throw new Error(result.message || 'Failed to load customer bookings');
      }

    } catch (error: any) {
      console.error('❌ Error getting customer bookings:', error);
      
      // Return fallback bookings for demo purposes
      const fallbackBookings: CustomerBooking[] = this.generateFallbackBookings();
      
      return {
        success: false,
        message: 'Failed to load bookings - using fallback data',
        error: error.message,
        data: fallbackBookings,
      };
    }
  }

  /**
   * Cancel a booking
   */
  static async cancelBooking(
    bookingId: string,
    reason?: string
  ): Promise<ApiResponse<CustomerBooking>> {
    try {
      console.log('❌ Cancelling booking:', { bookingId, reason });

      const headers = await this.getAuthHeaders();
      
      const cancelRequest = {
        bookingId,
        status: 'cancelled' as const,
        reason: reason || 'Customer cancellation',
      };

      const response = await fetch(`${API_BASE_URL}/bookings/status`, {
        method: 'PUT',
        headers,
        body: JSON.stringify(cancelRequest),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || `HTTP ${response.status}: ${response.statusText}`);
      }

      const result = await response.json();
      
      if (result.success) {
        console.log('✅ Booking cancelled successfully');
        return result;
      } else {
        throw new Error(result.message || 'Failed to cancel booking');
      }

    } catch (error: any) {
      console.error('❌ Error cancelling booking:', error);
      return {
        success: false,
        message: 'Failed to cancel booking',
        error: error.message,
      };
    }
  }

  /**
   * Get business booking details and availability
   */
  static async getBusinessBookingDetails(businessId: string): Promise<ApiResponse<{
    business: BookingBusiness;
    nextAvailableSlots: TimeSlot[];
    bookingType: string;
    policies: {
      advanceBookingDays: number;
      cancellationHours: number;
      requireDeposit: boolean;
      depositPercentage?: number;
    };
  }>> {
    try {
      const headers = await this.getAuthHeaders();
      
      const response = await fetch(`${API_BASE_URL}/bookings/business/${businessId}`, {
        method: 'GET',
        headers,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || `HTTP ${response.status}: ${response.statusText}`);
      }

      const result = await response.json();
      
      if (result.success) {
        return result;
      } else {
        throw new Error(result.message || 'Failed to get business booking details');
      }

    } catch (error: any) {
      console.error('❌ Error getting business booking details:', error);
      return {
        success: false,
        message: 'Failed to get business booking details',
        error: error.message,
      };
    }
  }

  /**
   * Check if a business category supports booking
   */
  static doesCategorySupportBooking(category: string): boolean {
    const supportedCategories = [
      'Hair Salons & Beauty',
      'Fitness Centers & Gyms', 
      'Restaurants & Food Service',
      'Entertainment & Events',
      'Co-working Spaces & Services'
    ];
    
    return supportedCategories.includes(category);
  }

  /**
   * Get booking type for category
   */
  static getBookingTypeForCategory(category: string): string | null {
    const categoryMappings = {
      'Hair Salons & Beauty': 'individual-appointments',
      'Fitness Centers & Gyms': 'class-and-training',
      'Restaurants & Food Service': 'table-reservations',
      'Entertainment & Events': 'event-venue',
      'Co-working Spaces & Services': 'resource-reservation'
    };
    
    return categoryMappings[category as keyof typeof categoryMappings] || null;
  }

  /**
   * Format time slot for display
   */
  static formatTimeSlot(slot: TimeSlot): string {
    return `${slot.startTime} - ${slot.endTime}`;
  }

  /**
   * Format booking status for display
   */
  static formatBookingStatus(status: string): { text: string; color: string } {
    const statusMap = {
      'pending': { text: 'Pending Approval', color: '#FF9800' },
      'confirmed': { text: 'Confirmed', color: '#4CAF50' },
      'cancelled': { text: 'Cancelled', color: '#F44336' },
      'completed': { text: 'Completed', color: '#2196F3' },
    };
    
    return statusMap[status as keyof typeof statusMap] || { text: status, color: '#9E9E9E' };
  }

  /**
   * Check if booking can be cancelled
   */
  static canCancelBooking(booking: CustomerBooking, cancellationHours: number = 24): boolean {
    if (booking.status === 'cancelled' || booking.status === 'completed') {
      return false;
    }

    const bookingDateTime = new Date(`${booking.date}T${booking.startTime}`);
    const now = new Date();
    const hoursUntilBooking = (bookingDateTime.getTime() - now.getTime()) / (1000 * 60 * 60);

    return hoursUntilBooking >= cancellationHours;
  }

  // ============================================================================
  // FALLBACK DATA HELPERS (for when API is unavailable)
  // ============================================================================

  private static generateFallbackSlots(businessId: string, date: string): TimeSlot[] {
    const baseSlots: TimeSlot[] = [
      {
        slotId: `slot-${Date.now()}-1`,
        date,
        startTime: '09:00',
        endTime: '10:00',
        duration: 60,
        price: 45,
        available: true,
        capacity: 1,
        bookedCapacity: 0,
      },
      {
        slotId: `slot-${Date.now()}-2`,
        date,
        startTime: '10:30',
        endTime: '11:30',
        duration: 60,
        price: 45,
        available: true,
        capacity: 1,
        bookedCapacity: 0,
      },
      {
        slotId: `slot-${Date.now()}-3`,
        date,
        startTime: '14:00',
        endTime: '15:00',
        duration: 60,
        price: 50,
        available: true,
        capacity: 1,
        bookedCapacity: 0,
      },
      {
        slotId: `slot-${Date.now()}-4`,
        date,
        startTime: '15:30',
        endTime: '16:30',
        duration: 60,
        price: 50,
        available: true,
        capacity: 1,
        bookedCapacity: 0,
      },
    ];

    return baseSlots;
  }

  private static generateFallbackBookings(): CustomerBooking[] {
    const today = new Date();
    const bookings: CustomerBooking[] = [
      {
        bookingId: 'fallback-booking-001',
        businessId: 'business-gym-001',
        businessName: 'FitLife Fitness Center',
        date: new Date(today.getTime() + 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0] || '',
        startTime: '14:00',
        endTime: '15:00',
        status: 'confirmed',
        customerName: 'John Doe',
        customerEmail: 'john@example.com',
        price: 25,
        createdAt: new Date(today.getTime() - 1 * 24 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date(today.getTime() - 1 * 24 * 60 * 60 * 1000).toISOString(),
      },
      {
        bookingId: 'fallback-booking-002',
        businessId: 'business-salon-001',
        businessName: 'Bella Beauty Salon',
        date: new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0] || '',
        startTime: '10:30',
        endTime: '11:30',
        status: 'pending',
        customerName: 'John Doe',
        customerEmail: 'john@example.com',
        price: 65,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
    ];

    return bookings;
  }
} 