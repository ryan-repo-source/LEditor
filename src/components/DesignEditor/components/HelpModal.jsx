// src/components/DesignEditor/components/HelpModal.jsx
import React from 'react';

const HelpModal = ({ showHelp, setShowHelp }) => {
  if (!showHelp) return null;

  return (
    <div className="help-modal-desktop" onClick={() => setShowHelp(false)}>
      <div className="help-content-desktop" onClick={(e) => e.stopPropagation()}>
        <div className="help-header-desktop">
          <h3>Keyboard Shortcuts & Features</h3>
          <button className="close-help-btn-desktop" onClick={() => setShowHelp(false)}>×</button>
        </div>
        <div className="help-body-desktop">
          <div className="shortcut-group-desktop">
            <h4>General</h4>
            <div className="shortcut-item-desktop">
              <span className="shortcut-desc-desktop">Undo</span>
              <span className="shortcut-key-desktop">Ctrl + Z</span>
            </div>
            <div className="shortcut-item-desktop">
              <span className="shortcut-desc-desktop">Redo</span>
              <span className="shortcut-key-desktop">Ctrl + Y</span>
            </div>
            <div className="shortcut-item-desktop">
              <span className="shortcut-desc-desktop">Save Design</span>
              <span className="shortcut-key-desktop">Ctrl + S</span>
            </div>
            <div className="shortcut-item-desktop">
              <span className="shortcut-desc-desktop">Export Design</span>
              <span className="shortcut-key-desktop">Ctrl + E</span>
            </div>
            <div className="shortcut-item-desktop">
              <span className="shortcut-desc-desktop">Delete Selected</span>
              <span className="shortcut-key-desktop">Delete</span>
            </div>
            <div className="shortcut-item-desktop">
              <span className="shortcut-desc-desktop">Duplicate</span>
              <span className="shortcut-key-desktop">Ctrl + D</span>
            </div>
          </div>
          <div className="shortcut-group-desktop">
            <h4>Tools</h4>
            <div className="shortcut-item-desktop">
              <span className="shortcut-desc-desktop">Transform Tool</span>
              <span className="shortcut-key-desktop">V</span>
            </div>
            <div className="shortcut-item-desktop">
              <span className="shortcut-desc-desktop">Pen Tool</span>
              <span className="shortcut-key-desktop">P</span>
            </div>
            <div className="shortcut-item-desktop">
              <span className="shortcut-desc-desktop">Draw Tool</span>
              <span className="shortcut-key-desktop">D</span>
            </div>
            <div className="shortcut-item-desktop">
              <span className="shortcut-desc-desktop">Add Text</span>
              <span className="shortcut-key-desktop">T</span>
            </div>
            <div className="shortcut-item-desktop">
              <span className="shortcut-desc-desktop">Add Rectangle</span>
              <span className="shortcut-key-desktop">R</span>
            </div>
            <div className="shortcut-item-desktop">
              <span className="shortcut-desc-desktop">Add Circle</span>
              <span className="shortcut-key-desktop">C</span>
            </div>
          </div>
          <div className="shortcut-group-desktop">
            <h4>Selection</h4>
            <div className="shortcut-item-desktop">
              <span className="shortcut-desc-desktop">Multi-Select</span>
              <span className="shortcut-key-desktop">Ctrl + Click</span>
            </div>
            <div className="shortcut-item-desktop">
              <span className="shortcut-desc-desktop">Group Elements</span>
              <span className="shortcut-key-desktop">Ctrl + G</span>
            </div>
            <div className="shortcut-item-desktop">
              <span className="shortcut-desc-desktop">Ungroup Elements</span>
              <span className="shortcut-key-desktop">Ctrl + Shift + G</span>
            </div>
          </div>
          <div className="shortcut-group-desktop">
            <h4>View & Navigation</h4>
            <div className="shortcut-item-desktop">
              <span className="shortcut-desc-desktop">Zoom In</span>
              <span className="shortcut-key-desktop">Ctrl + Scroll</span>
            </div>
            <div className="shortcut-item-desktop">
              <span className="shortcut-desc-desktop">Pan Canvas</span>
              <span className="shortcut-key-desktop">Space + Drag</span>
            </div>
            <div className="shortcut-item-desktop">
              <span className="shortcut-desc-desktop">Preview Mode</span>
              <span className="shortcut-key-desktop">Click Preview</span>
            </div>
            <div className="shortcut-item-desktop">
              <span className="shortcut-desc-desktop">Help</span>
              <span className="shortcut-key-desktop">F1</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HelpModal;
