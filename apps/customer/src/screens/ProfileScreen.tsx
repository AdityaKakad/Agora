import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  ScrollView, 
  Alert,
  ActivityIndicator
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import Icon from 'react-native-vector-icons/Ionicons';
import { RootStackParamList } from '../types/navigation';
import { useAuthStore } from '../stores/authStore';
import { useDealDiscoveryStore } from '../stores/dealDiscoveryStore';
import { theme, typography, spacing, borderRadius, components } from '../theme';

type ProfileScreenNavigationProp = StackNavigationProp<RootStackParamList>;

export const ProfileScreen: React.FC = () => {
  const navigation = useNavigation<ProfileScreenNavigationProp>();
  const { 
    user, 
    isAuthenticated, 
    accessToken, 
    logout, 
    checkAuthStatus 
  } = useAuthStore();
  
  const { 
    reset: resetDealStore,
    deals,
    featuredDeals 
  } = useDealDiscoveryStore();

  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [isCheckingAuth, setIsCheckingAuth] = useState(false);

  const handleLogout = async () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            try {
              setIsLoggingOut(true);
              
              // Clear deal discovery data
              resetDealStore();
              
              // Logout from auth
              await logout();
              
              Alert.alert('Success', 'You have been logged out successfully.');
            } catch (error: any) {
              console.error('Logout error:', error);
              Alert.alert('Error', 'Failed to logout: ' + error.message);
            } finally {
              setIsLoggingOut(false);
            }
          }
        }
      ]
    );
  };

  const handleCheckAuthStatus = async () => {
    try {
      setIsCheckingAuth(true);
      await checkAuthStatus();
      Alert.alert('Auth Check', 'Authentication status refreshed');
    } catch (error: any) {
      console.error('Auth check error:', error);
      Alert.alert('Auth Check Failed', error.message);
    } finally {
      setIsCheckingAuth(false);
    }
  };

  const handleClearData = () => {
    Alert.alert(
      'Clear Data',
      'This will clear all cached deal data. Continue?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear',
          onPress: () => {
            resetDealStore();
            Alert.alert('Success', 'Deal data cleared successfully.');
          }
        }
      ]
    );
  };

  const formatDate = (dateString: string) => {
    try {
      return new Date(dateString).toLocaleDateString();
    } catch {
      return 'Invalid date';
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Profile</Text>
          <Text style={styles.subtitle}>Manage your account settings</Text>
        </View>

        {/* User Information */}
        {isAuthenticated && user ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Account Information</Text>
            <View style={styles.infoCard}>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Name:</Text>
                <Text style={styles.infoValue}>
                  {user.firstName} {user.lastName}
                </Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Email:</Text>
                <Text style={styles.infoValue}>{user.email}</Text>
              </View>
              {user.phone && (
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Phone:</Text>
                  <Text style={styles.infoValue}>{user.phone}</Text>
                </View>
              )}
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>User ID:</Text>
                <Text style={styles.infoValueSmall}>{user.userId}</Text>
              </View>
            </View>
          </View>
        ) : (
          <View style={styles.section}>
            <View style={styles.infoCard}>
              <View style={styles.notAuthenticatedRow}>
                <Icon name="warning" size={20} color={theme.error.main} style={styles.notAuthenticatedIcon} />
                <Text style={styles.notAuthenticatedText}>
                  Not authenticated or no user data available
                </Text>
              </View>
            </View>
          </View>
        )}

        {/* Authentication Debug Info */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Authentication Status</Text>
          <View style={styles.infoCard}>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Authenticated:</Text>
              <View style={styles.statusRow}>
                <Icon 
                  name={isAuthenticated ? 'checkmark-circle' : 'close-circle'} 
                  size={16} 
                  color={isAuthenticated ? theme.success.main : theme.error.main} 
                  style={styles.statusIcon}
                />
                <Text style={[styles.infoValue, { color: isAuthenticated ? theme.success.main : theme.error.main }]}>
                  {isAuthenticated ? 'Yes' : 'No'}
                </Text>
              </View>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Has Token:</Text>
              <View style={styles.statusRow}>
                <Icon 
                  name={accessToken ? 'checkmark-circle' : 'close-circle'} 
                  size={16} 
                  color={accessToken ? theme.success.main : theme.error.main} 
                  style={styles.statusIcon}
                />
                <Text style={[styles.infoValue, { color: accessToken ? theme.success.main : theme.error.main }]}>
                  {accessToken ? 'Yes' : 'No'}
                </Text>
              </View>
            </View>
            {accessToken && (
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Token Preview:</Text>
                <Text style={styles.infoValueSmall}>
                  {accessToken.substring(0, 50)}...
                </Text>
              </View>
            )}
          </View>
        </View>

        {/* Deal Discovery Stats */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>App Data</Text>
          <View style={styles.infoCard}>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Deals Loaded:</Text>
              <Text style={styles.infoValue}>{deals.length}</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Featured Deals:</Text>
              <Text style={styles.infoValue}>{featuredDeals.length}</Text>
            </View>
          </View>
        </View>

        {/* Action Buttons */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Actions</Text>
          
          {/* Refresh Auth Button */}
          <TouchableOpacity 
            style={styles.actionButton} 
            onPress={handleCheckAuthStatus}
            disabled={isCheckingAuth}
          >
            {isCheckingAuth ? (
              <ActivityIndicator size="small" color={theme.text.inverse} />
            ) : (
              <View style={styles.buttonContent}>
                <Icon name="refresh" size={20} color={theme.text.inverse} style={styles.buttonIcon} />
                <Text style={styles.actionButtonText}>Refresh Authentication</Text>
              </View>
            )}
          </TouchableOpacity>

          {/* Clear Data Button */}
          <TouchableOpacity 
            style={styles.secondaryActionButton} 
            onPress={handleClearData}
          >
            <View style={styles.buttonContent}>
              <Icon name="trash-outline" size={20} color={theme.primary.main} style={styles.buttonIcon} />
              <Text style={styles.secondaryActionButtonText}>Clear App Data</Text>
            </View>
          </TouchableOpacity>

          {/* Logout Button */}
          <TouchableOpacity 
            style={styles.logoutButton} 
            onPress={handleLogout}
            disabled={isLoggingOut}
          >
            {isLoggingOut ? (
              <ActivityIndicator size="small" color={theme.text.inverse} />
            ) : (
              <View style={styles.buttonContent}>
                <Icon name="log-out-outline" size={20} color={theme.text.inverse} style={styles.buttonIcon} />
                <Text style={styles.logoutButtonText}>Logout</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>

        {/* Debug Info */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Debug Information</Text>
          <View style={styles.debugCard}>
            <Text style={styles.debugText}>
              If you're experiencing authentication issues:
              {'\n'}• Try "Refresh Authentication" first
              {'\n'}• If that doesn't work, try "Clear App Data"
              {'\n'}• As a last resort, use "Logout" and login again
              {'\n'}• The app should automatically handle token refresh
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  scrollView: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 24,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E7',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1A1A1A',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    color: '#666666',
  },
  section: {
    marginTop: 16,
    paddingHorizontal: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: 12,
  },
  infoCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E5E5E7',
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  infoLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: '#666666',
    flex: 1,
  },
  infoValue: {
    fontSize: 16,
    color: '#1A1A1A',
    flex: 2,
    textAlign: 'right',
  },
  infoValueSmall: {
    fontSize: 12,
    color: '#666666',
    flex: 2,
    textAlign: 'right',
  },
  notAuthenticatedText: {
    fontSize: 16,
    color: '#FF3B30',
    textAlign: 'center',
    fontWeight: '500',
  },
  actionButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 12,
  },
  actionButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  secondaryActionButton: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#007AFF',
  },
  secondaryActionButtonText: {
    color: '#007AFF',
    fontSize: 16,
    fontWeight: '600',
  },
  logoutButton: {
    backgroundColor: '#FF3B30',
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 12,
  },
  logoutButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  debugCard: {
    backgroundColor: '#F2F2F7',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E5E5E7',
  },
  debugText: {
    fontSize: 14,
    color: '#666666',
    lineHeight: 20,
  },
});
