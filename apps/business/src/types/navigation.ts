import { NavigatorScreenParams } from '@react-navigation/native';

export type RootStackParamList = {
  // Top-level navigation containers
  Main: undefined;
  Auth: undefined;
  
  // Individual screens (accessible via nested navigation)
  Dashboard: undefined;
  Deals: undefined;
  Bookings: undefined;
  Chat: undefined;
  Profile: undefined;
  
  // Deal Management
  DealCreation: undefined;
  EditDeal: { dealId: string };
  
  // Business Setup
  CategorySelection: undefined;
  BusinessDetails: undefined;
  
  // Authentication
  Login: undefined;
  SignUp: undefined;
  ForgotPassword: undefined;
  ResetPassword: { token: string };
  EmailVerification: { email: string };
  
  // Booking Management
  BookingsDashboard: undefined;
  BookingConfiguration: undefined;
  BookingDetails: { bookingId: string };
  CalendarView: undefined;
  AvailabilityManagement: undefined;
  
  // AI Agent Management
  AIAgentHome: undefined;
  ConversationAnalytics: undefined;
  InterventionQueue: undefined;
  AIConfiguration: undefined;
  BundleManagement: undefined;
};

export type MainTabParamList = {
  Dashboard: undefined;
  Deals: undefined;
  Bookings: undefined;
  Chat: undefined;
  AIAgent: NavigatorScreenParams<AIAgentStackParamList> | undefined;
  Profile: undefined;
};

export type BookingsStackParamList = {
  BookingsDashboard: undefined;
  BookingConfiguration: undefined;
  AvailabilityManagement: undefined;
  BookingDetails: { bookingId: string };
  CalendarView: undefined;
};

export type DealsStackParamList = {
  DealsList: undefined;
  CreateDeal: undefined;
  EditDeal: { dealData: any };
};

export type AuthStackParamList = {
  Welcome: undefined;
  Login: undefined;
  SignUp: undefined;
  EmailVerification: { email: string };
  ForgotPassword: undefined;
  ResetPassword: { email: string };
  CategorySelection: undefined;
  BusinessDetails: { categoryId: string; categoryName: string };
};

export type AIAgentStackParamList = {
  AIAgentHome: undefined;
  InterventionQueue: undefined;
  BundleManagement: undefined;
  InventoryManagement: undefined;
  PartnershipDiscovery: undefined;
  PartnershipManagement: undefined;
  AIConfiguration: undefined;
}; 