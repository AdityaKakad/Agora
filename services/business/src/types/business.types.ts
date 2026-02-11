// ============================================================================
// BUSINESS CATEGORIES
// ============================================================================

export interface BusinessCategory {
  id: string;
  name: string;
  description: string;
  icon: string;
  fields: BusinessField[];
}

export interface BusinessField {
  id: string;
  label: string;
  type: 'text' | 'textarea' | 'number' | 'select' | 'multiselect' | 'time' | 'url' | 'email' | 'phone';
  required: boolean;
  placeholder?: string;
  options?: string[];
  validation?: {
    min?: number;
    max?: number;
    pattern?: string;
  };
}

// ============================================================================
// BUSINESS PROFILE DATA
// ============================================================================

export interface BusinessProfile {
  businessId: string;
  userId: string;
  categoryId: string;
  businessName: string;
  description?: string;
  address: {
    street: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
  };
  phone: string;
  email?: string;
  website?: string;
  
  // Category-specific fields
  categoryData: Record<string, any>;
  
  // Setup tracking
  setupComplete: boolean;
  setupSteps: {
    categorySelected: boolean;
    profileCompleted: boolean;
    verificationCompleted?: boolean;
  };
  
  // Timestamps
  createdAt: string;
  updatedAt: string;
}

// ============================================================================
// API REQUEST/RESPONSE TYPES
// ============================================================================

export interface CategorySelectionRequest {
  businessId: string;
  categoryId: string;
}

export interface BusinessProfileRequest {
  businessId: string;
  businessName: string;
  description?: string;
  address: {
    street: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
  };
  phone: string;
  email?: string;
  website?: string;
  categoryData: Record<string, any>;
}

export interface BusinessSetupStatusResponse {
  businessId: string;
  setupComplete: boolean;
  currentStep: 'category' | 'profile' | 'complete';
  setupSteps: {
    categorySelected: boolean;
    profileCompleted: boolean;
    verificationCompleted?: boolean;
  };
  categoryId?: string;
  businessProfile?: BusinessProfile;
}

export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
}

// ============================================================================
// DYNAMODB TYPES
// ============================================================================

export interface DynamoDBBusinessProfile {
  businessId: string;
  profile: string; // Sort key, always 'main'
  userId: string;
  categoryId: string;
  businessName: string;
  description?: string;
  addressStreet: string;
  addressCity: string;
  addressState: string;
  addressZipCode: string;
  addressCountry: string;
  phone: string;
  email?: string;
  website?: string;
  categoryData: string; // JSON stringified
  setupComplete: boolean;
  setupStepsCategorySelected: boolean;
  setupStepsProfileCompleted: boolean;
  setupStepsVerificationCompleted?: boolean;
  createdAt: string;
  updatedAt: string;
  
  // GSI fields
  industry: string; // For IndustryLocationIndex
  location: string; // For IndustryLocationIndex (city-state)
}

// ============================================================================
// PREDEFINED BUSINESS CATEGORIES
// ============================================================================

export const BUSINESS_CATEGORIES: BusinessCategory[] = [
  {
    id: 'hair-salons',
    name: 'Hair Salons & Beauty',
    description: 'Hair salons, barbershops, beauty parlors, and personal care services',
    icon: '✂️',
    fields: [
      {
        id: 'services',
        label: 'Services Offered',
        type: 'multiselect',
        required: true,
        options: ['Haircut', 'Hair Color', 'Hair Styling', 'Manicure', 'Pedicure', 'Facial', 'Massage', 'Eyebrow Threading', 'Hair Treatment', 'Makeup'],
      },
      {
        id: 'operatingHours',
        label: 'Operating Hours',
        type: 'textarea',
        required: true,
        placeholder: 'Mon-Fri: 9AM-7PM, Sat: 9AM-5PM, Sun: Closed',
      },
      {
        id: 'numberOfStaff',
        label: 'Number of Staff',
        type: 'number',
        required: true,
        validation: { min: 1, max: 50 },
      },
      {
        id: 'appointmentDuration',
        label: 'Average Appointment Duration (minutes)',
        type: 'number',
        required: true,
        validation: { min: 15, max: 300 },
      },
      {
        id: 'specializations',
        label: 'Specializations',
        type: 'multiselect',
        required: false,
        options: ['Bridal Styling', 'Color Specialist', 'Curly Hair Expert', 'Extensions', 'Balayage', 'Keratin Treatment'],
      },
    ],
  },
  {
    id: 'fitness',
    name: 'Fitness Centers & Gyms',
    description: 'Gyms, fitness studios, personal training, and wellness centers',
    icon: '💪',
    fields: [
      {
        id: 'facilityType',
        label: 'Facility Type',
        type: 'select',
        required: true,
        options: ['Traditional Gym', 'CrossFit Box', 'Yoga Studio', 'Pilates Studio', 'Dance Studio', 'Martial Arts', 'Personal Training Studio'],
      },
      {
        id: 'operatingHours',
        label: 'Operating Hours',
        type: 'textarea',
        required: true,
        placeholder: 'Mon-Fri: 5AM-10PM, Sat-Sun: 7AM-8PM',
      },
      {
        id: 'membershipCapacity',
        label: 'Maximum Members/Capacity',
        type: 'number',
        required: true,
        validation: { min: 10, max: 2000 },
      },
      {
        id: 'equipment',
        label: 'Equipment Available',
        type: 'multiselect',
        required: true,
        options: ['Cardio Machines', 'Free Weights', 'Resistance Machines', 'Functional Training', 'Pool', 'Sauna', 'Group Class Studio', 'Locker Rooms'],
      },
      {
        id: 'classTypes',
        label: 'Classes Offered',
        type: 'multiselect',
        required: false,
        options: ['Yoga', 'Pilates', 'Spin', 'Zumba', 'CrossFit', 'HIIT', 'Strength Training', 'Aqua Fitness', 'Martial Arts'],
      },
    ],
  },
  {
    id: 'restaurants',
    name: 'Restaurants & Food Service',
    description: 'Restaurants, cafes, food trucks, and catering services',
    icon: '🍽️',
    fields: [
      {
        id: 'cuisineType',
        label: 'Cuisine Type',
        type: 'multiselect',
        required: true,
        options: ['American', 'Italian', 'Mexican', 'Chinese', 'Indian', 'Japanese', 'Thai', 'Mediterranean', 'French', 'Other'],
      },
      {
        id: 'serviceType',
        label: 'Service Type',
        type: 'multiselect',
        required: true,
        options: ['Dine-in', 'Takeout', 'Delivery', 'Catering', 'Drive-through', 'Food Truck'],
      },
      {
        id: 'operatingHours',
        label: 'Operating Hours',
        type: 'textarea',
        required: true,
        placeholder: 'Mon-Thu: 11AM-9PM, Fri-Sat: 11AM-10PM, Sun: 12PM-8PM',
      },
      {
        id: 'seatingCapacity',
        label: 'Seating Capacity',
        type: 'number',
        required: true,
        validation: { min: 5, max: 500 },
      },
      {
        id: 'priceRange',
        label: 'Price Range',
        type: 'select',
        required: true,
        options: ['$ (Under $15)', '$$ ($15-30)', '$$$ ($30-60)', '$$$$ (Over $60)'],
      },
      {
        id: 'dietaryOptions',
        label: 'Dietary Options',
        type: 'multiselect',
        required: false,
        options: ['Vegetarian', 'Vegan', 'Gluten-Free', 'Halal', 'Kosher', 'Keto-Friendly', 'Low-Carb'],
      },
    ],
  },
  {
    id: 'entertainment',
    name: 'Entertainment & Events',
    description: 'Bowling alleys, escape rooms, event venues, and entertainment centers',
    icon: '🎯',
    fields: [
      {
        id: 'entertainmentType',
        label: 'Entertainment Type',
        type: 'multiselect',
        required: true,
        options: ['Bowling', 'Escape Rooms', 'Arcade', 'Mini Golf', 'Laser Tag', 'Karaoke', 'Event Venue', 'Amusement Center'],
      },
      {
        id: 'operatingHours',
        label: 'Operating Hours',
        type: 'textarea',
        required: true,
        placeholder: 'Mon-Thu: 4PM-10PM, Fri-Sat: 12PM-12AM, Sun: 12PM-9PM',
      },
      {
        id: 'capacity',
        label: 'Maximum Capacity',
        type: 'number',
        required: true,
        validation: { min: 10, max: 1000 },
      },
      {
        id: 'ageGroups',
        label: 'Target Age Groups',
        type: 'multiselect',
        required: true,
        options: ['Kids (5-12)', 'Teens (13-17)', 'Adults (18-35)', 'Families', 'Seniors (55+)', 'Corporate Groups'],
      },
      {
        id: 'facilities',
        label: 'Facilities',
        type: 'multiselect',
        required: false,
        options: ['Parking', 'Food Service', 'Bar', 'Private Rooms', 'Party Packages', 'Birthday Parties', 'Corporate Events'],
      },
      {
        id: 'bookingDuration',
        label: 'Typical Booking Duration (hours)',
        type: 'number',
        required: true,
        validation: { min: 0.5, max: 8 },
      },
    ],
  },
  {
    id: 'coworking',
    name: 'Co-working Spaces & Services',
    description: 'Co-working spaces, meeting rooms, and professional services',
    icon: '💼',
    fields: [
      {
        id: 'spaceType',
        label: 'Space Type',
        type: 'multiselect',
        required: true,
        options: ['Open Workspace', 'Private Offices', 'Meeting Rooms', 'Conference Rooms', 'Hot Desks', 'Dedicated Desks', 'Event Space'],
      },
      {
        id: 'operatingHours',
        label: 'Operating Hours',
        type: 'textarea',
        required: true,
        placeholder: 'Mon-Fri: 6AM-10PM, Sat-Sun: 8AM-6PM',
      },
      {
        id: 'totalWorkstations',
        label: 'Total Workstations',
        type: 'number',
        required: true,
        validation: { min: 5, max: 500 },
      },
      {
        id: 'amenities',
        label: 'Amenities',
        type: 'multiselect',
        required: true,
        options: ['High-Speed WiFi', 'Printing/Scanning', 'Coffee/Tea', 'Kitchen', 'Phone Booths', 'Storage Lockers', 'Reception Services', '24/7 Access'],
      },
      {
        id: 'membershipTypes',
        label: 'Membership Types',
        type: 'multiselect',
        required: true,
        options: ['Hourly', 'Daily', 'Weekly', 'Monthly', 'Hot Desk', 'Dedicated Desk', 'Private Office', 'Meeting Room Only'],
      },
      {
        id: 'targetClients',
        label: 'Target Clients',
        type: 'multiselect',
        required: false,
        options: ['Freelancers', 'Startups', 'Remote Workers', 'Small Businesses', 'Consultants', 'Creative Professionals', 'Tech Companies'],
      },
    ],
  },
]; 