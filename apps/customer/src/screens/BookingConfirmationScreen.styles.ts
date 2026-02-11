import { StyleSheet } from 'react-native';
import { theme, typography, spacing, borderRadius, components } from '../theme';

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.background.secondary,
    paddingHorizontal: spacing.lg,
  },

  // Header
  header: {
    paddingVertical: spacing.xxl,
    alignItems: 'center',
  },
  
  headerTitle: {
    ...typography.h2,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  
  headerSubtitle: {
    ...typography.body1,
    color: theme.text.secondary,
    textAlign: 'center',
  },

  // Appointment Card
  appointmentCard: {
    backgroundColor: theme.primary.main,
    borderRadius: borderRadius.lg,
    padding: spacing.xxl,
    marginBottom: spacing.xl,
    alignItems: 'center',
  },
  
  businessName: {
    ...typography.h3,
    fontWeight: 'bold',
    color: theme.text.inverse,
    textAlign: 'center',
    marginBottom: spacing.md,
  },
  
  appointmentDate: {
    ...typography.h4,
    color: 'rgba(255, 255, 255, 0.9)',
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  
  appointmentTime: {
    ...typography.h3,
    fontWeight: '600',
    color: theme.text.inverse,
    textAlign: 'center',
    marginBottom: spacing.lg,
  },
  
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.full,
  },
  
  priceLabel: {
    ...typography.body1,
    color: 'rgba(255, 255, 255, 0.9)',
    marginRight: spacing.sm,
  },
  
  priceValue: {
    ...typography.h3,
    fontWeight: 'bold',
    color: theme.text.inverse,
  },

  // Section Cards
  sectionCard: {
    ...components.card,
    padding: spacing.xl,
    marginBottom: spacing.lg,
  },
  
  sectionTitle: {
    ...typography.h4,
    fontWeight: 'bold',
    marginBottom: spacing.lg,
  },
  
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.md,
  },
  
  infoLabel: {
    ...typography.body2,
    color: theme.text.secondary,
    fontWeight: '600',
    flex: 1,
  },
  
  infoValue: {
    ...typography.body2,
    color: theme.text.primary,
    flex: 2,
    textAlign: 'right',
  },

  // Notice Card
  noticeCard: {
    backgroundColor: theme.warning.background,
    borderRadius: borderRadius.md,
    padding: spacing.xl,
    marginBottom: spacing.xxl,
    borderLeftWidth: 4,
    borderLeftColor: theme.warning.main,
  },

  noticeTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },

  noticeIcon: {
    marginRight: spacing.sm,
  },
  
  noticeTitle: {
    ...typography.body1,
    fontWeight: 'bold',
    color: theme.warning.dark,
  },
  
  noticeText: {
    ...typography.body2,
    color: theme.warning.dark,
    lineHeight: 20,
  },

  // Action Buttons
  actionButtons: {
    flexDirection: 'row',
    gap: spacing.md,
    paddingBottom: spacing.xxl,
  },
  
  editButton: {
    flex: 1,
    backgroundColor: theme.neutral[500],
    borderRadius: borderRadius.md,
    paddingVertical: spacing.lg,
    alignItems: 'center',
  },
  
  editButtonText: {
    ...typography.body1,
    color: theme.text.inverse,
    fontWeight: '600',
  },
  
  confirmButton: {
    flex: 2,
    backgroundColor: theme.success.main,
    borderRadius: borderRadius.md,
    paddingVertical: spacing.lg,
    alignItems: 'center',
  },
  
  confirmButtonDisabled: {
    backgroundColor: theme.neutral[400],
  },
  
  confirmButtonText: {
    ...typography.body1,
    color: theme.text.inverse,
    fontWeight: 'bold',
  },
  
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
}); 