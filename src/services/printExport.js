// src/services/printExport.js
class PrintExportService {
  constructor() {
    this.baseUrl = 'https://leditor.demonodeversion.com:6486';
  }

  // Standard print specifications
  getPrintSpecs(designType) {
    const specs = {
      'flyer': { width: 210, height: 297, bleed: 3, unit: 'mm', dpi: 300 }, // A4
      'banner': { width: 1200, height: 400, bleed: 0, unit: 'px', dpi: 72 },
      'visiting-card': { width: 90, height: 50, bleed: 2, unit: 'mm', dpi: 300 },
      'travel-cup': { width: 200, height: 150, bleed: 3, unit: 'mm', dpi: 300 }
    };
    return specs[designType] || specs['flyer'];
  }

  // Export with print-ready settings
  async exportPrintReady(canvasRef, designType, options = {}) {
    const {
      format = 'png',
      includeBleed = true,
      includeCropMarks = true,
      colorMode = 'cmyk',
      resolution = 300
    } = options;

    const specs = this.getPrintSpecs(designType);
    
    try {
      const stage = canvasRef;
      const pixelRatio = resolution / 96;
      
      // Get canvas size from stage children (the actual artboard)
      const canvasWidth = stage.children[0]?.children[0]?.width() || stage.width();
      const canvasHeight = stage.children[0]?.children[0]?.height() || stage.height();
      
      // Temporarily reset zoom and pan
      const originalScale = { x: stage.scaleX(), y: stage.scaleY() };
      const originalPos = { x: stage.x(), y: stage.y() };
      
      stage.scale({ x: 1, y: 1 });
      stage.position({ x: 0, y: 0 });
      
      const dataURL = stage.toDataURL({
        mimeType: 'image/png',
        quality: 1,
        pixelRatio: pixelRatio,
        width: canvasWidth,
        height: canvasHeight
      });
      
      // Restore zoom and pan
      stage.scale(originalScale);
      stage.position(originalPos);
      
      // Send to backend for processing
      const response = await fetch(`${this.baseUrl}/api/export/print-ready`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          image: dataURL,
          designType,
          format,
          includeBleed,
          includeCropMarks,
          colorMode,
          resolution,
          specs
        })
      });

      if (!response.ok) throw new Error('Export failed');
      
      return await response.blob();
    } catch (error) {
      console.warn('API export failed, using client-side:', error);
      return this.exportClientSide(canvasRef, resolution);
    }
  }

  // Client-side export fallback
  exportClientSide(canvasRef, resolution) {
    return new Promise((resolve) => {
      const stage = canvasRef;
      const pixelRatio = resolution / 96;
      
      // Get canvas size from stage children (the actual artboard)
      const canvasWidth = stage.children[0]?.children[0]?.width() || stage.width();
      const canvasHeight = stage.children[0]?.children[0]?.height() || stage.height();
      
      // Temporarily reset zoom and pan
      const originalScale = { x: stage.scaleX(), y: stage.scaleY() };
      const originalPos = { x: stage.x(), y: stage.y() };
      
      stage.scale({ x: 1, y: 1 });
      stage.position({ x: 0, y: 0 });
      
      const dataURL = stage.toDataURL({
        mimeType: 'image/png',
        quality: 1,
        pixelRatio: pixelRatio,
        width: canvasWidth,
        height: canvasHeight
      });
      
      // Restore zoom and pan
      stage.scale(originalScale);
      stage.position(originalPos);
      
      // Convert dataURL to blob
      fetch(dataURL)
        .then(res => res.blob())
        .then(blob => resolve(blob));
    });
  }



  // Generate print specifications document
  generateSpecsDocument(designType) {
    const specs = this.getPrintSpecs(designType);
    return {
      dimensions: `${specs.width} x ${specs.height} ${specs.unit}`,
      bleed: `${specs.bleed} ${specs.unit}`,
      resolution: `${specs.dpi} DPI`,
      colorMode: 'CMYK',
      format: 'PDF/X-4',
      notes: [
        'All fonts should be embedded or outlined',
        'Images should be at least 300 DPI',
        'Colors will be converted to CMYK',
        'Bleed area included for trimming',
        'Crop marks included for cutting guide'
      ]
    };
  }
}

const printExportService = new PrintExportService();
export default printExportService;
