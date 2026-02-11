export type RootStackParamList = {
  Auth: undefined;
  Main: undefined;
  // Add booking flow screens
  BusinessBooking: { businessId: string };
  BookingForm: { 
    businessId: string;
    selectedSlot?: {
      date: string;
      startTime: string;
      endTime: string;
      price?: number;
    };
    negotiatedPrice?: number;
    offerDetails?: any;
  };
  BookingConfirmation: {
    bookingDetails: {
      businessId: string;
      businessName: string;
      date: string;
      startTime: string;
      endTime: string;
      customerDetails: any;
      price?: number;
    };
    businessId?: string;
    bookingData?: any;
  };
  
  // AI Agent screens
  AIAgentChat: {
    businessId: string;
    businessName: string;
    dealId?: string;
  };
  AIPersonalityConfig: undefined;
  
  // Store Discovery screens
  StoreProfile: {
    businessId: string;
  };
};

export type AuthStackParamList = {
  Login: undefined;
  SignUp: undefined;
  EmailVerification: { email: string };
  ForgotPassword: undefined;
  ResetPassword: {
    email: string;
  };
};

export type MainTabParamList = {
  Home: undefined;
  Deals: undefined;
  Stores: undefined;
  Redemptions: undefined;
  Bookings: undefined;
  AIAgent: undefined;
  Profile: undefined;
};

export type CustomerStackParamList = RootStackParamList;
