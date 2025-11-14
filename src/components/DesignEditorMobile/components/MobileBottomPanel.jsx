// src/components/DesignEditorMobile/components/MobileBottomPanel.jsx
import React from 'react';
import {
  FiMousePointer, FiPenTool, FiEdit3,
  FiZoomIn, FiZoomOut, FiRefreshCw, FiMenu, FiLayers
} from 'react-icons/fi';

const MobileBottomPanel = ({
  currentTool,
  setTransformTool,
  setPenTool,
  setDrawTool,
  zoom,
  zoomIn,
  zoomOut,
  resetZoom,
  showMobileMenu,
  setShowMobileMenu,
  activeMobilePanel,
  setActiveMobilePanel
}) => {
  return (
    <div className="mobile-bottom-panel-new">
      <div className="mobile-tool-group">
        <button
          className={`mobile-tool-btn ${currentTool === 'transform' ? 'active' : ''}`}
          onClick={setTransformTool}
          title="Select"
        >
          <FiMousePointer />
        </button>
        <button
          className={`mobile-tool-btn ${currentTool === 'pen' ? 'active' : ''}`}
          onClick={setPenTool}
          title="Pen"
        >
          <FiPenTool />
        </button>
        <button
          className={`mobile-tool-btn ${currentTool === 'draw' ? 'active' : ''}`}
          onClick={setDrawTool}
          title="Draw"
        >
          <FiEdit3 />
        </button>
      </div>

      <div className="mobile-quick-access-group">
        <button
          className={`mobile-menu-btn ${showMobileMenu && activeMobilePanel === 'layers' ? 'active' : ''}`}
          onClick={() => {
            setShowMobileMenu(true);
            setActiveMobilePanel('layers');
          }}
          title="Layers"
        >
          <FiLayers />
          <span>Layers</span>
        </button>
        <button
          className={`mobile-menu-btn ${showMobileMenu && activeMobilePanel !== 'layers' ? 'active' : ''}`}
          onClick={() => {
            setShowMobileMenu(!showMobileMenu);
            if (!showMobileMenu) {
              setActiveMobilePanel('tools');
            }
          }}
          title="Menu"
        >
          <FiMenu />
          <span>Menu</span>
        </button>
        <div className="mobile-zoom-group">
          <button className="mobile-zoom-btn" onClick={zoomOut} title="Zoom Out">
            <FiZoomOut />
          </button>
          <span className="mobile-zoom-display">{Math.round(zoom * 100)}%</span>
          <button className="mobile-zoom-btn" onClick={zoomIn} title="Zoom In">
            <FiZoomIn />
          </button>
          <button className="mobile-zoom-btn" onClick={resetZoom} title="Reset Zoom">
            <FiRefreshCw />
          </button>
        </div>
      </div>
    </div>
  );
};

export default MobileBottomPanel;
