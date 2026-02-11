import { StyleSheet, Dimensions } from 'react-native';
import { getResponsiveStyle, getCenterMargins } from '../utils/responsive';
import { theme, typography, spacing, components } from '../theme';

const { height } = Dimensions.get('window');
const responsive = getResponsiveStyle();
const centerMargins = getCenterMargins();

export const forgotPasswordStyles = StyleSheet.create({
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
  formContainer: {
    marginBottom: spacing.xxxl,
  },
  inputContainer: {
    marginBottom: spacing.xl,
  },
  input: {
    ...components.input,
    color: theme.text.primary,
  },
  sendButton: {
    ...components.button.primary,
    marginBottom: spacing.lg,
  },
  sendButtonText: {
    ...typography.button,
    color: theme.text.inverse,
  },
  backButton: {
    alignItems: 'center',
    marginTop: spacing.xl,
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