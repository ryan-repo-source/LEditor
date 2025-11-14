// components/DesignEditorMobile/DesignEditorMobile.js
import React, { useCallback, useEffect } from 'react';
import { renderElement } from './CanvasElements';
import './DesignEditorMobile.css';

// Components
import MobileHeader from './components/MobileHeader';
import MobileToolbar from './components/MobileToolbar';
import MobileCanvas from './components/MobileCanvas';
import MobileBottomPanel from './components/MobileBottomPanel';
import MobileElementsBar from './components/MobileElementsBar';
import MobilePropertiesBar from './components/MobilePropertiesBar';
import MobileSidePanel from './components/MobileSidePanel';
import MobileHelpModal from './components/MobileHelpModal';
import MobileFloatingContextPanel from './components/MobileFloatingContextPanel';
import Preview3D from '../Preview3D/Preview3D';
import PrintExportModal from '../PrintExport/PrintExportModal';

// Hooks
import { useDesignEditor } from '../DesignEditor/hooks/useDesignEditor';
import { useDesignEditorActions } from '../DesignEditor/hooks/useDesignEditorActions';
import { useDesignEditorEffects } from '../DesignEditor/hooks/useDesignEditorEffects';
import { useKeyboardShortcuts } from '../DesignEditor/hooks/useKeyboardShortcuts';
import { useAlert } from '../DesignEditor/hooks/useAlert';
import { useToast } from '../DesignEditor/hooks/useToast';
import AlertDialog from '../DesignEditor/components/AlertDialog';
import Toast from '../DesignEditor/components/Toast';

const DesignEditorMobile = ({ product, template, onSave, designType, handleSelectTemplate }) => {
  // Use custom hooks to manage state (same as desktop)
  const state = useDesignEditor({ product, template, designType });

  // Alert and Toast systems
  const { alertState, showConfirm, closeAlert } = useAlert();
  const { toasts, showSuccess, showError, showWarning, showInfo, hideToast } = useToast();

  // Use custom hook for actions
  const actions = useDesignEditorActions(state, { showConfirm, showSuccess, showError, showWarning, showInfo });

  // Use custom hook for effects
  useDesignEditorEffects(state, { product, template, designType }, actions);

  // Use custom hook for keyboard shortcuts
  useKeyboardShortcuts(state, actions);

  // Mobile-specific state
  const [showMobileMenu, setShowMobileMenu] = React.useState(false);
  const [activeMobilePanel, setActiveMobilePanel] = React.useState('tools');
  const [show3DPreview, setShow3DPreview] = React.useState(false);
  const [preview3DImage, setPreview3DImage] = React.useState(null);
  const [showPrintExport, setShowPrintExport] = React.useState(false);
  const [showToolbar, setShowToolbar] = React.useState(true);
  const [showFloatingContext, setShowFloatingContext] = React.useState(false);
  const [isMultiSelectMode, setIsMultiSelectMode] = React.useState(false);
  const [isPinchGestureActive, setIsPinchGestureActive] = React.useState(false);

  // Ref to store active long press timers
  const longPressTimersRef = React.useRef(new Map());

  const handle3DPreview = useCallback(() => {
    if (state.stageRef.current) {
      const dataURL = state.stageRef.current.toDataURL();
      setPreview3DImage(dataURL);
      setShow3DPreview(true);
    }
  }, [state.stageRef]);

  // Show floating context panel when element is selected (only in transform mode)
  useEffect(() => {
    if (state.selectedId && state.currentTool === 'transform' && !state.isPreviewMode) {
      setShowFloatingContext(true);
    } else {
      setShowFloatingContext(false);
    }
  }, [state.selectedId, state.currentTool, state.isPreviewMode]);

  // Listen for pinch gesture state to prevent element movement during multi-touch gestures
  useEffect(() => {
    const handleTouchStateChange = (event) => {
      const { type, data } = event.detail;

      // Set pinch gesture active for ANY multi-touch gesture
      if (type === 'pinchZooming' || type === 'doubleTouchPanning' ||
          type === 'twoFingerPanning' || type === 'elementResizing') {
        setIsPinchGestureActive(data.active);

        // Clear any active long press timers when multi-touch gesture starts
        if (data.active) {
          // Clear all active long press timers
          longPressTimersRef.current.forEach((timer, elementId) => {
            clearTimeout(timer);
          });
          longPressTimersRef.current.clear();
        }
      }
    };

    window.addEventListener('mobileTouchState', handleTouchStateChange);
    return () => window.removeEventListener('mobileTouchState', handleTouchStateChange);
  }, []);

  // Render element with common props (same logic as desktop)
  const renderElementWithProps = useCallback((element) => {
    const isVisible = state.layerVisibility[element.id] !== false && element.visible !== false;
    const isLocked = state.layerLock[element.id] || element.locked;
    const isSelected = state.selectedId === element.id || state.selectedIds.includes(element.id);

    // Disable element interaction during multi-touch gestures (pinch, zoom, pan)
    const canSelect = !state.isPreviewMode && !isLocked && state.currentTool !== 'pen' && state.currentTool !== 'draw' && !state.isSpacePressed && !isPinchGestureActive;
    const canDrag = !state.isPreviewMode && !isLocked && (state.currentTool === 'move' || state.currentTool === 'transform') && !state.isSpacePressed && !isPinchGestureActive;

    const commonProps = {
      id: element.id,
      x: element.x,
      y: element.y,
      rotation: element.rotation || 0,
      draggable: canDrag,
      onClick: (e) => {
        if (canSelect) {
          e.cancelBubble = true;
          if (e.evt.ctrlKey || e.evt.metaKey) {
            // Multi-select with Ctrl/Cmd
            if (state.selectedIds.includes(element.id)) {
              const newSelectedIds = state.selectedIds.filter(id => id !== element.id);
              state.setSelectedIds(newSelectedIds);
              if (newSelectedIds.length === 1) {
                state.setSelectedId(newSelectedIds[0]);
                state.setSelectedIds([]);
              } else if (newSelectedIds.length === 0) {
                state.setSelectedId(null);
              }
            } else {
              if (state.selectedId) {
                state.setSelectedIds([state.selectedId, element.id]);
                state.setSelectedId(null);
              } else {
                state.setSelectedIds(prev => [...prev, element.id]);
              }
            }
          } else {
            // Single select
            state.setSelectedId(element.id);
            state.setSelectedIds([]);
          }
        }
      },
      onTap: (e) => {
        if (canSelect) {
          e.cancelBubble = true;

          if (isMultiSelectMode) {
            // Multi-select mode: toggle element selection
            if (state.selectedIds.includes(element.id)) {
              // Remove from selection
              const newSelectedIds = state.selectedIds.filter(id => id !== element.id);
              state.setSelectedIds(newSelectedIds);
              if (newSelectedIds.length === 1) {
                state.setSelectedId(newSelectedIds[0]);
                state.setSelectedIds([]);
              } else if (newSelectedIds.length === 0) {
                state.setSelectedId(null);
              }
            } else {
              // Add to selection
              if (state.selectedId) {
                state.setSelectedIds([state.selectedId, element.id]);
                state.setSelectedId(null);
              } else {
                state.setSelectedIds(prev => [...prev, element.id]);
              }
            }
          } else {
            // Single select mode
            state.setSelectedId(element.id);
            state.setSelectedIds([]);
          }
        }
      },
      onDblTap: element.type === 'text' ? (e) => {
        // Double tap on text - show keyboard for editing
        e.cancelBubble = true;

        // Create a temporary input to trigger keyboard
        const input = document.createElement('input');
        input.type = 'text';
        input.value = element.text || 'Text';
        input.style.position = 'fixed';
        input.style.top = '50%';
        input.style.left = '50%';
        input.style.transform = 'translate(-50%, -50%)';
        input.style.fontSize = '16px'; // Prevent zoom on iOS
        input.style.padding = '12px';
        input.style.border = '2px solid #3b82f6';
        input.style.borderRadius = '8px';
        input.style.backgroundColor = '#ffffff';
        input.style.color = '#000000';
        input.style.zIndex = '1000';
        input.style.width = '80%';
        input.style.maxWidth = '400px';
        input.style.boxShadow = '0 4px 12px rgba(0,0,0,0.3)';

        document.body.appendChild(input);
        input.focus();
        input.select();

        const handleDone = () => {
          const newText = input.value;
          if (newText && newText !== element.text) {
            actions.handleTransform(element.id, { text: newText });
            actions.saveToHistory();
          }
          document.body.removeChild(input);
        };

        input.addEventListener('blur', handleDone);
        input.addEventListener('keydown', (evt) => {
          if (evt.key === 'Enter') {
            handleDone();
          }
        });
      } : undefined,
      onTouchStart: (e) => {
        if (canSelect && !isMultiSelectMode && !isPinchGestureActive) {
          // Check if this is part of a multi-touch gesture (pinch/zoom)
          const touches = e.evt?.touches || [];
          if (touches.length > 1) {
            // Multi-touch detected - don't start long press timer
            return;
          }
          
          // Start long press timer for multi-select mode
          const longPressTimer = setTimeout(() => {
            // Double-check that we're not in a pinch gesture and still in single touch mode
            if (!isPinchGestureActive && touches.length === 1) {
              setIsMultiSelectMode(true);
              // Select this element when entering multi-select mode
              if (state.selectedId !== element.id) {
                state.setSelectedId(element.id);
                state.setSelectedIds([]);
              }
              // Haptic feedback if available
              if (navigator.vibrate) {
                navigator.vibrate(50);
              }
            }
            // Clean up timer reference from Map
            longPressTimersRef.current.delete(element.id);
          }, 500); // 500ms long press

          // Store timer in Map
          longPressTimersRef.current.set(element.id, longPressTimer);
        }
      },
      onTouchEnd: (e) => {
        // Clear long press timer if touch ends early or if multi-touch was detected
        const timer = longPressTimersRef.current.get(element.id);
        if (timer) {
          clearTimeout(timer);
          longPressTimersRef.current.delete(element.id);
        }
      },
      onDragEnd: (e) => {
        if (canDrag) {
          actions.handleDragEnd(e, element.id);
        }
      },
      onTransformEnd: (e) => {
        if (state.currentTool === 'transform') {
          actions.handleTransformEnd(e, element.id);
        }
      },
      listening: canSelect,
      visible: isVisible,
      opacity: isLocked ? 0.7 : (isSelected ? 1 : 0.9),
      stroke: isSelected ? '#3b82f6' : undefined,
      strokeWidth: isSelected ? 2 : undefined
    };

    return renderElement(element, commonProps, element.id);
  }, [state, actions, isMultiSelectMode, setIsMultiSelectMode, isPinchGestureActive]);

  return (
    <div className={`design-editor-mobile ${isMultiSelectMode ? 'multi-select-mode' : ''}`}>
      {/* Mobile Header */}
      <MobileHeader
        product={product}
        designType={designType}
        currentSide={state.currentSide}
        switchSide={actions.switchSide}
        isPreviewMode={state.isPreviewMode}
        setIsPreviewMode={state.setIsPreviewMode}
        showHelp={state.showHelp}
        setShowHelp={state.setShowHelp}
        handleSave={actions.handleSave}
        handleSaveAsDefault={actions.handleSaveAsDefault}
        handleExport={actions.handleExport}
        isAdmin={state.isAdmin}
        handle3DPreview={handle3DPreview}
        handlePrintExport={() => setShowPrintExport(true)}
        undo={actions.undo}
        redo={actions.redo}
        historyIndex={state.historyIndex}
        history={state.history}
        showToolbar={showToolbar}
        setShowToolbar={setShowToolbar}
      />

      {/* Mobile Toolbar (collapsible) */}
      {showToolbar && (
        <MobileToolbar
          designType={designType}
          currentSide={state.currentSide}
          switchSide={actions.switchSide}
          currentTool={state.currentTool}
          setTransformTool={actions.setTransformTool}
          setPenTool={actions.setPenTool}
          setDrawTool={actions.setDrawTool}
          addElement={actions.addElement}
          imageUploadRef={state.imageUploadRef}
          selectedId={state.selectedId}
          selectedIds={state.selectedIds}
          undo={actions.undo}
          redo={actions.redo}
          historyIndex={state.historyIndex}
          history={state.history}
          duplicateSelected={actions.duplicateSelected}
          deleteSelected={actions.deleteSelected}
          drawStrokeWidth={state.drawStrokeWidth}
          setDrawStrokeWidth={state.setDrawStrokeWidth}
          drawStrokeColor={state.drawStrokeColor}
          setDrawStrokeColor={state.setDrawStrokeColor}
          backgroundInputRef={state.backgroundInputRef}
          backgroundColor={state.backgroundColor}
          setBackgroundColor={state.setBackgroundColor}
          alignElements={actions.alignElements}
          zoom={state.zoom}
          zoomIn={actions.zoomIn}
          zoomOut={actions.zoomOut}
          resetZoom={actions.resetZoom}
          groupElements={actions.groupElements}
          ungroupElements={actions.ungroupElements}
          elements={state.elements}
          isMultiSelectMode={isMultiSelectMode}
          setIsMultiSelectMode={setIsMultiSelectMode}
        />
      )}

      {/* Main Editor Area */}
      <div className={`mobile-editor-main ${state.selectedId ? 'has-selection' : ''}`}>
        <MobileCanvas
          rightTab={state.rightTab}
          setRightTab={state.setRightTab}
          selectedId={state.selectedId}
          selectedIds={state.selectedIds}
          setSelectedIds={state.setSelectedIds}
          elements={state.elements}
          handleTransform={actions.handleTransform}
          handleColorChange={actions.handleColorChange}
          layerVisibility={state.layerVisibility}
          toggleLayerVisibility={actions.toggleLayerVisibility}
          canvasContainerRef={state.canvasContainerRef}
          currentTool={state.currentTool}
          isPanning={state.isPanning}
          panOffset={state.panOffset}
          zoom={state.zoom}
          stageRef={state.stageRef}
          handleMouseDown={actions.handleMouseDown}
          handleMouseMove={actions.handleMouseMove}
          handleMouseUp={actions.handleMouseUp}
          handleWheel={actions.handleWheel}
          setSelectedId={state.setSelectedId}
          isPenToolActive={state.isPenToolActive}
          canvasSize={state.canvasSize}
          backgroundColor={state.backgroundColor}
          bgImg={state.bgImg}
          backgroundOpacity={state.backgroundOpacity}
          productMaskImg={state.productMaskImg}
          renderElementWithProps={renderElementWithProps}
          isPreviewMode={state.isPreviewMode}
          designType={designType}
          currentSide={state.currentSide}
          setElements={state.setElements}
          setFrontElements={state.setFrontElements}
          setBackElements={state.setBackElements}
          saveToHistory={actions.saveToHistory}
          setCurrentTool={state.setCurrentTool}
          setIsPenToolActive={state.setIsPenToolActive}
          transformerRef={state.transformerRef}
          isDrawToolActive={state.isDrawToolActive}
          drawStrokeWidth={state.drawStrokeWidth}
          drawStrokeColor={state.drawStrokeColor}
          isTemplateLoading={state.isTemplateLoading}
          updateTransformer={actions.updateTransformer}
          state={state}
          isMultiSelectMode={isMultiSelectMode}
        />

        {/* Mobile Side Panel */}
        <MobileSidePanel
          isOpen={showMobileMenu}
          onClose={() => setShowMobileMenu(false)}
          activePanel={activeMobilePanel}
          setActivePanel={setActiveMobilePanel}
          isPreviewMode={state.isPreviewMode}
          leftSidebarTab={state.leftSidebarTab}
          setLeftSidebarTab={state.setLeftSidebarTab}
          currentTool={state.currentTool}
          setCurrentTool={state.setCurrentTool}
          zoom={state.zoom}
          zoomIn={actions.zoomIn}
          zoomOut={actions.zoomOut}
          resetZoom={actions.resetZoom}
          addElement={actions.addElement}
          imageUploadRef={state.imageUploadRef}
          filteredTemplates={state.filteredTemplates}
          handleSelectTemplate={handleSelectTemplate}
          selectedCategory={state.selectedCategory}
          setSelectedCategory={state.setSelectedCategory}
          galleryImages={state.galleryImages}
          selectedGalleryCategory={state.selectedGalleryCategory}
          setSelectedGalleryCategory={state.setSelectedGalleryCategory}
          galleryCategories={actions.galleryCategories}
          galleryVisibleCount={state.galleryVisibleCount}
          handleGalleryScroll={actions.handleGalleryScroll}
          galleryGridRef={state.galleryGridRef}
          addGalleryImage={actions.addGalleryImage}
          setDrawTool={actions.setDrawTool}
          setPenTool={actions.setPenTool}
          selectedId={state.selectedId}
          selectedIds={state.selectedIds}
          elements={state.elements}
          handleTransform={actions.handleTransform}
          layerVisibility={state.layerVisibility}
          layerLock={state.layerLock}
          toggleLayerVisibility={actions.toggleLayerVisibility}
          toggleLayerLock={actions.toggleLayerLock}
          moveLayerUp={actions.moveLayerUp}
          moveLayerDown={actions.moveLayerDown}
          handleColorChange={actions.handleColorChange}
          formatText={actions.formatText}
          beginEditPath={actions.beginEditPath}
          designType={designType}
          currentSide={state.currentSide}
          setElements={state.setElements}
          setFrontElements={state.setFrontElements}
          setBackElements={state.setBackElements}
          setIsPenToolActive={state.setIsPenToolActive}
          setEditingPath={state.setEditingPath}
          shapeImageInputRef={state.shapeImageInputRef}
          setSelectedId={state.setSelectedId}
          reorderLayers={actions.reorderLayers}
          deleteElement={actions.deleteElement}
          backgroundInputRef={state.backgroundInputRef}
          backgroundColor={state.backgroundColor}
          setBackgroundColor={state.setBackgroundColor}
        />

        {/* Mobile Properties Bar - Shows when element is selected */}
        {state.selectedId && (
          <MobilePropertiesBar
            selectedId={state.selectedId}
            elements={state.elements}
            handleTransform={actions.handleTransform}
            handleColorChange={actions.handleColorChange}
            formatText={actions.formatText}
            saveToHistory={actions.saveToHistory}
            shapeImageInputRef={state.shapeImageInputRef}
          />
        )}

        {/* Mobile Elements Bar - Quick add elements */}
        <MobileElementsBar
          addElement={actions.addElement}
          imageUploadRef={state.imageUploadRef}
        />

        {/* Mobile Bottom Panel */}
        <MobileBottomPanel
          currentTool={state.currentTool}
          setTransformTool={actions.setTransformTool}
          setPenTool={actions.setPenTool}
          setDrawTool={actions.setDrawTool}
          zoom={state.zoom}
          zoomIn={actions.zoomIn}
          zoomOut={actions.zoomOut}
          resetZoom={actions.resetZoom}
          showMobileMenu={showMobileMenu}
          setShowMobileMenu={setShowMobileMenu}
          activeMobilePanel={activeMobilePanel}
          setActiveMobilePanel={setActiveMobilePanel}
        />

        {/* Floating Context Panel - appears when element is selected */}
        {showFloatingContext && state.selectedId && (
          <MobileFloatingContextPanel
            onOpenProperties={() => {
              setShowMobileMenu(true);
              setActiveMobilePanel('properties');
            }}
            onOpenLayers={() => {
              setShowMobileMenu(true);
              setActiveMobilePanel('layers');
            }}
          />
        )}
      </div>

      {/* Modals */}
      <MobileHelpModal
        showHelp={state.showHelp}
        setShowHelp={state.setShowHelp}
      />

      {show3DPreview && (
        <Preview3D
          designImage={preview3DImage}
          productType={designType}
          onClose={() => setShow3DPreview(false)}
        />
      )}

      <PrintExportModal
        isOpen={showPrintExport}
        onClose={() => setShowPrintExport(false)}
        stageRef={state.stageRef}
        designType={designType}
      />

      {/* Hidden File Inputs */}
      <input
        type="file"
        ref={state.imageUploadRef}
        onChange={actions.handleImageUpload}
        accept="image/*"
        style={{ display: 'none' }}
      />
      <input
        type="file"
        ref={state.backgroundInputRef}
        onChange={actions.handleBackgroundUpload}
        accept="image/*"
        style={{ display: 'none' }}
      />
      <input
        type="file"
        ref={state.shapeImageInputRef}
        onChange={actions.handleShapeImageUpload}
        accept="image/*"
        style={{ display: 'none' }}
      />

      {/* Alert Dialog */}
      <AlertDialog
        isOpen={alertState.isOpen}
        onClose={closeAlert}
        onConfirm={alertState.onConfirm}
        title={alertState.title}
        message={alertState.message}
        type={alertState.type}
        confirmText={alertState.confirmText}
        cancelText={alertState.cancelText}
        showCancel={alertState.showCancel}
      />

      {/* Toast Notifications */}
      {toasts.map(toast => (
        <Toast
          key={toast.id}
          message={toast.message}
          type={toast.type}
          isVisible={true}
          onClose={() => hideToast(toast.id)}
          duration={toast.duration}
        />
      ))}
    </div>
  );
};

export default DesignEditorMobile;
