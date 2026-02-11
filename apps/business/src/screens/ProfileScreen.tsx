import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuthStore } from '../stores/authStore';
import { theme, typography, spacing, borderRadius, shadows, components } from '../theme';

export const ProfileScreen = (): React.ReactElement => {
  const { user, logout, clearBusinessSetup } = useAuthStore();

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            try {
              await logout();
              // Navigation will automatically happen due to auth state change
            } catch (error) {
              console.error('Logout error:', error);
              Alert.alert('Error', 'Failed to logout. Please try again.');
            }
          },
        },
      ]
    );
  };

  const handleClearSetupStatus = () => {
    Alert.alert(
      'Clear Setup Status',
      'This will clear your setup status so you can test the category selection flow. Are you sure?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Clear Setup',
          style: 'destructive',
          onPress: () => {
            clearBusinessSetup();
            Alert.alert('Info', 'Setup status cleared! The app will now redirect you to the category selection flow.');
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.content}>
          <Text style={styles.title}>Business Profile</Text>
          
          {user && (
            <View style={styles.userInfo}>
              <Text style={styles.sectionTitle}>Account Information</Text>
              <View style={styles.infoRow}>
                <Text style={styles.label}>Name:</Text>
                <Text style={styles.value}>{user.firstName} {user.lastName}</Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.label}>Email:</Text>
                <Text style={styles.value}>{user.email}</Text>
              </View>
              {user.businessName && (
                <View style={styles.infoRow}>
                  <Text style={styles.label}>Business:</Text>
                  <Text style={styles.value}>{user.businessName}</Text>
                </View>
              )}
              {user.phone && (
                <View style={styles.infoRow}>
                  <Text style={styles.label}>Phone:</Text>
                  <Text style={styles.value}>{user.phone}</Text>
                </View>
              )}
              <View style={styles.infoRow}>
                <Text style={styles.label}>User Type:</Text>
                <Text style={styles.value}>{user.userType}</Text>
              </View>
            </View>
          )}

          <View style={styles.actions}>
            <TouchableOpacity style={styles.testButton} onPress={handleClearSetupStatus}>
              <Text style={styles.testButtonText}>Clear Setup Status (Test)</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
              <Text style={styles.logoutButtonText}>Logout</Text>
            </TouchableOpacity>
          </View>
        </View>
            </ScrollView>
    </SafeAreaView>
  );
};
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.background.secondary,
  },
  scrollContent: {
    flexGrow: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xl,
  },
  title: {
    ...typography.h1,
    marginBottom: spacing.huge,
    color: theme.text.primary,
    textAlign: 'center',
  },
  userInfo: {
    ...components.card,
    backgroundColor: theme.background.primary,
    borderRadius: borderRadius.lg,
    padding: spacing.xl,
    marginBottom: spacing.huge,
    ...shadows.sm,
  },
  sectionTitle: {
    ...typography.h4,
    color: theme.text.primary,
    marginBottom: spacing.lg,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: theme.neutral[100],
  },
  label: {
    ...typography.body1,
    color: theme.text.secondary,
    fontWeight: '500',
  },
  value: {
    ...typography.body1,
    color: theme.text.primary,
    fontWeight: '400',
    flex: 1,
    textAlign: 'right',
  },
  actions: {
    marginTop: 'auto',
    paddingBottom: spacing.xl,
    gap: spacing.lg,
  },
  testButton: {
    backgroundColor: theme.warning.main,
    borderRadius: borderRadius.lg,
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.xl,
    alignItems: 'center',
    ...shadows.sm,
  },
  testButtonText: {
    ...typography.button,
    color: theme.text.inverse,
  },
  logoutButton: {
    backgroundColor: theme.error.main,
    borderRadius: borderRadius.lg,
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.xl,
    alignItems: 'center',
    ...shadows.sm,
  },
  logoutButtonText: {
    ...typography.button,
    color: theme.text.inverse,
  },
}); 