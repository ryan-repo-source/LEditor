// components/DesignEditor/DesignEditor.js
import React, { useCallback, useEffect } from 'react';
import { renderElement } from './CanvasElements';
import './DesignEditor.css';
import Imaged from '../../Image';

// Components
import EditorHeader from './components/EditorHeader';
import LeftSidebar from './components/LeftSidebar';
import CanvasArea from './components/CanvasArea';
import RightSidebar from './components/RightSidebar';
import HelpModal from './components/HelpModal';
import PreviewModal from './components/PreviewModal';
import './components/PreviewModal.css';
import Preview3D from '../Preview3D/Preview3D';
import PrintExportModal from '../PrintExport/PrintExportModal';

// Hooks
import { useDesignEditor } from './hooks/useDesignEditor';
import { useDesignEditorActions } from './hooks/useDesignEditorActions';
import { useDesignEditorEffects } from './hooks/useDesignEditorEffects';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';
import { useAlert } from './hooks/useAlert';
import { useToast } from './hooks/useToast';
import AlertDialog from './components/AlertDialog';
import Toast from './components/Toast';

const DesignEditor = ({ product, template, onSave, isMobile, designType, handleSelectTemplate }) => {
  // Use custom hooks to manage state
  const state = useDesignEditor({ product, template, designType });

  // Alert system
  const { alertState, showConfirm, closeAlert } = useAlert();
  const { toasts, showSuccess, showError, showWarning, showInfo, hideToast } = useToast();

  // Use custom hook for actions
  const actions = useDesignEditorActions(state, { showConfirm, showSuccess, showError, showWarning, showInfo });

  // Use custom hook for effects
  useDesignEditorEffects(state, { product, template, designType }, actions);

  // Use custom hook for keyboard shortcuts
  useKeyboardShortcuts(state, actions);

  const [show3DPreview, setShow3DPreview] = React.useState(false);
  const [preview3DImage, setPreview3DImage] = React.useState(null);
  const [showPrintExport, setShowPrintExport] = React.useState(false);

  const handle3DPreview = useCallback(() => {
    if (state.stageRef.current) {
      const dataURL = state.stageRef.current.toDataURL();
      setPreview3DImage(dataURL);
      setShow3DPreview(true);
    }
  }, [state.stageRef]);

  // Render element with common props
  const renderElementWithProps = useCallback((element) => {
    const isVisible = state.layerVisibility[element.id] !== false && element.visible !== false;
    const isLocked = state.layerLock[element.id] || element.locked;
    const isSelected = state.selectedId === element.id || state.selectedIds.includes(element.id);

    const canSelect = !state.isPreviewMode && !isLocked && state.currentTool !== 'pen' && state.currentTool !== 'draw' && !state.isSpacePressed;
    const canDrag = !state.isPreviewMode && !isLocked && (state.currentTool === 'move' || state.currentTool === 'transform') && !state.isSpacePressed;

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
  }, [state, actions]);

  return (
    <div className="design-editor">
      <EditorHeader
        designType={designType}
        currentSide={state.currentSide}
        switchSide={actions.switchSide}
        currentTool={state.currentTool}
        setTransformTool={actions.setTransformTool}
        setMoveTool={actions.setMoveTool}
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
        isPreviewMode={state.isPreviewMode}
        setIsPreviewMode={state.setIsPreviewMode}
        showHelp={state.showHelp}
        setShowHelp={state.setShowHelp}
        handleSave={actions.handleSave}
        handleSaveAsDefault={actions.handleSaveAsDefault}
        handleExport={actions.handleExport}
        isAdmin={state.isAdmin}
        groupElements={actions.groupElements}
        ungroupElements={actions.ungroupElements}
        elements={state.elements}
        handle3DPreview={handle3DPreview}
        handlePrintExport={() => setShowPrintExport(true)}
      />

      <div className="editor-main">
        <LeftSidebar
          isMobile={isMobile}
          isPreviewMode={state.isPreviewMode}
          leftSidebarTab={state.leftSidebarTab}
          setLeftSidebarTab={state.setLeftSidebarTab}
          currentTool={state.currentTool}
          setCurrentTool={state.setCurrentTool}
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
        />

        <CanvasArea
          isMobile={isMobile}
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
        />

        <RightSidebar
          isMobile={isMobile}
          isPreviewMode={state.isPreviewMode}
          rightTab={state.rightTab}
          setRightTab={state.setRightTab}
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
        />

        <HelpModal 
          showHelp={state.showHelp} 
          setShowHelp={state.setShowHelp} 
        />

        <PreviewModal
          isOpen={state.isPreviewMode}
          onClose={() => state.setIsPreviewMode(false)}
          stageRef={state.stageRef}
          canvasSize={state.canvasSize}
          designType={designType}
          currentSide={state.currentSide}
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

        {/* Alert Dialog (for confirmations only) */}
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
    </div>
  );
};

export default DesignEditor;
