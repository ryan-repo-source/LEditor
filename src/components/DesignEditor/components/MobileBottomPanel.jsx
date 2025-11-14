// src/components/DesignEditor/components/MobileBottomPanel.jsx
import React from 'react';
import { FiSettings, FiLayers, FiType, FiSquare, FiCircle, FiMinus, FiArrowRight, FiImage, FiEye, FiEyeOff } from 'react-icons/fi';

const MobileBottomPanel = ({
  rightTab,
  setRightTab,
  selectedId,
  setSelectedId, // Added this prop
  elements,
  handleTransform,
  handleColorChange,
  layerVisibility,
  toggleLayerVisibility
}) => {
  return (
    <div className="mobile-bottom-panel">
      <div className="mobile-panel-tabs">
        <button
          className={`mobile-tab ${rightTab === 'properties' ? 'active' : ''}`}
          onClick={() => setRightTab('properties')}
        >
          <FiSettings /> Properties
        </button>
        <button
          className={`mobile-tab ${rightTab === 'layers' ? 'active' : ''}`}
          onClick={() => setRightTab('layers')}
        >
          <FiLayers /> Layers
        </button>
      </div>

      <div className="mobile-panel-content">
        {rightTab === 'properties' && selectedId && (
          <div className="mobile-properties">
            <h4>Properties</h4>
            {(() => {
              const element = elements.find(el => el.id === selectedId);
              if (!element) return null;

              return (
                <div className="mobile-properties-content">
                  <div className="mobile-property-group">
                    <label>Position</label>
                    <div className="mobile-property-row">
                      <input
                        type="number"
                        value={Math.round(element.x)}
                        onChange={(e) => handleTransform(selectedId, { x: parseInt(e.target.value) || 0 })}
                        placeholder="X"
                      />
                      <input
                        type="number"
                        value={Math.round(element.y)}
                        onChange={(e) => handleTransform(selectedId, { y: parseInt(e.target.value) || 0 })}
                        placeholder="Y"
                      />
                    </div>
                  </div>

                  {element.type === 'text' && (
                    <>
                      <div className="mobile-property-group">
                        <label>Text</label>
                        <textarea
                          value={element.text}
                          onChange={(e) => handleTransform(selectedId, { text: e.target.value })}
                          rows="2"
                        />
                      </div>
                      <div className="mobile-property-group">
                        <label>Font Size</label>
                        <input
                          type="number"
                          value={element.fontSize}
                          onChange={(e) => handleTransform(selectedId, { fontSize: parseInt(e.target.value) || 12 })}
                        />
                      </div>
                      <div className="mobile-property-group">
                        <label>Color</label>
                        <input
                          type="color"
                          value={element.fill}
                          onInput={(e) => handleColorChange(selectedId, e.target.value, 'fill')}
                        />
                      </div>
                    </>
                  )}

                  {(element.type === 'rect' || element.type === 'circle' || element.type === 'image') && (
                    <>
                      {element.type !== 'image' && (
                        <div className="mobile-property-group">
                          <label>Fill Color</label>
                          <input
                            type="color"
                            value={element.fill}
                            onInput={(e) => handleColorChange(selectedId, e.target.value, 'fill')}
                          />
                        </div>
                      )}
                      <div className="mobile-property-group">
                        <label>Opacity</label>
                        <input
                          type="range"
                          min="0"
                          max="1"
                          step="0.1"
                          value={element.opacity || 1}
                          onChange={(e) => handleTransform(selectedId, { opacity: parseFloat(e.target.value) })}
                        />
                        <span>{Math.round((element.opacity || 1) * 100)}%</span>
                      </div>
                    </>
                  )}
                </div>
              );
            })()}
          </div>
        )}

        {rightTab === 'layers' && (
          <div className="mobile-layers">
            <h4>Layers</h4>
            <div className="mobile-layers-list">
              {elements.map((element, index) => (
                <div
                  key={element.id}
                  className={`mobile-layer-item ${selectedId === element.id ? 'active' : ''}`}
                  onClick={() => setSelectedId(element.id)}
                >
                  <span className="mobile-layer-type">
                    {element.type === 'text' ? <FiType /> :
                      element.type === 'rect' ? <FiSquare /> :
                        element.type === 'circle' ? <FiCircle /> :
                          element.type === 'line' ? <FiMinus /> :
                            element.type === 'arrow' ? <FiArrowRight /> :
                              element.type === 'image' ? <FiImage /> : <FiSquare />}
                  </span>
                  <span className="mobile-layer-name">
                    {element.type === 'text' ? (element.text || 'Text').substring(0, 10) :
                      `${element.type.charAt(0).toUpperCase() + element.type.slice(1)} ${index + 1}`}
                  </span>
                  <div className="mobile-layer-controls">
                    <button
                      className={`mobile-icon-btn ${layerVisibility[element.id] === false ? 'inactive' : ''}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleLayerVisibility(element.id);
                      }}
                    >
                      {layerVisibility[element.id] === false ? <FiEyeOff /> : <FiEye />}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MobileBottomPanel;
