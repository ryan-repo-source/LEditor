// src/components/DesignEditor/hooks/useAlert.js
import { useState, useCallback } from 'react';

export const useAlert = () => {
  const [alertState, setAlertState] = useState({
    isOpen: false,
    title: '',
    message: '',
    type: 'info',
    confirmText: 'OK',
    cancelText: 'Cancel',
    showCancel: false,
    onConfirm: null
  });

  const showAlert = useCallback((options) => {
    return new Promise((resolve) => {
      setAlertState({
        isOpen: true,
        title: options.title || '',
        message: options.message || '',
        type: options.type || 'info',
        confirmText: options.confirmText || 'OK',
        cancelText: options.cancelText || 'Cancel',
        showCancel: options.showCancel || false,
        onConfirm: () => {
          resolve(true);
          if (options.onConfirm) options.onConfirm();
        }
      });
    });
  }, []);

  const showConfirm = useCallback((options) => {
    return new Promise((resolve) => {
      setAlertState({
        isOpen: true,
        title: options.title || 'Confirm',
        message: options.message || '',
        type: 'confirm',
        confirmText: options.confirmText || 'Confirm',
        cancelText: options.cancelText || 'Cancel',
        showCancel: true,
        onConfirm: () => {
          resolve(true);
          if (options.onConfirm) options.onConfirm();
        }
      });
    });
  }, []);

  const showSuccess = useCallback((message, title = 'Success') => {
    return showAlert({ message, title, type: 'success' });
  }, [showAlert]);

  const showError = useCallback((message, title = 'Error') => {
    return showAlert({ message, title, type: 'error' });
  }, [showAlert]);

  const showWarning = useCallback((message, title = 'Warning') => {
    return showAlert({ message, title, type: 'warning' });
  }, [showAlert]);

  const showInfo = useCallback((message, title = 'Information') => {
    return showAlert({ message, title, type: 'info' });
  }, [showAlert]);

  const closeAlert = useCallback(() => {
    setAlertState(prev => ({ ...prev, isOpen: false }));
  }, []);

  return {
    alertState,
    showAlert,
    showConfirm,
    showSuccess,
    showError,
    showWarning,
    showInfo,
    closeAlert
  };
};
