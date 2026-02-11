import { StyleSheet, Dimensions } from 'react-native';
import { getFontSize, getSpacing, getCenterMargins, getResponsiveStyle } from '../utils/responsive';
import { theme, typography, spacing, borderRadius, shadows, components } from '../theme';

const { width, height } = Dimensions.get('window');
const responsive = getResponsiveStyle();
const centerMargins = getCenterMargins();

export const signUpStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.background.primary,
  },
  safeArea: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    ...centerMargins,
    paddingHorizontal: responsive.isDesktop ? 0 : spacing.xxl,
    paddingBottom: spacing.xxxl,
  },
  brandingContainer: {
    alignItems: 'center',
    marginTop: spacing.huge,
    marginBottom: spacing.xxxl,
  },
  appName: {
    ...typography.h1,
    color: theme.primary.main,
    letterSpacing: 2,
    marginBottom: spacing.sm,
  },
  tagline: {
    ...typography.body1,
    color: theme.text.secondary,
    letterSpacing: 0.5,
    textAlign: 'center',
  },
  formContainer: {
    flex: 1,
  },
  inputContainer: {
    marginBottom: spacing.lg,
  },
  input: {
    ...components.input,
    color: theme.text.primary,
  },
  checkboxContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginVertical: spacing.xl,
    paddingHorizontal: spacing.sm,
  },
  checkbox: {
    width: 18,
    height: 18,
    borderRadius: borderRadius.sm,
    borderWidth: 1.5,
    borderColor: theme.neutral[300],
    marginRight: spacing.md,
    backgroundColor: theme.background.primary,
    marginTop: 2, // Align with first line of text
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
    textDecorationLine: 'underline',
  },
  signUpButton: {
    ...components.button.primary,
    marginTop: spacing.xl,
    marginBottom: spacing.lg,
  },
  signUpButtonText: {
    ...typography.button,
    color: theme.text.inverse,
  },
  loginContainer: {
    alignItems: 'center',
    marginTop: spacing.xl,
  },
  loginText: {
    ...typography.body2,
    color: theme.text.secondary,
    marginBottom: spacing.sm,
  },
  loginButton: {
    ...components.button.secondary,
  },
  loginButtonText: {
    ...typography.button,
    color: theme.primary.main,
  },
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
    ...typography.body1,
    color: theme.text.primary,
    marginTop: spacing.md,
  },
}); 