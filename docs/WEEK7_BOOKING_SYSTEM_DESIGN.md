# Week 7: Booking System Design & Implementation Plan

## 🎯 Overview

Design and implement a flexible, category-specific booking system that supports different business types with their unique booking requirements.

## 📋 Category-Specific Booking Requirements

### **Booking-Enabled Categories**

#### 1. **Hair Salons & Beauty** (`hair-salons`) ✂️
- **Booking Type**: `individual-appointments`
- **Features**:
  - Staff assignment (choose specific stylist/therapist)
  - Service selection with durations
  - Individual time slots
  - Recurring appointments
- **Data Required**: Staff list, services menu, appointment durations

#### 2. **Fitness Centers & Gyms** (`fitness`) 💪
- **Booking Type**: `class-and-training`
- **Features**:
  - Group class bookings with capacity limits
  - Personal training sessions
  - Equipment reservations (optional)
  - Membership tier restrictions
- **Data Required**: Class schedules, trainer availability, capacity limits

#### 3. **Entertainment & Events** (`entertainment`) 🎯
- **Booking Type**: `event-venue`
- **Features**:
  - Event ticket sales
  - Venue/lane reservations
  - Group bookings
  - Time-based pricing
- **Data Required**: Venue capacity, event schedules, pricing tiers

#### 4. **Co-working Spaces** (`coworking`) 💼
- **Booking Type**: `resource-reservation`
- **Features**:
  - Hot desk booking
  - Meeting room reservations
  - Day/hourly rates
  - Membership access control
- **Data Required**: Room types, desk availability, pricing models

#### 5. **Restaurants** (`restaurants`) 🍽️ - *Optional*
- **Booking Type**: `table-reservations`
- **Features**:
  - Table reservations
  - Party size management
  - Peak time restrictions
  - Waitlist functionality
- **Data Required**: Table configurations, seating capacity

---

## 🗄️ Database Schema Design

### **1. Business Booking Configuration Table**
```typescript
// DynamoDB Table: agora-dev-booking-config
interface BookingConfiguration {
  businessId: string;           // Partition Key
  configType: string;          // Sort Key: 'main'
  
  // Booking System Settings
  bookingEnabled: boolean;
  bookingType: 'individual-appointments' | 'class-and-training' | 'event-venue' | 'resource-reservation' | 'table-reservations';
  
  // Category-specific configuration
  configuration: {
    // Hair Salons & Beauty
    staff?: Array<{
      id: string;
      name: string;
      specializations: string[];
      availability: TimeSlot[];
    }>;
    services?: Array<{
      id: string;
      name: string;
      duration: number; // minutes
      price: number;
      staff: string[]; // staff IDs who can perform this service
    }>;
    
    // Fitness Centers
    classes?: Array<{
      id: string;
      name: string;
      duration: number;
      capacity: number;
      trainer?: string;
      schedule: RecurringSchedule;
    }>;
    trainers?: Array<{
      id: string;
      name: string;
      specializations: string[];
      availability: TimeSlot[];
    }>;
    
    // Entertainment & Events
    venues?: Array<{
      id: string;
      name: string;
      capacity: number;
      type: string;
      hourlyRate?: number;
    }>;
    events?: Array<{
      id: string;
      name: string;
      venue: string;
      schedule: TimeSlot[];
      ticketPrice: number;
    }>;
    
    // Co-working Spaces
    resources?: Array<{
      id: string;
      name: string;
      type: 'desk' | 'meeting-room' | 'phone-booth';
      capacity: number;
      hourlyRate: number;
      amenities: string[];
    }>;
    
    // Restaurants
    tables?: Array<{
      id: string;
      seats: number;
      location: string;
      type: 'regular' | 'booth' | 'outdoor';
    }>;
  };
  
  // General Settings
  advanceBookingDays: number;    // How far in advance bookings allowed
  cancellationHours: number;     // Hours before booking can be cancelled
  workingHours: {
    [day: string]: {
      open: string;   // "09:00"
      close: string;  // "18:00"
      closed?: boolean;
    };
  };
  timeSlotDuration: number;      // Default slot duration in minutes
  bufferTime: number;            // Buffer between bookings in minutes
  
  createdAt: string;
  updatedAt: string;
}
```

### **2. Availability Table**
```typescript
// DynamoDB Table: agora-dev-availability
interface Availability {
  businessId: string;           // Partition Key
  dateSlot: string;            // Sort Key: "YYYY-MM-DD#HH:mm"
  
  available: boolean;
  resourceId?: string;         // staff/room/table/venue ID
  resourceType: string;        // 'staff', 'room', 'table', 'venue', 'general'
  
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
  
  createdAt: string;
  updatedAt: string;
  
  // TTL for cleanup (30 days past)
  ttl?: number;
}

// GSI: ResourceAvailabilityIndex
// PK: businessId#resourceId, SK: dateSlot
```

### **3. Bookings Table**
```typescript
// DynamoDB Table: agora-dev-bookings
interface Booking {
  businessId: string;          // Partition Key
  bookingId: string;          // Sort Key
  
  // Customer Information
  customerId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  
  // Booking Details
  bookingType: string;        // matches business booking type
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed' | 'no-show';
  
  // Time & Resource
  date: string;               // "2024-02-15"
  startTime: string;          // "14:00"
  endTime: string;            // "15:00"
  duration: number;           // minutes
  resourceId?: string;        // staff/room/table ID
  resourceType?: string;
  
  // Category-specific data
  bookingData: {
    // Hair Salons
    serviceId?: string;
    staffId?: string;
    specialRequests?: string;
    
    // Fitness
    classId?: string;
    trainerId?: string;
    participants?: number;
    
    // Entertainment
    eventId?: string;
    venueId?: string;
    partySize?: number;
    ticketType?: string;
    
    // Coworking
    resourceType?: string;
    amenities?: string[];
    
    // Restaurants
    tableId?: string;
    partySize?: number;
    specialRequests?: string;
  };
  
  // Financial
  totalPrice: number;
  depositPaid?: number;
  paymentStatus: 'pending' | 'paid' | 'refunded';
  
  // Timestamps
  createdAt: string;
  updatedAt: string;
  bookedAt: string;
}

// GSI: CustomerBookingsIndex
// PK: customerId, SK: createdAt
```

---

## 🔌 API Endpoints Design

### **Business Management APIs**

#### **Booking Configuration**
```typescript
// Configure booking system for business
POST /business/booking/configure
{
  bookingEnabled: boolean;
  bookingType: string;
  configuration: BookingConfiguration;
  workingHours: WorkingHours;
  // ... other settings
}

// Get current booking configuration
GET /business/booking/configure

// Update specific configuration
PUT /business/booking/configure
```

#### **Availability Management**
```typescript
// Set availability for date range
POST /business/booking/availability
{
  startDate: string;
  endDate: string;
  resourceId?: string;
  timeSlots: TimeSlot[];
}

// Get availability for date range
GET /business/booking/availability?startDate=2024-02-15&endDate=2024-02-20&resourceId=staff-1

// Bulk update availability
PUT /business/booking/availability/bulk
```

#### **Booking Management**
```typescript
// Get business bookings
GET /business/bookings?date=2024-02-15&status=confirmed&resourceId=staff-1

// Update booking status
PUT /business/bookings/{bookingId}/status
{
  status: 'confirmed' | 'cancelled';
  reason?: string;
}

// Get booking analytics
GET /business/booking/analytics?startDate=2024-02-01&endDate=2024-02-29
```

### **Customer APIs**

#### **Discovery & Availability**
```typescript
// Get available time slots for a business
GET /bookings/availability/{businessId}?date=2024-02-15&service=haircut

// Get booking configuration for business (what they offer)
GET /bookings/business/{businessId}/info
```

#### **Booking Creation**
```typescript
// Create a new booking
POST /bookings
{
  businessId: string;
  date: string;
  startTime: string;
  serviceId?: string;
  resourceId?: string;
  bookingData: any;
  customerInfo: CustomerInfo;
}

// Get customer's bookings
GET /bookings/customer?status=upcoming

// Cancel booking
DELETE /bookings/{bookingId}
```

---

## 🏗️ Implementation Phases

### **Phase 1: Backend Infrastructure (Days 1-2)**
1. ✅ Create DynamoDB tables and indexes
2. ✅ Implement booking service APIs
3. ✅ Add booking configuration to business profile
4. ✅ Create category-specific booking logic

### **Phase 2: Business App Configuration (Days 3-4)**
1. ✅ Add booking setup screens per category
2. ✅ Implement availability management interface
3. ✅ Create booking dashboard for businesses
4. ✅ Add booking notifications and management

### **Phase 3: Customer App Booking (Days 5-6)**
1. ✅ Add booking availability display
2. ✅ Implement booking creation flow
3. ✅ Create booking history and management
4. ✅ Add booking confirmations and reminders

### **Phase 4: Integration & Testing (Day 7)**
1. ✅ Google Calendar integration setup
2. ✅ End-to-end testing of booking flows
3. ✅ Cross-platform compatibility testing
4. ✅ Performance optimization

---

## ✅ Success Criteria

### **Business Management**
- [ ] Businesses can configure their booking system based on category
- [ ] Availability management works for different resource types
- [ ] Booking dashboard shows real-time booking status
- [ ] Conflict prevention works correctly

### **Customer Experience**
- [ ] Customers can view available time slots
- [ ] Booking creation works smoothly for all categories
- [ ] Booking confirmations and reminders work
- [ ] Booking history and management functional

### **System Integration**
- [ ] Calendar integration syncs properly
- [ ] Real-time updates between business and customer apps
- [ ] Proper error handling and edge cases
- [ ] Performance meets standards

---

This design provides a flexible foundation that can accommodate the unique needs of each business category while maintaining a consistent user experience. 