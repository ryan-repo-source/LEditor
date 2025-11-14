// src/components/DesignEditor/components/LeftSidebar.jsx
import React from 'react';
import { FiTool, FiSquare, FiGrid, FiImage } from 'react-icons/fi';
import ToolsSection from './ToolsSection';
import ElementsSection from './ElementsSection';
import TemplatesSection from './TemplatesSection';
import GallerySection from './GallerySection';

const LeftSidebar = ({
  isMobile,
  isPreviewMode,
  leftSidebarTab,
  setLeftSidebarTab,
  currentTool,
  setCurrentTool,
  zoomIn,
  zoomOut,
  resetZoom,
  addElement,
  imageUploadRef,
  filteredTemplates,
  handleSelectTemplate,
  selectedCategory,
  setSelectedCategory,
  galleryImages,
  selectedGalleryCategory,
  setSelectedGalleryCategory,
  galleryCategories,
  galleryVisibleCount,
  handleGalleryScroll,
  galleryGridRef,
  addGalleryImage,
  setDrawTool,
  setPenTool
}) => {
  if (isMobile || isPreviewMode) return null;

  return (
    <div className="left-sidebar-canva">
      {/* Sidebar Navigation */}
      <div className="sidebar-nav">
        <button
          className={`sidebar-nav-btn ${leftSidebarTab === 'tools' ? 'active' : ''}`}
          onClick={() => setLeftSidebarTab('tools')}
          data-tooltip="Tools"
        >
          <FiTool />
        </button>
        <button
          className={`sidebar-nav-btn ${leftSidebarTab === 'elements' ? 'active' : ''}`}
          onClick={() => setLeftSidebarTab('elements')}
          data-tooltip="Elements"
        >
          <FiSquare />
        </button>
        <button
          className={`sidebar-nav-btn ${leftSidebarTab === 'templates' ? 'active' : ''}`}
          onClick={() => setLeftSidebarTab('templates')}
          data-tooltip="Templates"
        >
          <FiGrid />
        </button>
        <button
          className={`sidebar-nav-btn ${leftSidebarTab === 'gallery' ? 'active' : ''}`}
          onClick={() => setLeftSidebarTab('gallery')}
          data-tooltip="Art Gallery"
        >
          <FiImage />
        </button>
      </div>

      {/* Sidebar Content */}
      <div className="sidebar-content">
        {leftSidebarTab === 'tools' && (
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

        {leftSidebarTab === 'elements' && (
          <ElementsSection
            addElement={addElement}
            imageUploadRef={imageUploadRef}
          />
        )}

        {leftSidebarTab === 'templates' && (
          <TemplatesSection
            filteredTemplates={filteredTemplates}
            handleSelectTemplate={handleSelectTemplate}
            selectedCategory={selectedCategory}
            setSelectedCategory={setSelectedCategory}
          />
        )}

        {leftSidebarTab === 'gallery' && (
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
      </div>
    </div>
  );
};

export default LeftSidebar;
