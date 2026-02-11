import { StyleSheet, Dimensions } from 'react-native';
import { getFontSize, getSpacing, getCenterMargins, getResponsiveStyle } from '../utils/responsive';
import { theme, typography, spacing, borderRadius, shadows, components } from '../theme';

const { width, height } = Dimensions.get('window');
const responsive = getResponsiveStyle();
const centerMargins = getCenterMargins();

export const emailVerificationStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.background.primary,
  },
  safeArea: {
    flex: 1,
  },
  content: {
    flex: 1,
    ...centerMargins,
    paddingHorizontal: responsive.isDesktop ? 0 : spacing.xxl,
    justifyContent: 'center',
  },
  headerContainer: {
    alignItems: 'center',
    marginBottom: spacing.huge,
  },
  title: {
    ...typography.h2,
    color: theme.text.primary,
    textAlign: 'center',
    marginBottom: spacing.md,
  },
  subtitle: {
    ...typography.body1,
    color: theme.text.secondary,
    textAlign: 'center',
    lineHeight: 24,
  },
  emailText: {
    ...typography.body1,
    color: theme.primary.main,
    fontWeight: '600',
  },
  formContainer: {
    marginBottom: spacing.xxxl,
  },
  inputContainer: {
    marginBottom: spacing.xl,
  },
  input: {
    ...components.input,
    color: theme.text.primary,
    textAlign: 'center',
    fontSize: 18,
    fontWeight: '600',
    letterSpacing: 4,
  },
  buttonContainer: {
    gap: spacing.lg,
  },
  verifyButton: {
    ...components.button.primary,
  },
  verifyButtonText: {
    ...typography.button,
    color: theme.text.inverse,
  },
  resendButton: {
    ...components.button.secondary,
  },
  resendButtonText: {
    ...typography.button,
    color: theme.primary.main,
  },
  resendContainer: {
    alignItems: 'center',
    marginTop: spacing.xl,
  },
  resendText: {
    ...typography.body2,
    color: theme.text.secondary,
    marginBottom: spacing.sm,
  },
  backButton: {
    alignItems: 'center',
    marginTop: spacing.xxxl,
  },
  backButtonText: {
    ...typography.body2,
    color: theme.primary.main,
    textDecorationLine: 'underline',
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