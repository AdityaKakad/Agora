import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StatusBar } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { DealConstellationBackground } from '../components/DealConstellationBackground';
import { forgotPasswordStyles } from './ForgotPasswordScreen.styles';
import { theme } from '../theme';

interface ForgotPasswordScreenProps {
  navigation: any;
}

export const ForgotPasswordScreen: React.FC<ForgotPasswordScreenProps> = ({ navigation }) => {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSendResetCode = async () => {
    if (!email.trim()) {
      return;
    }

    setIsLoading(true);
    try {
      // TODO: Implement forgot password logic
      console.log('Reset code requested for:', email);
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Navigate to reset password screen
      navigation.navigate('ResetPassword', { email });
    } catch (error) {
      console.error('Error sending reset code:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleBackToLogin = () => {
    navigation.navigate('Login');
  };

  return (
    <>
      <StatusBar barStyle="dark-content" backgroundColor={theme.background.secondary} />
      <View style={forgotPasswordStyles.container}>
        <DealConstellationBackground />
        
        <SafeAreaView style={forgotPasswordStyles.safeArea}>
          <View style={forgotPasswordStyles.content}>
            {/* Header */}
            <View style={forgotPasswordStyles.headerContainer}>
              <TouchableOpacity 
                style={forgotPasswordStyles.backButton}
                onPress={handleBackToLogin}
              >
                <Text style={forgotPasswordStyles.backButtonText}>← Back</Text>
              </TouchableOpacity>
            </View>

            {/* Content */}
            <View style={forgotPasswordStyles.mainContent}>
              {/* App Branding */}
              <View style={forgotPasswordStyles.brandingContainer}>
                <Text style={forgotPasswordStyles.appName}>Agora</Text>
                <Text style={forgotPasswordStyles.title}>Reset Password</Text>
                <Text style={forgotPasswordStyles.subtitle}>
                  Enter your email address and we'll send you a verification code to reset your password.
                </Text>
              </View>

              {/* Form */}
              <View style={forgotPasswordStyles.formContainer}>
                <View style={forgotPasswordStyles.inputContainer}>
                  <TextInput
                    style={forgotPasswordStyles.input}
                    placeholder="Email Address"
                    placeholderTextColor={theme.text.tertiary}
                    value={email}
                    onChangeText={setEmail}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                    editable={!isLoading}
                  />
                </View>

                <TouchableOpacity 
                  style={[
                    forgotPasswordStyles.sendButton,
                    (!email.trim() || isLoading) && forgotPasswordStyles.sendButtonDisabled
                  ]}
                  onPress={handleSendResetCode}
                  disabled={!email.trim() || isLoading}
                >
                  <Text style={[
                    forgotPasswordStyles.sendButtonText,
                    (!email.trim() || isLoading) && forgotPasswordStyles.sendButtonTextDisabled
                  ]}>
                    {isLoading ? 'Sending...' : 'Send Reset Code'}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Footer */}
            <View style={forgotPasswordStyles.footerContainer}>
              <Text style={forgotPasswordStyles.footerText}>
                Remember your password?{' '}
                <TouchableOpacity onPress={handleBackToLogin}>
                  <Text style={forgotPasswordStyles.footerLink}>Sign in</Text>
                </TouchableOpacity>
              </Text>
            </View>
          </View>
        </SafeAreaView>
      </View>
    </>
  );
}; 