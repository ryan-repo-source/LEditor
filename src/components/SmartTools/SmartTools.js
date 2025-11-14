// src/components/SmartTools/SmartTools.js
import React, { useState } from 'react';
import './SmartTools.css';
import smartToolsService from '../../services/smartTools';
import brandKitService from '../../services/brandKit';
import alertService from '../../utils/alertService';

const SmartTools = ({ 
  selectedId,
  selectedIds,
  elements, 
  setElements,
  designType,
  currentSide,
  setFrontElements,
  setBackElements
}) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [brandKits, setBrandKits] = useState(brandKitService.getBrandKits());
  const [newKitName, setNewKitName] = useState('');
  const [selectedKit, setSelectedKit] = useState(null);

  const handleRemoveBackground = async () => {
    if (!selectedId) {
      await alertService.showWarning('Please select an image first');
      return;
    }

    const element = elements.find(el => el.id === selectedId);
    if (!element || element.type !== 'image') {
      await alertService.showWarning('Please select an image to remove background');
      return;
    }

    setIsProcessing(true);
    try {
      const response = await fetch(element.src);
      const blob = await response.blob();
      const file = new File([blob], 'image.png', { type: 'image/png' });

      const processedImageUrl = await smartToolsService.removeBackground(file);
      
      setElements(prev => prev.map(el => 
        el.id === selectedId 
          ? { ...el, src: processedImageUrl }
          : el
      ));
      await alertService.showSuccess('Background removed successfully!');
    } catch (error) {
      console.error('Background removal failed:', error);
      await alertService.showError('Background removal failed. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleSaveBrandKit = async () => {
    if (!newKitName.trim()) {
      await alertService.showWarning('Please enter a brand kit name');
      return;
    }

    const colors = brandKitService.extractColorsFromDesign(elements);
    const fonts = brandKitService.extractFontsFromDesign(elements);

    if (colors.length === 0) {
      await alertService.showWarning('No colors found in current design');
      return;
    }

    // Store element color mapping
    const colorMapping = {};
    elements.forEach(el => {
      const color = el.fill || el.stroke || el.color;
      if (color) {
        colorMapping[el.id] = color;
      }
    });

    brandKitService.saveBrandKit({
      name: newKitName,
      colors,
      fonts,
      colorMapping
    });

    setBrandKits(brandKitService.getBrandKits());
    setNewKitName('');
    await alertService.showSuccess(`Brand kit "${newKitName}" saved with ${colors.length} colors!`);
  };

  const handleApplyKit = (kit) => {
    setSelectedKit(kit);
  };

  const categorizeElements = (elements) => {
    const categories = {
      backgrounds: [],
      shapes: [],
      text: [],
      lines: []
    };

    elements.forEach(el => {
      if (el.type === 'text') {
        categories.text.push(el);
      } else if (['rect', 'circle', 'triangle', 'star', 'polygon'].includes(el.type)) {
        // Large shapes are likely backgrounds
        const area = (el.width || 100) * (el.height || 100);
        if (area > 50000) {
          categories.backgrounds.push(el);
        } else {
          categories.shapes.push(el);
        }
      } else if (['line', 'path'].includes(el.type)) {
        categories.lines.push(el);
      }
    });

    return categories;
  };

  const applyColorToElement = (element, color) => {
    if (!color) return element;
    
    if (element.type === 'text') {
      return { ...element, fill: color };
    } else if (['rect', 'circle', 'triangle', 'star', 'polygon'].includes(element.type)) {
      return { ...element, fill: color };
    } else if (['line', 'path'].includes(element.type)) {
      return { ...element, stroke: color };
    } else if (element.type === 'image') {
      return element; // Don't change image colors
    }
    return element;
  };

  const applyColorToSelected = async (colorIndex) => {
    if (!selectedKit || !selectedKit.colors[colorIndex]) return;
    
    // Check if any elements are selected
    const hasSelection = selectedId || (selectedIds && selectedIds.length > 0);
    if (!hasSelection) {
      await alertService.showWarning('Please select an element first');
      return;
    }
    
    const colorObj = selectedKit.colors[colorIndex];
    const color = typeof colorObj === 'string' ? colorObj : colorObj.color;
    const targetIds = selectedIds && selectedIds.length > 0 ? selectedIds : [selectedId];
    let appliedCount = 0;

    const updateElements = (prev) => {
      return prev.map(el => {
        if (targetIds.includes(el.id)) {
          appliedCount++;
          return applyColorToElement(el, color);
        }
        return el;
      });
    };

    setElements(updateElements);

    if (designType === 'visiting-card') {
      if (currentSide === 'front') {
        setFrontElements(updateElements);
      } else {
        setBackElements(updateElements);
      }
    }

    const message = appliedCount > 1 
      ? `Applied ${color} to ${appliedCount} elements`
      : `Applied ${color} to selected element`;
    await alertService.showSuccess(message);
  };

  const getColorByRole = (colors, role) => {
    const colorObj = colors.find(c => c.role === role);
    if (colorObj) return typeof colorObj === 'string' ? colorObj : colorObj.color;
    
    if (role === 'primary') return typeof colors[0] === 'string' ? colors[0] : colors[0]?.color;
    if (role === 'secondary') return typeof colors[1] === 'string' ? colors[1] : colors[1]?.color;
    return typeof colors[2] === 'string' ? colors[2] : colors[2]?.color;
  };

  const findColorForElementRole = (colors, elementRole) => {
    // Find color that was originally used for this element role
    for (const colorObj of colors) {
      if (colorObj.originalRoles && colorObj.originalRoles.includes(elementRole)) {
        return typeof colorObj === 'string' ? colorObj : colorObj.color;
      }
    }
    
    // Fallback to role-based matching
    if (elementRole === 'background') return getColorByRole(colors, 'primary');
    if (elementRole === 'shape') return getColorByRole(colors, 'secondary');
    if (elementRole === 'text') return getColorByRole(colors, 'accent') || getColorByRole(colors, 'secondary');
    if (elementRole === 'line') return getColorByRole(colors, 'accent') || getColorByRole(colors, 'secondary');
    
    return getColorByRole(colors, 'primary');
  };

  const applyKitIntelligently = async () => {
    if (!selectedKit || selectedKit.colors.length === 0) return;

    let appliedCount = 0;
    const colorMapping = selectedKit.colorMapping || {};

    const updateElements = (prev) => {
      return prev.map(el => {
        // Skip images
        if (el.type === 'image') return el;
        
        // Use exact mapping by element ID
        if (colorMapping[el.id]) {
          appliedCount++;
          return applyColorToElement(el, colorMapping[el.id]);
        }
        
        return el;
      });
    };

    setElements(updateElements);

    if (designType === 'visiting-card') {
      if (currentSide === 'front') {
        setFrontElements(updateElements);
      } else {
        setBackElements(updateElements);
      }
    }

    await alertService.showSuccess(`Applied ${selectedKit.name} to ${appliedCount} elements`);
  };

  const handleDeleteKit = async (kitId, e) => {
    e.stopPropagation();
    const confirmed = await alertService.showConfirm({
      title: 'Delete Brand Kit',
      message: 'Are you sure you want to delete this brand kit?',
      confirmText: 'Delete',
      cancelText: 'Cancel'
    });
    if (confirmed) {
      brandKitService.deleteBrandKit(kitId);
      setBrandKits(brandKitService.getBrandKits());
      if (selectedKit?.id === kitId) setSelectedKit(null);
    }
  };

  return (
    <div className="smart-tools-panel">
      <div className="panel-section">
        <div className="section-header-smart">
          <h4>Background Remover</h4>
        </div>
        <p className="section-description">Select an image and remove its background</p>
        <button 
          onClick={handleRemoveBackground}
          disabled={!selectedId || isProcessing}
          className="smart-btn primary"
        >
          {isProcessing ? 'Processing...' : 'Remove Background'}
        </button>
      </div>

      <div className="panel-section">
        <div className="section-header-smart">
          <h4>Brand Kit Manager</h4>
        </div>
        <p className="section-description">Save and apply brand colors globally</p>
        
        <div className="brand-kit-save">
          <input
            type="text"
            placeholder="Brand Kit Name"
            value={newKitName}
            onChange={(e) => setNewKitName(e.target.value)}
            className="brand-input"
          />
          <button onClick={handleSaveBrandKit} className="smart-btn secondary">
            Save Colors
          </button>
        </div>

        {selectedKit ? (
          <div className="kit-apply-panel">
            <div className="kit-header">
              <strong>{selectedKit.name}</strong>
              <button onClick={() => setSelectedKit(null)} className="back-btn">← Back</button>
            </div>
            <div className="apply-actions">
              <p className="apply-instruction">Select an element and click a color below to apply</p>
            </div>
            <div className="color-palette">
              {selectedKit.colors.map((colorObj, i) => {
                const color = typeof colorObj === 'string' ? colorObj : colorObj.color;
                const role = typeof colorObj === 'object' ? colorObj.role : (i === 0 ? 'primary' : i === 1 ? 'secondary' : 'accent');
                const name = typeof colorObj === 'object' ? colorObj.name : color;
                
                return (
                  <button
                    key={i}
                    className={`color-apply-btn role-${role}`}
                    style={{ backgroundColor: color }}
                    onClick={() => applyColorToSelected(i)}
                    title={`Apply ${name} (${role}) to selected element`}
                  >
                    <span className="color-label">{name}</span>
                    <span className="color-role">{role}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="brand-kits-grid">
            {brandKits.length === 0 ? (
              <div className="empty-state">
                <p>No brand kits saved yet</p>
                <small>Save your current design colors to create a brand kit</small>
              </div>
            ) : (
              brandKits.map(kit => (
                <div key={kit.id} className="brand-kit-card" onClick={() => handleApplyKit(kit)}>
                  <div className="kit-card-header">
                    <strong>{kit.name}</strong>
                    <button 
                      onClick={(e) => handleDeleteKit(kit.id, e)}
                      className="kit-delete-btn"
                    >
                      ×
                    </button>
                  </div>
                  <div className="kit-preview">
                    {kit.colors.slice(0, 4).map((colorObj, i) => {
                      const color = typeof colorObj === 'string' ? colorObj : colorObj.color;
                      return (
                        <div 
                          key={i} 
                          className="preview-color" 
                          style={{ backgroundColor: color }}
                        />
                      );
                    })}
                  </div>
                  <small>{kit.colors.length} colors</small>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default SmartTools;
