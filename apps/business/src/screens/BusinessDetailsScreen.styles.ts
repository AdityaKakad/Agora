import { StyleSheet } from 'react-native';
import { scale, getFontSize as fontSize } from '../utils/responsive';
import { theme, typography, spacing, borderRadius, shadows, components } from '../theme';

export const businessDetailsStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.background.secondary,
  },
  safeArea: {
    flex: 1,
  },
  keyboardContainer: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xl,
    paddingBottom: spacing.huge,
  },
  content: {
    flex: 1,
    minHeight: 700,
  },
  
  // Header
  header: {
    alignItems: 'center',
    marginBottom: spacing.huge,
    paddingHorizontal: spacing.xl,
  },
  title: {
    ...typography.h1,
    color: theme.text.primary,
    textAlign: 'center',
    marginBottom: spacing.xs,
    lineHeight: 34,
  },
  subtitle: {
    ...typography.h4,
    color: theme.primary.main,
    textAlign: 'center',
    marginBottom: spacing.md,
    fontWeight: '600',
  },
  description: {
    ...typography.body2,
    color: theme.text.secondary,
    textAlign: 'center',
    lineHeight: 20,
    maxWidth: 320,
  },

  // Form
  formContainer: {
    flex: 1,
    marginBottom: spacing.huge,
  },
  fieldContainer: {
    marginBottom: spacing.xl,
  },
  fieldLabel: {
    ...typography.body1,
    fontWeight: '600',
    color: theme.text.primary,
    marginBottom: spacing.sm,
    lineHeight: 22,
  },
  required: {
    color: theme.error.main,
    fontSize: 16,
  },
  input: {
    ...components.input,
    backgroundColor: theme.background.primary,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    fontSize: 16,
    color: theme.text.primary,
    borderWidth: 1,
    borderColor: theme.neutral[300],
    minHeight: 50,
    ...shadows.sm,
  },
  textArea: {
    ...components.input,
    backgroundColor: theme.background.primary,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    fontSize: 16,
    color: theme.text.primary,
    borderWidth: 1,
    borderColor: theme.neutral[300],
    minHeight: 100,
    textAlignVertical: 'top',
    ...shadows.sm,
  },
  inputError: {
    borderColor: theme.error.main,
    borderWidth: 2,
  },
  errorText: {
    ...typography.caption,
    color: theme.error.main,
    marginTop: spacing.xs,
    lineHeight: 16,
  },

  // Actions
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: spacing.xl,
    gap: spacing.lg,
  },
  backButton: {
    flex: 1,
    ...components.button.secondary,
    backgroundColor: theme.background.primary,
    borderRadius: borderRadius.md,
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.xl,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.neutral[300],
    ...shadows.sm,
  },
  backButtonText: {
    ...typography.button,
    color: theme.text.primary,
  },
  submitButton: {
    flex: 2,
    ...components.button.primary,
    backgroundColor: theme.primary.main,
    borderRadius: borderRadius.md,
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.xl,
    alignItems: 'center',
    ...shadows.md,
  },
  submitButtonText: {
    ...typography.button,
    color: theme.text.inverse,
  },
}); 