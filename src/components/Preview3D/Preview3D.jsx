import React, { useRef, useEffect, useState } from 'react';
import './Preview3D.css';

const Preview3D = ({ designImage, productType, onClose }) => {
  const containerRef = useRef(null);
  const [rotation, setRotation] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [startPos, setStartPos] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);

  useEffect(() => {
    const handleMouseMove = (e) => {
      if (!isDragging) return;
      const deltaX = e.clientX - startPos.x;
      const deltaY = e.clientY - startPos.y;
      setRotation(prev => ({
        x: prev.x + deltaY * 0.5,
        y: prev.y + deltaX * 0.5
      }));
      setStartPos({ x: e.clientX, y: e.clientY });
    };

    const handleMouseUp = () => setIsDragging(false);

    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, startPos]);

  const handleMouseDown = (e) => {
    setIsDragging(true);
    setStartPos({ x: e.clientX, y: e.clientY });
  };

  const handleWheel = (e) => {
    e.preventDefault();
    setZoom(prev => Math.max(0.5, Math.min(3, prev + (e.deltaY > 0 ? -0.1 : 0.1))));
  };

  const renderProduct = () => {
    const style = {
      transform: `rotateX(${rotation.x}deg) rotateY(${rotation.y}deg) scale(${zoom})`
    };

    switch (productType) {
      case 'travel-cup':
      case 'mug':
        return (
          <div className="product-3d mug-3d" style={style}>
            <div className="mug-body">
              <div className="mug-front" style={{ backgroundImage: `url(${designImage})` }} />
              <div className="mug-back" />
              <div className="mug-left" />
              <div className="mug-right" />
              <div className="mug-top" />
              <div className="mug-bottom" />
            </div>
            <div className="mug-handle" />
          </div>
        );

      case 't-shirt':
      case 'apparel':
        return (
          <div className="product-3d tshirt-3d" style={style}>
            <div className="tshirt-body">
              <div className="tshirt-front" style={{ backgroundImage: `url(${designImage})` }} />
              <div className="tshirt-back" />
              <div className="tshirt-left" />
              <div className="tshirt-right" />
            </div>
            <div className="tshirt-sleeves">
              <div className="sleeve-left" />
              <div className="sleeve-right" />
            </div>
          </div>
        );

      case 'bottle':
        return (
          <div className="product-3d bottle-3d" style={style}>
            <div className="bottle-body">
              <div className="bottle-front" style={{ backgroundImage: `url(${designImage})` }} />
              <div className="bottle-back" />
              <div className="bottle-left" />
              <div className="bottle-right" />
            </div>
            <div className="bottle-cap" />
          </div>
        );

      case 'box':
      case 'packaging':
        return (
          <div className="product-3d box-3d" style={style}>
            <div className="box-front" style={{ backgroundImage: `url(${designImage})` }} />
            <div className="box-back" />
            <div className="box-left" />
            <div className="box-right" />
            <div className="box-top" />
            <div className="box-bottom" />
          </div>
        );

      default:
        return (
          <div className="product-3d default-3d" style={style}>
            <div className="default-front" style={{ backgroundImage: `url(${designImage})` }} />
            <div className="default-back" />
          </div>
        );
    }
  };

  return (
    <div className="preview-3d-overlay" onClick={onClose}>
      <div className="preview-3d-container" onClick={(e) => e.stopPropagation()}>
        <div className="preview-3d-header">
          <h3>3D Preview</h3>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>
        
        <div 
          className="preview-3d-scene"
          ref={containerRef}
          onMouseDown={handleMouseDown}
          onWheel={handleWheel}
        >
          {renderProduct()}
        </div>

        <div className="preview-3d-controls">
          <p>Drag to rotate • Scroll to zoom</p>
          <div className="control-buttons">
            <button onClick={() => setRotation({ x: 0, y: 0 })}>Reset View</button>
            <button onClick={() => setZoom(1)}>Reset Zoom</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Preview3D;
