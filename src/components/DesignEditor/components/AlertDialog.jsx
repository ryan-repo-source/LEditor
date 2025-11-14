// src/components/DesignEditor/components/AlertDialog.jsx
import React from 'react';
import './AlertDialog.css';

const AlertDialog = ({ isOpen, onClose, onConfirm, title, message, type = 'info', confirmText = 'OK', cancelText = 'Cancel', showCancel = false }) => {
  if (!isOpen) return null;

  const handleConfirm = () => {
    if (onConfirm) onConfirm();
    onClose();
  };

  const handleCancel = () => {
    onClose();
  };

  const getIcon = () => {
    switch (type) {
      case 'success':
        return '✓';
      case 'error':
        return '✕';
      case 'warning':
        return '⚠';
      case 'confirm':
        return '?';
      default:
        return 'ℹ';
    }
  };

  return (
    <div className="alert-overlay" onClick={handleCancel}>
      <div className="alert-dialog" onClick={(e) => e.stopPropagation()}>
        <div className={`alert-icon alert-icon-${type}`}>
          {getIcon()}
        </div>
        <div className="alert-content">
          {title && <h3 className="alert-title">{title}</h3>}
          <p className="alert-message">{message}</p>
        </div>
        <div className="alert-actions">
          {showCancel && (
            <button className="alert-btn alert-btn-cancel" onClick={handleCancel}>
              {cancelText}
            </button>
          )}
          <button className={`alert-btn alert-btn-confirm alert-btn-${type}`} onClick={handleConfirm}>
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AlertDialog;
