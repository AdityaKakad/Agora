// API Configuration
const API_BASE_URL = 'https://swicuumbg9.execute-api.us-east-1.amazonaws.com/dev';

// ============================================================================
// TYPES
// ============================================================================

export type BookingType = 
  | 'individual-appointments'  // Hair Salons & Beauty
  | 'class-and-training'      // Fitness Centers & Gyms
  | 'event-venue'             // Entertainment & Events
  | 'resource-reservation'    // Co-working Spaces
  | 'table-reservations';     // Restaurants

export type BookingStatus = 'pending' | 'confirmed' | 'cancelled' | 'completed' | 'no-show';
export type ResourceType = 'staff' | 'room' | 'table' | 'venue' | 'equipment' | 'general';

export interface TimeSlot {
  startTime: string;  // "14:00"
  endTime: string;    // "15:00"
  duration: number;   // minutes
}

export interface WorkingHours {
  [day: string]: {
    open: string;   // "09:00"
    close: string;  // "18:00"
    closed?: boolean;
  };
}

export interface StaffMember {
  id: string;
  name: string;
  specializations: string[];
  email?: string;
  phone?: string;
}

export interface ServiceOffering {
  id: string;
  name: string;
  description?: string;
  duration: number; // minutes
  price: number;
  staff: string[]; // staff IDs
}

export interface BookingConfiguration {
  businessId: string;
  configType: string;
  bookingEnabled: boolean;
  bookingType: BookingType;
  configuration: {
    staff?: StaffMember[];
    services?: ServiceOffering[];
    // Add other category-specific configs as needed
  };
  advanceBookingDays: number;
  cancellationHours: number;
  workingHours: WorkingHours;
  timeSlotDuration: number;
  bufferTime: number;
  autoConfirm: boolean;
  requireDeposit: boolean;
  depositPercentage?: number;
  createdAt: string;
  updatedAt: string;
}

export interface Availability {
  businessId: string;
  dateSlot: string;
  available: boolean;
  resourceId?: string;
  resourceType: ResourceType;
  date: string;
  startTime: string;
  endTime: string;
  duration: number;
  bookingId?: string;
  customerId?: string;
  price?: number;
  capacity?: number;
  bookedCapacity?: number;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Booking {
  businessId: string;
  bookingId: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  bookingType: BookingType;
  status: BookingStatus;
  date: string;
  startTime: string;
  endTime: string;
  duration: number;
  resourceId?: string;
  resourceType?: ResourceType;
  bookingData: any;
  totalPrice: number;
  depositPaid?: number;
  paymentStatus: 'pending' | 'paid' | 'refunded';
  confirmationCode: string;
  notes?: string;
  cancellationReason?: string;
  noShowReason?: string;
  createdAt: string;
  updatedAt: string;
  bookedAt: string;
  confirmedAt?: string;
  completedAt?: string;
  cancelledAt?: string;
}

export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
}

// ============================================================================
// BOOKING SERVICE
// ============================================================================

export class BookingService {
  
  /**
   * Get authentication headers with JWT token
   */
  private static async getAuthHeaders(): Promise<Record<string, string>> {
    try {
      const { getCurrentUser, fetchAuthSession } = await import('aws-amplify/auth');
      
      // First check if user is authenticated
      const user = await getCurrentUser();
      
      // Get the session with tokens
      const session = await fetchAuthSession();
      const idToken = session.tokens?.idToken?.toString();
      
      if (!idToken) {
        throw new Error('No authentication token found');
      }
      
      return {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${idToken}`,
      };
    } catch (error) {
      console.error('Error getting auth headers:', error);
      throw new Error('Authentication required');
    }
  }

  // ============================================================================
  // BOOKING CONFIGURATION
  // ============================================================================

  /**
   * Get booking configuration for a business
   */
  static async getBookingConfiguration(businessId: string): Promise<ApiResponse<BookingConfiguration>> {
    try {
      const headers = await this.getAuthHeaders();
      
      const response = await fetch(`${API_BASE_URL}/business/booking/configure?businessId=${businessId}`, {
        method: 'GET',
        headers,
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Failed to get booking configuration');
      }

      return data;
    } catch (error: any) {
      console.error('Error getting booking configuration:', error);
      return {
        success: false,
        message: error.message || 'Failed to get booking configuration',
        error: error.message,
      };
    }
  }

  /**
   * Create booking configuration for a business
   */
  static async createBookingConfiguration(config: Partial<BookingConfiguration>): Promise<ApiResponse<BookingConfiguration>> {
    try {
      const headers = await this.getAuthHeaders();
      
      const response = await fetch(`${API_BASE_URL}/business/booking/configure`, {
        method: 'POST',
        headers,
        body: JSON.stringify(config),
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Failed to create booking configuration');
      }

      return data;
    } catch (error: any) {
      console.error('Error creating booking configuration:', error);
      return {
        success: false,
        message: error.message || 'Failed to create booking configuration',
        error: error.message,
      };
    }
  }

  /**
   * Update booking configuration for a business
   */
  static async updateBookingConfiguration(config: Partial<BookingConfiguration>): Promise<ApiResponse<BookingConfiguration>> {
    try {
      const headers = await this.getAuthHeaders();
      
      const response = await fetch(`${API_BASE_URL}/business/booking/configure`, {
        method: 'PUT',
        headers,
        body: JSON.stringify(config),
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Failed to update booking configuration');
      }

      return data;
    } catch (error: any) {
      console.error('Error updating booking configuration:', error);
      return {
        success: false,
        message: error.message || 'Failed to update booking configuration',
        error: error.message,
      };
    }
  }

  // ============================================================================
  // AVAILABILITY MANAGEMENT
  // ============================================================================

  /**
   * Get availability for a business
   */
  static async getAvailability(businessId: string, startDate: string, endDate?: string, resourceId?: string): Promise<ApiResponse<Availability[]>> {
    try {
      const headers = await this.getAuthHeaders();
      
      const params = new URLSearchParams({
        businessId,
        startDate,
        ...(endDate && { endDate }),
        ...(resourceId && { resourceId }),
      });
      
      const response = await fetch(`${API_BASE_URL}/business/booking/availability?${params}`, {
        method: 'GET',
        headers,
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Failed to get availability');
      }

      return data;
    } catch (error: any) {
      console.error('Error getting availability:', error);
      return {
        success: false,
        message: error.message || 'Failed to get availability',
        error: error.message,
      };
    }
  }

  /**
   * Set availability for a business
   */
  static async setAvailability(availabilityData: {
    businessId: string;
    startDate: string;
    endDate: string;
    resourceId?: string;
    resourceType: ResourceType;
    timeSlots: TimeSlot[];
    price?: number;
  }): Promise<ApiResponse<Availability[]>> {
    try {
      const headers = await this.getAuthHeaders();
      
      const response = await fetch(`${API_BASE_URL}/business/booking/availability`, {
        method: 'POST',
        headers,
        body: JSON.stringify(availabilityData),
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Failed to set availability');
      }

      return data;
    } catch (error: any) {
      console.error('Error setting availability:', error);
      return {
        success: false,
        message: error.message || 'Failed to set availability',
        error: error.message,
      };
    }
  }

  // ============================================================================
  // BOOKING MANAGEMENT
  // ============================================================================

  /**
   * Get bookings for a business
   */
  static async getBusinessBookings(
    businessId: string, 
    filters?: {
      date?: string;
      status?: BookingStatus;
      resourceId?: string;
      startDate?: string;
      endDate?: string;
    }
  ): Promise<ApiResponse<Booking[]>> {
    try {
      const headers = await this.getAuthHeaders();
      
      const params = new URLSearchParams({
        businessId,
        ...filters,
      });
      
      const response = await fetch(`${API_BASE_URL}/business/booking/bookings?${params}`, {
        method: 'GET',
        headers,
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Failed to get bookings');
      }

      return data;
    } catch (error: any) {
      console.error('Error getting bookings:', error);
      return {
        success: false,
        message: error.message || 'Failed to get bookings',
        error: error.message,
      };
    }
  }

  /**
   * Update booking status
   */
  static async updateBookingStatus(
    businessId: string,
    bookingId: string,
    status: BookingStatus,
    reason?: string
  ): Promise<ApiResponse<Booking>> {
    try {
      const headers = await this.getAuthHeaders();
      
      const response = await fetch(`${API_BASE_URL}/business/booking/status`, {
        method: 'PUT',
        headers,
        body: JSON.stringify({
          businessId,
          bookingId,
          status,
          reason,
        }),
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Failed to update booking status');
      }

      return data;
    } catch (error: any) {
      console.error('Error updating booking status:', error);
      return {
        success: false,
        message: error.message || 'Failed to update booking status',
        error: error.message,
      };
    }
  }

  // ============================================================================
  // HELPER METHODS
  // ============================================================================

  /**
   * Get booking type based on business category
   */
  static getBookingTypeFromCategory(categoryId: string): BookingType | null {
    const mapping: Record<string, BookingType> = {
      'hair-salons': 'individual-appointments',
      'fitness': 'class-and-training',
      'entertainment': 'event-venue',
      'coworking': 'resource-reservation',
      'restaurants': 'table-reservations',
    };
    return mapping[categoryId] || null;
  }

  /**
   * Check if a category supports booking
   */
  static doesCategorySupportBooking(categoryId: string): boolean {
    return this.getBookingTypeFromCategory(categoryId) !== null;
  }

  /**
   * Get default configuration for a booking type
   */
  static getDefaultConfiguration(bookingType: BookingType): Partial<BookingConfiguration> {
    const defaults: Record<BookingType, Partial<BookingConfiguration>> = {
      'individual-appointments': {
        timeSlotDuration: 60,
        bufferTime: 15,
        advanceBookingDays: 30,
        cancellationHours: 24,
        requireDeposit: false,
        autoConfirm: false,
      },
      'class-and-training': {
        timeSlotDuration: 60,
        bufferTime: 0,
        advanceBookingDays: 14,
        cancellationHours: 2,
        requireDeposit: false,
        autoConfirm: true,
      },
      'event-venue': {
        timeSlotDuration: 120,
        bufferTime: 30,
        advanceBookingDays: 60,
        cancellationHours: 48,
        requireDeposit: true,
        autoConfirm: false,
      },
      'resource-reservation': {
        timeSlotDuration: 60,
        bufferTime: 0,
        advanceBookingDays: 7,
        cancellationHours: 1,
        requireDeposit: false,
        autoConfirm: true,
      },
      'table-reservations': {
        timeSlotDuration: 90,
        bufferTime: 15,
        advanceBookingDays: 30,
        cancellationHours: 4,
        requireDeposit: false,
        autoConfirm: false,
      },
    };

    return defaults[bookingType] || {};
  }
} 