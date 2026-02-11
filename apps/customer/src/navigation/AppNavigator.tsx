import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import React, { useEffect } from 'react';
import Icon from 'react-native-vector-icons/Ionicons';

import type { RootStackParamList, MainTabParamList, AuthStackParamList } from '../types/navigation';
import { HomeScreen } from '../screens/HomeScreen';
import { DealsScreen } from '../screens/DealsScreen';
import { FavoritesScreen } from '../screens/FavoritesScreen';
import StoreDiscoveryScreen from '../screens/StoreDiscoveryScreen';
import StoreProfileScreen from '../screens/StoreProfileScreen';
import { RedemptionsScreen } from '../screens/RedemptionsScreen';
import { BookingsScreen } from '../screens/BookingsScreen';
import { ChatScreen } from '../screens/ChatScreen';
import { ProfileScreen } from '../screens/ProfileScreen';
import { LoginScreen } from '../screens/LoginScreen';
import { SignUpScreen } from '../screens/SignUpScreen';
import { EmailVerificationScreen } from '../screens/EmailVerificationScreen';
import { ForgotPasswordScreen } from '../screens/ForgotPasswordScreen';
import { ResetPasswordScreen } from '../screens/ResetPasswordScreen';
import BusinessBookingScreen from '../screens/BusinessBookingScreen';
import BookingFormScreen from '../screens/BookingFormScreen';
import BookingConfirmationScreen from '../screens/BookingConfirmationScreen';
import { useAuthStore } from '../stores/authStore';
import AIAgentChatScreen from '../screens/AIAgentChatScreen';
import AIPersonalityConfigScreen from '../screens/AIPersonalityConfigScreen';
import AIAgentHomeScreen from '../screens/AIAgentHomeScreen';
import { theme } from '../theme';

const Stack = createStackNavigator<RootStackParamList>();
const AuthStack = createStackNavigator<AuthStackParamList>();
const Tab = createBottomTabNavigator<MainTabParamList>();

const AuthNavigator = (): React.ReactElement => {
  return (
    <AuthStack.Navigator
      screenOptions={{
        headerShown: false,
        gestureEnabled: true,
        presentation: 'card',
        animationTypeForReplace: 'push',
        cardStyle: { flex: 1 }, // Fix for web scrolling
      }}
    >
      <AuthStack.Screen name="Login" component={LoginScreen} />
      <AuthStack.Screen name="SignUp" component={SignUpScreen} />
      <AuthStack.Screen name="EmailVerification" component={EmailVerificationScreen} />
      <AuthStack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
      <AuthStack.Screen name="ResetPassword" component={ResetPasswordScreen} />
    </AuthStack.Navigator>
  );
};

const MainTabs = (): React.ReactElement => {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: theme.primary.main,
        tabBarInactiveTintColor: theme.neutral[400],
        tabBarStyle: {
          backgroundColor: theme.background.primary,
          borderTopColor: theme.neutral[200],
          height: 90,
          paddingBottom: 34,
          paddingTop: 8,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '500',
        },
      }}
    >
      <Tab.Screen 
        name="Home" 
        component={HomeScreen}
        options={{
          tabBarIcon: ({ color, size, focused }) => (
            <Icon 
              name={focused ? 'home' : 'home-outline'} 
              size={size} 
              color={color} 
            />
          ),
        }}
      />
      <Tab.Screen 
        name="Deals" 
        component={DealsScreen}
        options={{
          tabBarIcon: ({ color, size, focused }) => (
            <Icon 
              name={focused ? 'pricetag' : 'pricetag-outline'} 
              size={size} 
              color={color} 
            />
          ),
        }}
      />
      <Tab.Screen 
        name="Stores" 
        component={StoreDiscoveryScreen}
        options={{
          title: 'Stores',
          tabBarIcon: ({ color, size, focused }) => (
            <Icon 
              name={focused ? 'storefront' : 'storefront-outline'} 
              size={size} 
              color={color} 
            />
          ),
        }}
      />
      <Tab.Screen 
        name="Redemptions" 
        component={RedemptionsScreen}
        options={{
          tabBarIcon: ({ color, size, focused }) => (
            <Icon 
              name={focused ? 'ticket' : 'ticket-outline'} 
              size={size} 
              color={color} 
            />
          ),
        }}
      />
      <Tab.Screen 
        name="Bookings" 
        component={BookingsScreen}
        options={{
          tabBarIcon: ({ color, size, focused }) => (
            <Icon 
              name={focused ? 'calendar' : 'calendar-outline'} 
              size={size} 
              color={color} 
            />
          ),
        }}
      />
      <Tab.Screen 
        name="AIAgent" 
        component={AIAgentHomeScreen}
        options={{
          title: 'AI Agent',
          tabBarIcon: ({ color, size, focused }) => (
            <Icon 
              name={focused ? 'chatbubbles' : 'chatbubbles-outline'} 
              size={size} 
              color={color} 
            />
          ),
        }}
      />
      <Tab.Screen 
        name="Profile" 
        component={ProfileScreen}
        options={{
          tabBarIcon: ({ color, size, focused }) => (
            <Icon 
              name={focused ? 'person' : 'person-outline'} 
              size={size} 
              color={color} 
            />
          ),
        }}
      />
    </Tab.Navigator>
  );
};

export const AppNavigator = (): React.ReactElement => {
  const { isAuthenticated, checkAuthStatus } = useAuthStore();

  useEffect(() => {
    // Check authentication status when app starts
    checkAuthStatus();
  }, [checkAuthStatus]);

  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          cardStyle: { flex: 1 }, // Fix for web scrolling
        }}
      >
        {isAuthenticated ? (
          <>
            <Stack.Screen name="Main" component={MainTabs} />
            <Stack.Screen 
              name="BusinessBooking" 
              component={BusinessBookingScreen} 
              options={{ 
                headerShown: true, 
                title: 'Book Appointment',
                headerBackTitle: 'Back'
              }} 
            />
            <Stack.Screen 
              name="BookingForm" 
              component={BookingFormScreen} 
              options={{ 
                headerShown: true, 
                title: 'Booking Details',
                headerBackTitle: 'Back'
              }} 
            />
            <Stack.Screen 
              name="BookingConfirmation" 
              component={BookingConfirmationScreen} 
              options={{ 
                headerShown: true, 
                title: 'Confirm Booking',
                headerBackTitle: 'Back'
              }} 
            />
            <Stack.Screen 
              name="AIAgentChat" 
              component={AIAgentChatScreen} 
              options={{ headerShown: false }} 
            />
            <Stack.Screen 
              name="AIPersonalityConfig" 
              component={AIPersonalityConfigScreen} 
              options={{ title: 'AI Agent Settings' }} 
            />
            <Stack.Screen 
              name="StoreProfile" 
              component={StoreProfileScreen} 
              options={{ headerShown: false }} 
            />
          </>
        ) : (
          <Stack.Screen name="Auth" component={AuthNavigator} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};
