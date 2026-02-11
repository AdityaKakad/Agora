import { StyleSheet } from 'react-native';
import { theme, typography, spacing, borderRadius, components } from '../theme';

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.background.secondary,
  },
  
  scrollContainer: {
    flex: 1,
    paddingHorizontal: spacing.lg,
  },
  
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.background.secondary,
  },
  
  loadingText: {
    ...typography.body1,
    color: theme.text.secondary,
    marginTop: spacing.lg,
  },
  
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.background.secondary,
    padding: spacing.xl,
  },
  
  errorText: {
    ...typography.h4,
    color: theme.error.main,
    textAlign: 'center',
    marginBottom: spacing.xl,
  },
  
  retryButton: {
    ...components.button.primary,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.sm,
  },
  
  retryButtonText: {
    ...typography.body1,
    color: theme.text.inverse,
    fontWeight: '600',
  },

  // Booking Summary
  summaryCard: {
    ...components.card,
    padding: spacing.xl,
    marginVertical: spacing.lg,
  },
  
  summaryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },

  summaryIcon: {
    marginRight: spacing.sm,
  },
  
  summaryTitle: {
    ...typography.h4,
    fontWeight: 'bold',
  },
  
  businessName: {
    ...typography.h3,
    fontWeight: 'bold',
    color: theme.primary.main,
    marginBottom: spacing.sm,
  },

  dateTimeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },

  detailIcon: {
    marginRight: spacing.sm,
  },
  
  bookingDateTime: {
    ...typography.body1,
    color: theme.text.secondary,
  },
  
  bookingTime: {
    ...typography.body1,
    color: theme.text.secondary,
    fontWeight: '600',
  },
  
  bookingPrice: {
    ...typography.h4,
    color: theme.success.main,
    fontWeight: 'bold',
  },

  // Form Sections
  formSection: {
    ...components.card,
    padding: spacing.xl,
    marginBottom: spacing.lg,
  },

  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },

  sectionIcon: {
    marginRight: spacing.sm,
  },
  
  sectionTitle: {
    ...typography.h4,
    fontWeight: 'bold',
  },
  
  inputGroup: {
    marginBottom: spacing.lg,
  },
  
  inputLabel: {
    ...typography.body2,
    fontWeight: '600',
    color: theme.text.secondary,
    marginBottom: spacing.sm,
  },
  
  textInput: {
    ...components.input,
  },
  
  multilineInput: {
    minHeight: 80,
    textAlignVertical: 'top',
  },

  // Service Selection (Hair Salon)
  serviceGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: spacing.sm,
    gap: spacing.sm,
  },
  
  serviceOption: {
    backgroundColor: theme.neutral[100],
    borderWidth: 1,
    borderColor: theme.neutral[200],
    borderRadius: borderRadius.full,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    marginBottom: spacing.sm,
  },
  
  selectedServiceOption: {
    backgroundColor: theme.primary.main,
    borderColor: theme.primary.main,
  },
  
  serviceOptionText: {
    ...typography.body2,
    color: theme.text.secondary,
    fontWeight: '500',
  },
  
  selectedServiceOptionText: {
    color: theme.text.inverse,
  },

  // Amenities Selection (Co-working)
  amenitiesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: spacing.sm,
    gap: spacing.sm,
  },
  
  amenityOption: {
    backgroundColor: theme.neutral[100],
    borderWidth: 1,
    borderColor: theme.neutral[200],
    borderRadius: borderRadius.full,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    marginBottom: spacing.sm,
  },
  
  selectedAmenityOption: {
    backgroundColor: theme.success.main,
    borderColor: theme.success.main,
  },
  
  amenityOptionText: {
    ...typography.body2,
    color: theme.text.secondary,
    fontWeight: '500',
  },
  
  selectedAmenityOptionText: {
    color: theme.text.inverse,
  },

  // Submit Section
  submitSection: {
    paddingVertical: spacing.xl,
    paddingBottom: spacing.xxl,
  },
  
  submitButton: {
    ...components.button.primary,
    paddingVertical: spacing.lg,
  },
  
  submitButtonDisabled: {
    backgroundColor: theme.neutral[400],
  },
  
  submitButtonText: {
    ...typography.body1,
    color: theme.text.inverse,
    fontWeight: 'bold',
  },
}); 