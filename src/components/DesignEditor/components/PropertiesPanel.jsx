// src/components/DesignEditor/components/PropertiesPanel.jsx
import React from 'react';
import { FiImage, FiPenTool, FiBold, FiItalic, FiUnderline } from 'react-icons/fi';

const PropertiesPanel = ({
  selectedId,
  elements,
  handleTransform,
  handleColorChange,
  formatText,
  beginEditPath,
  designType,
  currentSide,
  setElements,
  setFrontElements,
  setBackElements,
  setIsPenToolActive,
  setEditingPath,
  shapeImageInputRef
}) => {
  const element = elements.find(el => el.id === selectedId);
  if (!element) return null;

  return (
    <div className="properties-panel">
      <h3 className="panel-title">Properties</h3>
      <div className="properties-content">
        <div className="property-group">
          <label className="property-label">Position</label>
          <div className="property-row">
            <input
              type="number"
              value={Math.round(element.x)}
              onChange={(e) => handleTransform(selectedId, { x: parseInt(e.target.value) || 0 })}
              className="property-input"
              placeholder="X"
            />
            <input
              type="number"
              value={Math.round(element.y)}
              onChange={(e) => handleTransform(selectedId, { y: parseInt(e.target.value) || 0 })}
              className="property-input"
              placeholder="Y"
            />
          </div>
        </div>

        {element.type === 'rect' && (
          <>
            <div className="property-group">
              <label className="property-label">Size</label>
              <div className="property-row">
                <input
                  type="number"
                  value={Math.round(element.width)}
                  onChange={(e) => handleTransform(selectedId, { width: parseInt(e.target.value) || 1 })}
                  className="property-input"
                  placeholder="Width"
                />
                <input
                  type="number"
                  value={Math.round(element.height)}
                  onChange={(e) => handleTransform(selectedId, { height: parseInt(e.target.value) || 1 })}
                  className="property-input"
                  placeholder="Height"
                />
              </div>
            </div>
            <div className="property-group">
              <label className="property-label">Fill Color</label>
              <input
                type="color"
                value={element.fill}
                onChange={(e) => handleTransform(selectedId, { fill: e.target.value })}
                className="color-input"
              />
            </div>
            <div className="property-group">
              <label className="property-label">Border Radius</label>
              <input
                type="number"
                value={element.cornerRadius || 0}
                onChange={(e) => handleTransform(selectedId, { cornerRadius: parseInt(e.target.value) || 0 })}
                className="property-input"
                min="0"
              />
            </div>
            <div className="property-group">
              <label className="property-label">Stroke Width</label>
              <input
                type="number"
                value={element.strokeWidth || 0}
                onChange={(e) => handleTransform(selectedId, { strokeWidth: parseInt(e.target.value) || 0 })}
                className="property-input"
                min="0"
              />
            </div>
            <div className="property-group">
              <label className="property-label">Stroke Color</label>
              <input
                type="color"
                value={element.stroke || '#000000'}
                onChange={(e) => handleTransform(selectedId, { stroke: e.target.value })}
                className="color-input"
              />
            </div>
            <div className="property-group">
              <label className="property-label">Opacity</label>
              <input
                type="range"
                min="0"
                max="1"
                step="0.1"
                value={element.opacity || 1}
                onChange={(e) => handleTransform(selectedId, { opacity: parseFloat(e.target.value) })}
                className="range-input"
              />
              <span className="opacity-value">{Math.round((element.opacity || 1) * 100)}%</span>
            </div>
            <div className="property-group">
              <label className="property-label">Background Image</label>
              <button
                className="upload-button"
                onClick={() => shapeImageInputRef.current?.click()}
              >
                <FiImage /> {element.backgroundImage ? 'Change Image' : 'Add Image'}
              </button>
              {element.backgroundImage && (
                <button
                  className="remove-button"
                  onClick={() => handleTransform(selectedId, { backgroundImage: null })}
                >
                  Remove Image
                </button>
              )}
            </div>
          </>
        )}

        {element.type === 'path' && (
          <>
            <div className="property-group">
              <label className="property-label">Stroke Width</label>
              <input
                type="number"
                value={element.strokeWidth ?? 2}
                onChange={(e) => handleTransform(selectedId, { strokeWidth: parseFloat(e.target.value) || 1 })}
                className="property-input"
                min="0.1" 
                step="0.1"
              />
            </div>
            <div className="property-group">
              <label className="property-label">Stroke Color</label>
              <input
                type="color"
                value={element.stroke ?? '#000000'}
                onChange={(e) => handleTransform(selectedId, { stroke: e.target.value })}
                className="color-input"
              />
            </div>
            <div className="property-group">
              <label className="property-label">Fill</label>
              <input
                type="color"
                value={element.fill ?? '#000000'}
                onChange={(e) => handleTransform(selectedId, { fill: e.target.value })}
                className="color-input"
              />
            </div>
            <div className="property-group">
              <label className="property-label">Opacity</label>
              <input
                type="range"
                min="0" 
                max="1" 
                step="0.1"
                value={element.opacity ?? 1}
                onChange={(e) => handleTransform(selectedId, { opacity: parseFloat(e.target.value) })}
                className="range-input"
              />
              <span className="opacity-value">{Math.round((element.opacity ?? 1) * 100)}%</span>
            </div>
            <div className="property-group">
              <button
                className="upload-button"
                onClick={() => beginEditPath(selectedId)}
                disabled={element.isEditing}
              >
                <FiPenTool /> {element.isEditing ? 'Editing...' : 'Edit Path Points'}
              </button>
              {element.isEditing && (
                <div className="edit-path-info">
                  <p>Path editing mode active. Use pen tool to modify.</p>
                  <button
                    className="remove-button"
                    onClick={() => {
                      setIsPenToolActive(false);
                      setEditingPath(null);
                      setElements(prev => prev.map(el =>
                        el.id === selectedId ? { ...el, isEditing: false } : el
                      ));

                      if (designType === 'visiting-card') {
                        if (currentSide === 'front') {
                          setFrontElements(prev => prev.map(el =>
                            el.id === selectedId ? { ...el, isEditing: false } : el
                          ));
                        } else {
                          setBackElements(prev => prev.map(el =>
                            el.id === selectedId ? { ...el, isEditing: false } : el
                          ));
                        }
                      }
                    }}
                  >
                    Finish Editing
                  </button>
                </div>
              )}
            </div>
          </>
        )}

        {element.type === 'circle' && (
          <>
            <div className="property-group">
              <label className="property-label">Radius</label>
              <input
                type="number"
                value={Math.round(element.radius)}
                onChange={(e) => handleTransform(selectedId, { radius: parseInt(e.target.value) || 1 })}
                className="property-input"
              />
            </div>
            <div className="property-group">
              <label className="property-label">Fill Color</label>
              <input
                type="color"
                value={element.fill}
                onChange={(e) => handleTransform(selectedId, { fill: e.target.value })}
                className="color-input"
              />
            </div>
            <div className="property-group">
              <label className="property-label">Stroke Width</label>
              <input
                type="number"
                value={element.strokeWidth || 0}
                onChange={(e) => handleTransform(selectedId, { strokeWidth: parseInt(e.target.value) || 0 })}
                className="property-input"
                min="0"
              />
            </div>
            <div className="property-group">
              <label className="property-label">Stroke Color</label>
              <input
                type="color"
                value={element.stroke || '#000000'}
                onChange={(e) => handleTransform(selectedId, { stroke: e.target.value })}
                className="color-input"
              />
            </div>
            <div className="property-group">
              <label className="property-label">Opacity</label>
              <input
                type="range"
                min="0"
                max="1"
                step="0.1"
                value={element.opacity || 1}
                onChange={(e) => handleTransform(selectedId, { opacity: parseFloat(e.target.value) })}
                className="range-input"
              />
              <span className="opacity-value">{Math.round((element.opacity || 1) * 100)}%</span>
            </div>
            <div className="property-group">
              <label className="property-label">Background Image</label>
              <button
                className="upload-button"
                onClick={() => shapeImageInputRef.current?.click()}
              >
                <FiImage /> {element.backgroundImage ? 'Change Image' : 'Add Image'}
              </button>
              {element.backgroundImage && (
                <button
                  className="remove-button"
                  onClick={() => handleTransform(selectedId, { backgroundImage: null })}
                >
                  Remove Image
                </button>
              )}
            </div>
          </>
        )}

        {element.type === 'text' && (
          <>
            <div className="property-group">
              <label className="property-label">Text</label>
              <textarea
                value={element.text}
                onChange={(e) => handleTransform(selectedId, { text: e.target.value })}
                className="text-input"
                rows="3"
              />
            </div>
            <div className="property-group">
              <label className="property-label">Font Size</label>
              <input
                type="number"
                value={element.fontSize}
                onChange={(e) => handleTransform(selectedId, { fontSize: parseInt(e.target.value) || 12 })}
                className="property-input"
              />
            </div>
            <div className="property-group">
              <label className="property-label">Font Family</label>
              <select
                value={element.fontFamily}
                onChange={(e) => handleTransform(selectedId, { fontFamily: e.target.value })}
                className="select-input"
              >
                <option value="Arial">Arial</option>
                <option value="Helvetica">Helvetica</option>
                <option value="Times New Roman">Times New Roman</option>
                <option value="Georgia">Georgia</option>
                <option value="Verdana">Verdana</option>
              </select>
            </div>
            <div className="property-group">
              <label className="property-label">Text Formatting</label>
              <div className="format-buttons">
                <button
                  className={`format-btn ${element.fontStyle === 'bold' ? 'active' : ''}`}
                  onClick={() => formatText('bold')}
                  title="Bold"
                >
                  <FiBold />
                </button>
                <button
                  className={`format-btn ${element.fontStyle === 'italic' ? 'active' : ''}`}
                  onClick={() => formatText('italic')}
                  title="Italic"
                >
                  <FiItalic />
                </button>
                <button
                  className={`format-btn ${element.textDecoration === 'underline' ? 'active' : ''}`}
                  onClick={() => formatText('underline')}
                  title="Underline"
                >
                  <FiUnderline />
                </button>
              </div>
            </div>
            <div className="property-group">
              <label className="property-label">Text Color</label>
              <input
                type="color"
                value={element.fill}
                onChange={(e) => handleTransform(selectedId, { fill: e.target.value })}
                className="color-input"
              />
            </div>
            <div className="property-group">
              <label className="property-label">Stroke Width</label>
              <input
                type="number"
                value={element.strokeWidth || 0}
                onChange={(e) => handleTransform(selectedId, { strokeWidth: parseInt(e.target.value) || 0 })}
                className="property-input"
                min="0"
              />
            </div>
            <div className="property-group">
              <label className="property-label">Stroke Color</label>
              <input
                type="color"
                value={element.stroke || '#000000'}
                onChange={(e) => handleTransform(selectedId, { stroke: e.target.value })}
                className="color-input"
              />
            </div>
          </>
        )}

        {element.type === 'line' && (
          <>
            <div className="property-group">
              <label className="property-label">Stroke Width</label>
              <input
                type="number"
                value={element.strokeWidth}
                onChange={(e) => handleTransform(selectedId, { strokeWidth: parseInt(e.target.value) || 1 })}
                className="property-input"
                min="1"
              />
            </div>
            <div className="property-group">
              <label className="property-label">Stroke Color</label>
              <input
                type="color"
                value={element.stroke}
                onInput={(e) => handleColorChange(selectedId, e.target.value, "stroke")}
                className="color-input"
              />
            </div>
          </>
        )}

        {element.type === 'arrow' && (
          <>
            <div className="property-group">
              <label className="property-label">Stroke Width</label>
              <input
                type="number"
                value={element.strokeWidth}
                onChange={(e) => handleTransform(selectedId, { strokeWidth: parseInt(e.target.value) || 1 })}
                className="property-input"
                min="1"
              />
            </div>
            <div className="property-group">
              <label className="property-label">Stroke Color</label>
              <input
                type="color"
                value={element.stroke}
                onInput={(e) => handleColorChange(selectedId, e.target.value, "stroke")}
                className="color-input"
              />
            </div>
            <div className="property-group">
              <label className="property-label">Pointer Length</label>
              <input
                type="number"
                value={element.pointerLength || 10}
                onChange={(e) => handleTransform(selectedId, { pointerLength: parseInt(e.target.value) || 10 })}
                className="property-input"
                min="5"
              />
            </div>
            <div className="property-group">
              <label className="property-label">Pointer Width</label>
              <input
                type="number"
                value={element.pointerWidth || 10}
                onChange={(e) => handleTransform(selectedId, { pointerWidth: parseInt(e.target.value) || 10 })}
                className="property-input"
                min="5"
              />
            </div>
          </>
        )}

        {element.type === 'star' && (
          <>
            <div className="property-group">
              <label className="property-label">Points</label>
              <input
                type="number"
                value={element.numPoints}
                onChange={(e) => handleTransform(selectedId, { numPoints: parseInt(e.target.value) || 5 })}
                className="property-input"
                min="3"
                max="20"
              />
            </div>
            <div className="property-group">
              <label className="property-label">Outer Radius</label>
              <input
                type="number"
                value={element.outerRadius}
                onChange={(e) => handleTransform(selectedId, { outerRadius: parseInt(e.target.value) || 50 })}
                className="property-input"
                min="10"
              />
            </div>
            <div className="property-group">
              <label className="property-label">Inner Radius</label>
              <input
                type="number"
                value={element.innerRadius}
                onChange={(e) => handleTransform(selectedId, { innerRadius: parseInt(e.target.value) || 30 })}
                className="property-input"
                min="5"
              />
            </div>
            <div className="property-group">
              <label className="property-label">Fill Color</label>
              <input
                type="color"
                value={element.fill}
                onChange={(e) => handleTransform(selectedId, { fill: e.target.value })}
                className="color-input"
              />
            </div>
            <div className="property-group">
              <label className="property-label">Stroke Width</label>
              <input
                type="number"
                value={element.strokeWidth || 0}
                onChange={(e) => handleTransform(selectedId, { strokeWidth: parseInt(e.target.value) || 0 })}
                className="property-input"
                min="0"
              />
            </div>
            <div className="property-group">
              <label className="property-label">Stroke Color</label>
              <input
                type="color"
                value={element.stroke || '#000000'}
                onChange={(e) => handleTransform(selectedId, { stroke: e.target.value })}
                className="color-input"
              />
            </div>
            <div className="property-group">
              <label className="property-label">Opacity</label>
              <input
                type="range"
                min="0"
                max="1"
                step="0.1"
                value={element.opacity || 1}
                onChange={(e) => handleTransform(selectedId, { opacity: parseFloat(e.target.value) })}
                className="range-input"
              />
              <span className="opacity-value">{Math.round((element.opacity || 1) * 100)}%</span>
            </div>
            <div className="property-group">
              <label className="property-label">Background Image</label>
              <button
                className="upload-button"
                onClick={() => shapeImageInputRef.current?.click()}
              >
                <FiImage /> {element.backgroundImage ? 'Change Image' : 'Add Image'}
              </button>
              {element.backgroundImage && (
                <button
                  className="remove-button"
                  onClick={() => handleTransform(selectedId, { backgroundImage: null })}
                >
                  Remove Image
                </button>
              )}
            </div>
          </>
        )}

        {element.type === 'triangle' && (
          <>
            <div className="property-group">
              <label className="property-label">Fill Color</label>
              <input
                type="color"
                value={element.fill}
                onChange={(e) => handleTransform(selectedId, { fill: e.target.value })}
                className="color-input"
              />
            </div>
            <div className="property-group">
              <label className="property-label">Stroke Width</label>
              <input
                type="number"
                value={element.strokeWidth || 0}
                onChange={(e) => handleTransform(selectedId, { strokeWidth: parseInt(e.target.value) || 0 })}
                className="property-input"
                min="0"
              />
            </div>
            <div className="property-group">
              <label className="property-label">Stroke Color</label>
              <input
                type="color"
                value={element.stroke || '#000000'}
                onChange={(e) => handleTransform(selectedId, { stroke: e.target.value })}
                className="color-input"
              />
            </div>
            <div className="property-group">
              <label className="property-label">Opacity</label>
              <input
                type="range"
                min="0"
                max="1"
                step="0.1"
                value={element.opacity || 1}
                onChange={(e) => handleTransform(selectedId, { opacity: parseFloat(e.target.value) })}
                className="range-input"
              />
              <span className="opacity-value">{Math.round((element.opacity || 1) * 100)}%</span>
            </div>
            <div className="property-group">
              <label className="property-label">Background Image</label>
              <button
                className="upload-button"
                onClick={() => shapeImageInputRef.current?.click()}
              >
                <FiImage /> {element.backgroundImage ? 'Change Image' : 'Add Image'}
              </button>
              {element.backgroundImage && (
                <button
                  className="remove-button"
                  onClick={() => handleTransform(selectedId, { backgroundImage: null })}
                >
                  Remove Image
                </button>
              )}
            </div>
          </>
        )}

        {element.type === 'polygon' && (
          <>
            <div className="property-group">
              <label className="property-label">Sides</label>
              <input
                type="number"
                value={element.sides}
                onChange={(e) => handleTransform(selectedId, { sides: parseInt(e.target.value) || 3 })}
                className="property-input"
                min="3"
                max="20"
              />
            </div>
            <div className="property-group">
              <label className="property-label">Fill Color</label>
              <input
                type="color"
                value={element.fill}
                onChange={(e) => handleTransform(selectedId, { fill: e.target.value })}
                className="color-input"
              />
            </div>
            <div className="property-group">
              <label className="property-label">Stroke Width</label>
              <input
                type="number"
                value={element.strokeWidth || 0}
                onChange={(e) => handleTransform(selectedId, { strokeWidth: parseInt(e.target.value) || 0 })}
                className="property-input"
                min="0"
              />
            </div>
            <div className="property-group">
              <label className="property-label">Stroke Color</label>
              <input
                type="color"
                value={element.stroke || '#000000'}
                onChange={(e) => handleTransform(selectedId, { stroke: e.target.value })}
                className="color-input"
              />
            </div>
            <div className="property-group">
              <label className="property-label">Opacity</label>
              <input
                type="range"
                min="0"
                max="1"
                step="0.1"
                value={element.opacity || 1}
                onChange={(e) => handleTransform(selectedId, { opacity: parseFloat(e.target.value) })}
                className="range-input"
              />
              <span className="opacity-value">{Math.round((element.opacity || 1) * 100)}%</span>
            </div>
            <div className="property-group">
              <label className="property-label">Background Image</label>
              <button
                className="upload-button"
                onClick={() => shapeImageInputRef.current?.click()}
              >
                <FiImage /> {element.backgroundImage ? 'Change Image' : 'Add Image'}
              </button>
              {element.backgroundImage && (
                <button
                  className="remove-button"
                  onClick={() => handleTransform(selectedId, { backgroundImage: null })}
                >
                  Remove Image
                </button>
              )}
            </div>
          </>
        )}

        {element.type === 'image' && (
          <>
            <div className="property-group">
              <label className="property-label">Size</label>
              <div className="property-row">
                <input
                  type="number"
                  value={Math.round(element.width)}
                  onChange={(e) => handleTransform(selectedId, { width: parseInt(e.target.value) || 1 })}
                  className="property-input"
                  placeholder="Width"
                />
                <input
                  type="number"
                  value={Math.round(element.height)}
                  onChange={(e) => handleTransform(selectedId, { height: parseInt(e.target.value) || 1 })}
                  className="property-input"
                  placeholder="Height"
                />
              </div>
            </div>
            <div className="property-group">
              <label className="property-label">Border Radius</label>
              <input
                type="number"
                value={element.cornerRadius || 0}
                onChange={(e) => handleTransform(selectedId, { cornerRadius: parseInt(e.target.value) || 0 })}
                className="property-input"
                min="0"
              />
            </div>
            <div className="property-group">
              <label className="property-label">Stroke Width</label>
              <input
                type="number"
                value={element.strokeWidth || 0}
                onChange={(e) => handleTransform(selectedId, { strokeWidth: parseInt(e.target.value) || 0 })}
                className="property-input"
                min="0"
              />
            </div>
            <div className="property-group">
              <label className="property-label">Stroke Color</label>
              <input
                type="color"
                value={element.stroke || '#000000'}
                onInput={(e) => handleColorChange(selectedId, e.target.value, 'stroke')}
                className="color-input"
              />
            </div>
            <div className="property-group">
              <label className="property-label">Opacity</label>
              <input
                type="range"
                min="0"
                max="1"
                step="0.1"
                value={element.opacity || 1}
                onChange={(e) => handleTransform(selectedId, { opacity: parseFloat(e.target.value) })}
                className="range-input"
              />
              <span className="opacity-value">{Math.round((element.opacity || 1) * 100)}%</span>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default PropertiesPanel;
