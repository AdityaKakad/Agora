import { StyleSheet } from 'react-native';
import { scale, getFontSize as fontSize } from '../utils/responsive';
import { theme, typography, spacing, borderRadius, shadows, components } from '../theme';

export const categorySelectionStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.background.secondary,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.huge,
    paddingBottom: spacing.huge,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 700,
  },
  
  // Header
  header: {
    alignItems: 'center',
    marginBottom: spacing.huge,
    paddingHorizontal: spacing.xl,
  },
  title: {
    ...typography.h1,
    color: theme.text.primary,
    textAlign: 'center',
    marginBottom: spacing.md,
    lineHeight: 34,
  },
  subtitle: {
    ...typography.body1,
    color: theme.text.secondary,
    textAlign: 'center',
    lineHeight: 22,
    maxWidth: 300,
  },
  
  // Categories
  categoriesContainer: {
    width: '100%',
    maxWidth: 500,
    marginBottom: spacing.huge,
  },
  categoryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.background.primary,
    borderRadius: borderRadius.lg,
    padding: spacing.xl,
    marginBottom: spacing.lg,
    borderWidth: 2,
    borderColor: theme.neutral[200],
    minHeight: 90,
    ...shadows.sm,
  },
  categoryCardSelected: {
    backgroundColor: theme.primary.background,
    borderColor: theme.primary.main,
    ...shadows.md,
  },
  categoryIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: theme.neutral[100],
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.lg,
  },
  categoryIconSelected: {
    backgroundColor: theme.primary.light,
  },
  categoryIconText: {
    fontSize: 24,
    color: theme.primary.main,
  },
  categoryContent: {
    flex: 1,
    justifyContent: 'center',
  },
  categoryName: {
    ...typography.h4,
    color: theme.text.primary,
    marginBottom: spacing.xs,
    lineHeight: 22,
  },
  categoryNameSelected: {
    color: theme.primary.main,
  },
  categoryDescription: {
    ...typography.body2,
    color: theme.text.secondary,
    lineHeight: 18,
  },
  categoryDescriptionSelected: {
    color: theme.primary.dark,
  },
  selectedIndicator: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: theme.primary.main,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: spacing.md,
  },
  selectedIndicatorText: {
    color: theme.text.inverse,
    fontSize: 16,
    fontWeight: '700',
  },
  
  // Preview
  previewContainer: {
    width: '100%',
    maxWidth: 400,
    alignItems: 'center',
    marginBottom: spacing.huge,
  },
  previewTitle: {
    ...typography.body1,
    color: theme.text.secondary,
    marginBottom: spacing.md,
    textAlign: 'center',
  },
  previewCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.primary.background,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: theme.primary.main,
    ...shadows.sm,
  },
  previewIcon: {
    fontSize: 20,
    marginRight: spacing.md,
    color: theme.primary.main,
  },
  previewName: {
    ...typography.body1,
    fontWeight: '600',
    color: theme.primary.main,
  },
  
  // Buttons
  continueButton: {
    ...components.button.primary,
    backgroundColor: theme.primary.main,
    borderRadius: borderRadius.full,
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.huge,
    marginBottom: spacing.xl,
    minWidth: 280,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.md,
  },
  continueButtonDisabled: {
    backgroundColor: theme.neutral[300],
    ...shadows.sm,
  },
  continueButtonText: {
    ...typography.button,
    color: theme.text.inverse,
    textAlign: 'center',
  },
  skipButton: {
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xl,
  },
  skipButtonText: {
    ...typography.body2,
    color: theme.text.tertiary,
    textAlign: 'center',
    textDecorationLine: 'underline',
  },
}); 