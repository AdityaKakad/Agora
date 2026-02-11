import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StatusBar, Alert, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { forgotPasswordStyles } from './ForgotPasswordScreen.styles';
import { useAuthStore } from '../stores/authStore';
import { theme } from '../theme';

interface ForgotPasswordScreenProps {
  navigation: any;
}

export const ForgotPasswordScreen: React.FC<ForgotPasswordScreenProps> = ({ navigation }) => {
  const [email, setEmail] = useState('');
  const { forgotPassword, isLoading, error } = useAuthStore();

  const handleSendResetCode = async () => {
    if (!email.trim()) {
      Alert.alert('Error', 'Please enter your email address');
      return;
    }

    const success = await forgotPassword(email.trim());
    
    if (success) {
      Alert.alert(
        'Reset Code Sent',
        'A password reset code has been sent to your email address.',
        [
          {
            text: 'Continue',
            onPress: () => navigation.navigate('ResetPassword', { email: email.trim() }),
          },
        ]
      );
    } else if (error) {
      Alert.alert('Error', error);
    }
  };

  const handleBackToLogin = () => {
    navigation.navigate('Login');
  };

  return (
    <>
      <StatusBar barStyle="dark-content" backgroundColor={theme.background.primary} />
      <View style={forgotPasswordStyles.container}>
        <SafeAreaView style={forgotPasswordStyles.safeArea}>
          <View style={forgotPasswordStyles.content}>
            {/* Header */}
            <View style={forgotPasswordStyles.headerContainer}>
              <Text style={forgotPasswordStyles.title}>Forgot Password?</Text>
              <Text style={forgotPasswordStyles.subtitle}>
                Enter your email address and we'll send you a reset code.
              </Text>
            </View>

            {/* Form */}
            <View style={forgotPasswordStyles.formContainer}>
              <View style={forgotPasswordStyles.inputContainer}>
                <TextInput
                  style={forgotPasswordStyles.input}
                  placeholder="Email Address"
                  placeholderTextColor={theme.neutral[400]}
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  autoFocus
                />
              </View>

              <TouchableOpacity 
                style={forgotPasswordStyles.sendButton}
                onPress={handleSendResetCode}
                disabled={isLoading}
              >
                <Text style={forgotPasswordStyles.sendButtonText}>Send Reset Code</Text>
              </TouchableOpacity>
            </View>

            {/* Back to Login */}
            <TouchableOpacity 
              style={forgotPasswordStyles.backButton}
              onPress={handleBackToLogin}
            >
              <Text style={forgotPasswordStyles.backButtonText}>Back to Sign In</Text>
            </TouchableOpacity>
          </View>

          {/* Loading Overlay */}
          {isLoading && (
            <View style={forgotPasswordStyles.loadingOverlay}>
              <ActivityIndicator size="large" color={theme.primary.main} />
              <Text style={forgotPasswordStyles.loadingText}>Sending reset code...</Text>
            </View>
          )}
        </SafeAreaView>
      </View>
    </>
  );
}; 