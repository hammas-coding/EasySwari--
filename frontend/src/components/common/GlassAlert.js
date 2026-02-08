import React from 'react';
import { Modal, View, Text, StyleSheet, TouchableOpacity, Dimensions, Platform } from 'react-native';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../context/ThemeContext';
import { colors, fonts, spacing, wp } from '../styles/globalStyles';
import { shadows } from '../../utils/shadows';

const { width } = Dimensions.get('window');

const GlassAlert = ({
  visible,
  title,
  message,
  onConfirm,
  onCancel,
  confirmText = "OK",
  cancelText = "Cancel",
  type = "info", // info, success, warning, error
  loading = false,
  showCloseButton = false,
  onClose,
}) => {
  const { theme, isDarkMode } = useTheme();

  if (!visible) return null;

  const getIcon = () => {
    switch (type) {
      case 'success': return 'checkmark-circle';
      case 'error': return 'alert-circle';
      case 'warning': return 'warning';
      default: return 'information-circle';
    }
  };

  const getColor = () => {
    switch (type) {
      case 'success': return theme.success || '#4ADE80';
      case 'error': return theme.error || '#F43F5E';
      case 'warning': return '#F59E0B'; // Amber
      default: return theme.primary;
    }
  };

  const accentColor = getColor();

  return (
    <Modal
      transparent
      visible={visible}
      animationType="fade"
      statusBarTranslucent
    >
      <View style={styles.overlay}>
        <BlurView
          intensity={Platform.OS === 'ios' ? 20 : 0}
          style={StyleSheet.absoluteFill}
          tint={isDarkMode ? 'dark' : 'light'}
        />
        {Platform.OS === 'android' && (
          <View style={[styles.backdrop, { backgroundColor: isDarkMode ? 'rgba(0,0,0,0.7)' : 'rgba(0,0,0,0.4)' }]} />
        )}
        {Platform.OS === 'ios' && <View style={styles.backdrop} />}

        <View style={[styles.container, { width: width * 0.85 }]}>
          {Platform.OS === 'ios' ? (
             <BlurView
               intensity={95}
               tint={isDarkMode ? 'dark' : 'light'}
               style={[styles.glassCard, { backgroundColor: theme.glassBg, borderColor: theme.glassBorder }]}
             >
               {renderContent(onCancel, theme, accentColor, getIcon, title, message, cancelText, confirmText, onConfirm, type, loading, showCloseButton, onClose)}
             </BlurView>
          ) : (
             <View style={[styles.glassCard, { backgroundColor: theme.card, borderColor: theme.border, elevation: 5 }]}>
                {renderContent(onCancel, theme, accentColor, getIcon, title, message, cancelText, confirmText, onConfirm, type, loading, showCloseButton, onClose)}
             </View>
          )}
        </View>
      </View>
    </Modal>
  );
};

const renderContent = (onCancel, theme, accentColor, getIcon, title, message, cancelText, confirmText, onConfirm, type, loading, showCloseButton, onClose) => (
  <>
    {showCloseButton && (
      <TouchableOpacity 
        style={styles.closeButton}
        onPress={onClose}
        testID="close-button"
      >
        <Ionicons name="close" size={24} color={theme.textSecondary} />
      </TouchableOpacity>
    )}


    {/* Header Icon */}
    <View style={[styles.iconContainer, { backgroundColor: `${accentColor}20` }]}>
      <Ionicons name={getIcon()} size={32} color={accentColor} />
    </View>

    {/* Content */}
    <Text style={[styles.title, { color: theme.text }]}>{title}</Text>
    <Text style={[styles.message, { color: theme.textSecondary }]}>{message}</Text>

    {/* Actions */}
    <View style={styles.buttonRow}>
      {onCancel && (
        <TouchableOpacity
          style={[styles.button, styles.cancelButton, { borderColor: theme.border }]}
          onPress={onCancel}
        >
          <Text style={[styles.buttonText, { color: theme.text }]}>{cancelText}</Text>
        </TouchableOpacity>
      )}

      <TouchableOpacity
        style={[styles.button, styles.confirmButton]}
        onPress={onConfirm}
        activeOpacity={0.8}
      >
        <LinearGradient
          colors={type === 'error' ? [theme.error, '#BE123C'] : [theme.primary, theme.secondary]}
          style={StyleSheet.absoluteFill}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
        />
        <Text style={[styles.buttonText, { color: '#FFF', fontWeight: 'bold' }]}>
          {loading ? 'Please wait...' : confirmText}
        </Text>
      </TouchableOpacity>
    </View>
  </>
);

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  container: {
    borderRadius: 24,
    ...shadows.large,
  },
  glassCard: {
    padding: 24,
    borderRadius: 24,
    borderWidth: 1,
    alignItems: 'center',
    overflow: 'hidden',
  },
  iconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  closeButton: {
    position: 'absolute',
    top: 16,
    right: 16,
    zIndex: 10,
    padding: 4,
  },
  title: {
    fontSize: 20,
    fontFamily: fonts.bold,
    textAlign: 'center',
    marginBottom: 8,
  },
  message: {
    fontSize: 15,
    fontFamily: fonts.regular,
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 22,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
  },
  button: {
    flex: 1,
    height: 48,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  cancelButton: {
    borderWidth: 1,
    backgroundColor: 'transparent',
  },
  confirmButton: {
    // Gradient handled by child
    ...shadows.medium,
  },
  buttonText: {
    fontSize: 15,
    fontFamily: fonts.medium,
  },
});

export default GlassAlert;
