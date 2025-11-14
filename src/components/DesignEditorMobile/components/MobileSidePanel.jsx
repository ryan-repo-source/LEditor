// src/components/DesignEditorMobile/components/MobileSidePanel.jsx
import React from 'react';
import { FiX, FiTool, FiSquare, FiGrid, FiImage, FiSettings, FiLayers, FiZap } from 'react-icons/fi';
import ToolsSection from '../../DesignEditor/components/ToolsSection';
import ElementsSection from '../../DesignEditor/components/ElementsSection';
import TemplatesSection from '../../DesignEditor/components/TemplatesSection';
import GallerySection from '../../DesignEditor/components/GallerySection';
import PropertiesPanel from '../../DesignEditor/components/PropertiesPanel';
import LayersPanel from '../../DesignEditor/components/LayersPanel';
import SmartTools from '../../SmartTools/SmartTools';

const MobileSidePanel = ({
  isOpen,
  onClose,
  activePanel,
  setActivePanel,
  // Tools props
  currentTool,
  setCurrentTool,
  zoom,
  zoomIn,
  zoomOut,
  resetZoom,
  setDrawTool,
  setPenTool,
  // Elements props
  addElement,
  imageUploadRef,
  // Templates props
  filteredTemplates,
  handleSelectTemplate,
  selectedCategory,
  setSelectedCategory,
  // Gallery props
  galleryImages,
  selectedGalleryCategory,
  setSelectedGalleryCategory,
  galleryCategories,
  galleryVisibleCount,
  handleGalleryScroll,
  galleryGridRef,
  addGalleryImage,
  // Properties props
  selectedId,
  elements,
  handleTransform,
  handleColorChange,
  formatText,
  beginEditPath,
  designType,
  currentSide,
  setElements,
  setFrontElements,
  setBackElements,
  setIsPenToolActive,
  setEditingPath,
  shapeImageInputRef,
  // Layers props
  selectedIds,
  setSelectedId,
  layerVisibility,
  layerLock,
  toggleLayerVisibility,
  toggleLayerLock,
  moveLayerUp,
  moveLayerDown,
  reorderLayers,
  deleteElement,
  // Background props
  backgroundInputRef,
  backgroundColor,
  setBackgroundColor
}) => {
  const panels = [
    { id: 'tools', icon: <FiTool />, label: 'Tools' },
    { id: 'elements', icon: <FiSquare />, label: 'Elements' },
    { id: 'templates', icon: <FiGrid />, label: 'Templates' },
    { id: 'gallery', icon: <FiImage />, label: 'Gallery' },
    { id: 'properties', icon: <FiSettings />, label: 'Properties' },
    { id: 'layers', icon: <FiLayers />, label: 'Layers' },
    { id: 'smart', icon: <FiZap />, label: 'Smart' }
  ];

  return (
    <>
      {/* Overlay */}
      {isOpen && <div className="mobile-panel-overlay" onClick={onClose} />}

      {/* Side Panel */}
      <div className={`mobile-side-panel ${isOpen ? 'open' : ''}`}>
        <div className="mobile-panel-header">
          <h3 className="mobile-panel-title">
            {panels.find(p => p.id === activePanel)?.label || 'Menu'}
          </h3>
          <button className="mobile-panel-close" onClick={onClose}>
            <FiX />
          </button>
        </div>

        <div className="mobile-panel-tabs">
          {panels.map(panel => (
            <button
              key={panel.id}
              className={`mobile-panel-tab ${activePanel === panel.id ? 'active' : ''}`}
              onClick={() => setActivePanel(panel.id)}
            >
              {panel.icon}
              <span>{panel.label}</span>
            </button>
          ))}
        </div>

        <div className="mobile-panel-content">
          {activePanel === 'tools' && (
            <ToolsSection
              currentTool={currentTool}
              setCurrentTool={setCurrentTool}
              zoomIn={zoomIn}
              zoomOut={zoomOut}
              resetZoom={resetZoom}
              setDrawTool={setDrawTool}
              setPenTool={setPenTool}
            />
          )}

          {activePanel === 'elements' && (
            <ElementsSection
              addElement={addElement}
              imageUploadRef={imageUploadRef}
            />
          )}

          {activePanel === 'templates' && (
            <TemplatesSection
              filteredTemplates={filteredTemplates}
              handleSelectTemplate={handleSelectTemplate}
              selectedCategory={selectedCategory}
              setSelectedCategory={setSelectedCategory}
            />
          )}

          {activePanel === 'gallery' && (
            <GallerySection
              galleryImages={galleryImages}
              selectedGalleryCategory={selectedGalleryCategory}
              setSelectedGalleryCategory={setSelectedGalleryCategory}
              galleryCategories={galleryCategories}
              galleryVisibleCount={galleryVisibleCount}
              handleGalleryScroll={handleGalleryScroll}
              galleryGridRef={galleryGridRef}
              addGalleryImage={addGalleryImage}
            />
          )}

          {activePanel === 'properties' && selectedId && (
            <PropertiesPanel
              selectedId={selectedId}
              elements={elements}
              handleTransform={handleTransform}
              handleColorChange={handleColorChange}
              formatText={formatText}
              beginEditPath={beginEditPath}
              designType={designType}
              currentSide={currentSide}
              setElements={setElements}
              setFrontElements={setFrontElements}
              setBackElements={setBackElements}
              setIsPenToolActive={setIsPenToolActive}
              setEditingPath={setEditingPath}
              shapeImageInputRef={shapeImageInputRef}
            />
          )}

          {activePanel === 'layers' && (
            <LayersPanel
              elements={elements}
              selectedId={selectedId}
              setSelectedId={setSelectedId}
              layerVisibility={layerVisibility}
              layerLock={layerLock}
              toggleLayerVisibility={toggleLayerVisibility}
              toggleLayerLock={toggleLayerLock}
              moveLayerUp={moveLayerUp}
              moveLayerDown={moveLayerDown}
              reorderLayers={reorderLayers}
              deleteElement={deleteElement}
            />
          )}

          {activePanel === 'smart' && (
            <SmartTools
              selectedId={selectedId}
              selectedIds={selectedIds}
              elements={elements}
              setElements={setElements}
              designType={designType}
              currentSide={currentSide}
              setFrontElements={setFrontElements}
              setBackElements={setBackElements}
            />
          )}
        </div>
      </div>
    </>
  );
};

export default MobileSidePanel;
