import { StyleSheet, Dimensions } from 'react-native';
import { getFontSize, getSpacing, getCenterMargins, getResponsiveStyle } from '../utils/responsive';
import { theme, typography, spacing, borderRadius, shadows, components } from '../theme';

const { width, height } = Dimensions.get('window');
const responsive = getResponsiveStyle();
const centerMargins = getCenterMargins();

export const emailVerificationStyles = StyleSheet.create({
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
    zIndex: 10,
    position: 'relative',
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
    paddingVertical: spacing.xxxl,
  },
  brandingContainer: {
    alignItems: 'center',
    marginBottom: responsive.isDesktop ? spacing.huge : spacing.xxxl,
    zIndex: 10,
    position: 'relative',
  },
  appName: {
    ...typography.h1,
    fontSize: 48,
    fontWeight: '300',
    color: theme.primary.main,
    letterSpacing: 2,
    marginBottom: spacing.sm,
  },
  title: {
    ...typography.h3,
    color: theme.text.primary,
    marginBottom: spacing.lg,
    textAlign: 'center',
  },
  subtitle: {
    ...typography.body1,
    color: theme.text.secondary,
    textAlign: 'center',
    lineHeight: 24,
    paddingHorizontal: spacing.lg,
  },
  emailText: {
    color: theme.primary.main,
    fontWeight: '600',
  },
  formContainer: {
    marginTop: responsive.isDesktop ? spacing.xxxl : spacing.xxl,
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
    textAlign: 'center',
    letterSpacing: 2,
    fontWeight: '600',
  },
  inputFocused: {
    borderColor: theme.primary.main,
    borderWidth: 2,
    ...shadows.sm,
  },
  verifyButton: {
    ...components.button.primary,
    marginTop: spacing.sm,
  },
  verifyButtonDisabled: {
    backgroundColor: theme.neutral[300],
    ...shadows.sm,
  },
  verifyButtonText: {
    ...typography.button,
    color: theme.text.inverse,
    letterSpacing: 0.5,
  },
  verifyButtonTextDisabled: {
    color: theme.text.tertiary,
  },
  resendContainer: {
    alignItems: 'center',
    marginTop: spacing.xxl,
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
    paddingHorizontal: spacing.lg,
  },
  footerText: {
    ...typography.body2,
    color: theme.text.secondary,
    textAlign: 'center',
  },
  footerLink: {
    color: theme.primary.main,
    fontWeight: '600',
  },

  // Enhanced verification code styling
  codeContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.xl,
    paddingHorizontal: spacing.lg,
  },

  codeDigit: {
    ...components.input,
    width: 45,
    height: 55,
    textAlign: 'center',
    fontSize: 20,
    fontWeight: '700',
    letterSpacing: 0,
    marginHorizontal: 4,
  },

  verificationNote: {
    backgroundColor: theme.primary.background,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginTop: spacing.lg,
    borderLeftWidth: 4,
    borderLeftColor: theme.primary.main,
  },

  verificationText: {
    ...typography.caption,
    color: theme.primary.dark,
    textAlign: 'center',
    lineHeight: 16,
  },

  // Success state
  successContainer: {
    alignItems: 'center',
    backgroundColor: theme.success.background,
    borderRadius: borderRadius.lg,
    padding: spacing.xl,
    marginVertical: spacing.lg,
  },

  successIcon: {
    width: 48,
    height: 48,
    borderRadius: borderRadius.full,
    backgroundColor: theme.success.main,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },

  successText: {
    ...typography.h4,
    color: theme.success.dark,
    textAlign: 'center',
    marginBottom: spacing.sm,
  },

  successSubtext: {
    ...typography.body2,
    color: theme.success.dark,
    textAlign: 'center',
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