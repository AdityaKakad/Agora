import { StyleSheet } from 'react-native';
import { theme, typography, spacing, borderRadius, components } from '../theme';

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.background.secondary,
  },
  
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.background.secondary,
  },
  
  loadingText: {
    marginTop: spacing.lg,
    ...typography.body1,
    color: theme.text.secondary,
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

  // Business Header
  businessHeader: {
    ...components.card,
    padding: spacing.xl,
    marginBottom: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: theme.neutral[200],
  },
  
  businessName: {
    ...typography.h2,
    fontWeight: 'bold',
    marginBottom: spacing.xs,
  },
  
  businessCategory: {
    ...typography.body1,
    color: theme.text.secondary,
    marginBottom: spacing.sm,
  },
  
  businessDescription: {
    ...typography.body2,
    color: theme.text.secondary,
    lineHeight: 20,
    marginBottom: spacing.lg,
  },
  
  businessDetails: {
    gap: spacing.xs,
  },
  
  businessAddress: {
    ...typography.body2,
    color: theme.text.secondary,
  },
  
  businessPhone: {
    ...typography.body2,
    color: theme.primary.main,
    fontWeight: '500',
  },
  
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.sm,
  },

  ratingIcon: {
    marginRight: spacing.xs,
  },
  
  ratingText: {
    ...typography.body2,
    color: theme.warning.main,
    fontWeight: '600',
  },

  // Date Selection
  dateSection: {
    ...components.card,
    padding: spacing.xl,
    marginBottom: spacing.lg,
  },
  
  sectionTitle: {
    ...typography.h4,
    fontWeight: 'bold',
    marginBottom: spacing.lg,
  },
  
  dateScroll: {
    marginHorizontal: -spacing.xs,
  },
  
  dateOption: {
    backgroundColor: theme.neutral[100],
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.full,
    marginHorizontal: spacing.xs,
    borderWidth: 1,
    borderColor: theme.neutral[200],
  },
  
  selectedDateOption: {
    backgroundColor: theme.primary.main,
    borderColor: theme.primary.main,
  },
  
  dateOptionText: {
    ...typography.body2,
    color: theme.text.secondary,
    fontWeight: '500',
    textAlign: 'center',
  },
  
  selectedDateOptionText: {
    color: theme.text.inverse,
  },

  // Time Slots
  timeSlotsSection: {
    ...components.card,
    padding: spacing.xl,
    marginBottom: 100, // Space for floating book button
  },
  
  loadingSlots: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
  },
  
  loadingSlotsText: {
    marginLeft: spacing.md,
    ...typography.body2,
    color: theme.text.secondary,
  },
  
  timeSlotsGrid: {
    gap: spacing.md,
  },
  
  timeSlot: {
    flex: 1,
    backgroundColor: theme.neutral[100],
    padding: spacing.lg,
    borderRadius: borderRadius.md,
    marginHorizontal: spacing.xs,
    marginVertical: spacing.xs,
    borderWidth: 1,
    borderColor: theme.neutral[200],
    minHeight: 80,
  },
  
  selectedTimeSlot: {
    backgroundColor: theme.primary.main,
    borderColor: theme.primary.main,
  },
  
  timeSlotHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  
  timeSlotTime: {
    ...typography.body2,
    fontWeight: 'bold',
    color: theme.text.primary,
  },
  
  timeSlotPrice: {
    ...typography.body2,
    fontWeight: '600',
    color: theme.success.main,
  },
  
  timeSlotClass: {
    fontSize: 12,
    color: theme.text.secondary,
    fontStyle: 'italic',
    marginTop: 2,
  },
  
  timeSlotResource: {
    fontSize: 12,
    color: theme.text.secondary,
    marginTop: 2,
  },
  
  timeSlotTable: {
    fontSize: 12,
    color: theme.text.secondary,
    marginTop: 2,
  },
  
  timeSlotOccupancy: {
    fontSize: 11,
    color: theme.text.secondary,
    marginTop: spacing.xs,
  },
  
  selectedTimeSlotText: {
    color: theme.text.inverse,
  },
  
  noSlotsContainer: {
    alignItems: 'center',
    padding: spacing.xxl,
  },
  
  noSlotsText: {
    ...typography.body1,
    color: theme.text.secondary,
    textAlign: 'center',
    marginBottom: spacing.xs,
  },
  
  noSlotsSubtext: {
    ...typography.body2,
    color: theme.neutral[400],
    textAlign: 'center',
  },

  // Booking Actions
  bookingActions: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: theme.background.primary,
    padding: spacing.xl,
    borderTopWidth: 1,
    borderTopColor: theme.neutral[200],
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 5,
  },
  
  bookNowButton: {
    ...components.button.primary,
    paddingVertical: spacing.lg,
  },
  
  bookNowButtonText: {
    ...typography.body1,
    color: theme.text.inverse,
    fontWeight: 'bold',
  },
}); 