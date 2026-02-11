import { StyleSheet, Dimensions } from 'react-native';
import { getFontSize, getSpacing, getCenterMargins, getResponsiveStyle } from '../utils/responsive';
import { theme, typography, spacing, borderRadius, shadows, components } from '../theme';

const { width, height } = Dimensions.get('window');
const responsive = getResponsiveStyle();
const centerMargins = getCenterMargins();

export const forgotPasswordStyles = StyleSheet.create({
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
    maxWidth: 320,
  },
  formContainer: {
    marginTop: responsive.isDesktop ? spacing.xl : spacing.xxl,
    zIndex: 10,
    position: 'relative',
  },
  inputContainer: {
    marginBottom: responsive.isDesktop ? spacing.xl : spacing.xxl,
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
  sendButton: {
    ...components.button.primary,
  },
  sendButtonDisabled: {
    backgroundColor: theme.neutral[300],
    ...shadows.sm,
  },
  sendButtonText: {
    ...typography.button,
    color: theme.text.inverse,
    letterSpacing: 0.5,
  },
  sendButtonTextDisabled: {
    color: theme.text.tertiary,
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
  resetCard: {
    ...components.card,
    backgroundColor: theme.background.primary,
    marginHorizontal: spacing.lg,
    padding: spacing.xxl,
    alignItems: 'center',
  },
  
  iconContainer: {
    width: 64,
    height: 64,
    borderRadius: borderRadius.full,
    backgroundColor: theme.primary.background,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },

  instructionText: {
    ...typography.body2,
    color: theme.text.secondary,
    textAlign: 'center',
    lineHeight: 20,
    marginTop: spacing.sm,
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