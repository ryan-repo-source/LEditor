// src/components/DesignEditor/components/AlertDemo.jsx
// This is a demo component to test all alert types
// Can be removed in production or used for testing

import React from 'react';
import { useAlert } from '../hooks/useAlert';
import AlertDialog from './AlertDialog';

const AlertDemo = () => {
  const { 
    alertState, 
    showInfo, 
    showSuccess, 
    showError, 
    showWarning, 
    showConfirm,
    closeAlert 
  } = useAlert();

  const handleInfoAlert = async () => {
    await showInfo('This is an informational message about the design editor.', 'Information');
  };

  const handleSuccessAlert = async () => {
    await showSuccess('Your template has been saved successfully!', 'Success');
  };

  const handleErrorAlert = async () => {
    await showError('Failed to load the template. Please try again.', 'Error');
  };

  const handleWarningAlert = async () => {
    await showWarning('Please add some elements before saving the template.', 'Warning');
  };

  const handleConfirmDialog = async () => {
    const confirmed = await showConfirm({
      title: 'Delete Template',
      message: 'Are you sure you want to delete this template? This action cannot be undone.',
      confirmText: 'Delete',
      cancelText: 'Cancel'
    });

    if (confirmed) {
      await showSuccess('Template deleted successfully!');
    }
  };

  return (
    <div style={{
      position: 'fixed',
      bottom: '20px',
      right: '20px',
      background: '#1e1e20',
      border: '1px solid #3a3a3f',
      borderRadius: '12px',
      padding: '20px',
      zIndex: 9999,
      display: 'flex',
      flexDirection: 'column',
      gap: '10px',
      boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4)'
    }}>
      <h4 style={{ margin: '0 0 10px 0', color: '#ffffff', fontSize: '14px' }}>
        Alert System Demo
      </h4>
      <button 
        onClick={handleInfoAlert}
        style={{
          padding: '8px 16px',
          background: '#3b82f6',
          color: 'white',
          border: 'none',
          borderRadius: '6px',
          cursor: 'pointer',
          fontSize: '12px'
        }}
      >
        Show Info
      </button>
      <button 
        onClick={handleSuccessAlert}
        style={{
          padding: '8px 16px',
          background: '#10b981',
          color: 'white',
          border: 'none',
          borderRadius: '6px',
          cursor: 'pointer',
          fontSize: '12px'
        }}
      >
        Show Success
      </button>
      <button 
        onClick={handleErrorAlert}
        style={{
          padding: '8px 16px',
          background: '#ef4444',
          color: 'white',
          border: 'none',
          borderRadius: '6px',
          cursor: 'pointer',
          fontSize: '12px'
        }}
      >
        Show Error
      </button>
      <button 
        onClick={handleWarningAlert}
        style={{
          padding: '8px 16px',
          background: '#f59e0b',
          color: 'white',
          border: 'none',
          borderRadius: '6px',
          cursor: 'pointer',
          fontSize: '12px'
        }}
      >
        Show Warning
      </button>
      <button 
        onClick={handleConfirmDialog}
        style={{
          padding: '8px 16px',
          background: '#c89d3d',
          color: 'white',
          border: 'none',
          borderRadius: '6px',
          cursor: 'pointer',
          fontSize: '12px'
        }}
      >
        Show Confirm
      </button>

      <AlertDialog
        isOpen={alertState.isOpen}
        onClose={closeAlert}
        onConfirm={alertState.onConfirm}
        title={alertState.title}
        message={alertState.message}
        type={alertState.type}
        confirmText={alertState.confirmText}
        cancelText={alertState.cancelText}
        showCancel={alertState.showCancel}
      />
    </div>
  );
};

export default AlertDemo;
