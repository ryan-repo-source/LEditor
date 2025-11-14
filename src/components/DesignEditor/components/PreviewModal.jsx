// src/components/DesignEditor/components/PreviewModal.jsx
import React, { useEffect, useRef } from 'react';

const PreviewModal = ({ isOpen, onClose, stageRef, canvasSize, designType, currentSide }) => {
  const previewCanvasRef = useRef(null);

  useEffect(() => {
    if (isOpen && stageRef.current && previewCanvasRef.current) {
      const stage = stageRef.current;
      const originalScale = { x: stage.scaleX(), y: stage.scaleY() };
      const originalPos = { x: stage.x(), y: stage.y() };
      
      stage.scale({ x: 1, y: 1 });
      stage.position({ x: 0, y: 0 });
      
      const dataURL = stage.toDataURL({
        pixelRatio: 2,
        x: 0,
        y: 0,
        width: canvasSize.width,
        height: canvasSize.height
      });
      
      stage.scale(originalScale);
      stage.position(originalPos);
      
      const canvas = previewCanvasRef.current;
      const ctx = canvas.getContext('2d');
      const img = new Image();
      
      img.onload = () => {
        canvas.width = canvasSize.width;
        canvas.height = canvasSize.height;
        
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvasSize.width, canvasSize.height);
      };
      
      img.src = dataURL;
    }
  }, [isOpen, stageRef, canvasSize, designType]);

  if (!isOpen) return null;

  return (
    <div className="preview-modal-overlay" onClick={onClose}>
      <div className="preview-modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="preview-modal-header">
          <h3>Preview - {designType === 'visiting-card' ? `${currentSide} Side` : designType}</h3>
          <button className="preview-close-btn" onClick={onClose}>×</button>
        </div>
        <div className="preview-modal-body">
          <canvas ref={previewCanvasRef} className="preview-canvas" />
        </div>
        <div className="preview-modal-footer">
          <p>Realistic mockup preview • Press ESC to close</p>
        </div>
      </div>
    </div>
  );
};

export default PreviewModal;
