import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StatusBar, Alert, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { DealConstellationBackground } from '../components/DealConstellationBackground';
import { loginStyles } from './LoginScreen.styles';
import { useAuthStore } from '../stores/authStore';
import { theme } from '../theme';

interface LoginScreenProps {
  navigation: any;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({ navigation }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);

  const { login, isLoading, error, user, isBusinessSetupComplete } = useAuthStore();

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Please enter both email and password');
      return;
    }

    const success = await login(email, password);
    if (success) {
      // Check if business setup is complete
      // For now, assume setup is not complete and redirect to category selection
      // TODO: Check actual setup status from backend
      navigation.navigate('CategorySelection');
    } else if (error) {
      Alert.alert('Login Failed', error);
    }
  };

  const handleForgotPassword = () => {
    navigation.navigate('ForgotPassword');
  };

  const handleSignUp = () => {
    navigation.navigate('SignUp');
  };

  return (
    <>
      <StatusBar barStyle="dark-content" backgroundColor={theme.background.secondary} />
      <View style={loginStyles.container}>
        <DealConstellationBackground />
        
        <SafeAreaView style={loginStyles.safeArea}>
          <ScrollView 
            style={{ flex: 1 }} 
            contentContainerStyle={loginStyles.content}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {/* App Branding */}
            <View style={loginStyles.brandingContainer}>
              <Text style={loginStyles.appName}>Agora</Text>
              <Text style={loginStyles.tagline}>Business Dashboard</Text>
            </View>

            {/* Login Form */}
            <View style={loginStyles.formContainer}>
              <View style={loginStyles.inputContainer}>
                <TextInput
                  style={loginStyles.input}
                  placeholder="Business Email"
                  placeholderTextColor={theme.text.tertiary}
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                />
              </View>

              <View style={loginStyles.inputContainer}>
                <TextInput
                  style={loginStyles.input}
                  placeholder="Password"
                  placeholderTextColor={theme.text.tertiary}
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry
                  autoCapitalize="none"
                  autoCorrect={false}
                />
              </View>

              <View style={loginStyles.optionsContainer}>
                <TouchableOpacity 
                  style={loginStyles.rememberMeContainer}
                  onPress={() => setRememberMe(!rememberMe)}
                >
                  <View style={[
                    loginStyles.checkbox, 
                    rememberMe && loginStyles.checkboxSelected
                  ]} />
                  <Text style={loginStyles.rememberMeText}>Remember me</Text>
                </TouchableOpacity>

                <TouchableOpacity onPress={handleForgotPassword}>
                  <Text style={loginStyles.forgotPasswordText}>Forgot password?</Text>
                </TouchableOpacity>
              </View>

              <TouchableOpacity 
                style={[loginStyles.loginButton, isLoading && { opacity: 0.7 }]}
                onPress={handleLogin}
                disabled={isLoading}
              >
                <Text style={loginStyles.loginButtonText}>
                  {isLoading ? 'Signing In...' : 'Sign In to Dashboard'}
                </Text>
              </TouchableOpacity>
            </View>

            {/* Test Category Selection Button */}
            <View style={loginStyles.testContainer}>
              <TouchableOpacity 
                style={loginStyles.testButton}
                onPress={() => navigation.navigate('CategorySelection')}
              >
                <Text style={loginStyles.testButtonText}>Test Category Selection</Text>
              </TouchableOpacity>
            </View>

            {/* Sign Up Link */}
            <View style={loginStyles.signUpContainer}>
              <Text style={loginStyles.signUpText}>New to Agora? </Text>
              <TouchableOpacity onPress={handleSignUp}>
                <Text style={loginStyles.signUpLink}>Create business account</Text>
              </TouchableOpacity>
            </View>

            {/* Terms */}
            <View style={loginStyles.termsContainer}>
              <Text style={loginStyles.termsText}>
                By continuing you agree to the{' '}
                <Text style={loginStyles.termsLink}>Terms of Service</Text>
                {' '}and{' '}
                <Text style={loginStyles.termsLink}>Privacy Policy</Text>
              </Text>
            </View>
          </ScrollView>
        </SafeAreaView>
      </View>
    </>
  );
}; 