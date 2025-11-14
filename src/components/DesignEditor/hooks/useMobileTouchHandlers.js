// src/components/DesignEditor/hooks/useMobileTouchHandlers.js
import { useCallback, useRef, useEffect } from 'react';

const useMobileTouchHandlers = ({
  stageRef,
  zoom,
  setZoom,
  selectedId,
  selectedIds,
  elements,
  setElements,
  setFrontElements,
  setBackElements,
  designType,
  currentSide,
  currentTool,
  isPreviewMode,
  transformerRef,
  saveToHistory,
  canvasSize,
  isPanning,
  setIsPanning,
  setPanOffset
}) => {
  const touchesRef = useRef([]);
  const lastDistanceRef = useRef(0);
  const lastCenterRef = useRef({ x: 0, y: 0 });
  const lastAngleRef = useRef(0);
  const initialTouchRef = useRef(null);
  const touchStartTimeRef = useRef(0);
  const panStartRef = useRef({ x: 0, y: 0 });
  const elementTouchRef = useRef(null);
  const isElementResizingRef = useRef(false);
  const initialElementSizeRef = useRef(null);
  const initialElementRotationRef = useRef(0);
  const doubleTouchRef = useRef(null);
  const lastTapTimeRef = useRef(0);
  const tapCountRef = useRef(0);
  const isDoubleTouchPanningRef = useRef(false);
  const canvasPinchRef = useRef(false);
  const activeGestureRef = useRef(null); // Track active gesture: 'zoom' or 'pan'

  // Helper function to emit touch state events for UI feedback
  const emitTouchState = useCallback((type, data) => {
    const event = new CustomEvent('mobileTouchState', {
      detail: { type, data }
    });
    window.dispatchEvent(event);
  }, []);

  // Helper function to get distance between two touches
  const getDistance = useCallback((touch1, touch2) => {
    return Math.sqrt(
      Math.pow(touch2.clientX - touch1.clientX, 2) +
      Math.pow(touch2.clientY - touch1.clientY, 2)
    );
  }, []);

  // Helper function to get center point between two touches
  const getCenter = useCallback((touch1, touch2) => {
    return {
      x: (touch1.clientX + touch2.clientX) / 2,
      y: (touch1.clientY + touch2.clientY) / 2
    };
  }, []);

  // Helper function to get angle between two touches (in degrees)
  const getAngle = useCallback((touch1, touch2) => {
    const dx = touch2.clientX - touch1.clientX;
    const dy = touch2.clientY - touch1.clientY;
    return (Math.atan2(dy, dx) * 180) / Math.PI;
  }, []);

  // Convert screen coordinates to stage coordinates
  const getStagePosition = useCallback((clientX, clientY) => {
    const stage = stageRef.current;
    if (!stage) return { x: 0, y: 0 };

    const transform = stage.getAbsoluteTransform().copy();
    transform.invert();
    return transform.point({ x: clientX, y: clientY });
  }, [stageRef]);

  // Handle touch start
  const handleTouchStart = useCallback((e) => {
    e.evt.preventDefault();
    
    const touches = Array.from(e.evt.touches);
    touchesRef.current = touches;
    touchStartTimeRef.current = Date.now();

    if (touches.length === 1) {
      // Single touch - check if touching an element or canvas
      const touch = touches[0];
      const stage = stageRef.current;
      if (!stage) return;

      const pos = getStagePosition(touch.clientX, touch.clientY);
      const clickedElement = stage.getIntersection(pos);
      
      // Handle double tap detection for canvas panning
      const currentTime = Date.now();
      const timeDiff = currentTime - lastTapTimeRef.current;
      
      if (timeDiff < 400 && !clickedElement) {
        // Double tap on canvas - prepare for double touch panning mode
        tapCountRef.current += 1;
        if (tapCountRef.current === 2) {
          // Set up double touch panning but don't activate it yet
          // It will only activate when the user starts dragging
          doubleTouchRef.current = {
            startPos: { x: touch.clientX, y: touch.clientY },
            startStagePos: { x: stage.x(), y: stage.y() },
            isReady: true, // Ready for panning but not active yet
            hasMoved: false,
            readyTime: Date.now()
          };
          tapCountRef.current = 0;
          // Emit ready state to show user feedback
          emitTouchState('doubleTouchReady', { active: true });
          console.log('Double tap detected - ready for panning');
          
          // Auto-reset double touch readiness after 2 seconds if no movement
          setTimeout(() => {
            if (doubleTouchRef.current && doubleTouchRef.current.isReady && !doubleTouchRef.current.hasMoved) {
              console.log('Double touch panning timeout - resetting');
              emitTouchState('doubleTouchReady', { active: false });
              doubleTouchRef.current = null;
            }
          }, 2000);
        }
      } else {
        tapCountRef.current = 1;
        // Reset double touch panning if not a quick double tap
        isDoubleTouchPanningRef.current = false;
        doubleTouchRef.current = null;
      }
      lastTapTimeRef.current = currentTime;
      
      if (clickedElement && clickedElement.id() && !isPreviewMode) {
        // Touching an element - single touch drag for items
        elementTouchRef.current = {
          elementId: clickedElement.id(),
          startPos: pos,
          startTime: Date.now()
        };
        
        // Reset double touch panning if touching element
        isDoubleTouchPanningRef.current = false;
        doubleTouchRef.current = null;
        tapCountRef.current = 0;
        
      } else if (!isDoubleTouchPanningRef.current) {
        // Single touch on canvas - only for selection, not panning
        // Canvas panning now requires double touch
        initialTouchRef.current = null;
      }
    } else if (touches.length === 2) {
      // Two touches - check if touching selected element or canvas
      const touch1 = touches[0];
      const touch2 = touches[1];

      lastDistanceRef.current = getDistance(touch1, touch2);
      lastCenterRef.current = getCenter(touch1, touch2);
      lastAngleRef.current = getAngle(touch1, touch2);

      // Reset single touch states
      elementTouchRef.current = null;
      initialTouchRef.current = null;
      isDoubleTouchPanningRef.current = false;
      doubleTouchRef.current = null;

      // Check if both touches are on the same selected element
      const stage = stageRef.current;
      if (stage && selectedId && currentTool === 'transform' && !isPreviewMode) {
        const pos1 = getStagePosition(touch1.clientX, touch1.clientY);
        const pos2 = getStagePosition(touch2.clientX, touch2.clientY);

        // Find the actual shape nodes, not transformers or anchors
        const shape1 = stage.getIntersection(pos1);
        const shape2 = stage.getIntersection(pos2);

        // Helper to get actual element ID, skipping transformers and anchors
        const getElementId = (shape) => {
          if (!shape) return null;
          const id = shape.id();
          // Skip transformer nodes and anchors
          if (!id || id.includes('transformer') || id.includes('anchor')) {
            // Try to get parent node
            const parent = shape.getParent();
            if (parent && parent.id()) {
              return parent.id();
            }
            return null;
          }
          return id;
        };

        const elementId1 = getElementId(shape1);
        const elementId2 = getElementId(shape2);

        // Only enter element resize mode if BOTH touches are on THE SAME SELECTED element
        if (elementId1 === selectedId && elementId2 === selectedId) {
          // Both touches on selected element - element resize and rotate mode
          isElementResizingRef.current = true;
          canvasPinchRef.current = false;
          const element = elements.find(el => el.id === selectedId);
          if (element) {
            initialElementSizeRef.current = {
              width: element.width || 100,
              height: element.height || 100,
              scaleX: element.scaleX || 1,
              scaleY: element.scaleY || 1
            };
            initialElementRotationRef.current = element.rotation || 0;
          }
          emitTouchState('elementResizing', { active: true });
          console.log('Element resize/rotate mode activated');
          // Mark that a movement gesture is active
          window._recentMobileMovementGesture = Date.now();
        } else {
          // Touches not both on selected element - canvas pinch/pan mode
          canvasPinchRef.current = true;
          isElementResizingRef.current = false;
          emitTouchState('pinchZooming', { active: true, zoom });
          console.log('Canvas pinch/pan mode activated');
          // Mark that a movement gesture is active
          window._recentMobileMovementGesture = Date.now();
        }
      } else {
        // No element selected or not in transform mode - canvas pinch/pan
        canvasPinchRef.current = true;
        isElementResizingRef.current = false;
        emitTouchState('pinchZooming', { active: true, zoom });
        // Mark that a movement gesture is active
        window._recentMobileMovementGesture = Date.now();
      }
    }
  }, [
    stageRef, getStagePosition, isPreviewMode, selectedId, selectedIds,
    currentTool, elements, getDistance, getCenter, getAngle, emitTouchState, zoom
  ]);

  // Handle touch move
  const handleTouchMove = useCallback((e) => {
    e.evt.preventDefault();
    
    const touches = Array.from(e.evt.touches);
    touchesRef.current = touches;

    if (touches.length === 1) {
      // Single touch movement
      const touch = touches[0];
      
      if (elementTouchRef.current) {
        // Element is being touched - single touch drag for items
        const stage = stageRef.current;
        if (!stage) return;
        
        const currentPos = getStagePosition(touch.clientX, touch.clientY);
        const deltaX = currentPos.x - elementTouchRef.current.startPos.x;
        const deltaY = currentPos.y - elementTouchRef.current.startPos.y;
        
        // Only start dragging if moved enough distance
        if (Math.abs(deltaX) > 5 || Math.abs(deltaY) > 5) {
          const elementId = elementTouchRef.current.elementId;
          const element = elements.find(el => el.id === elementId);
          
          if (element && (currentTool === 'transform' || currentTool === 'move')) {
            const newX = element.x + deltaX;
            const newY = element.y + deltaY;
            
            // Update element position
            setElements(prev => prev.map(el => 
              el.id === elementId ? { ...el, x: newX, y: newY } : el
            ));
            
            if (designType === 'visiting-card') {
              const updateFn = prev => prev.map(el => 
                el.id === elementId ? { ...el, x: newX, y: newY } : el
              );
              if (currentSide === 'front') {
                setFrontElements(updateFn);
              } else {
                setBackElements(updateFn);
              }
            }
            
            elementTouchRef.current.startPos = currentPos;
          }
        }
      } else if (doubleTouchRef.current && doubleTouchRef.current.isReady && !isPreviewMode) {
        // Check if this is the start of double touch panning
        const deltaX = touch.clientX - doubleTouchRef.current.startPos.x;
        const deltaY = touch.clientY - doubleTouchRef.current.startPos.y;
        const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);
        
        // Only activate double touch panning if user has moved enough (5px threshold - reduced for better responsiveness)
        if (!doubleTouchRef.current.hasMoved && distance > 5) {
          isDoubleTouchPanningRef.current = true;
          doubleTouchRef.current.hasMoved = true;
          emitTouchState('doubleTouchPanning', { active: true });
          console.log('Double touch panning activated');
          
          // Mark that a movement gesture is active to prevent deselection
          window._recentMobileMovementGesture = Date.now();
        }
        
        // Perform canvas panning if active
        if (isDoubleTouchPanningRef.current) {
          const stage = stageRef.current;
          if (stage) {
            stage.x(doubleTouchRef.current.startStagePos.x + deltaX);
            stage.y(doubleTouchRef.current.startStagePos.y + deltaY);
            stage.batchDraw();
          }
        }
      }
    } else if (touches.length === 2) {
      // Two touches - pinch to zoom canvas or resize selected element
      const touch1 = touches[0];
      const touch2 = touches[1];
      
      const distance = getDistance(touch1, touch2);
      const center = getCenter(touch1, touch2);
      
      if (lastDistanceRef.current === 0) {
        lastDistanceRef.current = distance;
        return;
      }
      
      if (isElementResizingRef.current && selectedId && initialElementSizeRef.current) {
        // Element resize and rotate mode - pinch on selected item to resize/rotate
        const scale = distance / lastDistanceRef.current;
        const angle = getAngle(touch1, touch2);
        const angleDiff = angle - lastAngleRef.current;
        const element = elements.find(el => el.id === selectedId);

        if (element && scale > 0.1 && scale < 10) {
          const newScaleX = Math.max(0.1, Math.min(10, (element.scaleX || 1) * scale));
          const newScaleY = Math.max(0.1, Math.min(10, (element.scaleY || 1) * scale));
          const newRotation = (element.rotation || 0) + angleDiff;

          console.log('Resizing element:', {
            scale,
            angleDiff,
            newScaleX,
            newScaleY,
            newRotation
          });

          setElements(prev => prev.map(el =>
            el.id === selectedId ? { ...el, scaleX: newScaleX, scaleY: newScaleY, rotation: newRotation } : el
          ));

          if (designType === 'visiting-card') {
            const updateFn = prev => prev.map(el =>
              el.id === selectedId ? { ...el, scaleX: newScaleX, scaleY: newScaleY, rotation: newRotation } : el
            );
            if (currentSide === 'front') {
              setFrontElements(updateFn);
            } else {
              setBackElements(updateFn);
            }
          }

          // Update transformer
          if (transformerRef.current) {
            transformerRef.current.forceUpdate();
          }
        }

        lastAngleRef.current = angle;
      } else if (canvasPinchRef.current) {
        // Canvas pinch/pan mode - two fingers on canvas
        const scale = distance / lastDistanceRef.current;
        const stage = stageRef.current;

        if (stage && scale > 0.1 && scale < 10) {
          // Calculate center movement
          const centerDeltaX = center.x - lastCenterRef.current.x;
          const centerDeltaY = center.y - lastCenterRef.current.y;
          const centerMoved = Math.abs(centerDeltaX) > 1 || Math.abs(centerDeltaY) > 1;

          // Check if distance changed (zoom gesture)
          const distanceChangePercent = Math.abs(1 - scale);
          const isZooming = distanceChangePercent > 0.015; // Threshold for zoom detection

          // Determine active gesture (zoom or pan) - lock into one gesture
          if (!activeGestureRef.current) {
            // First movement - determine gesture based on what's more significant
            if (isZooming && distanceChangePercent > 0.03) {
              // Stronger zoom signal - lock into zoom
              activeGestureRef.current = 'zoom';
              console.log('Locked into ZOOM gesture');
            } else if (centerMoved && !isZooming) {
              // Movement without zoom - lock into pan
              activeGestureRef.current = 'pan';
              console.log('Locked into PAN gesture');
            }
          }

          // Execute only the locked gesture
          if (activeGestureRef.current === 'zoom' && isZooming) {
            // Pinch zoom - ignore panning
            const oldScale = stage.scaleX();
            const newScale = Math.max(0.1, Math.min(5, oldScale * scale));

            // Calculate new position to zoom towards center of pinch
            const mousePointTo = {
              x: (center.x - stage.x()) / oldScale,
              y: (center.y - stage.y()) / oldScale
            };

            const newPos = {
              x: center.x - mousePointTo.x * newScale,
              y: center.y - mousePointTo.y * newScale
            };

            stage.scale({ x: newScale, y: newScale });
            stage.position(newPos);
            setZoom(newScale);
            emitTouchState('pinchZooming', { active: true, zoom: newScale });

            console.log('Zooming:', { scale: newScale, distanceChange: distanceChangePercent });
          } else if (activeGestureRef.current === 'pan' && centerMoved) {
            // Pure panning - ignore zoom, distance changes
            const currentX = stage.x();
            const currentY = stage.y();

            stage.x(currentX + centerDeltaX);
            stage.y(currentY + centerDeltaY);
            emitTouchState('twoFingerPanning', { active: true });

            console.log('Panning:', { deltaX: centerDeltaX, deltaY: centerDeltaY });
          }

          stage.batchDraw();
        }
      }
      
      lastDistanceRef.current = distance;
      lastCenterRef.current = center;
    }
  }, [
    stageRef, getStagePosition, elements, setElements, setFrontElements, setBackElements,
    designType, currentSide, currentTool, selectedId, isPreviewMode, transformerRef,
    getDistance, getCenter, getAngle, setZoom, emitTouchState
  ]);

  // Handle touch end
  const handleTouchEnd = useCallback((e) => {
    e.evt.preventDefault();
    
    const touches = Array.from(e.evt.touches);
    touchesRef.current = touches;
    
    if (touches.length === 0) {
      // All touches ended
      const touchDuration = Date.now() - touchStartTimeRef.current;
      
      if (elementTouchRef.current && touchDuration < 300) {
        // Quick tap on element - select it
        const elementId = elementTouchRef.current.elementId;
        if (!selectedId || selectedId !== elementId) {
          // Select the element if not already selected
          const stage = stageRef.current;
          if (stage) {
            const element = stage.findOne(`#${elementId}`);
            if (element) {
              // Trigger selection
              element.fire('tap');
            }
          }
        }
      }
      
      // Update pan offset if canvas was panned (double touch or pinch)
      if (isDoubleTouchPanningRef.current || canvasPinchRef.current) {
        const stage = stageRef.current;
        if (stage) {
          setPanOffset({ x: stage.x(), y: stage.y() });
        }
        // Mark that a movement gesture just ended
        window._recentMobileMovementGesture = Date.now();
      }
      
      // Save to history if element was modified
      if (elementTouchRef.current || isElementResizingRef.current) {
        saveToHistory();
      }
      
      // Reset all touch references
      elementTouchRef.current = null;
      initialTouchRef.current = null;
      isElementResizingRef.current = false;
      initialElementSizeRef.current = null;
      initialElementRotationRef.current = 0;
      isDoubleTouchPanningRef.current = false;
      doubleTouchRef.current = null;
      canvasPinchRef.current = false;
      activeGestureRef.current = null; // Reset gesture lock
      lastDistanceRef.current = 0;
      lastCenterRef.current = { x: 0, y: 0 };
      lastAngleRef.current = 0;
      
      // Turn off all touch indicators
      emitTouchState('doubleTouchPanning', { active: false });
      emitTouchState('doubleTouchReady', { active: false });
      emitTouchState('pinchZooming', { active: false });
      emitTouchState('twoFingerPanning', { active: false });
      emitTouchState('elementResizing', { active: false });
      
      // Don't reset tap count immediately to allow for double tap detection
      setTimeout(() => {
        tapCountRef.current = 0;
      }, 300);
      
    } else if (touches.length === 1) {
      // One touch remaining - reset multi-touch state
      isElementResizingRef.current = false;
      initialElementSizeRef.current = null;
      initialElementRotationRef.current = 0;
      canvasPinchRef.current = false;
      activeGestureRef.current = null; // Reset gesture lock
      lastDistanceRef.current = 0;
      lastAngleRef.current = 0;
      
      // Continue with single touch if in double touch panning mode
      if (isDoubleTouchPanningRef.current && doubleTouchRef.current) {
        const touch = touches[0];
        doubleTouchRef.current.startPos = { x: touch.clientX, y: touch.clientY };
        const stage = stageRef.current;
        if (stage) {
          doubleTouchRef.current.startStagePos = { x: stage.x(), y: stage.y() };
        }
      } else if (doubleTouchRef.current && doubleTouchRef.current.isReady && !doubleTouchRef.current.hasMoved) {
        // If double touch was ready but never moved, reset it
        doubleTouchRef.current = null;
      }
    }
  }, [
    stageRef, selectedId, setPanOffset, saveToHistory, emitTouchState
  ]);

  return {
    handleTouchStart,
    handleTouchMove,
    handleTouchEnd
  };
};

export default useMobileTouchHandlers;