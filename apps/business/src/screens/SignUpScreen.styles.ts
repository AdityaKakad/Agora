import { StyleSheet, Dimensions } from 'react-native';
import { getFontSize, getSpacing, getCenterMargins, getResponsiveStyle } from '../utils/responsive';
import { theme, typography, spacing, borderRadius, shadows, components } from '../theme';

const { width, height } = Dimensions.get('window');
const responsive = getResponsiveStyle();
const centerMargins = getCenterMargins();

export const signUpStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.background.secondary,
  },
  safeArea: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
    height: '100%',
  },
  scrollContent: {
    ...centerMargins,
    paddingHorizontal: responsive.isDesktop ? 0 : spacing.xxl,
    paddingTop: spacing.xl,
    paddingBottom: spacing.xxxl,
    minHeight: responsive.isDesktop ? height : 'auto',
    flexGrow: 1,
  },
  brandingContainer: {
    alignItems: 'center',
    marginTop: responsive.isDesktop ? spacing.xl : spacing.lg,
    marginBottom: responsive.isDesktop ? spacing.xl : spacing.lg,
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
    marginBottom: spacing.xxxl,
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
  termsContainer: {
    marginVertical: spacing.xxl,
  },
  termsCheckContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  checkbox: {
    width: 18,
    height: 18,
    borderRadius: borderRadius.sm,
    borderWidth: 1.5,
    borderColor: theme.neutral[300],
    marginRight: spacing.md,
    marginTop: 2,
    backgroundColor: theme.background.primary,
  },
  checkboxSelected: {
    backgroundColor: theme.primary.main,
    borderColor: theme.primary.main,
  },
  termsText: {
    ...typography.body2,
    color: theme.text.secondary,
    lineHeight: 20,
    flex: 1,
  },
  termsLink: {
    color: theme.primary.main,
    fontWeight: '600',
  },
  signUpButton: {
    ...components.button.primary,
    marginTop: spacing.sm,
  },
  signUpButtonDisabled: {
    backgroundColor: theme.neutral[300],
    ...shadows.sm,
  },
  signUpButtonText: {
    ...typography.button,
    color: theme.text.inverse,
    letterSpacing: 0.5,
  },
  signUpButtonTextDisabled: {
    color: theme.text.tertiary,
  },
  loginContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: spacing.xxl,
    flexWrap: 'wrap',
  },
  loginText: {
    ...typography.body2,
    color: theme.text.secondary,
  },
  loginLink: {
    ...typography.body2,
    color: theme.primary.main,
    fontWeight: '600',
  },

  // Form validation styles
  errorText: {
    ...typography.caption,
    color: theme.error.main,
    marginTop: spacing.xs,
    marginLeft: spacing.sm,
  },
  
  // Business signup specific styling
  businessHeader: {
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  businessTitle: {
    ...typography.h3,
    color: theme.primary.main,
    textAlign: 'center',
    marginBottom: spacing.xs,
  },
  businessSubtitle: {
    ...typography.body2,
    color: theme.text.secondary,
    textAlign: 'center',
    fontStyle: 'italic',
  },

  // Enhanced input styling
  inputWithIcon: {
    ...components.input,
    paddingLeft: spacing.huge,
  },
  inputIcon: {
    position: 'absolute',
    left: spacing.lg,
    top: '50%',
    zIndex: 1,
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