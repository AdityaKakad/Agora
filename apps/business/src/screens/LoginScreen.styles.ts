import { StyleSheet, Dimensions } from 'react-native';
import { getFontSize, getSpacing, getCenterMargins, getResponsiveStyle, getFormFieldStyle, getButtonStyle } from '../utils/responsive';
import { theme, typography, spacing, borderRadius, shadows, components } from '../theme';

const { width, height } = Dimensions.get('window');
const responsive = getResponsiveStyle();
const centerMargins = getCenterMargins();

export const loginStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.background.secondary,
  },
  safeArea: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    ...centerMargins,
    paddingHorizontal: responsive.isDesktop ? 0 : spacing.xxl,
    paddingTop: spacing.xxl,
    paddingBottom: spacing.lg,
    justifyContent: 'center',
    minHeight: responsive.isDesktop ? 'auto' : height - 100,
  },
  brandingContainer: {
    alignItems: 'center',
    marginTop: responsive.isDesktop ? spacing.lg : spacing.xl,
    marginBottom: spacing.lg,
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
  tagline: {
    ...typography.body1,
    color: theme.text.secondary,
    fontWeight: '400',
    letterSpacing: 0.5,
    textAlign: 'center',
  },
  formContainer: {
    marginTop: responsive.isDesktop ? spacing.xl : spacing.lg,
    marginBottom: spacing.xl,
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
  optionsContainer: {
    flexDirection: responsive.isDesktop ? 'row' : 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: spacing.xxl,
    flexWrap: 'wrap',
  },
  rememberMeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  checkbox: {
    width: 18,
    height: 18,
    borderRadius: borderRadius.sm,
    borderWidth: 1.5,
    borderColor: theme.neutral[300],
    marginRight: spacing.sm,
    backgroundColor: theme.background.primary,
  },
  checkboxSelected: {
    backgroundColor: theme.primary.main,
    borderColor: theme.primary.main,
  },
  rememberMeText: {
    ...typography.body2,
    color: theme.text.secondary,
  },
  forgotPasswordText: {
    ...typography.body2,
    color: theme.primary.main,
    fontWeight: '600',
  },
  loginButton: {
    ...components.button.primary,
    marginTop: spacing.sm,
  },
  loginButtonText: {
    ...typography.button,
    color: theme.text.inverse,
    letterSpacing: 0.5,
  },
  signUpContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: spacing.xl,
    marginBottom: spacing.lg,
    flexWrap: 'wrap',
  },
  signUpText: {
    ...typography.body2,
    color: theme.text.secondary,
  },
  signUpLink: {
    ...typography.body2,
    color: theme.primary.main,
    fontWeight: '600',
  },
  testContainer: {
    alignItems: 'center',
    marginTop: spacing.lg,
    marginBottom: spacing.lg,
  },
  testButton: {
    ...components.button.secondary,
    backgroundColor: theme.warning.main,
    borderColor: theme.warning.main,
    paddingVertical: spacing.md - 4,
    paddingHorizontal: spacing.xxl,
  },
  testButtonText: {
    ...typography.button,
    fontSize: 14,
    color: theme.text.inverse,
    letterSpacing: 0.5,
  },
  termsContainer: {
    alignItems: 'center',
    paddingBottom: spacing.xl,
    paddingHorizontal: spacing.lg,
    marginTop: spacing.sm,
  },
  termsText: {
    ...typography.caption,
    color: theme.text.tertiary,
    textAlign: 'center',
    lineHeight: 18,
  },
  termsLink: {
    color: theme.primary.main,
    fontWeight: '600',
  },

  // Professional business styling
  businessHeader: {
    alignItems: 'center',
    marginBottom: spacing.huge,
  },
  businessTitle: {
    ...typography.h2,
    color: theme.primary.main,
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  businessSubtitle: {
    ...typography.body1,
    color: theme.text.secondary,
    textAlign: 'center',
    fontStyle: 'italic',
  },
  
  // Form validation styles
  errorText: {
    ...typography.caption,
    color: theme.error.main,
    marginTop: spacing.xs,
    marginLeft: spacing.sm,
  },
  successText: {
    ...typography.caption,
    color: theme.success.main,
    marginTop: spacing.xs,
    marginLeft: spacing.sm,
  },

  // Loading states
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
  loadingText: {
    ...typography.body2,
    color: theme.text.secondary,
    marginTop: spacing.md,
  },
}); 