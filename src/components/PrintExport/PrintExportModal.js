// src/components/PrintExport/PrintExportModal.js
import React, { useState } from 'react';
import './PrintExportModal.css';
import printExportService from '../../services/printExport';
import alertService from '../../utils/alertService';

const PrintExportModal = ({ isOpen, onClose, stageRef, designType }) => {
  const [format, setFormat] = useState('png');
  const [includeBleed, setIncludeBleed] = useState(true);
  const [includeCropMarks, setIncludeCropMarks] = useState(true);
  const [colorMode, setColorMode] = useState('cmyk');
  const [resolution, setResolution] = useState(300);
  const [isExporting, setIsExporting] = useState(false);

  const specs = printExportService.getPrintSpecs(designType);
  const specsDoc = printExportService.generateSpecsDocument(designType);

  const handleExport = async () => {
    if (!stageRef?.current) return;

    setIsExporting(true);
    try {
      const blob = await printExportService.exportPrintReady(
        stageRef.current,
        designType,
        { format: 'png', includeBleed, includeCropMarks, colorMode, resolution }
      );

      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `design-print-ready-${Date.now()}.png`;
      a.click();
      URL.revokeObjectURL(url);
      await alertService.showSuccess('Print-ready file exported successfully!');
    } catch (error) {
      console.error('Export failed:', error);
      await alertService.showError('Export failed: ' + error.message);
    } finally {
      setIsExporting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="print-export-modal-overlay" onClick={onClose}>
      <div className="print-export-modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Print-Ready Export</h2>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>

        <div className="modal-body">
          <div className="specs-section">
            <h3>Print Specifications</h3>
            <div className="specs-grid">
              <div className="spec-item">
                <label>Dimensions:</label>
                <span>{specsDoc.dimensions}</span>
              </div>
              <div className="spec-item">
                <label>Bleed:</label>
                <span>{specsDoc.bleed}</span>
              </div>
              <div className="spec-item">
                <label>Resolution:</label>
                <span>{specsDoc.resolution}</span>
              </div>
              <div className="spec-item">
                <label>Color Mode:</label>
                <span>{specsDoc.colorMode}</span>
              </div>
            </div>
          </div>

          <div className="export-options">
            <h3>Export Options</h3>
            
            <div className="option-group">
              <label>Format:</label>
              <select value={format} onChange={e => setFormat(e.target.value)}>
                <option value="png">PNG (Print-Ready)</option>
              </select>
              <small style={{fontSize: '11px', color: '#6b7280', marginTop: '4px', display: 'block'}}>Backend processing with bleed & crop marks</small>
            </div>

            <div className="option-group">
              <label>Color Mode:</label>
              <select value={colorMode} onChange={e => setColorMode(e.target.value)}>
                <option value="cmyk">CMYK (Print)</option>
                <option value="rgb">RGB (Digital)</option>
              </select>
            </div>

            <div className="option-group">
              <label>Resolution (DPI):</label>
              <select value={resolution} onChange={e => setResolution(Number(e.target.value))}>
                <option value="150">150 DPI (Draft)</option>
                <option value="300">300 DPI (Standard)</option>
                <option value="600">600 DPI (High Quality)</option>
              </select>
            </div>

            <div className="checkbox-group">
              <label>
                <input
                  type="checkbox"
                  checked={includeBleed}
                  onChange={e => setIncludeBleed(e.target.checked)}
                />
                Include Bleed Area ({specs.bleed}{specs.unit})
              </label>
            </div>

            <div className="checkbox-group">
              <label>
                <input
                  type="checkbox"
                  checked={includeCropMarks}
                  onChange={e => setIncludeCropMarks(e.target.checked)}
                />
                Include Crop Marks
              </label>
            </div>
          </div>

          <div className="print-notes">
            <h4>Print Production Notes:</h4>
            <ul>
              <li>High-resolution export at {resolution} DPI</li>
              <li>Bleed area: {specs.bleed}{specs.unit} (when enabled)</li>
              <li>Crop marks included for cutting guide</li>
              <li>Suitable for professional printing</li>
              <li>All fonts should be embedded or outlined</li>
            </ul>
          </div>
        </div>

        <div className="modal-footer">
          <button className="btn-secondary" onClick={onClose}>Cancel</button>
          <button 
            className="btn-primary" 
            onClick={handleExport}
            disabled={isExporting}
          >
            {isExporting ? 'Exporting...' : 'Export Print-Ready File'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default PrintExportModal;
