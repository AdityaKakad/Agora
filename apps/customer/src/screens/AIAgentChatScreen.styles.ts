import { StyleSheet, Dimensions } from 'react-native';
import { theme, typography, spacing, borderRadius, components } from '../theme';

const { width, height } = Dimensions.get('window');

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.background.primary,
  },
  
  // Loading State
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.background.primary,
  },
  loadingText: {
    marginTop: spacing.lg,
    ...typography.body1,
    color: theme.text.secondary,
    fontWeight: '500',
  },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    paddingTop: 60, // Safe area for status bar
    backgroundColor: theme.background.primary,
    borderBottomWidth: 1,
    borderBottomColor: theme.neutral[200],
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    paddingRight: spacing.md,
  },
  backIcon: {
    marginRight: spacing.xs,
  },
  backButtonText: {
    ...typography.body1,
    color: theme.primary.main,
    fontWeight: '600',
  },
  headerInfo: {
    flex: 1,
  },
  businessName: {
    ...typography.h4,
    fontWeight: '700',
    marginBottom: spacing.xs,
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: spacing.xs,
  },
  statusIcon: {
    marginRight: spacing.xs,
  },
  statusText: {
    ...typography.body2,
    color: theme.text.secondary,
    fontWeight: '500',
  },

  // Messages
  messagesList: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  messagesContainer: {
    padding: 16,
    paddingBottom: 24,
  },
  messageContainer: {
    marginVertical: 8,
    maxWidth: width * 0.85,
  },
  
  // AI Messages (Left side)
  aiMessage: {
    alignSelf: 'flex-start',
  },
  aiMessageText: {
    backgroundColor: '#FFFFFF',
    color: '#000000',
    padding: 16,
    borderRadius: 20,
    borderBottomLeftRadius: 6,
    fontSize: 16,
    lineHeight: 22,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  
  // User Messages (Right side)
  userMessage: {
    alignSelf: 'flex-end',
  },
  userMessageText: {
    backgroundColor: '#007AFF',
    color: '#FFFFFF',
    padding: 16,
    borderRadius: 20,
    borderBottomRightRadius: 6,
    fontSize: 16,
    lineHeight: 22,
  },

  messageText: {
    // Base styles applied via specific message text styles above
  },

  // Offer Components
  offerContainer: {
    backgroundColor: theme.background.primary,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginTop: spacing.sm,
    borderWidth: 2,
    borderColor: theme.success.main,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  offerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  offerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  offerIcon: {
    marginRight: spacing.sm,
  },
  offerTitle: {
    ...typography.h4,
    fontWeight: '700',
  },
  discountBadge: {
    backgroundColor: theme.error.main,
    color: theme.text.inverse,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.md,
    fontSize: 12,
    fontWeight: '700',
  },
  
  // Price Display
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  originalPrice: {
    fontSize: 18,
    color: '#999999',
    textDecorationLine: 'line-through',
    marginRight: 12,
  },
  proposedPrice: {
    fontSize: 24,
    fontWeight: '700',
    color: '#00C851',
  },
  
  // Offer Details
  timingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  timingIcon: {
    marginRight: spacing.xs,
  },
  offerDetail: {
    ...typography.body2,
    color: theme.text.secondary,
    fontWeight: '500',
  },
  extrasContainer: {
    marginTop: spacing.sm,
    marginBottom: spacing.md,
  },
  extrasTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  extrasIcon: {
    marginRight: spacing.xs,
  },
  extrasTitle: {
    ...typography.body2,
    fontWeight: '600',
  },
  extraItem: {
    ...typography.body2,
    color: theme.text.secondary,
    marginLeft: spacing.sm,
    lineHeight: 20,
  },
  
  // Accept Button
  acceptButton: {
    backgroundColor: '#00C851',
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 8,
    shadowColor: '#00C851',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  acceptButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },

  // Timestamp
  timestamp: {
    fontSize: 12,
    color: '#999999',
    marginTop: 6,
    textAlign: 'right',
  },

  // Input Area
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: 16,
    paddingVertical: 12,
    paddingBottom: 34, // Safe area for home indicator
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E5E5E5',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  textInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#E5E5E5',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    maxHeight: 100,
    backgroundColor: '#F8F9FA',
    marginRight: 12,
  },
  sendButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 70,
  },
  sendButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
}); 