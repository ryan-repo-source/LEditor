// src/components/DesignEditor/hooks/useDesignEditorActions.js
import { useCallback, useRef } from 'react';
import apiService from '../../../services/api';
import { optimizeImage } from '../../../utils/imageOptimizer';
import { throttle } from '../../../utils/performanceUtils';
import { useAlert } from './useAlert';

// Debounce utility function
function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

export const useDesignEditorActions = (state, helpers) => {
  const { showSuccess, showError, showWarning, showConfirm } = helpers || {};
  const {
    elements, setElements,
    selectedId, setSelectedId,
    selectedIds, setSelectedIds,
    canvasSize,
    designType,
    currentSide, setCurrentSide,
    frontElements, setFrontElements,
    backElements, setBackElements,
    backgroundImage, setBackgroundImage,
    backgroundOpacity, setBackgroundOpacity,
    frontBackground, setFrontBackground,
    backBackground, setBackBackground,
    frontBackgroundOpacity, setFrontBackgroundOpacity,
    backBackgroundOpacity, setBackBackgroundOpacity,
    history, setHistory,
    historyIndex, setHistoryIndex,
    layerVisibility, setLayerVisibility,
    layerLock, setLayerLock,
    setCurrentTool,
    setIsPenToolActive,
    setIsDrawToolActive,
    setSelectedGalleryCategory,
    galleryImages,
    galleryVisibleCount, setGalleryVisibleCount,
    galleryGridRef,
    setZoom,
    setPanOffset,
    setIsPanning,
    setLastPanPoint,
    setCurrentPath,
    isPenToolActive,
    currentPath,
    stageRef,
    transformerRef,
    productMaskImage,
    product,
    currentTemplateId, setCurrentTemplateId,
    setProductMaskImage,
    setCanvasSize,
    templates, setTemplates,
    filteredTemplates, setFilteredTemplates,
    selectedCategory,
    setEditingPath,
    backgroundColor, setBackgroundColor,
    isTemplateLoading, setIsTemplateLoading
  } = state;

  // Gallery categories
  const galleryCategories = [
    'Nature', 'Abstract', 'Business', 'People',
    'Backgrounds', 'Textures', 'Patterns', 'Icons',
    'Photography', 'Illustrations', 'Graphics', 'Logos'
  ];

  // Tool switching functions
  const setTransformTool = useCallback(() => {
    setCurrentTool('transform');
    setIsPenToolActive(false);
    setIsDrawToolActive(false);
  }, [setCurrentTool, setIsPenToolActive, setIsDrawToolActive]);

  const setMoveTool = useCallback(() => {
    setCurrentTool('move');
    setIsPenToolActive(false);
    setIsDrawToolActive(false);
  }, [setCurrentTool, setIsPenToolActive, setIsDrawToolActive]);

  const setPenTool = useCallback(() => {
    setCurrentTool('pen');
    setIsPenToolActive(true);
    setIsDrawToolActive(false);
    setSelectedId(null);
    setEditingPath(null);
  }, [setCurrentTool, setIsPenToolActive, setIsDrawToolActive, setSelectedId, setEditingPath]);

  const setDrawTool = useCallback(() => {
    setCurrentTool('draw');
    setIsDrawToolActive(true);
    setIsPenToolActive(false);
    setSelectedId(null);
    setEditingPath(null);
  }, [setCurrentTool, setIsDrawToolActive, setIsPenToolActive, setSelectedId, setEditingPath]);

  // Begin edit path
  const beginEditPath = useCallback((id) => {
    const el = elements.find(e => e.id === id);
    if (!el || el.type !== 'path') return;

    setElements(prev => prev.map(element =>
      element.id === id ? { ...element, isEditing: true } : { ...element, isEditing: false }
    ));

    if (designType === 'visiting-card') {
      if (currentSide === 'front') {
        setFrontElements(prev => prev.map(element =>
          element.id === id ? { ...element, isEditing: true } : { ...element, isEditing: false }
        ));
      } else {
        setBackElements(prev => prev.map(element =>
          element.id === id ? { ...element, isEditing: true } : { ...element, isEditing: false }
        ));
      }
    }

    setEditingPath(el);
    setSelectedId(id);
  }, [elements, designType, currentSide, setElements, setFrontElements, setBackElements, setEditingPath, setSelectedId]);

  // Switch sides for visiting card
  const switchSide = useCallback((side) => {
    if (designType !== 'visiting-card') return;
    if (side === currentSide) return;
    // Save current side state
    if (currentSide === 'front') {
      setFrontElements([...elements]);
      setFrontBackground(backgroundImage);
      setFrontBackgroundOpacity(backgroundOpacity);
    } else {
      setBackElements([...elements]);
      setBackBackground(backgroundImage);
      setBackBackgroundOpacity(backgroundOpacity);
    }

    // Load new side state
    if (side === 'front') {
      setElements([...frontElements]);
      setBackgroundImage(frontBackground || null);
      setBackgroundOpacity(frontBackgroundOpacity ?? 1);
    } else {
      setElements([...backElements]);
      setBackgroundImage(backBackground || null);
      setBackgroundOpacity(backBackgroundOpacity ?? 1);
    }

    setCurrentSide(side);
    setSelectedId(null);
    setSelectedIds([]);
  }, [currentSide, elements, backgroundImage, backgroundOpacity, frontElements, backElements, frontBackground, backBackground, frontBackgroundOpacity, backBackgroundOpacity, designType, setFrontElements, setFrontBackground, setFrontBackgroundOpacity, setBackElements, setBackBackground, setBackBackgroundOpacity, setCurrentSide, setElements, setBackgroundImage, setBackgroundOpacity, setSelectedId, setSelectedIds]);

  // Save to history
  const saveToHistory = useCallback(() => {
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push(JSON.stringify(elements));
    setHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
  }, [elements, history, historyIndex, setHistory, setHistoryIndex]);

  // Undo/Redo
  const undo = useCallback(() => {
    if (historyIndex > 0) {
      const prevState = JSON.parse(history[historyIndex - 1]);
      setElements(prevState);
      setHistoryIndex(historyIndex - 1);
      setSelectedId(null);
    }
  }, [history, historyIndex, setElements, setHistoryIndex, setSelectedId]);

  const redo = useCallback(() => {
    if (historyIndex < history.length - 1) {
      const nextState = JSON.parse(history[historyIndex + 1]);
      setElements(nextState);
      setHistoryIndex(historyIndex + 1);
      setSelectedId(null);
    }
  }, [history, historyIndex, setElements, setHistoryIndex, setSelectedId]);

  // Get default props for elements
  const getDefaultProps = (type) => {
    switch (type) {
      case 'rect':
      case 'rectangle':
        return { width: 100, height: 100, fill: '#3b82f6', cornerRadius: 0, stroke: '#000000', strokeWidth: 0 };
      case 'circle':
        return { radius: 50, fill: '#10b981', stroke: '#000000', strokeWidth: 0 };
      case 'text':
        return { text: 'Text', fontSize: 24, fill: '#1f2937', fontFamily: 'Arial', fontStyle: 'normal', textDecoration: '', stroke: '#000000', strokeWidth: 0 };
      case 'line':
        return { points: [0, 0, 100, 0], stroke: '#ef4444', strokeWidth: 3, lineCap: 'round' };
      case 'arrow':
        return { points: [0, 0, 100, 0], stroke: '#ef4444', strokeWidth: 3, lineCap: 'round', pointerLength: 10, pointerWidth: 10 };
      case 'star':
        return { numPoints: 5, innerRadius: 30, outerRadius: 50, fill: '#f59e0b', stroke: '#000000', strokeWidth: 0 };
      case 'triangle':
        return { sides: 3, radius: 50, fill: '#8b5cf6', stroke: '#000000', strokeWidth: 0 };
      case 'pentagon':
        return { sides: 5, radius: 50, fill: '#ec4899', stroke: '#000000', strokeWidth: 0 };
      case 'hexagon':
      case 'polygon':
        return { sides: 6, radius: 50, fill: '#06b6d4', stroke: '#000000', strokeWidth: 0 };
      default:
        return {};
    }
  };

  // Generate unique name for element
  const generateUniqueName = useCallback((type, existingElements) => {
    const baseName = type.charAt(0).toUpperCase() + type.slice(1);
    const existingNames = existingElements.map(el => el.name).filter(Boolean);
    
    let counter = 1;
    let name = `${baseName} ${counter}`;
    
    while (existingNames.includes(name)) {
      counter++;
      name = `${baseName} ${counter}`;
    }
    
    return name;
  }, []);

  // Add element
  const addElement = useCallback((type) => {
    // Normalize type names to match renderer expectations
    let normalizedType = type;
    if (type === 'rectangle') normalizedType = 'rect';
    if (type === 'hexagon') normalizedType = 'polygon';
    if (type === 'pentagon') normalizedType = 'polygon';

    const newElement = {
      id: Date.now().toString() + Math.random(),
      type: normalizedType,
      name: generateUniqueName(type, elements),
      x: canvasSize.width / 2 - 50,
      y: canvasSize.height / 2 - 50,
      visible: true,
      ...getDefaultProps(type)
    };

    setElements(prev => [...prev, newElement]);

    if (designType === 'visiting-card') {
      if (currentSide === 'front') {
        setFrontElements(prev => [...prev, newElement]);
      } else {
        setBackElements(prev => [...prev, newElement]);
      }
    }

    setCurrentTool('transform');
    setIsPenToolActive(false);
    setSelectedId(newElement.id);
    saveToHistory();
  }, [canvasSize, saveToHistory, designType, currentSide, elements, generateUniqueName, setElements, setFrontElements, setBackElements, setCurrentTool, setIsPenToolActive, setSelectedId]);

  // Handle element transformation
  const handleTransform = useCallback((id, newAttrs) => {
    setElements(prev => {
      const updated = prev.map(el =>
        el.id === id ? { ...el, ...newAttrs } : el
      );
      return updated;
    });

    if (designType === 'visiting-card') {
      if (currentSide === 'front') {
        setFrontElements(prev => {
          const updated = prev.map(el =>
            el.id === id ? { ...el, ...newAttrs } : el
          );
          return updated;
        });
      } else {
        setBackElements(prev => {
          const updated = prev.map(el =>
            el.id === id ? { ...el, ...newAttrs } : el
          );
          return updated;
        });
      }
    }
  }, [designType, currentSide, setElements, setFrontElements, setBackElements]);

  // Handle drag end
  const handleDragEnd = useCallback((e, id) => {
    const element = elements.find(el => el.id === id);
    const updates = {
      x: e.target.x(),
      y: e.target.y()
    };

    handleTransform(id, updates);

    if (designType === 'visiting-card') {
      if (currentSide === 'front') {
        setFrontElements(prev => prev.map(el => el.id === id ? { ...el, ...updates } : el));
      } else {
        setBackElements(prev => prev.map(el => el.id === id ? { ...el, ...updates } : el));
      }
    }

    saveToHistory();
  }, [elements, handleTransform, saveToHistory, designType, currentSide, setFrontElements, setBackElements]);

  // Multi-selection transform handler
  const handleMultiTransformEnd = useCallback(() => {
    if (!transformerRef.current) return;
    
    const nodes = transformerRef.current.nodes();
    nodes.forEach(node => {
      const id = node.id();
      const attrs = {
        x: node.x(),
        y: node.y(),
        scaleX: node.scaleX(),
        scaleY: node.scaleY(),
        rotation: node.rotation()
      };
      
      // Reset node transform
      node.scaleX(1);
      node.scaleY(1);
      node.rotation(0);
      
      handleTransform(id, attrs);
    });
    
    saveToHistory();
  }, [transformerRef, handleTransform, saveToHistory]);

  // Handle transform end (resize, rotate) - Complete function from original
  const handleTransformEnd = useCallback((e, id) => {
    const node = e.target;
    const kScaleX = node.scaleX();
    const kScaleY = node.scaleY();
    const kRotationDeg = node.rotation();
    const kRotationRad = (kRotationDeg * Math.PI) / 180;
    const kPos = { x: node.x(), y: node.y() };

    const element = elements.find((el) => el.id === id);
    if (!element) return;

    const newAttrs = { ...kPos, rotation: kRotationDeg };

    if (element.type === 'path') {
      let sx = kScaleX;
      let sy = kScaleY;

      if (e.evt?.shiftKey) {
        const uni = Math.max(Math.abs(sx), Math.abs(sy)) || 1;
        sx = Math.sign(sx || 1) * uni;
        sy = Math.sign(sy || 1) * uni;
      }

      const MIN_S = 0.02;
      if (Math.abs(sx) < MIN_S) sx = Math.sign(sx || 1) * MIN_S;
      if (Math.abs(sy) < MIN_S) sy = Math.sign(sy || 1) * MIN_S;

      if (element.nodes && element.nodes.length > 0) {
        const cos = Math.cos(kRotationRad);
        const sin = Math.sin(kRotationRad);

        const transformedNodes = element.nodes.map((pt) => {
          const sxX = pt.x * sx;
          const syY = pt.y * sy;
          const rx = sxX * cos - syY * sin;
          const ry = sxX * sin + syY * cos;
          const out = { ...pt, x: rx, y: ry };

          if (pt.handleIn) {
            const hiSxX = pt.handleIn.x * sx;
            const hiSyY = pt.handleIn.y * sy;
            out.handleIn = {
              x: hiSxX * cos - hiSyY * sin,
              y: hiSxX * sin + hiSyY * cos,
            };
          }
          if (pt.handleOut) {
            const hoSxX = pt.handleOut.x * sx;
            const hoSyY = pt.handleOut.y * sy;
            out.handleOut = {
              x: hoSxX * cos - hoSyY * sin,
              y: hoSxX * sin + hoSyY * cos,
            };
          }

          return out;
        });

        const toSvgPath = (points, closed) => {
          if (!points || points.length === 0) return '';
          const first = points[0];
          let d = `M ${first.x} ${first.y}`;
          for (let i = 1; i < points.length; i++) {
            const prev = points[i - 1];
            const curr = points[i];
            const c1 = prev.handleOut ? prev.handleOut : { x: prev.x, y: prev.y };
            const c2 = curr.handleIn ? curr.handleIn : { x: curr.x, y: curr.y };
            d += ` C ${c1.x} ${c1.y}, ${c2.x} ${c2.y}, ${curr.x} ${curr.y}`;
          }
          if (closed && points.length > 1) {
            const last = points[points.length - 1];
            const c1 = last.handleOut ? last.handleOut : { x: last.x, y: last.y };
            const c2 = first.handleIn ? first.handleIn : { x: first.x, y: first.y };
            d += ` C ${c1.x} ${c1.y}, ${c2.x} ${c2.y}, ${first.x} ${first.y} Z`;
          }
          return d;
        };

        newAttrs.nodes = transformedNodes;
        newAttrs.svgPath = toSvgPath(transformedNodes, element.closed);
        node.scaleX(1);
        node.scaleY(1);
        node.rotation(0);
        newAttrs.scaleX = 1;
        newAttrs.scaleY = 1;
      } else {
        newAttrs.scaleX = sx;
        newAttrs.scaleY = sy;
      }
    } else {
      node.scaleX(1);
      node.scaleY(1);

      if (element.type === 'rect' || element.type === 'image') {
        newAttrs.width = Math.max(5, node.width() * kScaleX);
        newAttrs.height = Math.max(5, node.height() * kScaleY);
      } else if (element.type === 'circle') {
        const s = Math.max(Math.abs(kScaleX), Math.abs(kScaleY));
        newAttrs.radius = Math.max(5, (element.radius || 0) * s);
      } else if (element.type === 'text') {
        const s = Math.max(Math.abs(kScaleX), Math.abs(kScaleY));
        newAttrs.fontSize = Math.max(8, (element.fontSize || 12) * s);
      } else if (element.type === 'star') {
        const s = Math.max(Math.abs(kScaleX), Math.abs(kScaleY));
        newAttrs.innerRadius = Math.max(5, (element.innerRadius || 0) * s);
        newAttrs.outerRadius = Math.max(10, (element.outerRadius || 0) * s);
      } else if (element.type === 'triangle') {
        const s = Math.max(Math.abs(kScaleX), Math.abs(kScaleY));
        const r = Math.max(5, (element.radius || 0) * s);
        newAttrs.radius = r;
        newAttrs.width = r * Math.sqrt(3);
        newAttrs.height = r * 1.5;
      } else if (element.type === 'polygon') {
        const s = Math.max(Math.abs(kScaleX), Math.abs(kScaleY));
        newAttrs.radius = Math.max(5, (element.radius || 0) * s);
      } else if (element.type === 'line') {
        const pts = element.points || [];
        const scaled = [];
        for (let i = 0; i < pts.length; i += 2) {
          const px = pts[i];
          const py = pts[i + 1];
          scaled.push(px * kScaleX, py * kScaleY);
        }
        newAttrs.points = scaled;
      } else if (element.type === 'arrow') {
        const pts = element.points || [0, 0, 100, 0];
        newAttrs.points = [
          pts[0] * kScaleX, pts[1] * kScaleY,
          pts[2] * kScaleX, pts[3] * kScaleY,
        ];
        const s = Math.max(Math.abs(kScaleX), Math.abs(kScaleY));
        newAttrs.pointerLength = Math.max(5, (element.pointerLength || 10) * s);
        newAttrs.pointerWidth = Math.max(5, (element.pointerWidth || 10) * s);
      } else if (element.type === 'group') {
        // For groups, store the scale and rotation at group level
        // Don't reset the node scales - let Konva handle it
        newAttrs.scaleX = kScaleX;
        newAttrs.scaleY = kScaleY;
        // Don't reset node scales for groups
        node.scaleX(kScaleX);
        node.scaleY(kScaleY);
      } else {
        // Default case for other types - just store scale
        newAttrs.scaleX = kScaleX;
        newAttrs.scaleY = kScaleY;
      }
    }

    handleTransform(id, newAttrs);
    saveToHistory();
  }, [elements, handleTransform, saveToHistory]);

  // Delete selected elements (single or multiple)
  const deleteSelected = useCallback(() => {
    if (!selectedId && selectedIds.length === 0) return;

    const idsToDelete = selectedIds.length > 0 ? selectedIds : [selectedId];
    
    setElements((prev) => prev.filter((el) => !idsToDelete.includes(el.id)));

    if (designType === 'visiting-card') {
      if (currentSide === 'front') {
        setFrontElements((prev) => prev.filter((el) => !idsToDelete.includes(el.id)));
      } else {
        setBackElements((prev) => prev.filter((el) => !idsToDelete.includes(el.id)));
      }
    }

    setSelectedId(null);
    setSelectedIds([]);
    saveToHistory();
  }, [selectedId, selectedIds, saveToHistory, designType, currentSide, setElements, setFrontElements, setBackElements, setSelectedId, setSelectedIds]);

  // Duplicate selected elements (single or multiple)
  const duplicateSelected = useCallback(() => {
    if (!selectedId && selectedIds.length === 0) return;

    const elementsToDuplicate = selectedIds.length > 0 
      ? elements.filter(el => selectedIds.includes(el.id))
      : elements.filter(el => el.id === selectedId);
    
    if (elementsToDuplicate.length === 0) return;

    const newElements = elementsToDuplicate.map(element => ({
      ...element,
      id: Date.now().toString() + Math.random(),
      x: element.x + 20,
      y: element.y + 20
    }));

    setElements(prev => [...prev, ...newElements]);
    
    if (designType === 'visiting-card') {
      if (currentSide === 'front') {
        setFrontElements(prev => [...prev, ...newElements]);
      } else {
        setBackElements(prev => [...prev, ...newElements]);
      }
    }

    // Select the duplicated elements
    if (newElements.length === 1) {
      setSelectedId(newElements[0].id);
      setSelectedIds([]);
    } else {
      setSelectedId(null);
      setSelectedIds(newElements.map(el => el.id));
    }
    
    saveToHistory();
  }, [selectedId, selectedIds, elements, setElements, setSelectedId, setSelectedIds, saveToHistory, designType, currentSide, setFrontElements, setBackElements]);

  // Zoom functions
  const zoomIn = useCallback(() => {
    const stage = stageRef.current;
    if (!stage) return;
    
    const oldScale = stage.scaleX();
    const newScale = Math.min(oldScale * 1.2, 5);
    
    setZoom(newScale);
  }, [setZoom, stageRef]);

  const zoomOut = useCallback(() => {
    const stage = stageRef.current;
    if (!stage) return;
    
    const oldScale = stage.scaleX();
    const newScale = Math.max(oldScale / 1.2, 0.1);
    
    setZoom(newScale);
  }, [setZoom, stageRef]);

  const resetZoom = useCallback(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const containerWidth = stage.width();
    const containerHeight = stage.height();

    // Detect if mobile (viewport width <= 768px)
    const isMobile = window.innerWidth <= 768;

    if (isMobile) {
      // Mobile: Auto-fit canvas to viewport with padding (same as initial state)
      const padding = 40;
      const scaleX = (containerWidth - padding) / canvasSize.width;
      const scaleY = (containerHeight - padding) / canvasSize.height;
      const autoScale = Math.min(scaleX, scaleY, 1); // Don't zoom in beyond 100%

      // Position canvas: centered horizontally, at top with padding vertically
      const scaledWidth = canvasSize.width * autoScale;
      const scaledHeight = canvasSize.height * autoScale;
      const centerX = (containerWidth - scaledWidth) / 2;
      const topPadding = 20; // Small padding from top
      const posY = topPadding;

      setZoom(autoScale);
      stage.scale({ x: autoScale, y: autoScale });
      stage.position({ x: centerX, y: posY });
      setPanOffset({ x: centerX, y: posY });
    } else {
      // Desktop: Reset to 100% zoom and center
      setZoom(1);

      const centerX = (containerWidth - canvasSize.width) / 2;
      const centerY = (containerHeight - canvasSize.height) / 2;

      stage.position({ x: centerX, y: centerY });
      setPanOffset({ x: centerX, y: centerY });
    }

    stage.batchDraw();
  }, [setZoom, setPanOffset, stageRef, canvasSize]);

  // Center canvas on initial load
  const centerCanvas = useCallback(() => {
    const stage = stageRef.current;
    if (!stage) return;
    
    // Center the canvas in the viewport
    const centerX = (stage.width() - canvasSize.width) / 2;
    const centerY = (stage.height() - canvasSize.height) / 2;
    
    setPanOffset({ x: centerX, y: centerY });
  }, [stageRef, canvasSize, setPanOffset]);

  // Pan functions with RAF optimization
  const rafIdRef = useRef(null);
  const lastPanPointRef = useRef({ x: 0, y: 0 });
  
  const handleMouseDown = useCallback((e) => {
    if (isPenToolActive) {
      const stage = e.target.getStage();
      if (!stage) return;
      const pos = stage.getPointerPosition();
      setCurrentPath({
        id: Date.now().toString(),
        type: 'path',
        points: [pos.x, pos.y],
        stroke: '#000000',
        strokeWidth: 2,
      });
      return;
    }
    
    if (state.isSpacePressed || e.evt.button === 1) {
      setIsPanning(true);
      lastPanPointRef.current = { x: e.evt.clientX, y: e.evt.clientY };
      setLastPanPoint({ x: e.evt.clientX, y: e.evt.clientY });
      e.evt.preventDefault();
    }
  }, [isPenToolActive, state.isSpacePressed, setCurrentPath, setIsPanning, setLastPanPoint]);

  const handleMouseMove = useCallback((e) => {
    if (isPenToolActive && currentPath) {
      const stage = e.target.getStage();
      if (!stage) return;
      const point = stage.getPointerPosition();
      const newPoints = currentPath.points.concat([point.x, point.y]);
      setCurrentPath({ ...currentPath, points: newPoints });
      return;
    }
    
    if (state.isPanning) {
      e.evt.preventDefault();
      
      const clientX = e.evt.clientX;
      const clientY = e.evt.clientY;
      
      // Cancel previous RAF if exists
      if (rafIdRef.current) {
        cancelAnimationFrame(rafIdRef.current);
      }
      
      // Use RAF for smooth panning
      rafIdRef.current = requestAnimationFrame(() => {
        const deltaX = clientX - lastPanPointRef.current.x;
        const deltaY = clientY - lastPanPointRef.current.y;
        
        const stage = stageRef.current;
        if (stage) {
          stage.x(stage.x() + deltaX);
          stage.y(stage.y() + deltaY);
        }
        
        lastPanPointRef.current = { x: clientX, y: clientY };
      });
    }
  }, [isPenToolActive, currentPath, state.isPanning, setCurrentPath, stageRef]);

  const handleMouseUp = useCallback(() => {
    // Cancel any pending RAF
    if (rafIdRef.current) {
      cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
    }
    
    if (isPenToolActive && currentPath) {
      setElements(prev => [...prev, currentPath]);
      setCurrentPath(null);
    }
    if (state.isPanning) {
      setIsPanning(false);
      // Update panOffset state only when panning ends
      const stage = stageRef.current;
      if (stage) {
        setPanOffset({ x: stage.x(), y: stage.y() });
      }
    }
  }, [isPenToolActive, currentPath, state.isPanning, setElements, setCurrentPath, setIsPanning, setPanOffset, stageRef]);

  const handleWheel = useCallback((e) => {
    if (e.evt.ctrlKey) {
      e.evt.preventDefault();
      
      const stage = stageRef.current;
      if (!stage) return;
      
      const oldScale = stage.scaleX();
      const delta = e.evt.deltaY > 0 ? 0.9 : 1.1;
      const newScale = Math.min(Math.max(oldScale * delta, 0.1), 5);
      
      setZoom(newScale);
    }
  }, [setZoom, stageRef]);

  // Gallery scroll handler
  const handleGalleryScroll = useCallback(() => {
    const el = galleryGridRef.current;
    if (!el) return;
    const threshold = 80;
    const total = galleryImages[state.selectedGalleryCategory]?.length || 0;
    if (el.scrollTop + el.clientHeight >= el.scrollHeight - threshold) {
      setGalleryVisibleCount((c) => (c < total ? Math.min(c + 20, total) : c));
    }
  }, [galleryImages, state.selectedGalleryCategory, galleryGridRef, setGalleryVisibleCount]);

  // Add gallery image to canvas
  const addGalleryImage = useCallback((imagePath) => {
    const newElement = {
      id: Date.now().toString() + Math.random(),
      type: 'image',
      name: generateUniqueName('image', elements),
      x: canvasSize.width / 2 - 90,
      y: canvasSize.height / 2 - 90,
      width: null,
      height: 180,
      src: imagePath,
      visible: true,
      opacity: 1,
      scaleX: 1,
      scaleY: 1,
      rotation: 0
    };

    setElements(prev => [...prev, newElement]);

    if (designType === 'visiting-card') {
      if (currentSide === 'front') {
        setFrontElements(prev => [...prev, newElement]);
      } else {
        setBackElements(prev => [...prev, newElement]);
      }
    }

    saveToHistory();
  }, [canvasSize, designType, currentSide, elements, generateUniqueName, setElements, setFrontElements, setBackElements, saveToHistory]);

  // Get element bounds helper (defined outside to avoid dependency issues)
  const getElementBounds = useCallback((el) => {
    // Try to get actual size from Konva node
    if (stageRef.current) {
      const node = stageRef.current.findOne(`#${el.id}`);
      if (node) {
        // For groups, calculate bounds from children
        if (el.type === 'group') {
          const children = node.getChildren();
          if (children.length === 0) {
            return {
              width: 0,
              height: 0,
              left: el.x,
              top: el.y,
              right: el.x,
              bottom: el.y,
              centerX: el.x,
              centerY: el.y,
              isCentered: false
            };
          }
          
          // Get bounds of all children relative to group
          let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
          
          children.forEach(child => {
            const childBox = child.getClientRect({ relativeTo: node });
            minX = Math.min(minX, childBox.x);
            minY = Math.min(minY, childBox.y);
            maxX = Math.max(maxX, childBox.x + childBox.width);
            maxY = Math.max(maxY, childBox.y + childBox.height);
          });
          
          const width = maxX - minX;
          const height = maxY - minY;
          const left = el.x + minX;
          const top = el.y + minY;
          
          return {
            width,
            height,
            left,
            top,
            right: left + width,
            bottom: top + height,
            centerX: left + width / 2,
            centerY: top + height / 2,
            isCentered: false
          };
        }
        
        // For other elements, get size from node
        const width = node.width() * (node.scaleX?.() || 1);
        const height = node.height() * (node.scaleY?.() || 1);
        const left = el.x;
        const top = el.y;
        
        return {
          width,
          height,
          left,
          top,
          right: left + width,
          bottom: top + height,
          centerX: left + width / 2,
          centerY: top + height / 2,
          isCentered: false
        };
      }
    }

    // Fallback to calculation
    let width = 0, height = 0, left = 0, top = 0, centerX = 0, centerY = 0;
    const isCentered = el.type === 'circle' || el.type === 'star' || el.type === 'triangle' || el.type === 'polygon';
    
    if (el.type === 'rect' || el.type === 'image') {
      width = el.width || 0;
      height = el.height || 0;
      left = el.x;
      top = el.y;
      centerX = el.x + width / 2;
      centerY = el.y + height / 2;
    } else if (el.type === 'circle') {
      const r = el.radius || 0;
      width = r * 2;
      height = r * 2;
      centerX = el.x;
      centerY = el.y;
      left = el.x - r;
      top = el.y - r;
    } else if (el.type === 'star') {
      const r = el.outerRadius || 0;
      width = r * 2;
      height = r * 2;
      centerX = el.x;
      centerY = el.y;
      left = el.x - r;
      top = el.y - r;
    } else if (el.type === 'triangle' || el.type === 'polygon') {
      const r = el.radius || 0;
      width = r * 2;
      height = r * 2;
      centerX = el.x;
      centerY = el.y;
      left = el.x - r;
      top = el.y - r;
    } else if (el.type === 'text') {
      const text = el.text || '';
      const fontSize = el.fontSize || 24;
      width = text.length * fontSize * 0.55;
      height = fontSize * 1.2;
      left = el.x;
      top = el.y;
      centerX = el.x + width / 2;
      centerY = el.y + height / 2;
    } else if (el.type === 'group' && el.children) {
      // Fallback: calculate from children positions
      const childBounds = [];
      el.children.forEach(child => {
        const childX = el.x + (child.x || 0);
        const childY = el.y + (child.y || 0);
        
        if (child.type === 'rect' || child.type === 'image') {
          childBounds.push({
            left: childX,
            top: childY,
            right: childX + (child.width || 0),
            bottom: childY + (child.height || 0)
          });
        } else if (child.type === 'circle') {
          const r = child.radius || 0;
          childBounds.push({
            left: childX - r,
            top: childY - r,
            right: childX + r,
            bottom: childY + r
          });
        } else if (child.type === 'text') {
          const w = (child.text?.length || 0) * (child.fontSize || 24) * 0.55;
          const h = (child.fontSize || 24) * 1.2;
          childBounds.push({
            left: childX,
            top: childY,
            right: childX + w,
            bottom: childY + h
          });
        }
      });
      
      if (childBounds.length > 0) {
        left = Math.min(...childBounds.map(b => b.left));
        top = Math.min(...childBounds.map(b => b.top));
        const right = Math.max(...childBounds.map(b => b.right));
        const bottom = Math.max(...childBounds.map(b => b.bottom));
        width = right - left;
        height = bottom - top;
        centerX = left + width / 2;
        centerY = top + height / 2;
      }
    } else if (el.type === 'line' || el.type === 'arrow') {
      const pts = el.points || [];
      const xs = pts.filter((_, i) => i % 2 === 0).map(x => x + el.x);
      const ys = pts.filter((_, i) => i % 2 === 1).map(y => y + el.y);
      left = Math.min(...xs);
      top = Math.min(...ys);
      const right = Math.max(...xs);
      const bottom = Math.max(...ys);
      width = right - left;
      height = bottom - top;
      centerX = left + width / 2;
      centerY = top + height / 2;
    }
    
    return { 
      width, 
      height, 
      centerX, 
      centerY, 
      left, 
      top, 
      right: left + width, 
      bottom: top + height,
      isCentered
    };
  }, [stageRef]);

  // Alignment functions
  const alignElements = useCallback((alignment) => {
    const idsToAlign = selectedIds.length > 0 ? selectedIds : (selectedId ? [selectedId] : []);
    if (idsToAlign.length === 0) return;

    setElements(prev => {
      const elementsToAlign = prev.filter(el => idsToAlign.includes(el.id));
      if (elementsToAlign.length === 0) return prev;

      // Get bounds for all elements
      const elementBounds = elementsToAlign.map(el => ({
        id: el.id,
        element: el,
        ...getElementBounds(el)
      }));

      // Single element - align to canvas edges
      if (elementBounds.length === 1) {
        const b = elementBounds[0];
        const updates = {};

        switch(alignment) {
          case 'left':
            updates.x = b.element.x + (0 - b.left);
            break;
          case 'center':
            updates.x = b.element.x + (canvasSize.width / 2 - b.centerX);
            break;
          case 'right':
            updates.x = b.element.x + (canvasSize.width - b.right);
            break;
          case 'top':
            updates.y = b.element.y + (0 - b.top);
            break;
          case 'middle':
            updates.y = b.element.y + (canvasSize.height / 2 - b.centerY);
            break;
          case 'bottom':
            updates.y = b.element.y + (canvasSize.height - b.bottom);
            break;
        }

        if (Object.keys(updates).length > 0) {
          return prev.map(el => el.id === b.id ? { ...el, ...updates } : el);
        }
        return prev;
      }

      // Multiple elements - find reference
      let reference;
      if (alignment === 'left' || alignment === 'right' || alignment === 'center') {
        reference = elementBounds.reduce((max, b) => b.width > max.width ? b : max);
      } else {
        reference = elementBounds.reduce((max, b) => b.height > max.height ? b : max);
      }
      
      // Align all elements to reference
      return prev.map(el => {
        const b = elementBounds.find(bound => bound.id === el.id);
        if (!b || b.id === reference.id) return el;
        
        const updates = {};

        switch(alignment) {
          case 'left':
            updates.x = b.element.x + (reference.left - b.left);
            break;
          case 'center':
            updates.x = b.element.x + (reference.centerX - b.centerX);
            break;
          case 'right':
            updates.x = b.element.x + (reference.right - b.right);
            break;
          case 'top':
            updates.y = b.element.y + (reference.top - b.top);
            break;
          case 'middle':
            updates.y = b.element.y + (reference.centerY - b.centerY);
            break;
          case 'bottom':
            updates.y = b.element.y + (reference.bottom - b.bottom);
            break;
        }

        return Object.keys(updates).length > 0 ? { ...el, ...updates } : el;
      });
    });

    // Update visiting card sides
    if (designType === 'visiting-card') {
      if (currentSide === 'front') {
        setFrontElements(prev => {
          const elementsToAlign = prev.filter(el => idsToAlign.includes(el.id));
          if (elementsToAlign.length === 0) return prev;
          const elementBounds = elementsToAlign.map(el => ({
            id: el.id,
            element: el,
            ...getElementBounds(el)
          }));
          if (elementBounds.length === 1) {
            const b = elementBounds[0];
            const updates = {};
            switch(alignment) {
              case 'left': updates.x = b.element.x + (0 - b.left); break;
              case 'center': updates.x = b.element.x + (canvasSize.width / 2 - b.centerX); break;
              case 'right': updates.x = b.element.x + (canvasSize.width - b.right); break;
              case 'top': updates.y = b.element.y + (0 - b.top); break;
              case 'middle': updates.y = b.element.y + (canvasSize.height / 2 - b.centerY); break;
              case 'bottom': updates.y = b.element.y + (canvasSize.height - b.bottom); break;
            }
            return Object.keys(updates).length > 0 ? prev.map(el => el.id === b.id ? { ...el, ...updates } : el) : prev;
          }
          let reference;
          if (alignment === 'left' || alignment === 'right' || alignment === 'center') {
            reference = elementBounds.reduce((max, b) => b.width > max.width ? b : max);
          } else {
            reference = elementBounds.reduce((max, b) => b.height > max.height ? b : max);
          }
          return prev.map(el => {
            const b = elementBounds.find(bound => bound.id === el.id);
            if (!b || b.id === reference.id) return el;
            const updates = {};
            switch(alignment) {
              case 'left': updates.x = b.element.x + (reference.left - b.left); break;
              case 'center': updates.x = b.element.x + (reference.centerX - b.centerX); break;
              case 'right': updates.x = b.element.x + (reference.right - b.right); break;
              case 'top': updates.y = b.element.y + (reference.top - b.top); break;
              case 'middle': updates.y = b.element.y + (reference.centerY - b.centerY); break;
              case 'bottom': updates.y = b.element.y + (reference.bottom - b.bottom); break;
            }
            return Object.keys(updates).length > 0 ? { ...el, ...updates } : el;
          });
        });
      } else {
        setBackElements(prev => {
          const elementsToAlign = prev.filter(el => idsToAlign.includes(el.id));
          if (elementsToAlign.length === 0) return prev;
          const elementBounds = elementsToAlign.map(el => ({
            id: el.id,
            element: el,
            ...getElementBounds(el)
          }));
          if (elementBounds.length === 1) {
            const b = elementBounds[0];
            const updates = {};
            switch(alignment) {
              case 'left': updates.x = b.element.x + (0 - b.left); break;
              case 'center': updates.x = b.element.x + (canvasSize.width / 2 - b.centerX); break;
              case 'right': updates.x = b.element.x + (canvasSize.width - b.right); break;
              case 'top': updates.y = b.element.y + (0 - b.top); break;
              case 'middle': updates.y = b.element.y + (canvasSize.height / 2 - b.centerY); break;
              case 'bottom': updates.y = b.element.y + (canvasSize.height - b.bottom); break;
            }
            return Object.keys(updates).length > 0 ? prev.map(el => el.id === b.id ? { ...el, ...updates } : el) : prev;
          }
          let reference;
          if (alignment === 'left' || alignment === 'right' || alignment === 'center') {
            reference = elementBounds.reduce((max, b) => b.width > max.width ? b : max);
          } else {
            reference = elementBounds.reduce((max, b) => b.height > max.height ? b : max);
          }
          return prev.map(el => {
            const b = elementBounds.find(bound => bound.id === el.id);
            if (!b || b.id === reference.id) return el;
            const updates = {};
            switch(alignment) {
              case 'left': updates.x = b.element.x + (reference.left - b.left); break;
              case 'center': updates.x = b.element.x + (reference.centerX - b.centerX); break;
              case 'right': updates.x = b.element.x + (reference.right - b.right); break;
              case 'top': updates.y = b.element.y + (reference.top - b.top); break;
              case 'middle': updates.y = b.element.y + (reference.centerY - b.centerY); break;
              case 'bottom': updates.y = b.element.y + (reference.bottom - b.bottom); break;
            }
            return Object.keys(updates).length > 0 ? { ...el, ...updates } : el;
          });
        });
      }
    }

    saveToHistory();
  }, [selectedId, selectedIds, canvasSize, designType, currentSide, saveToHistory, setElements, setFrontElements, setBackElements, getElementBounds]);

  // Debounced color change handler
  const debouncedColorChange = useCallback(
    debounce((id, value, property) => {
      handleTransform(id, { [property]: value });
    }, 100),
    [handleTransform]
  );

  const handleColorChange = useCallback((id, value, property) => {
    debouncedColorChange(id, value, property);
  }, [debouncedColorChange]);

  // Text formatting
  const formatText = useCallback((property, value) => {
    if (!selectedId) return;
    const element = elements.find(el => el.id === selectedId);
    if (!element || element.type !== 'text') return;

    let newAttrs = {};

    switch (property) {
      case 'bold':
        newAttrs.fontStyle = element.fontStyle === 'bold' ? 'normal' : 'bold';
        break;
      case 'italic':
        newAttrs.fontStyle = element.fontStyle === 'italic' ? 'normal' : 'italic';
        break;
      case 'underline':
        newAttrs.textDecoration = element.textDecoration === 'underline' ? '' : 'underline';
        break;
      default:
        newAttrs[property] = value;
    }

    handleTransform(selectedId, newAttrs);
    saveToHistory();
  }, [selectedId, elements, handleTransform, saveToHistory]);

  // Image upload handlers with optimization
  const handleImageUpload = useCallback(async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    try {
      const optimized = await optimizeImage(file);
      const img = new Image();
      img.onload = () => {
        const aspectRatio = optimized.width / optimized.height;
        let width, height;

        const maxSize = Math.min(canvasSize.width, canvasSize.height) * 0.6;
        if (aspectRatio > 1) {
          width = Math.min(optimized.width, maxSize);
          height = width / aspectRatio;
        } else {
          height = Math.min(optimized.height, maxSize);
          width = height * aspectRatio;
        }

        const newImage = {
          id: Date.now().toString() + Math.random(),
          type: 'image',
          name: generateUniqueName('image', elements),
          x: canvasSize.width / 2 - width / 2,
          y: canvasSize.height / 2 - height / 2,
          width,
          height,
          src: optimized.dataURL,
          visible: true,
          opacity: 1,
          scaleX: 1,
          scaleY: 1,
          rotation: 0
        };

        setElements(prev => [...prev, newImage]);

        if (designType === 'visiting-card') {
          if (currentSide === 'front') {
            setFrontElements(prev => [...prev, newImage]);
          } else {
            setBackElements(prev => [...prev, newImage]);
          }
        }

        setSelectedId(newImage.id);
        saveToHistory();
      };
      img.src = optimized.dataURL;
    } catch (error) {
      console.error('Image optimization failed:', error);
    }
    e.target.value = '';
  }, [canvasSize, saveToHistory, elements, generateUniqueName, designType, currentSide, setElements, setFrontElements, setBackElements, setSelectedId]);

  const handleBackgroundUpload = useCallback(async (e) => {
    const file = e.target.files[0];
    if (file) {
      try {
        const uploadResult = await apiService.uploadImage(file);
        const imageSrc = apiService.getImageUrl(uploadResult.path || uploadResult.url);
        
        setBackgroundImage(imageSrc);
        if (designType === 'visiting-card') {
          if (currentSide === 'front') {
            setFrontBackground(imageSrc);
          } else {
            setBackBackground(imageSrc);
          }
        }
      } catch (error) {
        const reader = new FileReader();
        reader.onload = (event) => {
          setBackgroundImage(event.target.result);
          if (designType === 'visiting-card') {
            if (currentSide === 'front') {
              setFrontBackground(event.target.result);
            } else {
              setBackBackground(event.target.result);
            }
          }
        };
        reader.readAsDataURL(file);
      }
    }
  }, [designType, currentSide, setBackgroundImage, setFrontBackground, setBackBackground]);

  const handleShapeImageUpload = useCallback(async (e) => {
    const file = e.target.files[0];
    if (file && selectedId) {
      try {
        // Try to upload to server first
        const uploadResult = await apiService.uploadImage(file);
        const imageSrc = apiService.getImageUrl(uploadResult.path || uploadResult.url);
        
        handleTransform(selectedId, { backgroundImage: imageSrc });
        saveToHistory();
      } catch (error) {
        console.warn('Failed to upload shape image to server, using local file:', error);
        // Fallback to local file reading
        const reader = new FileReader();
        reader.onload = (event) => {
          handleTransform(selectedId, { backgroundImage: event.target.result });
          saveToHistory();
        };
        reader.readAsDataURL(file);
      }
    }
  }, [selectedId, handleTransform, saveToHistory]);

  // Template functions
  const handleSelectTemplate = useCallback(async (template) => {
    try {
      setIsTemplateLoading(true);
      // Use API service to get template URL and fetch
      
      const templateUrl = apiService.getTemplateUrl(template.path);
      const response = await fetch(templateUrl);
      const templateData = templateUrl

      setElements([]);
      setSelectedId(null);

      if (templateData.designType === 'visiting-card') {
        window.history.replaceState({}, "", "?type=visiting-card");
        if (templateData.frontElements) {
          const newFrontElements = templateData.frontElements.map(el => ({
            ...el,
            id: Date.now().toString() + Math.random()
          }));
          setFrontElements(newFrontElements);
          if (currentSide === 'front') {
            setElements(newFrontElements);
          }
        }

        if (templateData.backElements) {
          const newBackElements = templateData.backElements.map(el => ({
            ...el,
            id: Date.now().toString() + Math.random()
          }));
          setBackElements(newBackElements);
          if (currentSide === 'back') {
            setElements(newBackElements);
          }
        }

        if (templateData.frontBackground) {
          setFrontBackground(templateData.frontBackground);
          if (currentSide === 'front') {
            setBackgroundImage(templateData.frontBackground);
          }
        }

        if (templateData.backBackground) {
          setBackBackground(templateData.backBackground);
          if (currentSide === 'back') {
            setBackgroundImage(templateData.backBackground);
          }
        }

        if (templateData.frontBackgroundOpacity !== undefined) {
          setFrontBackgroundOpacity(templateData.frontBackgroundOpacity);
          if (currentSide === 'front') {
            setBackgroundOpacity(templateData.frontBackgroundOpacity);
          }
        }

        if (templateData.backBackgroundOpacity !== undefined) {
          setBackBackgroundOpacity(templateData.backBackgroundOpacity);
          if (currentSide === 'back') {
            setBackgroundOpacity(templateData.backBackgroundOpacity);
          }
        }
      } else {
        if (templateData.elements) {
          const newElements = templateData.elements.map(el => ({
            ...el,
            id: Date.now().toString() + Math.random()
          }));
          setElements(newElements);
        }

        if (templateData.backgroundImage) {
          setBackgroundImage(templateData.backgroundImage);
        }

        if (templateData.backgroundOpacity !== undefined) {
          setBackgroundOpacity(templateData.backgroundOpacity);
        }
      }

      if (templateData.canvasSize) {
        setCanvasSize(templateData.canvasSize);
      }

      saveToHistory();
    } catch (error) {
      console.error('Error loading template:', error);
      if (showError) {
        showError('Error loading template. Please try again.');
      }
    } finally {
      setIsTemplateLoading(false);
    }
  }, [saveToHistory, currentSide, setElements, setSelectedId, setFrontElements, setBackElements, setFrontBackground, setBackBackground, setFrontBackgroundOpacity, setBackBackgroundOpacity, setBackgroundImage, setBackgroundOpacity, setCanvasSize, setIsTemplateLoading]);

  // Save and export functions
  const handleSave = useCallback(async () => {
    if (!stageRef.current) {
      if (showError) {
        showError('Canvas not ready. Please try again.');
      }
      return;
    }

    if (elements.length === 0 && designType !== 'visiting-card') {
      if (showWarning) {
        showWarning('Please add some elements before saving.');
      }
      return;
    }

    const templateId = currentTemplateId || `${product?.name || 'design'}-${new Date().toISOString().replace(/[:.]/g, '-')}`;

    try {
      // Temporarily reset zoom and pan for preview
      const stage = stageRef.current;
      const originalScale = { x: stage.scaleX(), y: stage.scaleY() };
      const originalPos = { x: stage.x(), y: stage.y() };
      
      stage.scale({ x: 1, y: 1 });
      stage.position({ x: 0, y: 0 });
      
      const previewImage = stage.toDataURL({
        mimeType: 'image/jpeg',
        quality: 0.7,
        pixelRatio: 1,
        width: canvasSize.width,
        height: canvasSize.height
      });
      
      // Restore original zoom and pan
      stage.scale(originalScale);
      stage.position(originalPos);

      const templateData = {
        id: templateId,
        name: `${product?.name || 'Design'} Template`,
        designType: designType,
        canvasSize: canvasSize,
        productMaskImage: productMaskImage,
        product: product,
        createdAt: new Date().toISOString(),
        preview: previewImage
      };

      if (designType === 'visiting-card') {
        const saveFrontElements = currentSide === 'front' ? elements : frontElements;
        const saveBackElements = currentSide === 'back' ? elements : backElements;
        const saveFrontBackground = currentSide === 'front' ? backgroundImage : frontBackground;
        const saveBackBackground = currentSide === 'back' ? backgroundImage : backBackground;
        const saveFrontOpacity = currentSide === 'front' ? backgroundOpacity : frontBackgroundOpacity;
        const saveBackOpacity = currentSide === 'back' ? backgroundOpacity : backBackgroundOpacity;

        templateData.frontElements = saveFrontElements;
        templateData.backElements = saveBackElements;
        templateData.frontBackground = saveFrontBackground;
        templateData.backBackground = saveBackBackground;
        templateData.frontBackgroundOpacity = saveFrontOpacity;
        templateData.backBackgroundOpacity = saveBackOpacity;

        if (currentSide === 'front') {
          setFrontElements(elements);
          setFrontBackground(backgroundImage);
          setFrontBackgroundOpacity(backgroundOpacity);
        } else {
          setBackElements(elements);
          setBackBackground(backgroundImage);
          setBackBackgroundOpacity(backgroundOpacity);
        }
      } else {
        templateData.elements = elements;
        templateData.backgroundImage = backgroundImage;
        templateData.backgroundOpacity = backgroundOpacity;
      }

      // Try to save to API first
      try {
        await apiService.saveDesign(templateData);
        console.log('Design saved to server successfully');
      } catch (apiError) {
        console.warn('Failed to save design to server:', apiError);
      }

      // Also save to localStorage as backup
      const existingTemplates = JSON.parse(localStorage.getItem('designTemplates') || '[]');
      const existingIndex = existingTemplates.findIndex(t => t.id === templateId);

      if (existingIndex >= 0) {
        existingTemplates[existingIndex] = templateData;
      } else {
        if (existingTemplates.length >= 10) {
          const oldestTemplate = existingTemplates.shift();
          localStorage.removeItem(`template-${oldestTemplate.id}`);
        }
        existingTemplates.push(templateData);
        setCurrentTemplateId(templateId);
      }

      localStorage.setItem('designTemplates', JSON.stringify(existingTemplates));
      localStorage.setItem(`template-${templateId}`, JSON.stringify(templateData));

      if (showSuccess) {
        showSuccess('Template saved successfully!');
      }
    } catch (error) {
      console.error('Error saving template:', error);
      if (showError) {
        showError(`Error saving template: ${error.message}`);
      }
    }
  }, [elements, productMaskImage, backgroundImage, backgroundOpacity, canvasSize, product, designType, currentTemplateId, currentSide, frontElements, backElements, frontBackground, backBackground, frontBackgroundOpacity, backBackgroundOpacity, stageRef, setCurrentTemplateId, setFrontElements, setFrontBackground, setFrontBackgroundOpacity, setBackElements, setBackBackground, setBackBackgroundOpacity]);

  const handleSaveAsDefault = useCallback(async () => {
    if (!stageRef.current) {
      if (showError) {
        showError('Canvas not ready. Please try again.');
      }
      return;
    }

    // Temporarily reset zoom and pan for preview
    const stage = stageRef.current;
    const originalScale = { x: stage.scaleX(), y: stage.scaleY() };
    const originalPos = { x: stage.x(), y: stage.y() };
    
    stage.scale({ x: 1, y: 1 });
    stage.position({ x: 0, y: 0 });
    
    const previewImage = stage.toDataURL({
      mimeType: 'image/jpeg',
      quality: 0.7,
      pixelRatio: 1,
      width: canvasSize.width,
      height: canvasSize.height
    });
    
    // Restore original zoom and pan
    stage.scale(originalScale);
    stage.position(originalPos);

    const templateData = {
      id: `${designType}-template-${Date.now()}`,
      name: `${product?.name || 'Design'} Default Template`,
      designType: designType,
      canvasSize: canvasSize,
      productMaskImage: productMaskImage,
      preview: previewImage,
    };

    if (designType === 'visiting-card') {
      const saveFrontElements = currentSide === 'front' ? elements : frontElements;
      const saveBackElements = currentSide === 'back' ? elements : backElements;
      const saveFrontBackground = currentSide === 'front' ? backgroundImage : frontBackground;
      const saveBackBackground = currentSide === 'back' ? backgroundImage : backBackground;
      const saveFrontOpacity = currentSide === 'front' ? backgroundOpacity : frontBackgroundOpacity;
      const saveBackOpacity = currentSide === 'back' ? backgroundOpacity : backBackgroundOpacity;

      templateData.frontElements = saveFrontElements;
      templateData.backElements = saveBackElements;
      templateData.frontBackground = saveFrontBackground;
      templateData.backBackground = saveBackBackground;
      templateData.frontBackgroundOpacity = saveFrontOpacity;
      templateData.backBackgroundOpacity = saveBackOpacity;
    } else {
      templateData.elements = elements;
      templateData.backgroundImage = backgroundImage;
      templateData.backgroundOpacity = backgroundOpacity;
    }

    try {
      // Use API service to save template
      await apiService.saveTemplate(templateData);
      if (showSuccess) {
        showSuccess('Default template saved successfully!');
      }
    } catch (error) {
      console.error('Error saving default template:', error);
      if (showError) {
        showError('An error occurred while saving the default template.');
      }
    }
  }, [elements, productMaskImage, backgroundImage, backgroundOpacity, canvasSize, product, designType, currentSide, frontElements, backElements, frontBackground, backBackground, frontBackgroundOpacity, backBackgroundOpacity, stageRef]);

  const handleExport = useCallback(() => {
    if (!stageRef.current) return;

    // Temporarily reset zoom and pan for export
    const stage = stageRef.current;
    const originalScale = { x: stage.scaleX(), y: stage.scaleY() };
    const originalPos = { x: stage.x(), y: stage.y() };
    
    stage.scale({ x: 1, y: 1 });
    stage.position({ x: 0, y: 0 });
    
    const uri = stage.toDataURL({
      mimeType: 'image/png',
      quality: 1,
      pixelRatio: 4,
      width: canvasSize.width,
      height: canvasSize.height
    });
    
    // Restore original zoom and pan
    stage.scale(originalScale);
    stage.position(originalPos);

    const link = document.createElement('a');
    const sideSuffix = '';
    link.download = `${product?.name || 'design'}-design${sideSuffix}.png`;
    link.href = uri;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }, [product, stageRef, canvasSize]);

  // Export design as JSON using API service
  const handleExportJSON = useCallback(async () => {
    const designData = {
      elements,
      backgroundImage,
      backgroundOpacity,
      canvasSize,
      designType,
      productMaskImage,
      product,
      createdAt: new Date().toISOString()
    };

    if (designType === 'visiting-card') {
      designData.frontElements = currentSide === 'front' ? elements : frontElements;
      designData.backElements = currentSide === 'back' ? elements : backElements;
      designData.frontBackground = currentSide === 'front' ? backgroundImage : frontBackground;
      designData.backBackground = currentSide === 'back' ? backgroundImage : backBackground;
      designData.frontBackgroundOpacity = currentSide === 'front' ? backgroundOpacity : frontBackgroundOpacity;
      designData.backBackgroundOpacity = currentSide === 'back' ? backgroundOpacity : backBackgroundOpacity;
    }

    try {
      await apiService.exportDesignAsJSON(designData);
    } catch (error) {
      console.warn('Failed to export via API, using local download:', error);
      // Fallback to local download
      const dataStr = JSON.stringify(designData, null, 2);
      const dataBlob = new Blob([dataStr], { type: 'application/json' });
      const url = URL.createObjectURL(dataBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${product?.name || 'design'}-export.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    }
  }, [elements, backgroundImage, backgroundOpacity, canvasSize, designType, productMaskImage, product, currentSide, frontElements, backElements, frontBackground, backBackground, frontBackgroundOpacity, backBackgroundOpacity]);

  // Layer management
  const toggleLayerVisibility = useCallback((id) => {
    const target = elements.find((el) => el.id === id);
    if (!target) return;

    if (target.isPen) {
      const nextVisible = !(layerVisibility.__pen__ ?? true);
      setLayerVisibility((prev) => ({ ...prev, __pen__: nextVisible }));
      setElements((prev) => prev.map((el) => el.isPen ? { ...el, visible: nextVisible } : el));
    } else {
      setLayerVisibility((prev) => ({ ...prev, [id]: !prev[id] }));
      handleTransform(id, { visible: !layerVisibility[id] });
    }
  }, [elements, layerVisibility, handleTransform, setLayerVisibility, setElements]);

  const toggleLayerLock = useCallback((id) => {
    const target = elements.find((el) => el.id === id);
    if (!target) return;

    if (target.isPen) {
      const nextLocked = !(layerLock.__pen__ ?? false);
      setLayerLock((prev) => ({ ...prev, __pen__: nextLocked }));
      setElements((prev) => prev.map((el) => el.isPen ? { ...el, locked: nextLocked } : el));
    } else {
      setLayerLock((prev) => ({ ...prev, [id]: !prev[id] }));
    }
  }, [elements, layerLock, setLayerLock, setElements]);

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

  const reorderLayers = useCallback((newElements) => {
    setElements(newElements);
    
    if (designType === 'visiting-card') {
      if (currentSide === 'front') {
        setFrontElements(newElements);
      } else {
        setBackElements(newElements);
      }
    }
    
    saveToHistory();
  }, [designType, currentSide, setElements, setFrontElements, setBackElements, saveToHistory]);

  const deleteElement = useCallback((id) => {
    setElements(prev => prev.filter(el => el.id !== id));
    
    if (designType === 'visiting-card') {
      if (currentSide === 'front') {
        setFrontElements(prev => prev.filter(el => el.id !== id));
      } else {
        setBackElements(prev => prev.filter(el => el.id !== id));
      }
    }
    
    if (selectedId === id) {
      setSelectedId(null);
    }
    
    if (selectedIds.includes(id)) {
      setSelectedIds(prev => prev.filter(sid => sid !== id));
    }
    
    saveToHistory();
  }, [designType, currentSide, selectedId, selectedIds, setElements, setFrontElements, setBackElements, setSelectedId, setSelectedIds, saveToHistory]);

  // Simple group functionality
  const groupElements = useCallback(() => {
    const toGroup = selectedIds.length > 1 ? selectedIds : (selectedId ? [selectedId] : []);
    if (toGroup.length < 2) return;

    const groupedElements = elements.filter(el => toGroup.includes(el.id));
    const otherElements = elements.filter(el => !toGroup.includes(el.id));

    const groupId = `group_${Date.now()}`;
    const group = {
      id: groupId,
      type: 'group',
      name: 'Group',
      x: 0,
      y: 0,
      scaleX: 1,
      scaleY: 1,
      rotation: 0,
      children: groupedElements,
      visible: true,
      opacity: 1
    };

    const newElements = [...otherElements, group];
    setElements(newElements);

    // Sync with visiting card sides
    if (designType === 'visiting-card') {
      if (currentSide === 'front') {
        setFrontElements(newElements);
      } else {
        setBackElements(newElements);
      }
    }

    setSelectedId(groupId);
    setSelectedIds([]);
    saveToHistory();
  }, [selectedId, selectedIds, elements, designType, currentSide, setElements, setFrontElements, setBackElements, setSelectedId, setSelectedIds, saveToHistory]);

  const ungroupElements = useCallback(() => {
    if (!selectedId) return;

    const group = elements.find(el => el.id === selectedId && el.type === 'group');
    if (!group?.children) return;

    const ungrouped = group.children.map(child => ({ ...child, id: `${child.id}_${Date.now()}` }));
    const others = elements.filter(el => el.id !== selectedId);

    const newElements = [...others, ...ungrouped];
    setElements(newElements);

    // Sync with visiting card sides
    if (designType === 'visiting-card') {
      if (currentSide === 'front') {
        setFrontElements(newElements);
      } else {
        setBackElements(newElements);
      }
    }

    setSelectedId(null);
    setSelectedIds(ungrouped.map(el => el.id));
    saveToHistory();
  }, [selectedId, elements, designType, currentSide, setElements, setFrontElements, setBackElements, setSelectedId, setSelectedIds, saveToHistory]);

  const updateTransformer = useCallback(() => {
    if (!transformerRef.current || !stageRef.current) return;
    
    const nodes = [];
    if (selectedIds.length > 0) {
      selectedIds.forEach(id => {
        const node = stageRef.current.findOne(`#${id}`);
        if (node) nodes.push(node);
      });
    } else if (selectedId) {
      const node = stageRef.current.findOne(`#${selectedId}`);
      if (node) nodes.push(node);
    }
    
    transformerRef.current.nodes(nodes);
    transformerRef.current.getLayer()?.batchDraw();
  }, [selectedId, selectedIds, transformerRef, stageRef]);

  return {
    // Tool functions
    setTransformTool,
    setMoveTool,
    setPenTool,
    setDrawTool,
    beginEditPath,

    // Side functions
    switchSide,

    // History functions
    saveToHistory,
    undo,
    redo,

    // Element functions
    addElement,
    handleTransform,
    handleDragEnd,
    handleTransformEnd,
    deleteSelected,
    duplicateSelected,

    // Zoom functions
    zoomIn,
    zoomOut,
    resetZoom,

    // Mouse functions
    handleMouseDown,
    handleMouseMove,
    handleMouseUp,
    handleWheel,

    // Gallery functions
    handleGalleryScroll,
    addGalleryImage,
    galleryCategories,

    // Alignment functions
    alignElements,

    // Color and text functions
    handleColorChange,
    formatText,

    // Upload functions
    handleImageUpload,
    handleBackgroundUpload,
    handleShapeImageUpload,

    // Template functions
    handleSelectTemplate,

    // Save and export functions
    handleSave,
    handleSaveAsDefault,
    handleExport,
    handleExportJSON,

    // Layer functions
    toggleLayerVisibility,
    toggleLayerLock,
    moveLayerUp,
    moveLayerDown,
    reorderLayers,
    deleteElement,

    // Group functions
    groupElements,
    ungroupElements,
    updateTransformer,

    // Canvas functions
    centerCanvas
  };
};
