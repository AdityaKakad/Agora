import React, { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AppNavigator } from './src/navigation/AppNavigator';
import { useAuthStore } from './src/stores/authStore';

export default function App(): React.ReactElement {
  const checkAuthStatus = useAuthStore((state) => state.checkAuthStatus);

  // Check authentication status on app startup
  useEffect(() => {
    checkAuthStatus();
  }, [checkAuthStatus]);

  return (
    <SafeAreaProvider>
      <AppNavigator />
      <StatusBar style="auto" />
    </SafeAreaProvider>
  );
}
