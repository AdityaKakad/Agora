import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import React, { useEffect, useRef } from 'react';
import { View } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';

import type { RootStackParamList, MainTabParamList, AuthStackParamList, DealsStackParamList, BookingsStackParamList } from '../types/navigation';
import DashboardScreen from '../screens/DashboardScreen';
import { DealsScreen } from '../screens/DealsScreen';
import { DealCreationScreen } from '../screens/DealCreationScreen';
import { EditDealScreen } from '../screens/EditDealScreen';
import { BookingsDashboardScreen } from '../screens/BookingsDashboardScreen';
import { BookingConfigurationScreen } from '../screens/BookingConfigurationScreen';
import { AvailabilityManagementScreen } from '../screens/AvailabilityManagementScreen';
import { BookingDetailsScreen } from '../screens/BookingDetailsScreen';
import { CalendarViewScreen } from '../screens/CalendarViewScreen';
import { ChatScreen } from '../screens/ChatScreen';
import { ProfileScreen } from '../screens/ProfileScreen';
import { LoginScreen } from '../screens/LoginScreen';
import { SignUpScreen } from '../screens/SignUpScreen';
import { EmailVerificationScreen } from '../screens/EmailVerificationScreen';
import { ForgotPasswordScreen } from '../screens/ForgotPasswordScreen';
import { ResetPasswordScreen } from '../screens/ResetPasswordScreen';
import { CategorySelectionScreen } from '../screens/CategorySelectionScreen';
import { BusinessDetailsScreen } from '../screens/BusinessDetailsScreen';
import { useAuthStore } from '../stores/authStore';
import AIAgentHomeScreen from '../screens/AIAgentHomeScreen';
import ConversationAnalyticsScreen from '../screens/ConversationAnalyticsScreen';
import InterventionQueueScreen from '../screens/InterventionQueueScreen';
import BundleManagementScreen from '../screens/BundleManagementScreen';
import PartnershipDiscoveryScreen from '../screens/PartnershipDiscoveryScreen';
import PartnershipManagementScreen from '../screens/PartnershipManagementScreen';
import AIConfigurationScreen from '../screens/AIConfigurationScreen';
import InventoryManagementScreen from '../screens/InventoryManagementScreen';
import { theme } from '../theme';

const Stack = createStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<MainTabParamList>();
const AuthStack = createStackNavigator<AuthStackParamList>();
const DealsStack = createStackNavigator<DealsStackParamList>();
const BookingsStack = createStackNavigator<BookingsStackParamList>();
const AIAgentStack = createStackNavigator();

const DealsStackNavigator = (): React.ReactElement => {
  return (
    <DealsStack.Navigator
      initialRouteName="DealsList"
      screenOptions={{
        headerShown: false,
        gestureEnabled: true,
        presentation: 'card',
        cardStyle: { backgroundColor: theme.background.secondary },
      }}
    >
      <DealsStack.Screen name="DealsList" component={DealsScreen} />
      <DealsStack.Screen name="CreateDeal" component={DealCreationScreen} />
      <DealsStack.Screen name="EditDeal" component={EditDealScreen} />
    </DealsStack.Navigator>
  );
};

const BookingsStackNavigator = (): React.ReactElement => {
  return (
    <BookingsStack.Navigator
      screenOptions={{
        headerShown: false,
        gestureEnabled: true,
        presentation: 'card',
        cardStyle: { backgroundColor: theme.background.secondary },
      }}
    >
      <BookingsStack.Screen name="BookingsDashboard" component={BookingsDashboardScreen} />
      <BookingsStack.Screen name="BookingConfiguration" component={BookingConfigurationScreen} />
      <BookingsStack.Screen name="AvailabilityManagement" component={AvailabilityManagementScreen} />
      <BookingsStack.Screen name="BookingDetails" component={BookingDetailsScreen} />
      <BookingsStack.Screen name="CalendarView" component={CalendarViewScreen} />
    </BookingsStack.Navigator>
  );
};

const AuthScreens = (): React.ReactElement => {
  return (
    <AuthStack.Navigator
      screenOptions={{
        headerShown: false,
        gestureEnabled: true,
        presentation: 'card',
        animationTypeForReplace: 'push',
        cardStyle: { 
          flex: 1, 
          backgroundColor: theme.background.secondary 
        },
      }}
    >
      <AuthStack.Screen name="Login" component={LoginScreen} />
      <AuthStack.Screen name="SignUp" component={SignUpScreen} />
      <AuthStack.Screen name="EmailVerification" component={EmailVerificationScreen} />
      <AuthStack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
      <AuthStack.Screen name="ResetPassword" component={ResetPasswordScreen} />
      <AuthStack.Screen name="CategorySelection" component={CategorySelectionScreen} />
      <AuthStack.Screen name="BusinessDetails" component={BusinessDetailsScreen} />
    </AuthStack.Navigator>
  );
};

const AIAgentStackNavigator = (): React.ReactElement => {
  return (
    <AIAgentStack.Navigator
      screenOptions={{
        headerShown: false,
        gestureEnabled: true,
        presentation: 'card',
        cardStyle: { backgroundColor: theme.background.secondary },
      }}
    >
      <AIAgentStack.Screen name="AIAgentHome" component={AIAgentHomeScreen} />
      <AIAgentStack.Screen name="ConversationMonitor" component={ConversationAnalyticsScreen} />
      <AIAgentStack.Screen name="Analytics" component={ConversationAnalyticsScreen} />
      <AIAgentStack.Screen name="InterventionQueue" component={InterventionQueueScreen} />
      <AIAgentStack.Screen name="BundleManagement" component={BundleManagementScreen} />
      <AIAgentStack.Screen name="InventoryManagement" component={InventoryManagementScreen} />
      <AIAgentStack.Screen name="PartnershipDiscovery" component={PartnershipDiscoveryScreen} />
      <AIAgentStack.Screen name="PartnershipManagement" component={PartnershipManagementScreen} />
      <AIAgentStack.Screen name="AIConfiguration" component={AIConfigurationScreen} />
    </AIAgentStack.Navigator>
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
          borderTopWidth: 1,
          height: 80,
          paddingBottom: 20,
          paddingTop: 15,
        },
        tabBarShowLabel: false, // This removes all labels
        tabBarIconStyle: {
          marginTop: 0,
        },
      }}
    >
      <Tab.Screen
        name="Dashboard"
        component={DashboardScreen}
        options={{
          tabBarIcon: ({ color, size, focused }) => (
            <Icon 
              name={focused ? 'grid' : 'grid-outline'} 
              size={size} 
              color={color} 
            />
          ),
        }}
      />
      <Tab.Screen
        name="Deals"
        component={DealsStackNavigator}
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
        name="Bookings"
        component={BookingsStackNavigator}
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
        name="Chat"
        component={ChatScreen}
        options={{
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
        name="AIAgent"
        component={AIAgentStackNavigator}
        options={{
          tabBarIcon: ({ color, size, focused }) => (
            <View
              style={{
                shadowColor: '#4A90E2',
                shadowOffset: { width: 0, height: 0 },
                shadowOpacity: focused ? 0.8 : 0.4,
                shadowRadius: focused ? 8 : 4,
                elevation: focused ? 8 : 4,
              }}
            >
              <Icon 
                name={focused ? 'sparkles' : 'sparkles-outline'} 
                size={size + 2} 
                color={focused ? '#4A90E2' : color}
                style={{
                  textShadowColor: focused ? '#4A90E2' : 'transparent',
                  textShadowOffset: { width: 0, height: 0 },
                  textShadowRadius: focused ? 10 : 0,
                }}
              />
            </View>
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
  const { isAuthenticated, isBusinessSetupComplete, checkAuthStatus } = useAuthStore();

  useEffect(() => {
    // Check authentication status when app starts
    checkAuthStatus();
  }, [checkAuthStatus]);

  // Debug logging
  useEffect(() => {
    console.log('🚀 AppNavigator state:', { isAuthenticated, isBusinessSetupComplete });
  }, [isAuthenticated, isBusinessSetupComplete]);

  // Force navigation to Main when business setup is complete
  useEffect(() => {
    if (isAuthenticated && isBusinessSetupComplete) {
      console.log('🎯 Business setup complete, navigation should happen automatically');
      // The navigation should happen automatically due to the conditional rendering
      // No need to force it manually
    }
  }, [isAuthenticated, isBusinessSetupComplete]);

  return (
    <NavigationContainer>
      <Stack.Navigator
        key={`${isAuthenticated}-${isBusinessSetupComplete}`}
        screenOptions={{
          headerShown: false,
          cardStyle: { backgroundColor: theme.background.secondary },
        }}
      >
        {isAuthenticated && isBusinessSetupComplete ? (
          <Stack.Screen name="Main" component={MainTabs} />
        ) : (
          <Stack.Screen name="Auth" component={AuthScreens} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}; 