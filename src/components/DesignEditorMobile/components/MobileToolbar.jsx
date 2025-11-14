// src/components/DesignEditorMobile/components/MobileToolbar.jsx
import React from 'react';
import { FiCheckSquare, FiSquare } from 'react-icons/fi';
import Toolbar from '../../DesignEditor/components/Toolbar';

const MobileToolbar = ({
  designType,
  currentSide,
  switchSide,
  currentTool,
  setTransformTool,
  setPenTool,
  setDrawTool,
  addElement,
  imageUploadRef,
  selectedId,
  selectedIds,
  undo,
  redo,
  historyIndex,
  history,
  duplicateSelected,
  deleteSelected,
  drawStrokeWidth,
  setDrawStrokeWidth,
  drawStrokeColor,
  setDrawStrokeColor,
  backgroundInputRef,
  backgroundColor,
  setBackgroundColor,
  alignElements,
  zoom,
  zoomIn,
  zoomOut,
  resetZoom,
  groupElements,
  ungroupElements,
  elements,
  isMultiSelectMode,
  setIsMultiSelectMode
}) => {
  const handleMultiSelectToggle = () => {
    setIsMultiSelectMode(!isMultiSelectMode);
  };

  const selectedCount = selectedIds.length + (selectedId ? 1 : 0);

  return (
    <div className="mobile-toolbar-container">
      {/* Multi-select mode indicator and controls */}
      {isMultiSelectMode && (
        <div className="mobile-multiselect-bar">
          <div className="multiselect-info">
            <span className="multiselect-count">
              {selectedCount} item{selectedCount !== 1 ? 's' : ''} selected
            </span>
          </div>
          <button 
            className="multiselect-exit-btn"
            onClick={() => setIsMultiSelectMode(false)}
            title="Exit multi-select mode"
          >
            Done
          </button>
        </div>
      )}
      
      <div className="mobile-toolbar-scroll">
        {/* Multi-select toggle button */}
        <div className="mobile-toolbar-section">
          <button
            className={`mobile-tool-btn ${isMultiSelectMode ? 'active' : ''}`}
            onClick={handleMultiSelectToggle}
            title={isMultiSelectMode ? 'Exit multi-select mode' : 'Enter multi-select mode'}
          >
            {isMultiSelectMode ? <FiCheckSquare size={18} /> : <FiSquare size={18} />}
            <span className="mobile-tool-label">Multi</span>
          </button>
        </div>
        
        <Toolbar
          isMobile={true}
          designType={designType}
          currentSide={currentSide}
          switchSide={switchSide}
          currentTool={currentTool}
          setTransformTool={setTransformTool}
          setPenTool={setPenTool}
          setDrawTool={setDrawTool}
          addElement={addElement}
          imageUploadRef={imageUploadRef}
          selectedId={selectedId}
          selectedIds={selectedIds}
          undo={undo}
          redo={redo}
          historyIndex={historyIndex}
          history={history}
          duplicateSelected={duplicateSelected}
          deleteSelected={deleteSelected}
          drawStrokeWidth={drawStrokeWidth}
          setDrawStrokeWidth={setDrawStrokeWidth}
          drawStrokeColor={drawStrokeColor}
          setDrawStrokeColor={setDrawStrokeColor}
          backgroundInputRef={backgroundInputRef}
          backgroundColor={backgroundColor}
          setBackgroundColor={setBackgroundColor}
          alignElements={alignElements}
          zoom={zoom}
          zoomIn={zoomIn}
          zoomOut={zoomOut}
          resetZoom={resetZoom}
          groupElements={groupElements}
          ungroupElements={ungroupElements}
          elements={elements}
        />
      </div>
    </div>
  );
};

export default MobileToolbar;
