// src/components/DesignEditor/components/LayersPanel.jsx
import React, { useState } from 'react';
import { 
  FiType, FiSquare, FiCircle, FiMinus, FiArrowRight, 
  FiStar, FiTriangle, FiHexagon, FiImage, FiEye, 
  FiEyeOff, FiLock, FiUnlock, FiMove, FiTrash2, FiLayers
} from 'react-icons/fi';

const LayersPanel = ({
  elements,
  selectedId,
  setSelectedId,
  layerVisibility,
  layerLock,
  toggleLayerVisibility,
  toggleLayerLock,
  moveLayerUp,
  moveLayerDown,
  reorderLayers,
  deleteElement
}) => {
  const [draggedIndex, setDraggedIndex] = useState(null);
  const [dragOverIndex, setDragOverIndex] = useState(null);
  const [touchStartY, setTouchStartY] = useState(null);
  const [touchCurrentY, setTouchCurrentY] = useState(null);
  const [isDraggingFromHandle, setIsDraggingFromHandle] = useState(false);

  const filteredElements = elements.filter(element =>
    element &&
    element.id &&
    element.type &&
    (element.type !== 'path' || (element.svgPath && element.svgPath.length > 0))
  );

  const handleDragStart = (e, index) => {
    setDraggedIndex(index);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', index);
    e.currentTarget.style.opacity = '0.4';
  };

  const handleDragOver = (e, index) => {
    e.preventDefault();
    e.stopPropagation();
    if (draggedIndex !== null && draggedIndex !== index) {
      setDragOverIndex(index);
    }
  };

  const handleDragLeave = () => {
    setDragOverIndex(null);
  };

  const handleDrop = (e, dropIndex) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (draggedIndex === null || draggedIndex === dropIndex) {
      setDraggedIndex(null);
      setDragOverIndex(null);
      return;
    }

    const newElements = [...filteredElements];
    const [draggedElement] = newElements.splice(draggedIndex, 1);
    newElements.splice(dropIndex, 0, draggedElement);

    if (reorderLayers) {
      reorderLayers(newElements);
    }

    setDraggedIndex(null);
    setDragOverIndex(null);
  };

  const handleDragEnd = (e) => {
    e.currentTarget.style.opacity = '1';
    setDraggedIndex(null);
    setDragOverIndex(null);
  };

  // Touch event handlers for mobile - only from drag handle
  const handleDragHandleTouchStart = (e, index) => {
    e.stopPropagation(); // Prevent layer click
    if (layerLock[filteredElements[index].id]) return;

    setIsDraggingFromHandle(true);
    setDraggedIndex(index);
    setTouchStartY(e.touches[0].clientY);

    // Find the parent layer-item and set opacity
    const layerItem = e.currentTarget.closest('.layer-item');
    if (layerItem) {
      layerItem.style.opacity = '0.4';
    }
  };

  const handleDragHandleTouchMove = (e, index) => {
    if (!isDraggingFromHandle || draggedIndex === null) return;

    // Prevent scrolling while dragging
    e.preventDefault();
    e.stopPropagation();

    const touchY = e.touches[0].clientY;
    setTouchCurrentY(touchY);

    // Calculate which layer we're over based on touch position
    const layerElements = document.querySelectorAll('.layer-item');
    let newDragOverIndex = null;

    layerElements.forEach((el, idx) => {
      const rect = el.getBoundingClientRect();
      if (touchY >= rect.top && touchY <= rect.bottom) {
        newDragOverIndex = idx;
      }
    });

    if (newDragOverIndex !== null && newDragOverIndex !== draggedIndex) {
      setDragOverIndex(newDragOverIndex);
    }
  };

  const handleDragHandleTouchEnd = (e, index) => {
    if (!isDraggingFromHandle || draggedIndex === null) return;

    // Find the parent layer-item and reset opacity
    const layerItem = e.currentTarget.closest('.layer-item');
    if (layerItem) {
      layerItem.style.opacity = '1';
    }

    if (dragOverIndex !== null && dragOverIndex !== draggedIndex) {
      // Perform the reorder
      const newElements = [...filteredElements];
      const [draggedElement] = newElements.splice(draggedIndex, 1);
      newElements.splice(dragOverIndex, 0, draggedElement);

      if (reorderLayers) {
        reorderLayers(newElements);
      }
    }

    setDraggedIndex(null);
    setDragOverIndex(null);
    setTouchStartY(null);
    setTouchCurrentY(null);
    setIsDraggingFromHandle(false);
  };

  const getLayerIcon = (type) => {
    const icons = {
      text: <FiType />,
      rect: <FiSquare />,
      circle: <FiCircle />,
      line: <FiMinus />,
      arrow: <FiArrowRight />,
      star: <FiStar />,
      triangle: <FiTriangle />,
      polygon: <FiHexagon />,
      image: <FiImage />
    };
    return icons[type] || <FiSquare />;
  };

  const getLayerName = (element) => {
    if (element.name) return element.name;
    if (element.type === 'text') {
      return (element.text || 'Text').substring(0, 20);
    }
    return element.type.charAt(0).toUpperCase() + element.type.slice(1);
  };

  const handleLayerClick = (e, elementId) => {
    e.stopPropagation();
    if (setSelectedId) {
      setSelectedId(elementId);
    }
  };

  const handleDelete = (e, elementId) => {
    e.stopPropagation();
    if (deleteElement) {
      deleteElement(elementId);
    }
  };

  return (
    <div className="layers-panel">
      <div className="panel-header-layers">
        <h3 className="panel-title">Layers</h3>
        <span className="layers-count">{filteredElements.length}</span>
      </div>
      <div className="layers-list">
        {filteredElements.map((element, index) => (
          <div
            key={element.id}
            draggable={!layerLock[element.id]}
            onDragStart={(e) => handleDragStart(e, index)}
            onDragOver={(e) => handleDragOver(e, index)}
            onDragLeave={handleDragLeave}
            onDrop={(e) => handleDrop(e, index)}
            onDragEnd={handleDragEnd}
            className={`layer-item ${selectedId === element.id ? 'active' : ''} ${dragOverIndex === index ? 'drag-over' : ''}`}
            onClick={(e) => handleLayerClick(e, element.id)}
          >
            <div
              className="layer-drag-handle"
              onTouchStart={(e) => handleDragHandleTouchStart(e, index)}
              onTouchMove={(e) => handleDragHandleTouchMove(e, index)}
              onTouchEnd={(e) => handleDragHandleTouchEnd(e, index)}
            >
              <FiMove />
            </div>
            <div className="layer-meta">
              <span className="layer-type">
                {getLayerIcon(element.type)}
              </span>
              <span className="layer-name" title={getLayerName(element)}>
                {getLayerName(element)}
              </span>
            </div>
            <div className="layer-controls">
              <button
                className={`icon-btn ${layerVisibility[element.id] === false ? 'inactive' : ''}`}
                onClick={(e) => {
                  e.stopPropagation();
                  toggleLayerVisibility(element.id);
                }}
                title="Toggle Visibility"
              >
                {layerVisibility[element.id] === false ? <FiEyeOff /> : <FiEye />}
              </button>
              <button
                className={`icon-btn ${layerLock[element.id] ? 'active' : ''}`}
                onClick={(e) => {
                  e.stopPropagation();
                  toggleLayerLock(element.id);
                }}
                title="Toggle Lock"
              >
                {layerLock[element.id] ? <FiLock /> : <FiUnlock />}
              </button>
              <button
                className="icon-btn icon-btn-delete"
                onClick={(e) => handleDelete(e, element.id)}
                title="Delete Layer"
              >
                <FiTrash2 />
              </button>
            </div>
          </div>
        ))}
        {filteredElements.length === 0 && (
          <div className="empty-layers">
            <FiLayers className="empty-icon" />
            <p>No layers yet</p>
            <span>Add elements to get started</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default LayersPanel;
