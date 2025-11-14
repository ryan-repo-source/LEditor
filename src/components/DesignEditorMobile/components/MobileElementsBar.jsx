// src/components/DesignEditorMobile/components/MobileElementsBar.jsx
import React from 'react';
import {
  FiType, FiSquare, FiCircle, FiStar, FiImage
} from 'react-icons/fi';
import { BsTriangle, BsHexagon, BsPentagon } from 'react-icons/bs';

const MobileElementsBar = ({ addElement, imageUploadRef }) => {
  const elements = [
    {
      type: 'text',
      icon: <FiType />,
      label: 'Text',
      onClick: () => addElement('text')
    },
    {
      type: 'rectangle',
      icon: <FiSquare />,
      label: 'Rectangle',
      onClick: () => addElement('rectangle')
    },
    {
      type: 'circle',
      icon: <FiCircle />,
      label: 'Circle',
      onClick: () => addElement('circle')
    },
    {
      type: 'triangle',
      icon: <BsTriangle />,
      label: 'Triangle',
      onClick: () => addElement('triangle')
    },
    {
      type: 'star',
      icon: <FiStar />,
      label: 'Star',
      onClick: () => addElement('star')
    },
    {
      type: 'pentagon',
      icon: <BsPentagon />,
      label: 'Pentagon',
      onClick: () => addElement('pentagon')
    },
    {
      type: 'hexagon',
      icon: <BsHexagon />,
      label: 'Hexagon',
      onClick: () => addElement('hexagon')
    },
    {
      type: 'image',
      icon: <FiImage />,
      label: 'Image',
      onClick: () => imageUploadRef.current?.click()
    }
  ];

  return (
    <div className="mobile-elements-bar">
      <div className="mobile-elements-scroll">
        {elements.map((element) => (
          <button
            key={element.type}
            className="mobile-element-btn"
            onClick={element.onClick}
            title={element.label}
          >
            <span className="mobile-element-icon">{element.icon}</span>
            <span className="mobile-element-label">{element.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
};

export default MobileElementsBar;
