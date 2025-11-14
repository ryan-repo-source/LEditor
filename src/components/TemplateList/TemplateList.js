import React, { useState, useEffect } from 'react';
import { FiPlus, FiX, FiImage, FiFileText, FiCreditCard, FiFlag } from 'react-icons/fi';
import './TemplateList.css';
import apiService from '../../services/api';

const TemplateList = ({ onSelectTemplate }) => {
  const [templates, setTemplates] = useState([]);
  const [filteredTemplates, setFilteredTemplates] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [customSize, setCustomSize] = useState({ width: 800, height: 600 });
  const [canvasName, setCanvasName] = useState('');

  const categories = [
    { id: 'all', name: 'All Templates', icon: FiImage },
    { id: 'flyer', name: 'Flyers', icon: FiFileText },
    { id: 'banner', name: 'Banners', icon: FiFlag },
    { id: 'visiting-card', name: 'Business Cards', icon: FiCreditCard },
    { id: 'travel-cup', name: 'Products', icon: FiImage }
  ];

  useEffect(() => {
    const loadTemplates = async () => {
      try {
        // Try to get templates from API first
        const data = await apiService.getTemplateIndex();
        setTemplates(data);
        setFilteredTemplates(data);
      } catch (error) {
        console.error('Error fetching templates from API:', error);
        // Fallback to direct fetch
        try {
          const response = await fetch('https://editor.demo-customproject.com/backend/templates/index.json');
          const data = await response.json();
          setTemplates(data);
          setFilteredTemplates(data);
        } catch (fallbackError) {
          console.error('Error fetching templates from fallback:', fallbackError);
        }
      }
    };

    loadTemplates();
  }, []);

  useEffect(() => {
    if (selectedCategory === 'all') {
      setFilteredTemplates(templates);
    } else {
      const filtered = templates.filter(template => template.designType === selectedCategory);
      setFilteredTemplates(filtered);
    }
  }, [templates, selectedCategory]);

  const handleCreateCustomCanvas = () => {
    if (!canvasName.trim()) {
      alert('Please enter a canvas name');
      return;
    }

    const customTemplate = {
      id: `custom-${Date.now()}`,
      name: canvasName,
      designType: 'custom',
      canvasSize: customSize,
      elements: [],
      backgroundImage: null,
      backgroundOpacity: 1,
      preview: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjE1MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZjVmNWY1Ii8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtZmFtaWx5PSJBcmlhbCIgZm9udC1zaXplPSIxNCIgZmlsbD0iIzk5OSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPkN1c3RvbSBDYW52YXM8L3RleHQ+PC9zdmc+'
    };

    onSelectTemplate(customTemplate);
    setShowCreateModal(false);
    setCanvasName('');
    setCustomSize({ width: 800, height: 600 });
  };

  const presetSizes = [
    { name: 'Social Media Post', width: 1080, height: 1080 },
    { name: 'Instagram Story', width: 1080, height: 1920 },
    { name: 'Facebook Cover', width: 1200, height: 630 },
    { name: 'YouTube Thumbnail', width: 1280, height: 720 },
    { name: 'A4 Document', width: 595, height: 842 },
    { name: 'Business Card', width: 350, height: 200 },
    { name: 'Web Banner', width: 728, height: 90 },
    { name: 'Custom', width: customSize.width, height: customSize.height }
  ];

  return (
    <div className="modern-template-gallery">
      <div className="gallery-header-section">
        <div className="gallery-header-content">
          <h1 className="gallery-main-title">Design Templates</h1>
          <p className="gallery-subtitle">Choose from our professional templates or create your own custom canvas</p>
        </div>
        <button className="create-new-btn" onClick={() => setShowCreateModal(true)}>
          <FiPlus className="btn-icon" />
          Create New
        </button>
      </div>

      <div className="category-filter-section">
        <div className="category-tabs">
          {categories.map(category => {
            const IconComponent = category.icon;
            return (
              <button
                key={category.id}
                className={`category-tab ${selectedCategory === category.id ? 'active' : ''}`}
                onClick={() => setSelectedCategory(category.id)}
              >
                <IconComponent className="category-icon" />
                <span>{category.name}</span>
                <span className="category-count">
                  {category.id === 'all' ? templates.length : templates.filter(t => t.designType === category.id).length}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="templates-grid-container">
        <div className="professional-templates-grid">
          {filteredTemplates.map(template => (
            <div key={template.id} className="professional-template-card" onClick={() => onSelectTemplate(template)}>
              <div className="template-image-container">
                <img src={template.preview} alt={template.name} className="professional-template-image" />
                <div className="template-overlay">
                  <button className="use-template-btn">Use Template</button>
                </div>
              </div>
              <div className="template-info-section">
                <h4 className="professional-template-title">{template.name}</h4>
                <span className="template-category-badge">{template.designType}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Custom Canvas Creation Modal */}
      {showCreateModal && (
        <div className="custom-canvas-modal-overlay">
          <div className="custom-canvas-modal">
            <div className="modal-header">
              <h3 className="modal-title">Create Custom Canvas</h3>
              <button className="modal-close-btn" onClick={() => setShowCreateModal(false)}>
                <FiX />
              </button>
            </div>
            
            <div className="modal-content">
              <div className="canvas-name-section">
                <label className="input-label">Canvas Name</label>
                <input
                  type="text"
                  className="canvas-name-input"
                  placeholder="Enter canvas name..."
                  value={canvasName}
                  onChange={(e) => setCanvasName(e.target.value)}
                />
              </div>

              <div className="preset-sizes-section">
                <label className="input-label">Choose Size Preset</label>
                <div className="preset-grid">
                  {presetSizes.map((preset, index) => (
                    <button
                      key={index}
                      className={`preset-size-btn ${
                        customSize.width === preset.width && customSize.height === preset.height ? 'active' : ''
                      }`}
                      onClick={() => setCustomSize({ width: preset.width, height: preset.height })}
                    >
                      <div className="preset-name">{preset.name}</div>
                      <div className="preset-dimensions">{preset.width} × {preset.height}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="custom-size-section">
                <label className="input-label">Custom Dimensions</label>
                <div className="size-inputs">
                  <div className="size-input-group">
                    <label>Width</label>
                    <input
                      type="number"
                      className="size-input"
                      value={customSize.width}
                      onChange={(e) => setCustomSize(prev => ({ ...prev, width: parseInt(e.target.value) || 0 }))}
                      min="100"
                      max="5000"
                    />
                    <span className="input-unit">px</span>
                  </div>
                  <div className="size-input-group">
                    <label>Height</label>
                    <input
                      type="number"
                      className="size-input"
                      value={customSize.height}
                      onChange={(e) => setCustomSize(prev => ({ ...prev, height: parseInt(e.target.value) || 0 }))}
                      min="100"
                      max="5000"
                    />
                    <span className="input-unit">px</span>
                  </div>
                </div>
              </div>

              <div className="canvas-preview-section">
                <label className="input-label">Preview</label>
                <div className="canvas-preview">
                  <div 
                    className="preview-canvas"
                    style={{
                      aspectRatio: `${customSize.width} / ${customSize.height}`,
                      maxWidth: '200px',
                      maxHeight: '150px'
                    }}
                  >
                    <span className="preview-dimensions">{customSize.width} × {customSize.height}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="modal-footer">
              <button className="modal-cancel-btn" onClick={() => setShowCreateModal(false)}>
                Cancel
              </button>
              <button className="modal-create-btn" onClick={handleCreateCustomCanvas}>
                Create Canvas
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TemplateList;
