// src/components/DesignEditorMobile/components/MobileHeader.jsx
import React from 'react';
import {
  FiPlay, FiHelpCircle, FiSave, FiDownload, FiPrinter,
  FiRotateCcw, FiRotateCw, FiMenu, FiX, FiEye, FiBox
} from 'react-icons/fi';

const MobileHeader = ({
  product,
  isPreviewMode,
  setIsPreviewMode,
  showHelp,
  setShowHelp,
  handleSave,
  handleExport,
  handle3DPreview,
  handlePrintExport,
  showToolbar,
  setShowToolbar
}) => {
  return (
    <div className="mobile-editor-header">
      <div className="mobile-header-content">
        {/* Left Section */}
        <div className="mobile-header-left">
          <button
            className="mobile-toolbar-toggle"
            onClick={() => setShowToolbar(!showToolbar)}
            title={showToolbar ? "Hide Toolbar" : "Show Toolbar"}
          >
            {showToolbar ? <FiX /> : <FiMenu />}
          </button>
          <h2 className="mobile-product-name">{product?.name || 'Design Editor'}</h2>
        </div>

        {/* Right Section - Quick Actions */}
        <div className="mobile-header-right">
          <button
            onClick={handleSave}
            className="mobile-quick-save-btn"
            title="Save"
          >
            <FiSave />
          </button>
          <button
            onClick={handlePrintExport}
            className="mobile-header-btn"
            title="Print"
          >
            <FiPrinter />
          </button>
          <button
            onClick={handleExport}
            className="mobile-header-btn"
            title="Export"
          >
            <FiDownload />
          </button>
          <button
            onClick={() => setIsPreviewMode(!isPreviewMode)}
            className={`mobile-header-btn ${isPreviewMode ? 'active' : ''}`}
            title="Preview"
          >
            <FiEye />
          </button>
          <button
            onClick={() => setShowHelp(!showHelp)}
            className="mobile-header-btn"
            title="Help"
          >
            <FiHelpCircle />
          </button>
        </div>
      </div>
    </div>
  );
};

export default MobileHeader;
