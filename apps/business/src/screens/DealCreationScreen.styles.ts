import { StyleSheet, Dimensions } from 'react-native';
import { scale } from '../utils/responsive';
import { theme, typography, spacing, borderRadius, shadows, components } from '../theme';

const { width } = Dimensions.get('window');

export const dealCreationStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.background.secondary,
  },
  safeArea: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.lg,
    backgroundColor: theme.background.primary,
    borderBottomWidth: 1,
    borderBottomColor: theme.neutral[200],
    ...shadows.sm,
  },
  backButton: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
  },
  backButtonText: {
    ...typography.body1,
    color: theme.primary.main,
    fontWeight: '600',
  },
  headerTitle: {
    ...typography.h4,
    color: theme.text.primary,
  },
  headerSpacer: {
    width: 60,
  },
  keyboardContainer: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: spacing.xl,
  },
  content: {
    paddingHorizontal: spacing.xl,
  },
  businessInfo: {
    backgroundColor: theme.background.primary,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginTop: spacing.xl,
    marginBottom: spacing.xl,
    ...shadows.sm,
  },
  businessName: {
    ...typography.h4,
    color: theme.text.primary,
  },
  businessSubtext: {
    ...typography.body2,
    color: theme.text.secondary,
    marginTop: spacing.xs,
  },
  section: {
    marginBottom: spacing.xl,
  },
  sectionTitle: {
    ...typography.h4,
    color: theme.text.primary,
    marginBottom: spacing.md,
  },
  selectorContainer: {
    marginBottom: spacing.xl,
  },
  selectorTitle: {
    ...typography.body1,
    color: theme.text.primary,
    marginBottom: spacing.sm,
  },
  optionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  optionCard: {
    width: (width - scale(60)) / 2,
    backgroundColor: theme.background.primary,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: theme.neutral[200],
    ...shadows.sm,
  },
  optionCardSelected: {
    borderColor: theme.primary.main,
    backgroundColor: theme.primary.light,
  },
  optionIcon: {
    fontSize: scale(24),
    marginBottom: spacing.sm,
  },
  optionLabel: {
    ...typography.body1,
    color: theme.text.primary,
    textAlign: 'center',
    marginBottom: spacing.xs,
  },
  optionDescription: {
    ...typography.body2,
    color: theme.text.secondary,
    textAlign: 'center',
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  categoryCard: {
    width: (width - scale(80)) / 3,
    backgroundColor: theme.background.primary,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.xs,
    alignItems: 'center',
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  categoryLabel: {
    ...typography.body2,
    color: theme.text.primary,
    textAlign: 'center',
  },
  fieldContainer: {
    marginBottom: spacing.md,
  },
  fieldLabel: {
    ...typography.body1,
    color: theme.text.primary,
    marginBottom: spacing.xs,
  },
  required: {
    color: theme.error.main,
  },
  input: {
    backgroundColor: theme.background.primary,
    borderWidth: 1,
    borderColor: theme.neutral[200],
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    ...typography.body1,
    color: theme.text.primary,
    minHeight: scale(48),
  },
  textArea: {
    backgroundColor: theme.background.primary,
    borderWidth: 1,
    borderColor: theme.neutral[200],
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    ...typography.body1,
    color: theme.text.primary,
    minHeight: scale(100),
    textAlignVertical: 'top',
  },
  inputError: {
    borderColor: theme.error.main,
  },
  errorText: {
    ...typography.body2,
    color: theme.error.main,
    marginTop: spacing.xs,
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  finalPriceContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: theme.success.light,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginTop: spacing.md,
  },
  finalPriceLabel: {
    ...typography.body1,
    color: theme.success.dark,
    fontWeight: '600',
  },
  finalPrice: {
    ...typography.h4,
    color: theme.success.dark,
    fontWeight: '700',
  },
  submitContainer: {
    marginTop: spacing.xl,
    marginBottom: spacing.xl,
  },
  submitButton: {
    backgroundColor: theme.primary.main,
    borderRadius: borderRadius.lg,
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.xl,
    alignItems: 'center',
    ...shadows.md,
  },
  submitButtonText: {
    ...typography.body1,
    fontWeight: '700',
    color: theme.background.primary,
  },
  bottomSpacing: {
    height: spacing.xl,
  },
}); 