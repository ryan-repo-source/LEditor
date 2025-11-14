// src/components/DesignEditor/hooks/useDesignEditorEffects.js
import { useEffect, useCallback } from 'react';
import apiService from '../../../services/api';

export const useDesignEditorEffects = (state, props, actions) => {
  const { product, template, designType } = props;
  const {
    setElements,
    setSelectedId,
    setFrontElements,
    setBackElements,
    setFrontBackground,
    setBackBackground,
    setFrontBackgroundOpacity,
    setBackBackgroundOpacity,
    setBackgroundImage,
    setBackgroundOpacity,
    setCanvasSize,
    setProductMaskImage,
    setCurrentTemplateId,
    currentSide,
    templates,
    setTemplates,
    setFilteredTemplates,
    selectedCategory,
    galleryImages,
    setGalleryImages,
    setGalleryVisibleCount,
    galleryGridRef,
    selectedGalleryCategory,
    transformerRef,
    stageRef,
    currentTool,
    canvasSize
  } = state;

  // Gallery categories
  const galleryCategories = [
    'Nature', 'Abstract', 'Business', 'People',
    'Backgrounds', 'Textures', 'Patterns', 'Icons',
    'Photography', 'Illustrations', 'Graphics', 'Logos'
  ];

  // Gallery pagination reset effect
  useEffect(() => {
    setGalleryVisibleCount(20);
    if (galleryGridRef.current) galleryGridRef.current.scrollTop = 0;
  }, [selectedGalleryCategory, setGalleryVisibleCount, galleryGridRef]);

  // Initialize effect
  useEffect(() => {
    if (designType === 'visiting-card' && template) {
      // Load front side data
      const frontEls = template.frontElements ? template.frontElements.map(el => ({ ...el, id: Date.now().toString() + Math.random() })) : [];
      const backEls = template.backElements ? template.backElements.map(el => ({ ...el, id: Date.now().toString() + Math.random() })) : [];

      setFrontElements(frontEls);
      setBackElements(backEls);
      setFrontBackground(template.frontBackground || null);
      setBackBackground(template.backBackground || null);
      setFrontBackgroundOpacity(template.frontBackgroundOpacity || 1);
      setBackBackgroundOpacity(template.backBackgroundOpacity || 1);

      // Set current side elements
      setElements(currentSide === 'front' ? frontEls : backEls);
      setBackgroundImage(currentSide === 'front' ? (template.frontBackground || null) : (template.backBackground || null));
      setBackgroundOpacity(currentSide === 'front' ? (template.frontBackgroundOpacity || 1) : (template.backBackgroundOpacity || 1));
    } else if (template) {
      if (template.elements) {
        setElements(template.elements.map(el => ({
          ...el,
          id: Date.now().toString() + Math.random()
        })));
      }

      if (template.backgroundImage) {
        setBackgroundImage(template.backgroundImage);
      }

      if (template.backgroundOpacity !== undefined) {
        setBackgroundOpacity(template.backgroundOpacity);
      }
    }

    if (template?.canvasSize) {
      setCanvasSize(template.canvasSize);
      return;
    }

    // Canvas sizing based on design type and screen size
    const getCanvasSize = () => {
      const isMobileView = window.innerWidth <= 768;
      const isTabletView = window.innerWidth <= 1024;

      let baseSize;
      if (designType === 'banner') {
        baseSize = isMobileView ? { width: 300, height: 100 } :
          isTabletView ? { width: 400, height: 133 } :
            { width: 600, height: 200 };
      } else if (designType === 'visiting-card') {
        baseSize = isMobileView ? { width: 270, height: 162 } :
          isTabletView ? { width: 360, height: 216 } :
            { width: 450, height: 270 };
      } else if (designType === 'flyer') {
        baseSize = isMobileView ? { width: 240, height: 340 } :
          isTabletView ? { width: 320, height: 453 } :
            { width: 400, height: 566 };
      } else {
        baseSize = isMobileView ? { width: 300, height: 300 } :
          isTabletView ? { width: 400, height: 400 } :
            { width: 500, height: 500 };
      }
      return baseSize;
    };

    const newCanvasSize = getCanvasSize();
    setCanvasSize(newCanvasSize);

    if (product && product.image) {
      setProductMaskImage(product.image);
    }
  }, [template, product, designType, currentSide, setElements, setFrontElements, setBackElements, setFrontBackground, setBackBackground, setFrontBackgroundOpacity, setBackBackgroundOpacity, setBackgroundImage, setBackgroundOpacity, setCanvasSize, setProductMaskImage]);

  // Center canvas when stage is ready (only once on mount)
  useEffect(() => {
    if (stageRef.current && canvasSize.width && canvasSize.height && actions?.centerCanvas) {
      const timer = setTimeout(() => {
        actions.centerCanvas();
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [stageRef, canvasSize.width, canvasSize.height, actions]);

  // Fetch templates effect
  useEffect(() => {
    const fetchTemplates = async () => {
      try {
        // Try to get templates from API first
        const data = await apiService.getTemplateIndex();
        setTemplates(data);
        setFilteredTemplates(data);
      } catch (error) {
        console.error('Error fetching templates from API:', error);
        // Fallback to direct fetch if API fails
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

    fetchTemplates();
  }, [setTemplates, setFilteredTemplates]);

  // Filter templates by design type effect
  useEffect(() => {
    if (selectedCategory === 'All') {
      setFilteredTemplates(templates);
    } else {
      const filtered = templates.filter(template => {
        return template.designType === selectedCategory;
      });
      setFilteredTemplates(filtered);
    }
  }, [templates, selectedCategory, setFilteredTemplates]);

  // Template loading effect
  useEffect(() => {
    if (template) {
      setCurrentTemplateId(template.id);

      if (template.productMaskImage) {
        setProductMaskImage(template.productMaskImage);
      } else if (product && product.image) {
        setProductMaskImage(product.image);
      }
    }
  }, [template, product, designType, setCurrentTemplateId, setProductMaskImage]);

  // Professional transformer effect
  useEffect(() => {
    if (!transformerRef.current || !stageRef.current || currentTool !== 'transform') {
      if (transformerRef.current) {
        transformerRef.current.nodes([]);
        transformerRef.current.getLayer()?.batchDraw();
      }
      return;
    }

    const nodes = [];
    
    // Single selection
    if (state.selectedId) {
      const node = stageRef.current.findOne(`#${state.selectedId}`);
      if (node) nodes.push(node);
    }
    
    // Multi-selection
    if (state.selectedIds?.length > 0) {
      state.selectedIds.forEach(id => {
        const node = stageRef.current.findOne(`#${id}`);
        if (node) nodes.push(node);
      });
    }

    transformerRef.current.nodes(nodes);
    transformerRef.current.getLayer()?.batchDraw();
  }, [state.selectedId, state.selectedIds, state.elements, currentTool]);

  // Load gallery images effect
  useEffect(() => {
    const loadGalleryImages = async () => {
      const imageData = {};

      for (const category of galleryCategories) {
        const categoryLower = category.toLowerCase();
        const images = [];

        try {
          const response = await fetch(`/gallery/${categoryLower}/index.json`);
          if (response.ok) {
            const fileList = await response.json();

            for (const filename of fileList) {
              const imagePath = `/gallery/${categoryLower}/${filename}`;
              const nameWithoutExt = filename.replace(/\.[^/.]+$/, "");

              images.push({
                id: `${categoryLower}-${nameWithoutExt}`,
                name: nameWithoutExt.replace(/-_/g, ' ').replace(/_/g, ' ').replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
                path: imagePath,
                category: category
              });
            }
          } else {
            const extensions = ['jpg', 'jpeg', 'png', 'svg', 'webp'];
            const commonNames = [];

            for (let i = 1; i <= 100; i++) {
              commonNames.push(`${categoryLower}-_${i}`);
              commonNames.push(`${categoryLower}-${i}`);
              commonNames.push(`${categoryLower}_${i}`);
              commonNames.push(`image${i}`);
              commonNames.push(`photo${i}`);
            }

            commonNames.push('sample-' + categoryLower);

            for (const name of commonNames) {
              for (const ext of extensions) {
                try {
                  const imagePath = `/gallery/${categoryLower}/${name}.${ext}`;
                  const img = new Image();
                  img.onload = () => {
                    const existingImage = images.find(i => i.path === imagePath);
                    if (!existingImage) {
                      images.push({
                        id: `${categoryLower}-${name}-${ext}`,
                        name: name.replace(/-_/g, ' ').replace(/_/g, ' ').replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
                        path: imagePath,
                        category: category
                      });
                      setGalleryImages(prev => ({
                        ...prev,
                        [category]: [...(prev[category] || []).filter(img => img.id !== `${categoryLower}-${name}-${ext}`), {
                          id: `${categoryLower}-${name}-${ext}`,
                          name: name.replace(/-_/g, ' ').replace(/_/g, ' ').replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
                          path: imagePath,
                          category: category
                        }]
                      }));
                    }
                  };
                  img.onerror = () => {};
                  img.src = imagePath;
                } catch (error) {}
              }
            }
          }
        } catch (error) {
          console.log(`No index file found for category: ${category}, using fallback method`);
          images.length = 0;
        }

        imageData[category] = images;
      }

      setGalleryImages(imageData);
    };

    loadGalleryImages();
  }, [setGalleryImages]);
};
