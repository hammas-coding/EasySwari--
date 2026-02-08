import React, { createContext, useContext, useState, useCallback } from 'react';
import GlassAlert from '../components/common/GlassAlert';

const AlertContext = createContext();

export const AlertProvider = ({ children }) => {
  const [alertConfig, setAlertConfig] = useState({
    visible: false,
    title: '',
    message: '',
    type: 'info',
    confirmText: 'OK',
    cancelText: 'Cancel',
    onConfirm: () => {},
    onCancel: null,
  });

  const hideAlert = useCallback(() => {
    setAlertConfig(prev => ({ ...prev, visible: false }));
  }, []);

  const showAlert = useCallback(({ 
    title, 
    message, 
    type = 'info', 
    confirmText = 'OK', 
    cancelText = 'Cancel',
    showCloseButton = false,
    onConfirm, 
    onCancel 
  }) => {
    setAlertConfig({
      visible: true,
      title,
      message,
      type,
      confirmText,
      cancelText,
      showCloseButton,
      onConfirm: () => {
        if (onConfirm) onConfirm();
        hideAlert();
      },
      onCancel: onCancel 
        ? () => {
            onCancel();
            hideAlert();
          }
        : undefined,
    });
  }, [hideAlert]);

  // Compatibility helper for Alert.alert(title, msg, buttons)
  const showNativeAlertCompat = useCallback((title, message, buttons = []) => {
    // Default to OK if no buttons
    if (!buttons || buttons.length === 0) {
      showAlert({ title, message, onConfirm: () => {} });
      return;
    }

    // Map buttons to our config
    // We typically support 2 buttons max in this simple modal (Cancel, Confirm)
    // Find cancel-like button
    const cancelBtn = buttons.find(b => b.style === 'cancel');
    const confirmBtn = buttons.find(b => b.style !== 'cancel'); // First non-cancel

    showAlert({
      title,
      message,
      type: 'info', // Default type
      cancelText: cancelBtn?.text,
      confirmText: confirmBtn?.text || "OK",
      onCancel: cancelBtn?.onPress,
      onConfirm: confirmBtn?.onPress,
    });
  }, [showAlert]);


  return (
    <AlertContext.Provider value={{ showAlert, showNativeAlertCompat, hideAlert }}>
      {children}
      <GlassAlert
        visible={alertConfig.visible}
        title={alertConfig.title}
        message={alertConfig.message}
        type={alertConfig.type}
        confirmText={alertConfig.confirmText}
        cancelText={alertConfig.cancelText}
        onConfirm={alertConfig.onConfirm}
        onCancel={alertConfig.onCancel}
        showCloseButton={alertConfig.showCloseButton}
        onClose={hideAlert}
      />
    </AlertContext.Provider>
  );
};

export const useAlert = () => {
  const context = useContext(AlertContext);
  if (!context) {
    throw new Error('useAlert must be used within an AlertProvider');
  }
  return context;
};
