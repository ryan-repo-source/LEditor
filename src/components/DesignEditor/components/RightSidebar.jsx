// src/components/DesignEditor/components/RightSidebar.jsx
import React from 'react';
import { FiSettings, FiLayers, FiZap } from 'react-icons/fi';
import PropertiesPanel from './PropertiesPanel';
import LayersPanel from './LayersPanel';
import SmartTools from '../../SmartTools/SmartTools';

const RightSidebar = ({
  isMobile,
  isPreviewMode,
  rightTab,
  setRightTab,
  selectedId,
  selectedIds,
  elements,
  handleTransform,
  layerVisibility,
  layerLock,
  toggleLayerVisibility,
  toggleLayerLock,
  moveLayerUp,
  moveLayerDown,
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
  setSelectedId,
  reorderLayers,
  deleteElement
}) => {
  if (isMobile || isPreviewMode) return null;

  return (
    <div className="right-sidebar">
      <div className="sidebar-tabs">
        <button
          className={`tab ${rightTab === 'properties' ? 'active' : ''}`}
          onClick={() => setRightTab('properties')}
        >
          <FiSettings /> Properties
        </button>
        <button
          className={`tab ${rightTab === 'layers' ? 'active' : ''}`}
          onClick={() => setRightTab('layers')}
        >
          <FiLayers /> Layers
        </button>
        <button
          className={`tab ${rightTab === 'smart' ? 'active' : ''}`}
          onClick={() => setRightTab('smart')}
        >
          <FiZap /> Smart
        </button>
      </div>

      {rightTab === 'properties' && selectedId && (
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

      {rightTab === 'layers' && (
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

      {rightTab === 'smart' && (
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
  );
};

export default RightSidebar;
