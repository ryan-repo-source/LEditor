import { useState, useCallback, useEffect } from 'react';
import { renderElement } from '../CanvasElements';

/**
 * Professional useCanvasOperations Hook
 * - Improved event handling
 * - Better performance with memoization
 * - Layer management
 * - Pan and zoom functionality
 */
export const useCanvasOperations = ({
  elements,
  setElements,
  selectedId,
  setSelectedId,
  currentTool,
  canvasSize,
  handleTransform,
  saveToHistory,
  isPreviewMode,
  designType,
  currentSide,
  stageRef,
  transformerRef
}) => {
  // Pan and zoom state
  const [isPanning, setIsPanning] = useState(false);
  const [lastPanPoint, setLastPanPoint] = useState({ x: 0, y: 0 });
  const [panOffset, setPanOffset] = useState({ x: 0, y: 0 });

  // Layer management
  const [layerVisibility, setLayerVisibility] = useState({});
  const [layerLock, setLayerLock] = useState({});

  // Update transformer when selection changes
  useEffect(() => {
    if (!transformerRef?.current || !stageRef?.current || currentTool !== 'transform') {
      if (transformerRef?.current) {
        transformerRef.current.nodes([]);
        const layer = transformerRef.current.getLayer();
        if (layer) layer.batchDraw();
      }
      return;
    }

    try {
      if (selectedId) {
        const selectedNode = stageRef.current.findOne(`#${selectedId}`);
        if (selectedNode && !selectedNode.attrs.locked) {
          transformerRef.current.nodes([selectedNode]);
        } else {
          transformerRef.current.nodes([]);
        }
      } else {
        transformerRef.current.nodes([]);
      }

      const layer = transformerRef.current.getLayer();
      if (layer) layer.batchDraw();
    } catch (error) {
      console.warn('Transformer update error:', error);
      transformerRef.current.nodes([]);
    }
  }, [selectedId, elements, currentTool, transformerRef, stageRef]);

  // Handle mouse down
  const handleMouseDown = useCallback((e) => {
    // Don't interfere with pen and draw tools
    if (currentTool === 'pen' || currentTool === 'draw') {
      return;
    }

    // Handle panning (middle mouse or Ctrl+click)
    if (e.evt.button === 1 || (e.evt.button === 0 && e.evt.ctrlKey)) {
      setIsPanning(true);
      setLastPanPoint({ x: e.evt.clientX, y: e.evt.clientY });
      e.evt.preventDefault();
      return;
    }

    // Handle element selection
    const clickedOnEmpty = e.target === e.target.getStage();
    if (clickedOnEmpty) {
      setSelectedId(null);
      return;
    }

    const clickedElement = e.target;
    if (clickedElement && clickedElement.attrs && clickedElement.attrs.id) {
      const elementId = clickedElement.attrs.id;
      
      // Check if element is locked
      if (layerLock[elementId]) {
        return;
      }

      if (currentTool === 'transform' || currentTool === 'move') {
        setSelectedId(elementId);
      }
    }
  }, [currentTool, layerLock, setSelectedId]);

  // Handle mouse move
  const handleMouseMove = useCallback((e) => {
    // Don't interfere with pen and draw tools
    if (currentTool === 'pen' || currentTool === 'draw') {
      return;
    }

    // Handle panning
    if (isPanning) {
      const deltaX = e.evt.clientX - lastPanPoint.x;
      const deltaY = e.evt.clientY - lastPanPoint.y;
      
      setPanOffset(prev => ({
        x: prev.x + deltaX,
        y: prev.y + deltaY
      }));
      
      setLastPanPoint({ x: e.evt.clientX, y: e.evt.clientY });
      return;
    }
  }, [currentTool, isPanning, lastPanPoint]);

  // Handle mouse up
  const handleMouseUp = useCallback(() => {
    if (currentTool === 'pen' || currentTool === 'draw') {
      return;
    }

    setIsPanning(false);
  }, [currentTool]);

  // Handle wheel (zoom)
  const handleWheel = useCallback((e) => {
    if (e.evt.ctrlKey) {
      e.evt.preventDefault();
      // Zoom is handled in parent component
    }
  }, []);

  // Handle drag end
  const handleDragEnd = useCallback((e, id) => {
    if (layerLock[id]) return;

    handleTransform(id, {
      x: e.target.x(),
      y: e.target.y()
    });
    saveToHistory();
  }, [layerLock, handleTransform, saveToHistory]);

  // Handle transform end
  const handleTransformEnd = useCallback((e, id) => {
    if (layerLock[id]) return;

    const node = e.target;
    const element = elements.find((el) => el.id === id);
    if (!element) return;

    const kScaleX = node.scaleX();
    const kScaleY = node.scaleY();
    const kRotation = node.rotation();
    const kPos = { x: node.x(), y: node.y() };

    const newAttrs = { ...kPos, rotation: kRotation };

    // For groups, keep the scale
    if (element.type === 'group') {
      newAttrs.scaleX = kScaleX;
      newAttrs.scaleY = kScaleY;
      handleTransform(id, newAttrs);
      saveToHistory();
      return;
    }

    // Reset scale and apply to dimensions
    node.scaleX(1);
    node.scaleY(1);

    if (element.type === 'rect' || element.type === 'image') {
      newAttrs.width = Math.max(5, (element.width || 100) * Math.abs(kScaleX));
      newAttrs.height = Math.max(5, (element.height || 100) * Math.abs(kScaleY));
    } else if (element.type === 'circle') {
      const s = Math.max(Math.abs(kScaleX), Math.abs(kScaleY));
      newAttrs.radius = Math.max(5, (element.radius || 50) * s);
    } else if (element.type === 'text') {
      const s = Math.max(Math.abs(kScaleX), Math.abs(kScaleY));
      newAttrs.fontSize = Math.max(8, (element.fontSize || 12) * s);
    } else if (element.type === 'star') {
      const s = Math.max(Math.abs(kScaleX), Math.abs(kScaleY));
      newAttrs.innerRadius = Math.max(5, (element.innerRadius || 30) * s);
      newAttrs.outerRadius = Math.max(10, (element.outerRadius || 50) * s);
    } else if (element.type === 'triangle' || element.type === 'polygon') {
      const s = Math.max(Math.abs(kScaleX), Math.abs(kScaleY));
      newAttrs.radius = Math.max(5, (element.radius || 50) * s);
    } else if (element.type === 'line' || element.type === 'arrow') {
      const pts = element.points || [0, 0, 100, 0];
      newAttrs.points = [
        pts[0] * kScaleX, pts[1] * kScaleY,
        pts[2] * kScaleX, pts[3] * kScaleY,
      ];

      if (element.type === 'arrow') {
        const s = Math.max(Math.abs(kScaleX), Math.abs(kScaleY));
        newAttrs.pointerLength = Math.max(5, (element.pointerLength || 10) * s);
        newAttrs.pointerWidth = Math.max(5, (element.pointerWidth || 10) * s);
      }
    } else if (element.type === 'path') {
      // For paths, preserve scale
      newAttrs.scaleX = kScaleX;
      newAttrs.scaleY = kScaleY;
      node.scaleX(kScaleX);
      node.scaleY(kScaleY);
    }

    handleTransform(id, newAttrs);
    saveToHistory();
  }, [elements, layerLock, handleTransform, saveToHistory]);

  // Layer management functions
  const toggleLayerVisibility = useCallback((id) => {
    const currentVisibility = layerVisibility[id] !== false;
    setLayerVisibility((prev) => ({ ...prev, [id]: !currentVisibility }));
    handleTransform(id, { visible: !currentVisibility });
    saveToHistory();
  }, [layerVisibility, handleTransform, saveToHistory]);

  const toggleLayerLock = useCallback((id) => {
    setLayerLock((prev) => ({ ...prev, [id]: !prev[id] }));
    
    // If locking and element is selected, deselect it
    if (!layerLock[id] && selectedId === id) {
      setSelectedId(null);
    }
  }, [layerLock, selectedId, setSelectedId]);

  const moveLayerUp = useCallback((id) => {
    const index = elements.findIndex(el => el.id === id);
    if (index < elements.length - 1) {
      const newElements = [...elements];
      [newElements[index], newElements[index + 1]] = [newElements[index + 1], newElements[index]];
      setElements(newElements);
      saveToHistory();
    }
  }, [elements, setElements, saveToHistory]);

  const moveLayerDown = useCallback((id) => {
    const index = elements.findIndex(el => el.id === id);
    if (index > 0) {
      const newElements = [...elements];
      [newElements[index], newElements[index - 1]] = [newElements[index - 1], newElements[index]];
      setElements(newElements);
      saveToHistory();
    }
  }, [elements, setElements, saveToHistory]);

  const bringToFront = useCallback((id) => {
    const index = elements.findIndex(el => el.id === id);
    if (index !== -1 && index < elements.length - 1) {
      const newElements = [...elements];
      const [element] = newElements.splice(index, 1);
      newElements.push(element);
      setElements(newElements);
      saveToHistory();
    }
  }, [elements, setElements, saveToHistory]);

  const sendToBack = useCallback((id) => {
    const index = elements.findIndex(el => el.id === id);
    if (index > 0) {
      const newElements = [...elements];
      const [element] = newElements.splice(index, 1);
      newElements.unshift(element);
      setElements(newElements);
      saveToHistory();
    }
  }, [elements, setElements, saveToHistory]);

  // Render element with proper props and interaction
  const renderElementWithProps = useCallback((element) => {
    const isVisible = layerVisibility[element.id] !== false && element.visible !== false;
    const isLocked = layerLock[element.id] || element.locked;

    if (!isVisible) return null;

    // Determine interaction capabilities based on tool and lock state
    const canSelect = !isPreviewMode && !isLocked && (currentTool === 'transform' || currentTool === 'move');
    const canDrag = !isPreviewMode && !isLocked && currentTool === 'move';
    const canTransform = !isPreviewMode && !isLocked && currentTool === 'transform';

    const commonProps = {
      id: element.id,
      x: element.x || 0,
      y: element.y || 0,
      rotation: element.rotation || 0,
      scaleX: element.scaleX || 1,
      scaleY: element.scaleY || 1,
      draggable: canDrag || canTransform,
      onClick: () => {
        if (canSelect) {
          setSelectedId(element.id);
        }
      },
      onTap: () => {
        if (canSelect) {
          setSelectedId(element.id);
        }
      },
      onDragEnd: (e) => {
        if (canDrag || canTransform) {
          handleDragEnd(e, element.id);
        }
      },
      onTransformEnd: (e) => {
        if (canTransform) {
          handleTransformEnd(e, element.id);
        }
      },
      listening: canSelect,
      opacity: isLocked ? 0.5 : (element.opacity || 1),
      // Add visual feedback for locked elements
      shadowColor: isLocked ? '#ef4444' : undefined,
      shadowBlur: isLocked ? 5 : 0,
      shadowOpacity: isLocked ? 0.3 : 0
    };

    try {
      return renderElement(element, commonProps, element.id);
    } catch (error) {
      console.error('Error rendering element:', element.id, error);
      return null;
    }
  }, [
    layerVisibility,
    layerLock,
    isPreviewMode,
    currentTool,
    setSelectedId,
    handleDragEnd,
    handleTransformEnd
  ]);

  // Alignment helpers
  const alignElements = useCallback((alignment) => {
    if (!selectedId) return;

    const element = elements.find(el => el.id === selectedId);
    if (!element) return;

    const newAttrs = {};

    switch (alignment) {
      case 'left':
        newAttrs.x = 0;
        break;
      case 'center-h':
        newAttrs.x = (canvasSize.width - (element.width || 100)) / 2;
        break;
      case 'right':
        newAttrs.x = canvasSize.width - (element.width || 100);
        break;
      case 'top':
        newAttrs.y = 0;
        break;
      case 'center-v':
        newAttrs.y = (canvasSize.height - (element.height || 100)) / 2;
        break;
      case 'bottom':
        newAttrs.y = canvasSize.height - (element.height || 100);
        break;
    }

    handleTransform(selectedId, newAttrs);
    saveToHistory();
  }, [selectedId, elements, canvasSize, handleTransform, saveToHistory]);

  return {
    // Event handlers
    handleMouseDown,
    handleMouseMove,
    handleMouseUp,
    handleWheel,
    handleDragEnd,
    handleTransformEnd,
    
    // Rendering
    renderElementWithProps,
    
    // Pan and zoom
    isPanning,
    panOffset,
    setPanOffset,
    
    // Layer management
    layerVisibility,
    setLayerVisibility,
    layerLock,
    setLayerLock,
    toggleLayerVisibility,
    toggleLayerLock,
    moveLayerUp,
    moveLayerDown,
    bringToFront,
    sendToBack,
    
    // Alignment
    alignElements
  };
};