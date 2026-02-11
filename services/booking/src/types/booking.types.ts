// ============================================================================
// BOOKING SYSTEM TYPES
// ============================================================================

export type BookingType = 
  | 'individual-appointments'  // Hair Salons & Beauty
  | 'class-and-training'      // Fitness Centers & Gyms
  | 'event-venue'             // Entertainment & Events
  | 'resource-reservation'    // Co-working Spaces
  | 'table-reservations';     // Restaurants

export type BookingStatus = 'pending' | 'confirmed' | 'cancelled' | 'completed' | 'no-show';
export type PaymentStatus = 'pending' | 'paid' | 'refunded';
export type ResourceType = 'staff' | 'room' | 'table' | 'venue' | 'equipment' | 'general';

// ============================================================================
// TIME SLOT & AVAILABILITY
// ============================================================================

export interface TimeSlot {
  startTime: string;  // "14:00"
  endTime: string;    // "15:00"
  duration: number;   // minutes
}

export interface RecurringSchedule {
  frequency: 'daily' | 'weekly' | 'monthly';
  daysOfWeek?: number[]; // 0=Sunday, 1=Monday, etc.
  startDate: string;
  endDate?: string;
  exceptions?: string[]; // dates to exclude
}

export interface WorkingHours {
  [day: string]: {
    open: string;   // "09:00"
    close: string;  // "18:00"
    closed?: boolean;
  };
}

// ============================================================================
// BUSINESS BOOKING CONFIGURATION
// ============================================================================

export interface StaffMember {
  id: string;
  name: string;
  specializations: string[];
  availability: TimeSlot[];
  email?: string;
  phone?: string;
}

export interface ServiceOffering {
  id: string;
  name: string;
  description?: string;
  duration: number; // minutes
  price: number;
  staff: string[]; // staff IDs who can perform this service
  categoryId?: string;
}

export interface FitnessClass {
  id: string;
  name: string;
  description?: string;
  duration: number;
  capacity: number;
  trainer?: string;
  schedule: RecurringSchedule;
  price: number;
  difficulty?: 'beginner' | 'intermediate' | 'advanced';
}

export interface Trainer {
  id: string;
  name: string;
  specializations: string[];
  availability: TimeSlot[];
  hourlyRate: number;
  email?: string;
  phone?: string;
}

export interface Venue {
  id: string;
  name: string;
  description?: string;
  capacity: number;
  type: string;
  hourlyRate?: number;
  amenities: string[];
}

export interface Event {
  id: string;
  name: string;
  description?: string;
  venue: string;
  schedule: TimeSlot[];
  ticketPrice: number;
  capacity: number;
  categoryTags: string[];
}

export interface Resource {
  id: string;
  name: string;
  type: 'desk' | 'meeting-room' | 'phone-booth' | 'other';
  capacity: number;
  hourlyRate: number;
  dailyRate?: number;
  amenities: string[];
  location?: string;
}

export interface Table {
  id: string;
  seats: number;
  location: string;
  type: 'regular' | 'booth' | 'outdoor' | 'bar' | 'private';
  minPartySize?: number;
  maxPartySize?: number;
}

export interface BookingConfiguration {
  businessId: string;
  configType: string; // Sort Key: 'main'
  
  // Booking System Settings
  bookingEnabled: boolean;
  bookingType: BookingType;
  
  // Category-specific configuration
  configuration: {
    // Hair Salons & Beauty
    staff?: StaffMember[];
    services?: ServiceOffering[];
    
    // Fitness Centers
    classes?: FitnessClass[];
    trainers?: Trainer[];
    
    // Entertainment & Events
    venues?: Venue[];
    events?: Event[];
    
    // Co-working Spaces
    resources?: Resource[];
    
    // Restaurants
    tables?: Table[];
  };
  
  // General Settings
  advanceBookingDays: number;    // How far in advance bookings allowed
  cancellationHours: number;     // Hours before booking can be cancelled
  workingHours: WorkingHours;
  timeSlotDuration: number;      // Default slot duration in minutes
  bufferTime: number;            // Buffer between bookings in minutes
  autoConfirm: boolean;          // Auto-confirm bookings or require manual confirmation
  requireDeposit: boolean;       // Require deposit for bookings
  depositPercentage?: number;    // Percentage of total price as deposit
  
  createdAt: string;
  updatedAt: string;
}

// ============================================================================
// AVAILABILITY
// ============================================================================

export interface Availability {
  businessId: string;           // Partition Key
  dateSlot: string;            // Sort Key: "YYYY-MM-DD#HH:mm"
  
  available: boolean;
  resourceId?: string;         // staff/room/table/venue ID
  resourceType: ResourceType;
  
  // Slot details
  date: string;               // "2024-02-15"
  startTime: string;          // "14:00"
  endTime: string;            // "15:00"
  duration: number;           // minutes
  
  // Booking reference (if booked)
  bookingId?: string;
  customerId?: string;
  
  // Metadata
  price?: number;
  capacity?: number;          // for group bookings
  bookedCapacity?: number;    // current bookings
  
  // Special conditions
  specialPricing?: number;    // override price for this slot
  notes?: string;
  
  createdAt: string;
  updatedAt: string;
  
  // TTL for cleanup (30 days past)
  ttl?: number;
}

// ============================================================================
// BOOKINGS
// ============================================================================

export interface BookingData {
  // Hair Salons & Beauty
  serviceId?: string;
  staffId?: string;
  
  // Fitness Centers & Gyms
  classId?: string;
  trainerId?: string;
  participants?: number;
  
  // Entertainment & Events
  eventId?: string;
  venueId?: string;
  ticketType?: string;
  
  // Co-working Spaces
  resourceType?: string;
  amenities?: string[];
  
  // Restaurants
  tableId?: string;
  dietaryRestrictions?: string[];
  
  // Common fields across categories
  partySize?: number;          // Used by Entertainment, Restaurants
  specialRequests?: string;    // Used by Hair Salons, Restaurants
}

export interface Booking {
  businessId: string;          // Partition Key
  bookingId: string;          // Sort Key
  
  // Customer Information
  customerId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  
  // Booking Details
  bookingType: BookingType;
  status: BookingStatus;
  
  // Time & Resource
  date: string;               // "2024-02-15"
  startTime: string;          // "14:00"
  endTime: string;            // "15:00"
  duration: number;           // minutes
  resourceId?: string;        // staff/room/table ID
  resourceType?: ResourceType;
  
  // Category-specific data
  bookingData: BookingData;
  
  // Financial
  totalPrice: number;
  depositPaid?: number;
  paymentStatus: PaymentStatus;
  
  // Booking management
  confirmationCode: string;   // unique 8-character code
  notes?: string;
  cancellationReason?: string;
  noShowReason?: string;
  
  // Timestamps
  createdAt: string;
  updatedAt: string;
  bookedAt: string;
  confirmedAt?: string;
  completedAt?: string;
  cancelledAt?: string;
}

// ============================================================================
// API REQUEST/RESPONSE TYPES
// ============================================================================

export interface CreateBookingConfigRequest {
  businessId: string;
  bookingEnabled: boolean;
  bookingType: BookingType;
  configuration: BookingConfiguration['configuration'];
  advanceBookingDays: number;
  cancellationHours: number;
  workingHours: WorkingHours;
  timeSlotDuration: number;
  bufferTime: number;
  autoConfirm?: boolean;
  requireDeposit?: boolean;
  depositPercentage?: number;
}

export interface UpdateBookingConfigRequest extends Partial<CreateBookingConfigRequest> {
  businessId: string;
}

export interface SetAvailabilityRequest {
  businessId: string;
  startDate: string;
  endDate: string;
  resourceId?: string;
  resourceType: ResourceType;
  timeSlots: TimeSlot[];
  price?: number;
}

export interface CreateBookingRequest {
  businessId: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  date: string;
  startTime: string;
  duration: number;
  resourceId?: string;
  bookingData: BookingData;
}

export interface UpdateBookingStatusRequest {
  businessId: string;
  bookingId: string;
  status: BookingStatus;
  reason?: string;
}

export interface GetAvailabilityRequest {
  businessId: string;
  startDate: string;
  endDate: string;
  resourceId?: string;
  serviceId?: string;
}

export interface GetBookingsRequest {
  businessId?: string;
  customerId?: string;
  date?: string;
  status?: BookingStatus;
  resourceId?: string;
  startDate?: string;
  endDate?: string;
}

// Response Types
export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
}

export interface BookingConfigResponse extends ApiResponse<BookingConfiguration> {}
export interface BookingResponse extends ApiResponse<Booking> {}
export interface BookingsResponse extends ApiResponse<Booking[]> {}
export interface AvailabilityResponse extends ApiResponse<Availability[]> {}

// ============================================================================
// DYNAMODB TYPES
// ============================================================================

export interface DynamoDBBookingConfiguration {
  businessId: string;
  configType: string;
  bookingEnabled: boolean;
  bookingType: BookingType;
  configuration: string; // JSON stringified
  advanceBookingDays: number;
  cancellationHours: number;
  workingHours: string; // JSON stringified
  timeSlotDuration: number;
  bufferTime: number;
  autoConfirm: boolean;
  requireDeposit: boolean;
  depositPercentage?: number;
  createdAt: string;
  updatedAt: string;
}

export interface DynamoDBAvailability {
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
  specialPricing?: number;
  notes?: string;
  createdAt: string;
  updatedAt: string;
  ttl?: number;
}

export interface DynamoDBBooking {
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
  bookingData: string; // JSON stringified
  totalPrice: number;
  depositPaid?: number;
  paymentStatus: PaymentStatus;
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

// ============================================================================
// CATEGORY-SPECIFIC HELPERS
// ============================================================================

export interface CategoryBookingDefaults {
  'hair-salons': {
    timeSlotDuration: 60;
    bufferTime: 15;
    advanceBookingDays: 30;
    cancellationHours: 24;
    requireDeposit: false;
  };
  'fitness': {
    timeSlotDuration: 60;
    bufferTime: 0;
    advanceBookingDays: 14;
    cancellationHours: 2;
    requireDeposit: false;
  };
  'entertainment': {
    timeSlotDuration: 120;
    bufferTime: 30;
    advanceBookingDays: 60;
    cancellationHours: 48;
    requireDeposit: true;
  };
  'coworking': {
    timeSlotDuration: 60;
    bufferTime: 0;
    advanceBookingDays: 7;
    cancellationHours: 1;
    requireDeposit: false;
  };
  'restaurants': {
    timeSlotDuration: 90;
    bufferTime: 15;
    advanceBookingDays: 30;
    cancellationHours: 4;
    requireDeposit: false;
  };
}

export const BOOKING_CATEGORY_MAPPING: Record<string, BookingType> = {
  'hair-salons': 'individual-appointments',
  'fitness': 'class-and-training',
  'entertainment': 'event-venue',
  'coworking': 'resource-reservation',
  'restaurants': 'table-reservations',
}; 