import { StyleSheet, Dimensions } from 'react-native';
import { getResponsiveStyle, getCenterMargins } from '../utils/responsive';
import { theme, typography, spacing, components } from '../theme';

const { height } = Dimensions.get('window');
const responsive = getResponsiveStyle();
const centerMargins = getCenterMargins();

export const resetPasswordStyles = StyleSheet.create({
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
    marginBottom: spacing.lg,
  },
  input: {
    ...components.input,
    color: theme.text.primary,
  },
  codeInput: {
    ...components.input,
    color: theme.text.primary,
    textAlign: 'center',
    fontSize: 18,
    fontWeight: '600',
    letterSpacing: 2,
  },
  resetButton: {
    ...components.button.primary,
    marginTop: spacing.xl,
    marginBottom: spacing.lg,
  },
  resetButtonText: {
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