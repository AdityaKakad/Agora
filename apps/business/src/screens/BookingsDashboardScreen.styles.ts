import { StyleSheet } from 'react-native';
import { scale, getFontSize as fontSize } from '../utils/responsive';
import { 
  theme, 
  typography, 
  spacing, 
  borderRadius, 
  shadows, 
  components, 
  businessColors,
  iconSizes 
} from '../theme';

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.background.secondary,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.background.primary,
  },
  loadingText: {
    ...typography.body1,
    marginTop: spacing.md,
    color: theme.text.secondary,
  },
  setupContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
    backgroundColor: theme.background.primary,
  },
  setupTitle: {
    ...typography.h2,
    color: theme.text.primary,
    marginBottom: spacing.md,
    textAlign: 'center',
  },
  setupText: {
    ...typography.body1,
    color: theme.text.secondary,
    textAlign: 'center',
    marginBottom: spacing.xl,
    lineHeight: 24,
  },
  setupButton: {
    ...components.button.primary,
  },
  setupButtonText: {
    ...typography.button,
    color: theme.text.inverse,
  },
  scrollView: {
    flex: 1,
  },
  header: {
    padding: spacing.xl,
    backgroundColor: theme.background.primary,
    borderBottomWidth: 1,
    borderBottomColor: theme.neutral[200],
    ...shadows.sm,
  },
  title: {
    ...typography.h1,
    fontSize: 28,
    color: theme.text.primary,
    marginBottom: spacing.xs,
  },
  subtitle: {
    ...typography.body1,
    color: theme.text.secondary,
  },

  // Statistics Cards
  statsContainer: {
    padding: spacing.xl,
    gap: spacing.md,
  },
  statsRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  statCard: {
    ...components.statCard,
    flex: 1,
  },
  todayCard: {
    ...components.statCard,
    flex: 1,
    borderLeftWidth: 4,
    borderLeftColor: businessColors.active,
  },
  pendingCard: {
    ...components.statCard,
    flex: 1,
    borderLeftWidth: 4,
    borderLeftColor: businessColors.pending,
  },
  upcomingCard: {
    ...components.statCard,
    flex: 1,
    borderLeftWidth: 4,
    borderLeftColor: businessColors.confirmed,
  },
  confirmedCard: {
    ...components.statCard,
    flex: 1,
    borderLeftWidth: 4,
    borderLeftColor: theme.success.main,
  },
  revenueCard: {
    ...components.revenueCard,
    flex: 1,
  },
  statNumber: {
    ...typography.h2,
    fontSize: 24,
    color: theme.text.primary,
    marginBottom: spacing.xs,
  },
  statLabel: {
    ...typography.caption,
    color: theme.text.secondary,
    textAlign: 'center',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },

  // Quick Actions
  quickActions: {
    flexDirection: 'row',
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.xl,
    gap: spacing.sm,
  },
  actionCard: {
    ...components.card,
    flex: 1,
    padding: spacing.md,
    alignItems: 'center',
    marginBottom: 0,
  },
  actionIcon: {
    fontSize: iconSizes.lg,
    marginBottom: spacing.sm,
    color: theme.primary.main,
  },
  actionTitle: {
    ...typography.body2,
    fontWeight: '600',
    color: theme.text.primary,
    marginBottom: spacing.xs,
    textAlign: 'center',
  },
  actionSubtitle: {
    ...typography.caption,
    color: theme.text.secondary,
    textAlign: 'center',
  },

  // Sections
  section: {
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.xl,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  sectionTitle: {
    ...typography.h4,
    color: theme.text.primary,
    marginBottom: 0,
  },
  urgentBadge: {
    backgroundColor: theme.error.main,
    borderRadius: borderRadius.full,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    minWidth: 20,
    alignItems: 'center',
  },
  urgentText: {
    ...typography.caption,
    color: theme.text.inverse,
    fontWeight: 'bold',
  },
  moreText: {
    ...typography.body2,
    color: theme.text.tertiary,
    textAlign: 'center',
    marginTop: spacing.md,
    fontStyle: 'italic',
  },

  // Booking Cards
  bookingCard: {
    ...components.bookingCard,
  },
  todayBooking: {
    ...components.bookingCard,
    borderLeftColor: businessColors.active,
  },
  pendingBooking: {
    ...components.bookingCard,
    borderLeftColor: businessColors.pending,
  },

  // Booking Header
  bookingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  bookingTime: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  timeText: {
    ...typography.body1,
    fontWeight: '600',
    color: theme.text.primary,
  },
  todayLabel: {
    backgroundColor: businessColors.active,
    ...typography.overline,
    fontSize: 10,
    fontWeight: 'bold',
    color: theme.text.inverse,
    paddingHorizontal: spacing.xs + 2,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.sm,
  },

  // Status Badges
  statusBadge: {
    ...components.badge.pending,
  },
  pendingBadge: {
    ...components.badge.pending,
  },
  confirmedBadge: {
    ...components.badge.confirmed,
  },
  cancelledBadge: {
    ...components.badge.cancelled,
  },
  statusText: {
    ...typography.overline,
    fontSize: 10,
    fontWeight: 'bold',
  },
  pendingText: {
    color: theme.warning.dark,
  },
  confirmedText: {
    color: theme.success.dark,
  },
  cancelledText: {
    color: theme.error.dark,
  },

  // Customer Info
  customerInfo: {
    marginBottom: spacing.md,
  },
  customerName: {
    ...typography.body1,
    fontWeight: '600',
    color: theme.text.primary,
    marginBottom: spacing.xs,
  },
  customerEmail: {
    ...typography.body2,
    color: theme.text.secondary,
    marginBottom: spacing.xs,
  },
  customerPhone: {
    ...typography.body2,
    color: theme.text.secondary,
  },

  // Booking Details
  bookingDetails: {
    backgroundColor: theme.background.tertiary,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  detailText: {
    ...typography.body2,
    color: theme.text.primary,
    marginBottom: spacing.xs,
  },

  // Action Buttons
  actionButtons: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  actionButton: {
    flex: 1,
    borderRadius: borderRadius.md,
    paddingVertical: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 40,
  },
  confirmButton: {
    backgroundColor: theme.success.main,
    ...shadows.sm,
  },
  cancelButton: {
    backgroundColor: theme.error.main,
    ...shadows.sm,
  },
  detailsButton: {
    backgroundColor: theme.background.primary,
    borderWidth: 1,
    borderColor: theme.neutral[300],
  },
  confirmButtonText: {
    ...typography.button,
    fontSize: 14,
    color: theme.text.inverse,
  },
  cancelButtonText: {
    ...typography.button,
    fontSize: 14,
    color: theme.text.inverse,
  },
  detailsButtonText: {
    ...typography.button,
    fontSize: 14,
    color: theme.text.primary,
  },

  // Empty State
  emptyState: {
    padding: spacing.huge,
    alignItems: 'center',
  },
  emptyStateText: {
    ...typography.h4,
    color: theme.text.secondary,
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  emptyStateSubtext: {
    ...typography.body2,
    color: theme.text.tertiary,
    textAlign: 'center',
    lineHeight: 20,
  },

  // Business-specific enhancements
  premiumCard: {
    ...components.revenueCard,
    backgroundColor: theme.premium.background,
    borderLeftColor: theme.premium.main,
  },
  premiumText: {
    color: theme.premium.dark,
  },
  
  // Revenue highlights
  revenueNumber: {
    ...typography.h2,
    fontSize: 24,
    color: businessColors.revenue,
    fontWeight: 'bold',
  },
  profitNumber: {
    ...typography.h2,
    fontSize: 24,
    color: businessColors.profit,
    fontWeight: 'bold',
  },

  // Interactive states
  cardPressed: {
    opacity: 0.7,
    transform: [{ scale: 0.98 }],
  },
  buttonPressed: {
    opacity: 0.8,
  },

  // Accessibility improvements
  accessibilityFocus: {
    borderWidth: 2,
    borderColor: theme.primary.main,
  },
}); 