import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StatusBar, Alert, Keyboard, TouchableWithoutFeedback } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { DealConstellationBackground } from '../components/DealConstellationBackground';
import { emailVerificationStyles } from './EmailVerificationScreen.styles';
import { useAuthStore } from '../stores/authStore';
import { theme } from '../theme';

interface EmailVerificationScreenProps {
  navigation: any;
  route: {
    params: {
      email: string;
      username?: string;
    };
  };
}

export const EmailVerificationScreen: React.FC<EmailVerificationScreenProps> = ({ navigation, route }) => {
  const { email, username } = route.params;
  
  console.log('📧 EmailVerification loaded for:', email);
  const [verificationCode, setVerificationCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const { verifyEmail, resendVerificationCode, login } = useAuthStore();

  const handleVerifyEmail = async () => {
    if (!verificationCode.trim()) {
      Alert.alert('Error', 'Please enter the verification code');
      return;
    }

    setIsLoading(true);
    try {
      // Use the actual username for verification (required by Cognito)
      const usernameForVerification = username || email;
      console.log('🔐 Verifying with username:', usernameForVerification);
      console.log('📧 User will only see email:', email);
      const success = await verifyEmail(usernameForVerification, verificationCode.trim());
      
      if (success) {
        // After successful verification, automatically log the user in
        console.log('📧 Email verified successfully, attempting auto-login');
        
        // We need to get the password from somewhere to auto-login
        // For now, let's just navigate and let them complete setup, then handle login
        Alert.alert(
          'Email Verified!',
          'Your email has been verified successfully. Let\'s set up your business profile.',
          [
            {
              text: 'Continue to Setup',
              onPress: () => navigation.navigate('CategorySelection'),
            },
          ]
        );
      } else {
        Alert.alert('Verification Failed', 'Invalid verification code. Please try again.');
      }
    } catch (error: any) {
      Alert.alert('Verification Failed', error.message || 'Please check your verification code and try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendCode = async () => {
    try {
      // Use the actual username for resend as well
      const usernameForResend = username || email;
      console.log('📧 Resending code for username:', usernameForResend);
      const success = await resendVerificationCode(usernameForResend);
      if (success) {
        Alert.alert(
          'Code Sent',
          'A new verification code has been sent to your email.',
          [{ text: 'OK' }]
        );
      } else {
        Alert.alert(
          'Failed to Resend',
          'Unable to send a new verification code. Please try again.',
          [{ text: 'OK' }]
        );
      }
    } catch (error) {
      Alert.alert(
        'Error',
        'Failed to resend verification code. Please try again.',
        [{ text: 'OK' }]
      );
    }
  };

  const handleBackToSignUp = () => {
    navigation.navigate('SignUp');
  };

  return (
    <>
      <StatusBar barStyle="dark-content" backgroundColor={theme.background.secondary} />
      <View style={emailVerificationStyles.container}>
        <DealConstellationBackground />
        
        <SafeAreaView style={emailVerificationStyles.safeArea}>
          <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
            <View style={emailVerificationStyles.content}>
            {/* Header */}
            <View style={emailVerificationStyles.headerContainer}>
              <TouchableOpacity 
                style={emailVerificationStyles.backButton}
                onPress={handleBackToSignUp}
              >
                <Text style={emailVerificationStyles.backButtonText}>← Back</Text>
              </TouchableOpacity>
            </View>

            {/* Content */}
            <View style={emailVerificationStyles.mainContent}>
              {/* App Branding */}
              <View style={emailVerificationStyles.brandingContainer}>
                <Text style={emailVerificationStyles.appName}>Agora</Text>
                <Text style={emailVerificationStyles.title}>Verify Your Email</Text>
                <Text style={emailVerificationStyles.subtitle}>
                  We've sent a verification code to{'\n'}
                  <Text style={emailVerificationStyles.emailText}>{email}</Text>
                </Text>
              </View>

              {/* Form */}
              <View style={emailVerificationStyles.formContainer}>
                <View style={emailVerificationStyles.inputContainer}>
                  <TextInput
                    style={emailVerificationStyles.input}
                    placeholder="Enter verification code"
                    placeholderTextColor={theme.text.tertiary}
                    value={verificationCode}
                    onChangeText={setVerificationCode}
                    keyboardType="number-pad"
                    returnKeyType="done"
                    autoCorrect={false}
                    autoCapitalize="none"
                    editable={!isLoading}
                    maxLength={6}
                    onSubmitEditing={handleVerifyEmail}
                    blurOnSubmit={true}
                  />
                </View>

                <TouchableOpacity 
                  style={[
                    emailVerificationStyles.verifyButton,
                    (!verificationCode.trim() || isLoading) && emailVerificationStyles.verifyButtonDisabled
                  ]}
                  onPress={handleVerifyEmail}
                  disabled={!verificationCode.trim() || isLoading}
                >
                  <Text style={[
                    emailVerificationStyles.verifyButtonText,
                    (!verificationCode.trim() || isLoading) && emailVerificationStyles.verifyButtonTextDisabled
                  ]}>
                    {isLoading ? 'Verifying...' : 'Verify Email'}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity 
                  style={emailVerificationStyles.resendContainer}
                  onPress={handleResendCode}
                  disabled={isLoading}
                >
                  <Text style={emailVerificationStyles.resendText}>
                    Didn't receive the code?{' '}
                    <Text style={emailVerificationStyles.resendLink}>Resend</Text>
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Footer */}
            <View style={emailVerificationStyles.footerContainer}>
              <Text style={emailVerificationStyles.footerText}>
                Having trouble?{' '}
                <TouchableOpacity onPress={() => navigation.navigate('Login')}>
                  <Text style={emailVerificationStyles.footerLink}>Back to login</Text>
                </TouchableOpacity>
              </Text>
            </View>
            </View>
          </TouchableWithoutFeedback>
        </SafeAreaView>
      </View>
    </>
  );
}; 