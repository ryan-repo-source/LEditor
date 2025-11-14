// src/components/DesignEditor/components/EditorHeader.jsx
import React from 'react';
import { FiPlay, FiHelpCircle, FiSave, FiDownload, FiPrinter } from 'react-icons/fi';
import Toolbar from './Toolbar';

const EditorHeader = ({
  designType,
  currentSide,
  switchSide,
  currentTool,
  setTransformTool,
  setMoveTool,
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
  isPreviewMode,
  setIsPreviewMode,
  showHelp,
  setShowHelp,
  handleSave,
  handleSaveAsDefault,
  handleExport,
  isAdmin,
  groupElements,
  ungroupElements,
  elements,
  handle3DPreview,
  handlePrintExport
}) => {
  return (
    <div className="editor-header">
      <div className="header-left">
        <img
          src="/images/logo.png"
          alt="Logo"
          className="header-logo"
          style={{ height: 'auto', width: 'auto',}}
        />
      </div>

      <div className="header-toolbar">
        <Toolbar
          designType={designType}
          currentSide={currentSide}
          switchSide={switchSide}
          currentTool={currentTool}
          setTransformTool={setTransformTool}
          setMoveTool={setMoveTool}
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

      <div className="header-right">
        <button 
          onClick={() => setIsPreviewMode(!isPreviewMode)} 
          className={`toolbar-btn ${isPreviewMode ? 'active' : ''}`} 
          title="Preview Mode"
        >
          <FiPlay />
        </button>
        <button 
          onClick={() => setShowHelp(!showHelp)} 
          className="toolbar-btn" 
          title="Help (F1)"
        >
          <FiHelpCircle />
        </button>
        <button 
          onClick={handleSave} 
          className="save-btn" 
          title="Save (Ctrl+S)"
        >
          <FiSave /> Save
        </button>
        {isAdmin && (
          <button 
            onClick={handleSaveAsDefault} 
            className="save-btn" 
            title="Save as Default"
          >
            <FiSave /> Save as Default
          </button>
        )}
        <button 
          onClick={handleExport} 
          className="export-btn" 
          title="Export (Ctrl+E)"
        >
          <FiDownload /> Export
        </button>
        <button 
          onClick={handlePrintExport} 
          className="print-btn" 
          title="Print-Ready Export"
        >
          <FiPrinter /> Print
        </button>
      </div>
    </div>
  );
};

export default EditorHeader;
