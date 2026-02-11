import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { theme, typography, spacing } from '../theme';

export const ChatScreen = (): React.ReactElement => {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>AI Agent Monitor</Text>
        <Text style={styles.subtitle}>
          Monitor customer conversations
        </Text>
        <Text style={styles.description}>
          View real-time AI agent negotiations, respond to customers, and configure agent behavior.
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
  title: {
    ...typography.h2,
    marginBottom: spacing.md,
    color: theme.text.primary,
    textAlign: 'center',
  },
  subtitle: {
    ...typography.h4,
    marginBottom: spacing.md,
    color: theme.text.secondary,
    textAlign: 'center',
  },
  description: {
    ...typography.body1,
    textAlign: 'center',
    color: theme.text.tertiary,
    lineHeight: 24,
    maxWidth: 320,
  },
}); 