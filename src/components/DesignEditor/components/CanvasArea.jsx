// src/components/DesignEditor/components/CanvasArea.jsx
import React, { useEffect } from 'react';
import { Stage, Layer, Image as KonvaImage, Rect, Transformer, Group } from 'react-konva';
import PenTool from '../PenTool';
import PathEditor from '../PathEditor';
import DrawTool from '../DrawTool';
import useMobileTouchHandlers from '../hooks/useMobileTouchHandlers';

const CanvasArea = ({
  isMobile,
  selectedId,
  setSelectedId,
  selectedIds,
  setSelectedIds,
  elements,
  canvasContainerRef,
  currentTool,
  isPanning,
  panOffset,
  zoom,
  stageRef,
  handleMouseDown,
  handleMouseMove,
  handleMouseUp,
  handleWheel,
  isPenToolActive,
  canvasSize,
  backgroundColor,
  bgImg,
  backgroundOpacity,
  productMaskImg,
  renderElementWithProps,
  isPreviewMode,
  designType,
  currentSide,
  setElements,
  setFrontElements,
  setBackElements,
  saveToHistory,
  setCurrentTool,
  setIsPenToolActive,
  transformerRef,
  isDrawToolActive,
  drawStrokeWidth,
  drawStrokeColor,
  isTemplateLoading,
  updateTransformer,
  state
}) => {
  // Mobile touch handlers
  const mobileTouchHandlers = useMobileTouchHandlers({
    stageRef,
    zoom,
    setZoom: state?.setZoom,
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
    setIsPanning: state?.setIsPanning,
    setPanOffset: state?.setPanOffset
  });
  // Update transformer when selection changes
  useEffect(() => {
    if (updateTransformer) {
      updateTransformer();
    }
  }, [selectedId, selectedIds, updateTransformer]);

  // Center canvas and auto-fit on mobile (initial mount only)
  useEffect(() => {
    if (stageRef.current && canvasContainerRef.current && canvasSize.width && canvasSize.height) {
      const stage = stageRef.current;
      const container = canvasContainerRef.current;
      const containerWidth = container.offsetWidth;
      const containerHeight = container.offsetHeight;

      if (isMobile) {
        // Auto-fit canvas to mobile viewport with padding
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

        stage.scale({ x: autoScale, y: autoScale });
        stage.position({ x: centerX, y: posY });
      } else {
        // Desktop: just center without auto-scaling
        const centerX = (containerWidth - canvasSize.width) / 2;
        const centerY = (containerHeight - canvasSize.height) / 2;
        stage.position({ x: centerX, y: centerY });
      }

      stage.batchDraw();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [canvasSize.width, canvasSize.height, isMobile]); // Only run when canvas size or mobile mode changes

  return (
    <div className="canvas-area">
      <div
        ref={canvasContainerRef}
        className={`canvas-container ${currentTool ? `tool-${currentTool}` : ''}`}
        style={{
          cursor: isPanning ? 'grabbing' :
            state.isSpacePressed ? 'grab' :
              currentTool === 'transform' ? 'default' :
                currentTool === 'move' ? 'move' :
                  currentTool === 'pen' ? 'crosshair' :
                    currentTool === 'draw' ? 'crosshair' :
                      'default',
          overflow: 'hidden'
        }}
      >
        <div className="canvas-zoom-container">
          <div className="canvas-stage-wrapper">
            {/* Artboard Size Indicator - Desktop only */}
            {!isPreviewMode && !isMobile && (
              <div
                className="artboard-size-indicator"
                style={{
                  position: 'absolute',
                  top: '10px',
                  left: '10px',
                  background: 'rgba(0, 0, 0, 0.7)',
                  color: 'white',
                  padding: '4px 8px',
                  borderRadius: '4px',
                  fontSize: '11px',
                  fontWeight: '500',
                  zIndex: 10,
                  pointerEvents: 'none'
                }}
              >
                {canvasSize.width} × {canvasSize.height}px
              </div>
            )}
            {isTemplateLoading && (
              <div className="canvas-loading-overlay">
                <div className="spinner" />
                <div className="loading-text">Loading template…</div>
              </div>
            )}
            <Stage
              width={canvasContainerRef.current?.offsetWidth || 800}
              height={canvasContainerRef.current?.offsetHeight || 600}
              scaleX={zoom}
              scaleY={zoom}
              ref={stageRef}
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              onMouseLeave={handleMouseUp}
              onWheel={handleWheel}
              // Mobile touch events
              onTouchStart={isMobile ? mobileTouchHandlers.handleTouchStart : undefined}
              onTouchMove={isMobile ? mobileTouchHandlers.handleTouchMove : undefined}
              onTouchEnd={isMobile ? mobileTouchHandlers.handleTouchEnd : undefined}
              draggable={false}
              onClick={(e) => {
                if (e.target === e.target.getStage()) {
                  // Don't deselect if we're in mobile and a movement gesture was recently active
                  if (isMobile) {
                    // Check if any movement gesture (not just tap) was recently active
                    const recentMovementGesture = window._recentMobileMovementGesture;
                    if (recentMovementGesture && Date.now() - recentMovementGesture < 100) {
                      return; // Don't deselect if a movement gesture just ended
                    }
                  }
                  setSelectedId(null);
                  setSelectedIds([]);
                }
              }}
              onTap={(e) => {
                // Mobile tap handler for reliable deselection
                if (e.target === e.target.getStage()) {
                  // Don't deselect if we're in mobile and a movement gesture was recently active
                  if (isMobile) {
                    // Check if any movement gesture (not just tap) was recently active
                    const recentMovementGesture = window._recentMobileMovementGesture;
                    if (recentMovementGesture && Date.now() - recentMovementGesture < 100) {
                      return; // Don't deselect if a movement gesture just ended
                    }
                  }
                  setSelectedId(null);
                  setSelectedIds([]);
                }
              }}
            >
              {/* Background Layer */}
              <Layer>
                <Rect
                  width={canvasSize.width}
                  height={canvasSize.height}
                  fill={backgroundColor}
                  listening={true}
                />
                {bgImg && (
                  <KonvaImage
                    image={bgImg}
                    width={canvasSize.width}
                    height={canvasSize.height}
                    listening={false}
                    opacity={backgroundOpacity}
                  />
                )}

              </Layer>

              {/* Elements Layer */}
              <Layer clipX={0} clipY={0} clipWidth={canvasSize.width} clipHeight={canvasSize.height}>
                {productMaskImg ? (
                  <>
                    <KonvaImage
                      image={productMaskImg}
                      width={canvasSize.width}
                      height={canvasSize.height}
                      listening={false}
                      opacity={1}
                    />
                    <Group globalCompositeOperation="source-atop">
                      {elements.map(renderElementWithProps)}
                    </Group>
                  </>
                ) : (
                  <Group>
                    {elements.map(renderElementWithProps)}
                  </Group>
                )}
              </Layer>

              {/* Path point editor for selected path */}
              {!isPreviewMode && selectedId && (() => {
                const pathElement = elements.find(el => el.id === selectedId && el.type === 'path');
                return pathElement && (pathElement.isEditing || currentTool === 'transform');
              })() && (
                <PathEditor
                  element={elements.find(el => el.id === selectedId)}
                  onChange={(updates) => {
                    setElements(prev => prev.map(el => el.id === selectedId ? { ...el, ...updates } : el));
                    if (designType === 'visiting-card') {
                      if (currentSide === 'front') {
                        setFrontElements(prev => prev.map(el => el.id === selectedId ? { ...el, ...updates } : el));
                      } else {
                        setBackElements(prev => prev.map(el => el.id === selectedId ? { ...el, ...updates } : el));
                      }
                    }
                  }}
                />
              )}

              {isPenToolActive && (
                <PenTool
                  width={canvasSize.width}
                  height={canvasSize.height}
                  wrapperRef={canvasContainerRef}
                  onPathComplete={(path) => {
                    const newId = Date.now().toString() + Math.random();
                    const penPath = {
                      ...path,
                      id: newId,
                      type: 'path',
                      isPen: true,
                      name: 'Pen Drawing',
                    };

                    setElements((prev) => [...prev, penPath]);

                    if (designType === 'visiting-card') {
                      if (currentSide === 'front') {
                        setFrontElements((prev) => [...prev, penPath]);
                      } else {
                        setBackElements((prev) => [...prev, penPath]);
                      }
                    }

                    setSelectedId(newId);
                    setCurrentTool('transform');
                    setIsPenToolActive(false);

                    requestAnimationFrame(() => {
                      if (transformerRef.current && stageRef.current) {
                        const node = stageRef.current.findOne(`#${newId}`);
                        if (node) {
                          transformerRef.current.nodes([node]);
                          transformerRef.current.getLayer()?.batchDraw();
                        }
                      }
                    });

                    saveToHistory();
                  }}
                />
              )}

              {/* Draw Tool Layer */}
              {isDrawToolActive && (
                <Layer listening={false}>
                  <DrawTool
                    width={canvasSize.width}
                    height={canvasSize.height}
                    strokeWidth={drawStrokeWidth}
                    strokeColor={drawStrokeColor}
                    isActive={isDrawToolActive}
                    stageRef={stageRef}
                    onPathComplete={(payload) => {
                      const id = Date.now().toString() + Math.random();
                      const { stageSpace } = payload;

                      const drawElement = {
                        id,
                        type: 'line',
                        points: stageSpace.points,
                        x: 0,
                        y: 0,
                        stroke: stageSpace.stroke,
                        strokeWidth: stageSpace.strokeWidth,
                        lineCap: 'round',
                        lineJoin: 'round',
                        tension: 0.5,
                        opacity: stageSpace.opacity ?? 1,
                        visible: true,
                        isDraw: true,
                        name: 'Drawing',
                      };

                      setElements(prev => [...prev, drawElement]);

                      if (designType === 'visiting-card') {
                        if (currentSide === 'front') {
                          setFrontElements(prev => [...prev, drawElement]);
                        } else {
                          setBackElements(prev => [...prev, drawElement]);
                        }
                      }

                      setSelectedId(id);
                      saveToHistory();
                    }}
                  />
                </Layer>
              )}



              {/* Transformer Layer */}
              {!isPreviewMode && currentTool === 'transform' && (
                <Layer>
                  <Transformer
                    ref={transformerRef}
                    boundBoxFunc={(oldBox, newBox) => {
                      if (newBox.width < 5 || newBox.height < 5) return oldBox;
                      return newBox;
                    }}
                    // Mobile-friendly transformer settings
                    anchorSize={isMobile ? 12 : 8}
                    anchorStroke="#3b82f6"
                    anchorStrokeWidth={isMobile ? 2 : 1}
                    anchorFill="white"
                    borderStroke="#3b82f6"
                    borderStrokeWidth={isMobile ? 2 : 1}
                    rotateAnchorOffset={isMobile ? 40 : 30}
                    enabledAnchors={isMobile ? 
                      ['top-left', 'top-right', 'bottom-left', 'bottom-right'] : 
                      ['top-left', 'top-center', 'top-right', 'middle-left', 'middle-right', 'bottom-left', 'bottom-center', 'bottom-right']
                    }
                  />
                </Layer>
              )}
            </Stage>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CanvasArea;
