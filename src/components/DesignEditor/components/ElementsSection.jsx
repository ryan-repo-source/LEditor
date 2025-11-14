// src/components/DesignEditor/components/ElementsSection.jsx
import React from 'react';
import { 
  FiSquare, FiCircle, FiTriangle, FiMinus,
  FiType, FiImage, FiStar, FiHexagon, FiArrowRight,
  FiArrowUp, FiArrowDown, FiArrowLeft
} from 'react-icons/fi';

const ElementsSection = ({ addElement, imageUploadRef }) => {
  return (
    <div className="sidebar-section elements-section">
      <div className="section-header">
        <h3 className="section-title">Elements</h3>
      </div>

      <div className="elements-grid">
        <div className="element-category">
          <h4 className="element-category-title">Basic Shapes</h4>
          <div className="element-items">
            <button
              className="element-item"
              onClick={() => addElement('rect')}
            >
              <FiSquare />
              <span>Rectangle</span>
            </button>
            <button
              className="element-item"
              onClick={() => addElement('circle')}
            >
              <FiCircle />
              <span>Circle</span>
            </button>
            <button
              className="element-item"
              onClick={() => addElement('triangle')}
            >
              <FiTriangle />
              <span>Triangle</span>
            </button>
            <button
              className="element-item"
              onClick={() => addElement('line')}
            >
              <FiMinus />
              <span>Line</span>
            </button>
            <button
              className="element-item"
              onClick={() => addElement('polygon')}
            >
              <FiHexagon />
              <span>Hexagon</span>
            </button>
          </div>
        </div>

        <div className="element-category">
          <h4 className="element-category-title">Text & Media</h4>
          <div className="element-items">
            <button
              className="element-item"
              onClick={() => addElement('text')}
            >
              <FiType />
              <span>Text</span>
            </button>
            <button
              className="element-item"
              onClick={() => imageUploadRef.current?.click()}
            >
              <FiImage />
              <span>Image</span>
            </button>
          </div>
        </div>

        <div className="element-category">
          <h4 className="element-category-title">Advanced</h4>
          <div className="element-items">
            <button
              className="element-item"
              onClick={() => addElement('star')}
            >
              <FiStar />
              <span>Star</span>
            </button>
            <button
              className="element-item"
              onClick={() => addElement('arrow')}
            >
              <FiArrowRight />
              <span>Arrow</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ElementsSection;
