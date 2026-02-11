import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StatusBar, ScrollView, Alert, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { resetPasswordStyles } from './ResetPasswordScreen.styles';
import { useAuthStore } from '../stores/authStore';
import { theme } from '../theme';

interface ResetPasswordScreenProps {
  navigation: any;
  route: any;
}

export const ResetPasswordScreen: React.FC<ResetPasswordScreenProps> = ({ navigation, route }) => {
  const [resetCode, setResetCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const { email } = route.params;
  const { resetPasswordWithCode, isLoading, error } = useAuthStore();

  const handleResetPassword = async () => {
    if (!resetCode.trim()) {
      Alert.alert('Error', 'Please enter the reset code');
      return;
    }

    if (!newPassword || !confirmPassword) {
      Alert.alert('Error', 'Please enter your new password');
      return;
    }

    if (newPassword !== confirmPassword) {
      Alert.alert('Error', 'Passwords do not match');
      return;
    }

    if (newPassword.length < 8) {
      Alert.alert('Error', 'Password must be at least 8 characters long');
      return;
    }

    const success = await resetPasswordWithCode(email, resetCode.trim(), newPassword);
    
    if (success) {
      Alert.alert(
        'Password Reset Successful',
        'Your password has been reset successfully. You can now sign in with your new password.',
        [
          {
            text: 'Sign In',
            onPress: () => navigation.navigate('Login'),
          },
        ]
      );
    } else if (error) {
      Alert.alert('Reset Failed', error);
    }
  };

  const handleBackToForgotPassword = () => {
    navigation.navigate('ForgotPassword');
  };

  return (
    <>
      <StatusBar barStyle="dark-content" backgroundColor={theme.background.primary} />
      <View style={resetPasswordStyles.container}>
        <SafeAreaView style={resetPasswordStyles.safeArea}>
          <ScrollView 
            style={resetPasswordStyles.scrollView}
            contentContainerStyle={resetPasswordStyles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            {/* Header */}
            <View style={resetPasswordStyles.headerContainer}>
              <Text style={resetPasswordStyles.title}>Reset Password</Text>
              <Text style={resetPasswordStyles.subtitle}>
                Enter the reset code sent to{'\n'}
                <Text style={resetPasswordStyles.emailText}>{email}</Text>
                {'\n'}and your new password.
              </Text>
            </View>

            {/* Form */}
            <View style={resetPasswordStyles.formContainer}>
              <View style={resetPasswordStyles.inputContainer}>
                <TextInput
                  style={resetPasswordStyles.codeInput}
                  placeholder="Reset Code"
                  placeholderTextColor={theme.neutral[400]}
                  value={resetCode}
                  onChangeText={setResetCode}
                  keyboardType="default"
                  autoCapitalize="none"
                  autoCorrect={false}
                  autoFocus
                />
              </View>

              <View style={resetPasswordStyles.inputContainer}>
                <TextInput
                  style={resetPasswordStyles.input}
                  placeholder="New Password"
                  placeholderTextColor={theme.neutral[400]}
                  value={newPassword}
                  onChangeText={setNewPassword}
                  secureTextEntry
                  autoCapitalize="none"
                  autoCorrect={false}
                />
              </View>

              <View style={resetPasswordStyles.inputContainer}>
                <TextInput
                  style={resetPasswordStyles.input}
                  placeholder="Confirm New Password"
                  placeholderTextColor={theme.neutral[400]}
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  secureTextEntry
                  autoCapitalize="none"
                  autoCorrect={false}
                />
              </View>

              <TouchableOpacity 
                style={resetPasswordStyles.resetButton}
                onPress={handleResetPassword}
                disabled={isLoading}
              >
                <Text style={resetPasswordStyles.resetButtonText}>Reset Password</Text>
              </TouchableOpacity>
            </View>

            {/* Back to Forgot Password */}
            <TouchableOpacity 
              style={resetPasswordStyles.backButton}
              onPress={handleBackToForgotPassword}
            >
              <Text style={resetPasswordStyles.backButtonText}>Back to Forgot Password</Text>
            </TouchableOpacity>
          </ScrollView>

          {/* Loading Overlay */}
          {isLoading && (
            <View style={resetPasswordStyles.loadingOverlay}>
              <ActivityIndicator size="large" color={theme.primary.main} />
              <Text style={resetPasswordStyles.loadingText}>Resetting password...</Text>
            </View>
          )}
        </SafeAreaView>
      </View>
    </>
  );
}; 