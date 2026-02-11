import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import { theme, typography, spacing, borderRadius, shadows, components, iconSizes } from '../theme';

export const BookingsScreen = (): React.ReactElement => {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Icon name="calendar" size={iconSizes.xxl} color={theme.primary.main} style={styles.icon} />
        <Text style={styles.title}>Booking Management</Text>
        <Text style={styles.subtitle}>
          Manage your appointments
        </Text>
        <Text style={styles.description}>
          View and manage customer bookings, set availability, and sync with your calendar.
        </Text>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.background.secondary,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
  },
  icon: {
    marginBottom: spacing.xl,
  },
  title: {
    ...typography.h2,
    marginBottom: spacing.md,
    color: theme.text.primary,
  },
  subtitle: {
    ...typography.h4,
    marginBottom: spacing.md,
    color: theme.text.secondary,
  },
  description: {
    ...typography.body1,
    textAlign: 'center',
    color: theme.text.tertiary,
    lineHeight: 24,
  },
}); 