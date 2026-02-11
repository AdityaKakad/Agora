import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StatusBar, Alert, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { emailVerificationStyles } from './EmailVerificationScreen.styles';
import { useAuthStore } from '../stores/authStore';
import { theme } from '../theme';

interface EmailVerificationScreenProps {
  navigation: any;
  route: any;
}

export const EmailVerificationScreen: React.FC<EmailVerificationScreenProps> = ({ navigation, route }) => {
  const [verificationCode, setVerificationCode] = useState('');
  const [countdown, setCountdown] = useState(60);
  const [canResend, setCanResend] = useState(false);

  const { email, username } = route.params;
  const { verifyEmail, resendVerificationCode, isLoading, error } = useAuthStore();

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          setCanResend(true);
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const handleVerify = async () => {
    if (!verificationCode || verificationCode.length < 6) {
      Alert.alert('Error', 'Please enter the 6-digit verification code');
      return;
    }

    const success = await verifyEmail(username, verificationCode);
    
    if (success) {
      Alert.alert(
        'Email Verified!',
        'Your account has been successfully verified. You can now sign in.',
        [
          {
            text: 'Sign In',
            onPress: () => navigation.navigate('Login'),
          },
        ]
      );
    } else if (error) {
      Alert.alert('Verification Failed', error);
    }
  };

  const handleResendCode = async () => {
    if (!canResend) return;

    const success = await resendVerificationCode(username);
    
    if (success) {
      Alert.alert('Code Sent', 'A new verification code has been sent to your email.');
      setCanResend(false);
      setCountdown(60);
      setVerificationCode('');
    } else if (error) {
      Alert.alert('Resend Failed', error);
    }
  };

  const handleBack = () => {
    navigation.navigate('SignUp');
  };

  return (
    <>
      <StatusBar barStyle="dark-content" backgroundColor={theme.background.primary} />
      <View style={emailVerificationStyles.container}>
        <SafeAreaView style={emailVerificationStyles.safeArea}>
          <View style={emailVerificationStyles.content}>
            {/* Header */}
            <View style={emailVerificationStyles.headerContainer}>
              <Text style={emailVerificationStyles.title}>Verify Your Email</Text>
              <Text style={emailVerificationStyles.subtitle}>
                We've sent a 6-digit verification code to{'\n'}
                <Text style={emailVerificationStyles.emailText}>{email}</Text>
              </Text>
            </View>

            {/* Verification Form */}
            <View style={emailVerificationStyles.formContainer}>
              <View style={emailVerificationStyles.inputContainer}>
                <TextInput
                  style={emailVerificationStyles.input}
                  placeholder="000000"
                  placeholderTextColor={theme.neutral[300]}
                  value={verificationCode}
                  onChangeText={setVerificationCode}
                  keyboardType="number-pad"
                  maxLength={6}
                  autoFocus
                />
              </View>

              <View style={emailVerificationStyles.buttonContainer}>
                <TouchableOpacity 
                  style={emailVerificationStyles.verifyButton}
                  onPress={handleVerify}
                  disabled={isLoading}
                >
                  <Text style={emailVerificationStyles.verifyButtonText}>Verify Email</Text>
                </TouchableOpacity>

                {/* Resend Code */}
                <View style={emailVerificationStyles.resendContainer}>
                  <Text style={emailVerificationStyles.resendText}>
                    {canResend ? "Didn't receive the code?" : `Resend code in ${countdown}s`}
                  </Text>
                  {canResend && (
                    <TouchableOpacity 
                      style={emailVerificationStyles.resendButton}
                      onPress={handleResendCode}
                    >
                      <Text style={emailVerificationStyles.resendButtonText}>Resend Code</Text>
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            </View>

            {/* Back to Sign Up */}
            <TouchableOpacity 
              style={emailVerificationStyles.backButton}
              onPress={handleBack}
            >
              <Text style={emailVerificationStyles.backButtonText}>Back to Sign Up</Text>
            </TouchableOpacity>
          </View>

          {/* Loading Overlay */}
          {isLoading && (
            <View style={emailVerificationStyles.loadingOverlay}>
              <ActivityIndicator size="large" color={theme.primary.main} />
              <Text style={emailVerificationStyles.loadingText}>Verifying...</Text>
            </View>
          )}
        </SafeAreaView>
      </View>
    </>
  );
}; 