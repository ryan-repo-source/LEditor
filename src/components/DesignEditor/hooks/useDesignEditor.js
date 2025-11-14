// src/components/DesignEditor/hooks/useDesignEditor.js
import { useState, useRef } from 'react';
import useImage from 'use-image';

export const useDesignEditor = ({ product, template, designType }) => {
  const [isAdmin, setIsAdmin] = useState(true);
  const [elements, setElements] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [selectedIds, setSelectedIds] = useState([]);
  const [productMaskImage, setProductMaskImage] = useState(null);
  const [backgroundImage, setBackgroundImage] = useState(null);
  const [backgroundOpacity, setBackgroundOpacity] = useState(1);
  const [backgroundColor, setBackgroundColor] = useState('#ffffff');
  const [currentTemplateId, setCurrentTemplateId] = useState(null);
  const [currentSide, setCurrentSide] = useState('front');
  const [frontElements, setFrontElements] = useState([]);
  const [backElements, setBackElements] = useState([]);
  const [frontBackground, setFrontBackground] = useState(null);
  const [backBackground, setBackBackground] = useState(null);
  const [frontBackgroundOpacity, setFrontBackgroundOpacity] = useState(1);
  const [backBackgroundOpacity, setBackBackgroundOpacity] = useState(1);

  // Tool states
  const [currentTool, setCurrentTool] = useState('transform');
  const [isPenToolActive, setIsPenToolActive] = useState(false);
  const [isDrawToolActive, setIsDrawToolActive] = useState(false);
  const [drawStrokeWidth, setDrawStrokeWidth] = useState(2);
  const [drawStrokeColor, setDrawStrokeColor] = useState('#000000');
  const [editingPath, setEditingPath] = useState(null);

  // UI states
  const [rightTab, setRightTab] = useState('properties');
  const [leftSidebarTab, setLeftSidebarTab] = useState('tools');
  const [canvasSize, setCanvasSize] = useState({ width: 500, height: 500 });
  const [history, setHistory] = useState([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [isPreviewMode, setIsPreviewMode] = useState(false);
  const [layerVisibility, setLayerVisibility] = useState({});
  const [layerLock, setLayerLock] = useState({});
  const [zoom, setZoom] = useState(1);
  const [showHelp, setShowHelp] = useState(false);
  const [isTemplateLoading, setIsTemplateLoading] = useState(false);
  const [panOffset, setPanOffset] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const [lastPanPoint, setLastPanPoint] = useState({ x: 0, y: 0 });
  const [currentPath, setCurrentPath] = useState(null);
  const [isSpacePressed, setIsSpacePressed] = useState(false);

  // Template states
  const [templates, setTemplates] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [filteredTemplates, setFilteredTemplates] = useState([]);

  // Gallery states
  const [selectedGalleryCategory, setSelectedGalleryCategory] = useState('Nature');
  const [galleryImages, setGalleryImages] = useState({});
  const [galleryVisibleCount, setGalleryVisibleCount] = useState(20);

  // Refs
  const stageRef = useRef();
  const transformerRef = useRef();
  const canvasContainerRef = useRef();
  const imageUploadRef = useRef();
  const backgroundInputRef = useRef();
  const shapeImageInputRef = useRef();
  const galleryGridRef = useRef(null);

  // Images
  const [productMaskImg] = useImage(productMaskImage);
  const [bgImg] = useImage(backgroundImage);

  return {
    // States
    isAdmin, setIsAdmin,
    elements, setElements,
    selectedId, setSelectedId,
    selectedIds, setSelectedIds,
    productMaskImage, setProductMaskImage,
    backgroundImage, setBackgroundImage,
    backgroundOpacity, setBackgroundOpacity,
    backgroundColor, setBackgroundColor,
    currentTemplateId, setCurrentTemplateId,
    currentSide, setCurrentSide,
    frontElements, setFrontElements,
    backElements, setBackElements,
    frontBackground, setFrontBackground,
    backBackground, setBackBackground,
    frontBackgroundOpacity, setFrontBackgroundOpacity,
    backBackgroundOpacity, setBackBackgroundOpacity,
    currentTool, setCurrentTool,
    isPenToolActive, setIsPenToolActive,
    isDrawToolActive, setIsDrawToolActive,
    drawStrokeWidth, setDrawStrokeWidth,
    drawStrokeColor, setDrawStrokeColor,
    editingPath, setEditingPath,
    rightTab, setRightTab,
    leftSidebarTab, setLeftSidebarTab,
    canvasSize, setCanvasSize,
    history, setHistory,
    historyIndex, setHistoryIndex,
    isPreviewMode, setIsPreviewMode,
    layerVisibility, setLayerVisibility,
    layerLock, setLayerLock,
    zoom, setZoom,
    showHelp, setShowHelp,
    isTemplateLoading, setIsTemplateLoading,
    panOffset, setPanOffset,
    isPanning, setIsPanning,
    lastPanPoint, setLastPanPoint,
    currentPath, setCurrentPath,
    isSpacePressed, setIsSpacePressed,
    templates, setTemplates,
    selectedCategory, setSelectedCategory,
    filteredTemplates, setFilteredTemplates,
    selectedGalleryCategory, setSelectedGalleryCategory,
    galleryImages, setGalleryImages,
    galleryVisibleCount, setGalleryVisibleCount,

    // Refs
    stageRef,
    transformerRef,
    canvasContainerRef,
    imageUploadRef,
    backgroundInputRef,
    shapeImageInputRef,
    galleryGridRef,

    // Images
    productMaskImg,
    bgImg,

    designType
  };
};
