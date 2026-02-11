import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StatusBar, ScrollView, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { DealConstellationBackground } from '../components/DealConstellationBackground';
import { signUpStyles } from './SignUpScreen.styles';
import { useAuthStore } from '../stores/authStore';
import { theme } from '../theme';

interface SignUpScreenProps {
  navigation: any;
}

export const SignUpScreen: React.FC<SignUpScreenProps> = ({ navigation }) => {
  const [ownerName, setOwnerName] = useState('');
  const [businessEmail, setBusinessEmail] = useState('');
  const [businessPhone, setBusinessPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [acceptTerms, setAcceptTerms] = useState(false);

  const { register, isLoading, error, getTempVerificationUsername } = useAuthStore();

  const handleSignUp = async () => {
    // Validation
    if (!ownerName || !businessEmail || !password || !confirmPassword) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert('Error', 'Passwords do not match');
      return;
    }

    if (!acceptTerms) {
      Alert.alert('Error', 'Please accept the Terms of Service and Privacy Policy');
      return;
    }

    // Split owner name into first and last name
    const nameParts = ownerName.trim().split(' ');
    const firstName = nameParts[0] || '';
    const lastName = nameParts.slice(1).join(' ') || '';

    // For business registration, we'll use a placeholder business name for now
    // In the actual setup flow, users will provide proper business details
    const businessName = `${firstName}'s Business`; // Temporary business name

    const success = await register(
      businessEmail, 
      password, 
      firstName, 
      lastName, 
      businessName,
      undefined, // personal phone (optional)
      businessPhone || undefined // business phone (optional)
    );
    
    if (success) {
      Alert.alert(
        'Registration Successful',
        'Your business account has been created! Please check your email for the verification code.',
        [
          {
            text: 'Continue to Verification',
            onPress: () => {
              const tempUsername = getTempVerificationUsername();
              navigation.navigate('EmailVerification', { 
                email: businessEmail,
                username: tempUsername
              });
            },
          },
        ]
      );
    } else if (error) {
      Alert.alert('Registration Failed', error);
    }
  };

  const handleLogin = () => {
    navigation.navigate('Login');
  };

  return (
    <>
      <StatusBar barStyle="dark-content" backgroundColor={theme.background.secondary} />
      <View style={signUpStyles.container}>
        <DealConstellationBackground />
        
        <SafeAreaView style={signUpStyles.safeArea}>
          <ScrollView 
            style={signUpStyles.scrollView}
            contentContainerStyle={signUpStyles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            {/* App Branding */}
            <View style={signUpStyles.brandingContainer}>
              <Text style={signUpStyles.appName}>Agora</Text>
              <Text style={signUpStyles.tagline}>Start Your Business Journey</Text>
            </View>

            {/* Sign Up Form */}
            <View style={signUpStyles.formContainer}>
              <View style={signUpStyles.inputContainer}>
                <TextInput
                  style={signUpStyles.input}
                  placeholder="Business Owner Name"
                  placeholderTextColor={theme.text.tertiary}
                  value={ownerName}
                  onChangeText={setOwnerName}
                  autoCapitalize="words"
                  autoCorrect={false}
                />
              </View>

              <View style={signUpStyles.inputContainer}>
                <TextInput
                  style={signUpStyles.input}
                  placeholder="Business Email Address"
                  placeholderTextColor={theme.text.tertiary}
                  value={businessEmail}
                  onChangeText={setBusinessEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                />
              </View>

              <View style={signUpStyles.inputContainer}>
                <TextInput
                  style={signUpStyles.input}
                  placeholder="Business Phone Number"
                  placeholderTextColor={theme.text.tertiary}
                  value={businessPhone}
                  onChangeText={setBusinessPhone}
                  keyboardType="phone-pad"
                  autoCorrect={false}
                />
              </View>

              <View style={signUpStyles.inputContainer}>
                <TextInput
                  style={signUpStyles.input}
                  placeholder="Password"
                  placeholderTextColor={theme.text.tertiary}
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry
                  autoCapitalize="none"
                  autoCorrect={false}
                />
              </View>

              <View style={signUpStyles.inputContainer}>
                <TextInput
                  style={signUpStyles.input}
                  placeholder="Confirm Password"
                  placeholderTextColor={theme.text.tertiary}
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  secureTextEntry
                  autoCapitalize="none"
                  autoCorrect={false}
                />
              </View>

              <View style={signUpStyles.termsContainer}>
                <TouchableOpacity 
                  style={signUpStyles.termsCheckContainer}
                  onPress={() => setAcceptTerms(!acceptTerms)}
                >
                  <View style={[
                    signUpStyles.checkbox, 
                    acceptTerms && signUpStyles.checkboxSelected
                  ]} />
                  <Text style={signUpStyles.termsText}>
                    I agree to the{' '}
                    <Text style={signUpStyles.termsLink}>Terms of Service</Text>
                    {' '}and{' '}
                    <Text style={signUpStyles.termsLink}>Privacy Policy</Text>
                    {' '}for business accounts
                  </Text>
                </TouchableOpacity>
              </View>

              <TouchableOpacity 
                style={[
                  signUpStyles.signUpButton,
                  (!acceptTerms || isLoading) && signUpStyles.signUpButtonDisabled
                ]}
                onPress={handleSignUp}
                disabled={!acceptTerms || isLoading}
              >
                <Text style={[
                  signUpStyles.signUpButtonText,
                  (!acceptTerms || isLoading) && signUpStyles.signUpButtonTextDisabled
                ]}>
                  {isLoading ? 'Creating Account...' : 'Create Business Account'}
                </Text>
              </TouchableOpacity>
            </View>

            {/* Login Link */}
            <View style={signUpStyles.loginContainer}>
              <Text style={signUpStyles.loginText}>Already have a business account? </Text>
              <TouchableOpacity onPress={handleLogin}>
                <Text style={signUpStyles.loginLink}>Sign in</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </SafeAreaView>
      </View>
    </>
  );
}; 