// src/components/DesignEditorMobile/components/MobilePropertiesBar.jsx
import React, { useMemo } from 'react';
import {
  FiType, FiAlignLeft, FiAlignCenter, FiAlignRight,
  FiBold, FiItalic, FiUnderline, FiMaximize2, FiImage, FiDroplet
} from 'react-icons/fi';
import { HiColorSwatch } from 'react-icons/hi';
import { MdFormatColorFill, MdBorderColor } from 'react-icons/md';

const MobilePropertiesBar = ({
  selectedId,
  elements,
  handleTransform,
  handleColorChange,
  formatText,
  saveToHistory,
  shapeImageInputRef
}) => {
  // Get selected element
  const selectedElement = useMemo(() => {
    return elements.find(el => el.id === selectedId);
  }, [selectedId, elements]);

  if (!selectedElement) return null;

  const handleQuickChange = (property, value) => {
    handleTransform(selectedId, { [property]: value });
    saveToHistory();
  };

  // Render properties based on element type
  const renderProperties = () => {
    switch (selectedElement.type) {
      case 'text':
        return (
          <>
            {/* Font Size */}
            <div className="property-item">
              <label className="property-label">
                <FiType size={14} />
              </label>
              <input
                type="number"
                className="property-input-number"
                value={selectedElement.fontSize || 24}
                onChange={(e) => handleQuickChange('fontSize', parseInt(e.target.value))}
                min="8"
                max="200"
              />
            </div>

            {/* Text Color */}
            <div className="property-item">
              <input
                type="color"
                className="property-input-color"
                value={selectedElement.fill || '#000000'}
                onChange={(e) => handleColorChange(selectedId, e.target.value, 'fill')}
                title="Text Color"
              />
            </div>

            {/* Text Formatting */}
            <div className="property-item property-buttons">
              <button
                className={`property-btn ${selectedElement.fontStyle === 'bold' ? 'active' : ''}`}
                onClick={() => formatText('bold')}
                title="Bold"
              >
                <FiBold size={14} />
              </button>
              <button
                className={`property-btn ${selectedElement.fontStyle === 'italic' ? 'active' : ''}`}
                onClick={() => formatText('italic')}
                title="Italic"
              >
                <FiItalic size={14} />
              </button>
              <button
                className={`property-btn ${selectedElement.textDecoration === 'underline' ? 'active' : ''}`}
                onClick={() => formatText('underline')}
                title="Underline"
              >
                <FiUnderline size={14} />
              </button>
            </div>

            {/* Opacity */}
            <div className="property-item">
              <label className="property-label">
                <FiDroplet size={14} />
                <span>Opacity</span>
              </label>
              <input
                type="range"
                className="property-input-range"
                value={(selectedElement.opacity ?? 1) * 100}
                onChange={(e) => handleQuickChange('opacity', e.target.value / 100)}
                min="0"
                max="100"
              />
              <span className="property-value">{Math.round((selectedElement.opacity ?? 1) * 100)}%</span>
            </div>
          </>
        );

      case 'rect':
      case 'circle':
      case 'star':
      case 'polygon':
      case 'triangle':
        return (
          <>
            {/* Add Image to Shape */}
            <div className="property-item">
              <button
                className="property-btn"
                onClick={() => shapeImageInputRef?.current?.click()}
                title="Add Image"
              >
                <FiImage size={14} />
              </button>
            </div>

            {/* Fill Color */}
            <div className="property-item">
              <input
                type="color"
                className="property-input-color"
                value={selectedElement.fill || '#3b82f6'}
                onChange={(e) => handleColorChange(selectedId, e.target.value, 'fill')}
                title="Fill Color"
              />
            </div>

            {/* Stroke Color */}
            <div className="property-item">
              <input
                type="color"
                className="property-input-color"
                value={selectedElement.stroke || '#000000'}
                onChange={(e) => handleColorChange(selectedId, e.target.value, 'stroke')}
                title="Stroke Color"
              />
            </div>

            {/* Stroke Width */}
            <div className="property-item">
              <label className="property-label">
                <MdBorderColor size={14} />
              </label>
              <input
                type="range"
                className="property-input-range"
                value={selectedElement.strokeWidth || 0}
                onChange={(e) => handleQuickChange('strokeWidth', parseInt(e.target.value))}
                min="0"
                max="20"
              />
              <span className="property-value">{selectedElement.strokeWidth || 0}</span>
            </div>

            {/* Opacity */}
            <div className="property-item">
              <label className="property-label">
                <FiDroplet size={14} />
              </label>
              <input
                type="range"
                className="property-input-range"
                value={(selectedElement.opacity ?? 1) * 100}
                onChange={(e) => handleQuickChange('opacity', e.target.value / 100)}
                min="0"
                max="100"
              />
              <span className="property-value">{Math.round((selectedElement.opacity ?? 1) * 100)}%</span>
            </div>
          </>
        );

      case 'image':
        return (
          <>
            {/* Opacity */}
            <div className="property-item">
              <label className="property-label">
                <FiDroplet size={14} />
              </label>
              <input
                type="range"
                className="property-input-range"
                value={(selectedElement.opacity ?? 1) * 100}
                onChange={(e) => handleQuickChange('opacity', e.target.value / 100)}
                min="0"
                max="100"
              />
              <span className="property-value">{Math.round((selectedElement.opacity ?? 1) * 100)}%</span>
            </div>

            {/* Corner Radius (if supported) */}
            {selectedElement.cornerRadius !== undefined && (
              <div className="property-item">
                <label className="property-label">
                  <FiMaximize2 size={14} />
                </label>
                <input
                  type="range"
                  className="property-input-range"
                  value={selectedElement.cornerRadius || 0}
                  onChange={(e) => handleQuickChange('cornerRadius', parseInt(e.target.value))}
                  min="0"
                  max="100"
                />
                <span className="property-value">{selectedElement.cornerRadius || 0}</span>
              </div>
            )}
          </>
        );

      case 'line':
      case 'path':
        return (
          <>
            {/* Stroke Color */}
            <div className="property-item">
              <input
                type="color"
                className="property-input-color"
                value={selectedElement.stroke || '#000000'}
                onChange={(e) => handleColorChange(selectedId, e.target.value, 'stroke')}
                title="Stroke Color"
              />
            </div>

            {/* Stroke Width */}
            <div className="property-item">
              <label className="property-label">
                <MdBorderColor size={14} />
              </label>
              <input
                type="range"
                className="property-input-range"
                value={selectedElement.strokeWidth || 2}
                onChange={(e) => handleQuickChange('strokeWidth', parseInt(e.target.value))}
                min="1"
                max="20"
              />
              <span className="property-value">{selectedElement.strokeWidth || 2}</span>
            </div>

            {/* Opacity */}
            <div className="property-item">
              <label className="property-label">
                <FiDroplet size={14} />
              </label>
              <input
                type="range"
                className="property-input-range"
                value={(selectedElement.opacity ?? 1) * 100}
                onChange={(e) => handleQuickChange('opacity', e.target.value / 100)}
                min="0"
                max="100"
              />
              <span className="property-value">{Math.round((selectedElement.opacity ?? 1) * 100)}%</span>
            </div>
          </>
        );

      default:
        return (
          <div className="property-item">
            <span className="property-label">No properties available</span>
          </div>
        );
    }
  };

  return (
    <div className="mobile-properties-bar">
      <div className="mobile-properties-scroll">
        {renderProperties()}
      </div>
    </div>
  );
};

export default MobilePropertiesBar;
