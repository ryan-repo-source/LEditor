// src/components/DesignEditorMobile/components/MobileFloatingContextPanel.jsx
import React from 'react';
import { FiLayers, FiSliders } from 'react-icons/fi';

const MobileFloatingContextPanel = ({
  onOpenProperties,
  onOpenLayers
}) => {
  return (
    <div className="mobile-floating-context-panel">
      <button
        className="floating-quick-btn floating-quick-btn-primary"
        onClick={onOpenProperties}
      >
        <FiSliders />
        <span>Properties</span>
      </button>
      <button
        className="floating-quick-btn floating-quick-btn-secondary"
        onClick={onOpenLayers}
      >
        <FiLayers />
        <span>Layers</span>
      </button>
    </div>
  );
};

export default MobileFloatingContextPanel;
