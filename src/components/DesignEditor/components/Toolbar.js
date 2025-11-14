import React from 'react';
import {
  FiType, FiSquare, FiCircle, FiStar, FiTriangle, FiHexagon, FiImage,
  FiUpload, FiRotateCcw, FiRotateCw, FiCopy, FiTrash2, FiAlignLeft, FiAlignCenter,
  FiAlignRight, FiZoomIn, FiZoomOut, FiChevronUp, FiChevronDown,
  FiMinus, FiMousePointer, FiPenTool, FiLayers, FiUnlock
} from 'react-icons/fi';

const Toolbar = ({
  isMobile = false,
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
  elements
}) => {
  return (
    <>
      {/* Side Switcher for Visiting Cards - Hide on mobile */}
      {!isMobile && designType === 'visiting-card' && (
        <div className="toolbar-group side-switcher-group">
          <button
            className={`side-btn ${currentSide === 'front' ? 'active' : ''}`}
            onClick={() => {
              console.log('Switching to front');
              switchSide('front');
            }}
            title="Front Side"
          >
            <span className="side-text">Front</span>
          </button>
          <button
            className={`side-btn ${currentSide === 'back' ? 'active' : ''}`}
            onClick={() => {
              console.log('Switching to back');
              switchSide('back');
            }}
            title="Back Side"
          >
            <span className="side-text">Back</span>
          </button>
        </div>
      )}

      {!isMobile && designType === 'visiting-card' && <div className="toolbar-separator"></div>}

      {/* Selection Tools - Hide on mobile */}
      {!isMobile && (
        <>
          <div className="toolbar-group">
            <button
              onClick={setTransformTool}
              className={`toolbar-btn ${currentTool === 'transform' ? 'active' : ''}`}
              title="Select Tool - Select and transform elements (V)"
            >
              <FiMousePointer />
            </button>
            <button
              onClick={setPenTool}
              className={`toolbar-btn ${currentTool === 'pen' ? 'active' : ''}`}
              title="Pen Tool - Draw paths (P)"
            >
              <FiPenTool />
            </button>
            <button
              onClick={setDrawTool}
              className={`toolbar-btn ${currentTool === 'draw' ? 'active' : ''}`}
              title="Draw Tool - Freehand drawing (D)"
            >
              <FiMinus />
            </button>
          </div>

          <div className="toolbar-separator"></div>
        </>
      )}

      {/* Add Elements - Hide on mobile */}
      {!isMobile && (
        <>
          <div className="toolbar-group">
            <button onClick={() => addElement('text')} className="toolbar-btn" title="Add Text (T)">
              <FiType />
            </button>
            <button onClick={() => addElement('rect')} className="toolbar-btn" title="Add Rectangle (R)">
              <FiSquare />
            </button>
            <button onClick={() => addElement('circle')} className="toolbar-btn" title="Add Circle (C)">
              <FiCircle />
            </button>
            <button onClick={() => addElement('star')} className="toolbar-btn" title="Add Star">
              <FiStar />
            </button>
            <button onClick={() => addElement('triangle')} className="toolbar-btn" title="Add Triangle">
              <FiTriangle />
            </button>
            <button onClick={() => addElement('polygon')} className="toolbar-btn" title="Add Polygon">
              <FiHexagon />
            </button>
            <button onClick={() => imageUploadRef.current?.click()} className="toolbar-btn" title="Add Image">
              <FiImage />
            </button>
          </div>

          <div className="toolbar-separator"></div>
        </>
      )}

      {/* Actions */}
      <div className="toolbar-group">
        <button onClick={undo} disabled={historyIndex <= 0} className="toolbar-btn" title="Undo (Ctrl+Z)">
          <FiRotateCcw />
        </button>
        <button onClick={redo} disabled={historyIndex >= (history?.length || 0) - 1} className="toolbar-btn" title="Redo (Ctrl+Y)">
          <FiRotateCw />
        </button>
        <button onClick={duplicateSelected} disabled={!selectedId} className="toolbar-btn" title="Duplicate (Ctrl+D)">
          <FiCopy />
        </button>
        <button onClick={deleteSelected} disabled={!selectedId} className="toolbar-btn" title="Delete (Del)">
          <FiTrash2 />
        </button>
      </div>

      <div className="toolbar-separator"></div>

      {/* Group/Ungroup */}
      <div className="toolbar-group">
        <button
          onClick={groupElements}
          disabled={selectedIds.length < 2}
          className="toolbar-btn"
          title="Group Elements (Ctrl+G)"
        >
          <FiLayers />
        </button>
        <button
          onClick={ungroupElements}
          disabled={!selectedId || !elements?.find(el => el.id === selectedId && el.type === 'group')}
          className="toolbar-btn"
          title="Ungroup Elements (Ctrl+Shift+G)"
        >
          <FiUnlock />
        </button>
      </div>

      <div className="toolbar-separator"></div>

      {/* Draw Tool Options - Hide on mobile */}
      {!isMobile && currentTool === 'draw' && (
        <>
          <div className="toolbar-group draw-options">
            <input
              type="range"
              min="1"
              max="20"
              step="1"
              value={drawStrokeWidth}
              onChange={(e) => setDrawStrokeWidth(parseInt(e.target.value))}
              className="toolbar-range"
              title={`Stroke Width: ${drawStrokeWidth}px`}
            />
            <span className="toolbar-value">{drawStrokeWidth}px</span>
            <input
              type="color"
              value={drawStrokeColor}
              onChange={(e) => setDrawStrokeColor(e.target.value)}
              className="toolbar-color-input"
              title="Stroke Color"
            />
          </div>
          <div className="toolbar-separator"></div>
        </>
      )}

      {/* Upload & Background - Already commented out */}
      {/* <div className="toolbar-group">
        <button onClick={() => backgroundInputRef.current?.click()} className="toolbar-btn" title="Background Image">
          <FiUpload />
        </button>
        <input
          type="color"
          value={backgroundColor}
          onChange={(e) => setBackgroundColor(e.target.value)}
          className="toolbar-color-input"
          title="Background Color"
        />
      </div> */}

      {!isMobile && <div className="toolbar-separator"></div>}

      {/* Alignment */}
      <div className="toolbar-group">
        <button onClick={() => alignElements('left')} disabled={!selectedId && selectedIds.length === 0} className="toolbar-btn align-btn" title="Align Left">
          <FiAlignLeft />
        </button>
        <button onClick={() => alignElements('center')} disabled={!selectedId && selectedIds.length === 0} className="toolbar-btn align-btn" title="Align Center">
          <FiAlignCenter />
        </button>
        <button onClick={() => alignElements('right')} disabled={!selectedId && selectedIds.length === 0} className="toolbar-btn align-btn" title="Align Right">
          <FiAlignRight />
        </button>
        <button onClick={() => alignElements('top')} disabled={!selectedId && selectedIds.length === 0} className="toolbar-btn align-btn" title="Align Top">
          <FiChevronUp />
        </button>
        <button onClick={() => alignElements('middle')} disabled={!selectedId && selectedIds.length === 0} className="toolbar-btn align-btn" title="Align Middle">
          <FiMinus style={{ transform: 'rotate(90deg)' }} />
        </button>
        <button onClick={() => alignElements('bottom')} disabled={!selectedId && selectedIds.length === 0} className="toolbar-btn align-btn" title="Align Bottom">
          <FiChevronDown />
        </button>
      </div>

      {!isMobile && <div className="toolbar-separator"></div>}

      {/* Zoom - Hide on mobile */}
      {!isMobile && (
        <div className="toolbar-group">
          <button onClick={zoomOut} className="toolbar-btn" title="Zoom Out">
            <FiZoomOut />
          </button>
          <span className="zoom-display">{Math.round(zoom * 100)}%</span>
          <button onClick={zoomIn} className="toolbar-btn" title="Zoom In">
            <FiZoomIn />
          </button>
          <button onClick={resetZoom} className="toolbar-btn" title="Reset Zoom">
            <FiRotateCw />
          </button>
        </div>
      )}
    </>
  );
};

export default Toolbar;