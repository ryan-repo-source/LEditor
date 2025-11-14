// src/components/DesignEditor/components/TemplatesSection.jsx
import React from 'react';
import { FiSquare } from 'react-icons/fi';

const TemplatesSection = ({
  filteredTemplates,
  handleSelectTemplate,
  selectedCategory,
  setSelectedCategory
}) => {
  return (
    <div className="sidebar-section templates-section">
      <div className="section-header">
        <h3 className="section-title">Templates</h3>
        <span className="templates-count">{filteredTemplates.length} available</span>
      </div>

      {/* Filter Dropdown */}
      <div className="templates-filter">
        <select
          className="filter-dropdown"
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
        >
          <option value="All">All Templates</option>
          <option value="flyer">Flyer</option>
          <option value="banner">Banner</option>
          <option value="visiting-card">Visiting Card</option>
        </select>
      </div>

      {/* Templates Grid */}
      <div className="templates-grid-modern">
        {filteredTemplates.length > 0 ? (
          filteredTemplates.map((template) => (
            <div
              key={template.id}
              className={`template-card ${(template.designType === 'banner' || template.designType === 'visiting-card') ? 'template-card-banner' : ''}`}
              onClick={() => handleSelectTemplate(template)}
            >
              <div className="template-preview-modern">
                <img
                  src={template.preview}
                  alt={template.name}
                  className="template-image"
                  onError={(e) => {
                    e.target.style.display = 'none';
                    e.target.nextSibling.style.display = 'flex';
                  }}
                />
                <div className="template-placeholder-modern" style={{ display: 'none' }}>
                  <FiSquare />
                </div>
              </div>
              <div className="template-info">
                <h4 className="template-title">{template.name}</h4>
                <span className="template-type">{template.designType}</span>
              </div>
            </div>
          ))
        ) : (
          <div className="no-templates-modern">
            <div className="no-templates-icon">
              <FiSquare />
            </div>
            <h4>No Templates Available</h4>
            <p>Templates are being loaded...</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default TemplatesSection;
