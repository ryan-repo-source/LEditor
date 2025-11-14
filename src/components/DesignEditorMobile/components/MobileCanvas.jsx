// src/components/DesignEditorMobile/components/MobileCanvas.jsx
import React, { useState, useEffect } from 'react';
import CanvasArea from '../../DesignEditor/components/CanvasArea';

const MobileCanvas = (props) => {
  const [touchIndicators, setTouchIndicators] = useState({
    doubleTouchPanning: false,
    doubleTouchReady: false,
    pinchZooming: false,
    elementResizing: false,
    currentZoom: null
  });

  // Listen for touch interaction states from the mobile touch handlers
  useEffect(() => {
    const handleTouchStateChange = (event) => {
      const { type, data } = event.detail;
      
      switch (type) {
        case 'doubleTouchPanning':
          setTouchIndicators(prev => ({ ...prev, doubleTouchPanning: data.active }));
          break;
        case 'doubleTouchReady':
          setTouchIndicators(prev => ({ ...prev, doubleTouchReady: data.active }));
          break;
        case 'pinchZooming':
          setTouchIndicators(prev => ({ 
            ...prev, 
            pinchZooming: data.active,
            currentZoom: data.zoom 
          }));
          break;
        case 'elementResizing':
          setTouchIndicators(prev => ({ ...prev, elementResizing: data.active }));
          break;
        default:
          break;
      }
    };

    window.addEventListener('mobileTouchState', handleTouchStateChange);
    return () => window.removeEventListener('mobileTouchState', handleTouchStateChange);
  }, []);

  // Multi-select mode indicator removed - not needed

  return (
    <div className="mobile-canvas-wrapper">
      <CanvasArea {...props} isMobile={true} />
      
      {/* Touch interaction indicators */}
      {touchIndicators.doubleTouchReady && (
        <div className="mobile-double-touch-ready-indicator">
          Ready to pan - drag to move canvas
        </div>
      )}
      
      {touchIndicators.doubleTouchPanning && (
        <div className="mobile-double-touch-indicator">
          Panning canvas
        </div>
      )}
      
      {touchIndicators.pinchZooming && (
        <div className="mobile-pinch-indicator">
          Zoom: {Math.round((touchIndicators.currentZoom || 1) * 100)}%
        </div>
      )}
      
      {touchIndicators.elementResizing && (
        <div className="mobile-resize-indicator">
          Pinch to resize
        </div>
      )}
    </div>
  );
};

export default MobileCanvas;
