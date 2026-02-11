import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StatusBar, ScrollView, Alert, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { signUpStyles } from './SignUpScreen.styles';
import { useAuthStore } from '../stores/authStore';
import { theme } from '../theme';

interface SignUpScreenProps {
  navigation: any;
}

export const SignUpScreen: React.FC<SignUpScreenProps> = ({ navigation }) => {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [acceptTerms, setAcceptTerms] = useState(false);

  const { register, isLoading, error, getTempVerificationUsername } = useAuthStore();

  const handleSignUp = async () => {
    // Validation
    if (!fullName || !email || !password || !confirmPassword) {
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

    // Split full name into first and last name
    const nameParts = fullName.trim().split(' ');
    const firstName = nameParts[0] || '';
    const lastName = nameParts.slice(1).join(' ') || '';

    const success = await register(email, password, firstName, lastName, phone || undefined);
    
    if (success) {
      Alert.alert(
        'Registration Successful',
        'Your account has been created! Please check your email for the verification code.',
        [
          {
            text: 'Continue to Verification',
            onPress: () => {
              const tempUsername = getTempVerificationUsername();
              navigation.navigate('EmailVerification', { 
                email: email,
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
      <StatusBar barStyle="dark-content" backgroundColor={theme.background.primary} />
      <View style={signUpStyles.container}>
        <SafeAreaView style={signUpStyles.safeArea}>
          <ScrollView 
            style={signUpStyles.scrollView}
            contentContainerStyle={signUpStyles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            {/* App Branding */}
            <View style={signUpStyles.brandingContainer}>
              <Text style={signUpStyles.appName}>Agora</Text>
              <Text style={signUpStyles.tagline}>Join the Future of Negotiations</Text>
            </View>

            {/* Sign Up Form */}
            <View style={signUpStyles.formContainer}>
              <View style={signUpStyles.inputContainer}>
                <TextInput
                  style={signUpStyles.input}
                  placeholder="Full Name"
                  placeholderTextColor={theme.neutral[400]}
                  value={fullName}
                  onChangeText={setFullName}
                  autoCapitalize="words"
                  autoCorrect={false}
                />
              </View>

              <View style={signUpStyles.inputContainer}>
                <TextInput
                  style={signUpStyles.input}
                  placeholder="Email Address"
                  placeholderTextColor={theme.neutral[400]}
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                />
              </View>

              <View style={signUpStyles.inputContainer}>
                <TextInput
                  style={signUpStyles.input}
                  placeholder="Phone Number (Optional)"
                  placeholderTextColor={theme.neutral[400]}
                  value={phone}
                  onChangeText={setPhone}
                  keyboardType="phone-pad"
                />
              </View>

              <View style={signUpStyles.inputContainer}>
                <TextInput
                  style={signUpStyles.input}
                  placeholder="Password"
                  placeholderTextColor={theme.neutral[400]}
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
                  placeholderTextColor={theme.neutral[400]}
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  secureTextEntry
                  autoCapitalize="none"
                  autoCorrect={false}
                />
              </View>

              {/* Terms and Conditions */}
              <TouchableOpacity 
                style={signUpStyles.checkboxContainer}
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
                </Text>
              </TouchableOpacity>

              <TouchableOpacity 
                style={signUpStyles.signUpButton}
                onPress={handleSignUp}
                disabled={isLoading}
              >
                <Text style={signUpStyles.signUpButtonText}>Create Account</Text>
              </TouchableOpacity>
            </View>

            {/* Login Link */}
            <View style={signUpStyles.loginContainer}>
              <Text style={signUpStyles.loginText}>Already have an account?</Text>
              <TouchableOpacity 
                style={signUpStyles.loginButton}
                onPress={handleLogin}
              >
                <Text style={signUpStyles.loginButtonText}>Sign In</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>

          {/* Loading Overlay */}
          {isLoading && (
            <View style={signUpStyles.loadingOverlay}>
              <ActivityIndicator size="large" color={theme.primary.main} />
              <Text style={signUpStyles.loadingText}>Creating your account...</Text>
            </View>
          )}
        </SafeAreaView>
      </View>
    </>
  );
}; 