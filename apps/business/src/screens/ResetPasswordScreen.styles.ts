import { StyleSheet, Dimensions } from 'react-native';
import { getFontSize, getSpacing, getCenterMargins, getResponsiveStyle } from '../utils/responsive';
import { theme, typography, spacing, borderRadius, shadows, components } from '../theme';

const { width, height } = Dimensions.get('window');
const responsive = getResponsiveStyle();
const centerMargins = getCenterMargins();

export const resetPasswordStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.background.secondary,
  },
  safeArea: {
    flex: 1,
  },
  content: {
    flex: 1,
    ...centerMargins,
    paddingHorizontal: responsive.isDesktop ? 0 : spacing.xxl,
    paddingVertical: spacing.lg,
    justifyContent: 'space-between',
    minHeight: responsive.isDesktop ? 'auto' : height - 100,
  },
  headerContainer: {
    paddingTop: spacing.lg,
  },
  backButton: {
    alignSelf: 'flex-start',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.xs,
    borderRadius: borderRadius.sm,
  },
  backButtonText: {
    ...typography.body1,
    color: theme.primary.main,
    fontWeight: '600',
  },
  mainContent: {
    flex: 1,
    justifyContent: 'center',
  },
  brandingContainer: {
    alignItems: 'center',
    marginBottom: responsive.isDesktop ? spacing.xl : spacing.xxl,
    zIndex: 10,
    position: 'relative',
  },
  appName: {
    ...typography.h1,
    fontSize: 48,
    fontWeight: '300',
    color: theme.primary.main,
    letterSpacing: 2,
    marginBottom: spacing.xxl,
  },
  title: {
    ...typography.h2,
    color: theme.text.primary,
    marginBottom: spacing.lg,
    textAlign: 'center',
  },
  subtitle: {
    ...typography.body1,
    color: theme.text.secondary,
    textAlign: 'center',
    lineHeight: 24,
    marginHorizontal: spacing.lg,
  },
  emailText: {
    color: theme.primary.main,
    fontWeight: '600',
  },
  formContainer: {
    marginTop: responsive.isDesktop ? spacing.lg : spacing.xl,
    zIndex: 10,
    position: 'relative',
  },
  inputContainer: {
    marginBottom: spacing.lg,
  },
  input: {
    ...components.input,
    borderColor: theme.neutral[300],
    backgroundColor: theme.background.primary,
    color: theme.text.primary,
    fontSize: typography.body1.fontSize,
  },
  inputFocused: {
    borderColor: theme.primary.main,
    borderWidth: 2,
    ...shadows.sm,
  },
  resetButton: {
    ...components.button.primary,
    marginTop: spacing.sm,
  },
  resetButtonDisabled: {
    backgroundColor: theme.neutral[300],
    ...shadows.sm,
  },
  resetButtonText: {
    ...typography.button,
    color: theme.text.inverse,
    letterSpacing: 0.5,
  },
  resetButtonTextDisabled: {
    color: theme.text.tertiary,
  },
  resendContainer: {
    alignItems: 'center',
    marginTop: spacing.xxl,
    paddingVertical: spacing.sm,
  },
  resendText: {
    ...typography.body2,
    color: theme.text.secondary,
    textAlign: 'center',
  },
  resendLink: {
    color: theme.primary.main,
    fontWeight: '600',
  },
  footerContainer: {
    alignItems: 'center',
    paddingBottom: spacing.xxxl,
  },
  footerText: {
    ...typography.body2,
    color: theme.text.secondary,
    textAlign: 'center',
  },
  footerLink: {
    ...typography.body2,
    color: theme.primary.main,
    fontWeight: '600',
  },

  // Enhanced styling for better UX
  verificationCodeContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.lg,
  },
  
  codeDigit: {
    ...components.input,
    width: 45,
    height: 55,
    textAlign: 'center',
    fontSize: 18,
    fontWeight: '600',
    marginHorizontal: 4,
  },

  securityNote: {
    backgroundColor: theme.warning.background,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginTop: spacing.lg,
    borderLeftWidth: 4,
    borderLeftColor: theme.warning.main,
  },

  securityText: {
    ...typography.caption,
    color: theme.warning.dark,
    textAlign: 'center',
  },

  passwordRequirements: {
    marginTop: spacing.md,
    paddingHorizontal: spacing.sm,
  },

  requirementText: {
    ...typography.caption,
    color: theme.text.tertiary,
    marginBottom: spacing.xs,
  },

  requirementMet: {
    color: theme.success.main,
  },

  // Loading state
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
}); 