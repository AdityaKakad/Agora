import { StyleSheet, Dimensions } from 'react-native';
import { getFontSize, getSpacing, getCenterMargins, getResponsiveStyle, getFormFieldStyle, getButtonStyle } from '../utils/responsive';
import { theme, typography, spacing, borderRadius, shadows, components } from '../theme';

const { width, height } = Dimensions.get('window');
const responsive = getResponsiveStyle();
const centerMargins = getCenterMargins();

export const loginStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.background.primary, // Changed from black to white
  },
  safeArea: {
    flex: 1,
  },
  content: {
    flex: 1,
    ...centerMargins,
    paddingHorizontal: responsive.isDesktop ? 0 : spacing.xxl,
    paddingVertical: spacing.xl, // Add vertical padding for better spacing
  },
  brandingContainer: {
    alignItems: 'center',
    marginTop: spacing.massive,
    marginBottom: spacing.huge,
  },
  appName: {
    ...typography.h1,
    color: theme.primary.main, // Changed from white to primary navy
    letterSpacing: 2,
    marginBottom: spacing.sm,
  },
  tagline: {
    ...typography.body1,
    color: theme.text.secondary, // Changed from gray to our text secondary
    letterSpacing: 0.5,
  },
  formContainer: {
    marginBottom: spacing.huge,
  },
  inputContainer: {
    marginBottom: spacing.lg,
  },
  input: {
    ...components.input, // Using our standardized input component
    color: theme.text.primary,
  },
  optionsContainer: {
    flexDirection: 'row',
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
    borderColor: theme.neutral[300], // Updated to use theme colors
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
    color: theme.primary.main, // Changed to primary color
    textDecorationLine: 'underline',
  },
  loginButton: {
    ...components.button.primary, // Using our standardized primary button
    marginBottom: spacing.lg,
  },
  loginButtonText: {
    ...typography.button,
    color: theme.text.inverse,
  },
  signUpContainer: {
    alignItems: 'center',
    paddingBottom: spacing.huge, // Use fixed spacing instead of percentage
    marginBottom: spacing.xl,
  },
  signUpText: {
    ...typography.body2,
    color: theme.text.secondary,
    marginBottom: spacing.sm,
  },
  signUpButton: {
    ...components.button.secondary, // Using our standardized secondary button
  },
  signUpButtonText: {
    ...typography.button,
    color: theme.primary.main,
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(255, 255, 255, 0.8)', // Changed from black to white overlay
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