import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StatusBar, Alert, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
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

  const { login, isLoading, error, isAuthenticated } = useAuthStore();

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Please enter both email and password');
      return;
    }

    const success = await login(email, password);
    if (success) {
    navigation.navigate('Main');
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
      <StatusBar barStyle="dark-content" backgroundColor={theme.background.primary} />
      <View style={loginStyles.container}>
        <SafeAreaView style={loginStyles.safeArea}>
          <View style={loginStyles.content}>
            {/* App Branding */}
            <View style={loginStyles.brandingContainer}>
              <Text style={loginStyles.appName}>Agora</Text>
              <Text style={loginStyles.tagline}>AI-Powered Negotiations</Text>
            </View>

            {/* Login Form */}
            <View style={loginStyles.formContainer}>
              <View style={loginStyles.inputContainer}>
                <TextInput
                  style={loginStyles.input}
                  placeholder="Email or Phone"
                  placeholderTextColor={theme.neutral[400]}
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
                  placeholderTextColor={theme.neutral[400]}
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
                style={loginStyles.loginButton}
                onPress={handleLogin}
                disabled={isLoading}
              >
                <Text style={loginStyles.loginButtonText}>Sign In</Text>
              </TouchableOpacity>
            </View>

            {/* Sign Up Section */}
            <View style={loginStyles.signUpContainer}>
              <Text style={loginStyles.signUpText}>Don't have an account?</Text>
              <TouchableOpacity 
                style={loginStyles.signUpButton}
                onPress={handleSignUp}
              >
                <Text style={loginStyles.signUpButtonText}>Create Account</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Loading Overlay */}
          {isLoading && (
            <View style={loginStyles.loadingOverlay}>
              <ActivityIndicator size="large" color={theme.primary.main} />
              <Text style={loginStyles.loadingText}>Signing you in...</Text>
            </View>
          )}
        </SafeAreaView>
      </View>
    </>
  );
}; 