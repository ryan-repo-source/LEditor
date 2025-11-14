// src/components/DesignEditor/components/GallerySection.jsx
import React from 'react';
import { FiImage } from 'react-icons/fi';
import Imaged from '../../../Image';

const GallerySection = ({
  galleryImages,
  selectedGalleryCategory,
  setSelectedGalleryCategory,
  galleryCategories,
  galleryVisibleCount,
  handleGalleryScroll,
  galleryGridRef,
  addGalleryImage
}) => {
  return (
    <div className="sidebar-section templates-section">
      <div className="section-header">
        <h3 className="section-title">Art Gallery</h3>
        <span className="gallery-count">
          {galleryImages[selectedGalleryCategory]?.length || 0} images
        </span>
      </div>

      {/* Category Filter */}
      <div className="gallery-filter">
        <select
          value={selectedGalleryCategory}
          onChange={(e) => setSelectedGalleryCategory(e.target.value)}
          className="filter-select"
        >
          {galleryCategories.map(category => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
      </div>

      {/* Gallery Grid */}
      <div
        className="gallery-grid"
        ref={galleryGridRef}
        onScroll={handleGalleryScroll}
        style={{ overflowY: 'auto' }}
      >
        {galleryImages[selectedGalleryCategory]?.length > 0 ? (
          galleryImages[selectedGalleryCategory]
            .slice(0, galleryVisibleCount)
            .map((image) => (
              <div
                key={image.id}
                className="gallery-item"
                onClick={() => addGalleryImage(image.path)}
                title={`Add ${image.name} to canvas`}
              >
                <div className="gallery-image-container">
                  <Imaged
                    src={image.path}
                    alt={image.name}
                    className="gallery-image"
                  />
                </div>
                <div className="gallery-item-info">
                  <span className="gallery-item-name">{image.name}</span>
                </div>
              </div>
            ))
        ) : (
          <div className="no-gallery-images">
            <div className="no-images-icon">
              <FiImage />
            </div>
            <h4>No Images in {selectedGalleryCategory}</h4>
          </div>
        )}
        {galleryImages[selectedGalleryCategory] &&
          galleryVisibleCount < galleryImages[selectedGalleryCategory].length && (
            <div style={{ padding: 12, textAlign: 'center', color: '#888' }}>
              Loading more...
            </div>
          )}
      </div>
    </div>
  );
};

export default GallerySection;
