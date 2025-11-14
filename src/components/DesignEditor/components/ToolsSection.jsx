// src/components/DesignEditor/components/ToolsSection.jsx
import React from 'react';
import { 
  FiMousePointer, FiEdit3, FiPenTool, 
  FiZoomIn, FiZoomOut, FiMaximize2 
} from 'react-icons/fi';

const ToolsSection = ({ 
  currentTool, 
  setCurrentTool, 
  zoomIn, 
  zoomOut, 
  resetZoom, 
  setDrawTool, 
  setPenTool 
}) => {
  return (
    <div className="tools-section">
      <div className="section-header">
        <h3 className="section-title">Tools</h3>
      </div>

      <div className="tools-grid">
        <div className="tool-category">
          <h4 className="tool-category-title">Selection & Drawing</h4>
          <div className="tool-items">
            <button
              className={`tool-item ${currentTool === 'transform' ? 'active' : ''}`}
              onClick={() => setCurrentTool('transform')}
              title="Select and transform elements"
            >
              <FiMousePointer />
              <span>Select</span>
            </button>
            <button
              className={`tool-item ${currentTool === 'pen' ? 'active' : ''}`}
              onClick={setPenTool}
              title="Draw with pen tool"
            >
              <FiPenTool />
              <span>Pen</span>
            </button>
            <button
              className={`tool-item ${currentTool === 'draw' ? 'active' : ''}`}
              onClick={setDrawTool}
              title="Free draw"
            >
              <FiEdit3 />
              <span>Draw</span>
            </button>
          </div>
        </div>

        <div className="tool-category">
          <h4 className="tool-category-title">View Controls</h4>
          <div className="tool-items">
            <button
              className="tool-item"
              onClick={zoomIn}
              title="Zoom in"
            >
              <FiZoomIn />
              <span>Zoom In</span>
            </button>
            <button
              className="tool-item"
              onClick={zoomOut}
              title="Zoom out"
            >
              <FiZoomOut />
              <span>Zoom Out</span>
            </button>
            <button
              className="tool-item"
              onClick={resetZoom}
              title="Fit to screen"
            >
              <FiMaximize2 />
              <span>Fit</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ToolsSection;
