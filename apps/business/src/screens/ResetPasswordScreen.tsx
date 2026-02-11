import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StatusBar } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { DealConstellationBackground } from '../components/DealConstellationBackground';
import { resetPasswordStyles } from './ResetPasswordScreen.styles';
import { theme } from '../theme';

interface ResetPasswordScreenProps {
  navigation: any;
  route: {
    params: {
      email: string;
    };
  };
}

export const ResetPasswordScreen: React.FC<ResetPasswordScreenProps> = ({ navigation, route }) => {
  const { email } = route.params;
  const [verificationCode, setVerificationCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleResetPassword = async () => {
    if (!verificationCode.trim() || !newPassword.trim() || !confirmPassword.trim()) {
      return;
    }

    if (newPassword !== confirmPassword) {
      // TODO: Show error message
      console.log('Passwords do not match');
      return;
    }

    setIsLoading(true);
    try {
      // TODO: Implement reset password logic
      console.log('Password reset for:', { email, verificationCode, newPassword });
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Navigate to login with success message
      navigation.navigate('Login');
    } catch (error) {
      console.error('Error resetting password:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleBackToForgotPassword = () => {
    navigation.navigate('ForgotPassword');
  };

  const handleResendCode = async () => {
    // TODO: Implement resend code logic
    console.log('Resending code to:', email);
  };

  const isFormValid = verificationCode.trim() && newPassword.trim() && confirmPassword.trim() && newPassword === confirmPassword;

  return (
    <>
      <StatusBar barStyle="dark-content" backgroundColor={theme.background.secondary} />
      <View style={resetPasswordStyles.container}>
        <DealConstellationBackground />
        
        <SafeAreaView style={resetPasswordStyles.safeArea}>
          <View style={resetPasswordStyles.content}>
            {/* Header */}
            <View style={resetPasswordStyles.headerContainer}>
              <TouchableOpacity 
                style={resetPasswordStyles.backButton}
                onPress={handleBackToForgotPassword}
              >
                <Text style={resetPasswordStyles.backButtonText}>← Back</Text>
              </TouchableOpacity>
            </View>

            {/* Content */}
            <View style={resetPasswordStyles.mainContent}>
              {/* App Branding */}
              <View style={resetPasswordStyles.brandingContainer}>
                <Text style={resetPasswordStyles.appName}>Agora</Text>
                <Text style={resetPasswordStyles.title}>Reset Password</Text>
                <Text style={resetPasswordStyles.subtitle}>
                  Enter the verification code sent to{'\n'}
                  <Text style={resetPasswordStyles.emailText}>{email}</Text>
                </Text>
              </View>

              {/* Form */}
              <View style={resetPasswordStyles.formContainer}>
                <View style={resetPasswordStyles.inputContainer}>
                  <TextInput
                    style={resetPasswordStyles.input}
                    placeholder="Verification Code"
                    placeholderTextColor={theme.text.tertiary}
                    value={verificationCode}
                    onChangeText={setVerificationCode}
                    keyboardType="number-pad"
                    autoCorrect={false}
                    editable={!isLoading}
                    maxLength={6}
                  />
                </View>

                <View style={resetPasswordStyles.inputContainer}>
                  <TextInput
                    style={resetPasswordStyles.input}
                    placeholder="New Password"
                    placeholderTextColor={theme.text.tertiary}
                    value={newPassword}
                    onChangeText={setNewPassword}
                    secureTextEntry
                    autoCapitalize="none"
                    autoCorrect={false}
                    editable={!isLoading}
                  />
                </View>

                <View style={resetPasswordStyles.inputContainer}>
                  <TextInput
                    style={resetPasswordStyles.input}
                    placeholder="Confirm New Password"
                    placeholderTextColor={theme.text.tertiary}
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                    secureTextEntry
                    autoCapitalize="none"
                    autoCorrect={false}
                    editable={!isLoading}
                  />
                </View>

                <TouchableOpacity 
                  style={[
                    resetPasswordStyles.resetButton,
                    (!isFormValid || isLoading) && resetPasswordStyles.resetButtonDisabled
                  ]}
                  onPress={handleResetPassword}
                  disabled={!isFormValid || isLoading}
                >
                  <Text style={[
                    resetPasswordStyles.resetButtonText,
                    (!isFormValid || isLoading) && resetPasswordStyles.resetButtonTextDisabled
                  ]}>
                    {isLoading ? 'Resetting...' : 'Reset Password'}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity 
                  style={resetPasswordStyles.resendContainer}
                  onPress={handleResendCode}
                  disabled={isLoading}
                >
                  <Text style={resetPasswordStyles.resendText}>
                    Didn't receive the code?{' '}
                    <Text style={resetPasswordStyles.resendLink}>Resend</Text>
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Footer */}
            <View style={resetPasswordStyles.footerContainer}>
              <Text style={resetPasswordStyles.footerText}>
                Remember your password?{' '}
                <TouchableOpacity onPress={() => navigation.navigate('Login')}>
                  <Text style={resetPasswordStyles.footerLink}>Sign in</Text>
                </TouchableOpacity>
              </Text>
            </View>
          </View>
        </SafeAreaView>
      </View>
    </>
  );
}; 