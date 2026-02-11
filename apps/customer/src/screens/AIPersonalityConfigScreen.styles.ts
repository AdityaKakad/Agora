import { StyleSheet } from 'react-native';
import { theme, typography, spacing, borderRadius, components } from '../theme';

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.background.secondary,
  },
  scrollView: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
  },
  loadingText: {
    marginTop: spacing.lg,
    ...typography.body1,
    color: theme.text.secondary,
    textAlign: 'center',
  },
  
  // Header
  header: {
    paddingHorizontal: spacing.xxl,
    paddingVertical: spacing.huge,
    backgroundColor: theme.background.primary,
    borderBottomWidth: 1,
    borderBottomColor: theme.neutral[200],
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  titleIcon: {
    marginRight: spacing.md,
  },
  title: {
    ...typography.h1,
    fontSize: 28,
    fontWeight: '800',
  },
  subtitle: {
    ...typography.body1,
    color: theme.text.secondary,
    fontWeight: '500',
  },

  // Preview Card
  previewCard: {
    margin: spacing.xl,
    padding: spacing.xl,
    backgroundColor: theme.primary.main,
    borderRadius: borderRadius.lg,
    shadowColor: theme.primary.main,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  previewTitle: {
    ...typography.h4,
    fontWeight: '700',
    color: theme.text.inverse,
    marginBottom: spacing.sm,
  },
  previewText: {
    ...typography.body1,
    color: 'rgba(255, 255, 255, 0.9)',
    lineHeight: 22,
  },

  // Sections
  section: {
    margin: spacing.xl,
    marginTop: 0,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  sectionIcon: {
    marginRight: spacing.sm,
  },
  sectionTitle: {
    ...typography.h3,
    fontWeight: '700',
  },

  // Sliders
  sliderContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  sliderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  sliderLabel: {
    fontSize: 18,
    fontWeight: '700',
    color: '#000000',
    flex: 1,
  },
  sliderValueContainer: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  sliderValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  sliderDescription: {
    fontSize: 14,
    color: '#666666',
    lineHeight: 18,
    marginBottom: 16,
  },
  sliderTrack: {
    marginTop: 8,
  },
  sliderLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  sliderEndLabel: {
    fontSize: 12,
    color: '#999999',
    fontWeight: '500',
  },
  sliderSegments: {
    flexDirection: 'row',
    height: 8,
    borderRadius: 4,
    backgroundColor: '#E5E5E7',
    overflow: 'hidden',
  },
  sliderSegment: {
    flex: 1,
    backgroundColor: '#E5E5E7',
    marginRight: 1,
  },
  sliderSegmentActive: {
    backgroundColor: '#007AFF',
  },

  // Option Selectors
  optionContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  optionLabel: {
    fontSize: 18,
    fontWeight: '700',
    color: '#000000',
    marginBottom: 8,
  },
  optionDescription: {
    fontSize: 14,
    color: '#666666',
    lineHeight: 18,
    marginBottom: 16,
  },
  optionButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  optionButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: '#F2F2F7',
    borderWidth: 2,
    borderColor: '#E5E5E7',
  },
  optionButtonActive: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  optionButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666666',
  },
  optionButtonTextActive: {
    color: '#FFFFFF',
  },

  // Toggles
  toggleContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  toggleContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  toggleTextContainer: {
    flex: 1,
    marginRight: 16,
  },
  toggleLabel: {
    fontSize: 18,
    fontWeight: '700',
    color: '#000000',
    marginBottom: 6,
  },
  toggleDescription: {
    fontSize: 14,
    color: '#666666',
    lineHeight: 18,
  },

  // Save Section
  saveSection: {
    padding: spacing.xl,
    paddingBottom: spacing.xxl,
  },
  saveButton: {
    backgroundColor: theme.success.main,
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.xxl,
    borderRadius: borderRadius.lg,
    alignItems: 'center',
    shadowColor: theme.success.main,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  saveButtonDisabled: {
    backgroundColor: theme.neutral[400],
    shadowOpacity: 0.1,
  },
  saveButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  saveIcon: {
    marginRight: spacing.sm,
  },
  saveButtonText: {
    ...typography.h4,
    fontWeight: '700',
    color: theme.text.inverse,
  },
}); 