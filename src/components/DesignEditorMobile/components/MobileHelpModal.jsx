// src/components/DesignEditorMobile/components/MobileHelpModal.jsx
import React from 'react';

const MobileHelpModal = ({ showHelp, setShowHelp }) => {
  if (!showHelp) return null;

  return (
    <div className="mobile-help-modal-overlay" onClick={() => setShowHelp(false)}>
      <div className="mobile-help-content" onClick={(e) => e.stopPropagation()}>
        <div className="mobile-help-header">
          <h3>Touch Gestures & Controls</h3>
          <button className="mobile-help-close-btn" onClick={() => setShowHelp(false)}>×</button>
        </div>
        <div className="mobile-help-body">
          <div className="mobile-gesture-group">
            <h4>Canvas Navigation</h4>
            <div className="mobile-gesture-item">
              <div className="gesture-icon">👆</div>
              <div className="gesture-info">
                <span className="gesture-name">Double Tap + Drag</span>
                <span className="gesture-desc">Pan/move the canvas around</span>
              </div>
            </div>
            <div className="mobile-gesture-item">
              <div className="gesture-icon">🤏</div>
              <div className="gesture-info">
                <span className="gesture-name">Pinch to Zoom</span>
                <span className="gesture-desc">Zoom in/out on the canvas</span>
              </div>
            </div>
          </div>

          <div className="mobile-gesture-group">
            <h4>Element Control</h4>
            <div className="mobile-gesture-item">
              <div className="gesture-icon">👆</div>
              <div className="gesture-info">
                <span className="gesture-name">Single Touch Drag</span>
                <span className="gesture-desc">Move selected elements</span>
              </div>
            </div>
            <div className="mobile-gesture-item">
              <div className="gesture-icon">🤏</div>
              <div className="gesture-info">
                <span className="gesture-name">Pinch on Element</span>
                <span className="gesture-desc">Resize selected element</span>
              </div>
            </div>
            <div className="mobile-gesture-item">
              <div className="gesture-icon">👆</div>
              <div className="gesture-info">
                <span className="gesture-name">Single Tap</span>
                <span className="gesture-desc">Select element</span>
              </div>
            </div>
          </div>

          <div className="mobile-gesture-group">
            <h4>Multi-Selection</h4>
            <div className="mobile-gesture-item">
              <div className="gesture-icon">☑️</div>
              <div className="gesture-info">
                <span className="gesture-name">Multi-Select Button</span>
                <span className="gesture-desc">Toggle multi-selection mode</span>
              </div>
            </div>
            <div className="mobile-gesture-item">
              <div className="gesture-icon">👆</div>
              <div className="gesture-info">
                <span className="gesture-name">Long Press</span>
                <span className="gesture-desc">Enter multi-selection mode</span>
              </div>
            </div>
            <div className="mobile-gesture-item">
              <div className="gesture-icon">👆</div>
              <div className="gesture-info">
                <span className="gesture-name">Tap in Multi-Mode</span>
                <span className="gesture-desc">Add/remove elements from selection</span>
              </div>
            </div>
          </div>

          <div className="mobile-gesture-group">
            <h4>Tools & Actions</h4>
            <div className="mobile-gesture-item">
              <div className="gesture-icon">🔧</div>
              <div className="gesture-info">
                <span className="gesture-name">Toolbar</span>
                <span className="gesture-desc">Access tools and actions</span>
              </div>
            </div>
            <div className="mobile-gesture-item">
              <div className="gesture-icon">📱</div>
              <div className="gesture-info">
                <span className="gesture-name">Side Panel</span>
                <span className="gesture-desc">Elements, templates, and properties</span>
              </div>
            </div>
            <div className="mobile-gesture-item">
              <div className="gesture-icon">👁️</div>
              <div className="gesture-info">
                <span className="gesture-name">Preview Mode</span>
                <span className="gesture-desc">View design without controls</span>
              </div>
            </div>
          </div>

          <div className="mobile-gesture-group">
            <h4>Tips</h4>
            <div className="mobile-tip-item">
              <span className="tip-text">• Visual indicators appear during touch gestures</span>
            </div>
            <div className="mobile-tip-item">
              <span className="tip-text">• Double tap empty canvas area to enable panning</span>
            </div>
            <div className="mobile-tip-item">
              <span className="tip-text">• Pinch behavior changes based on selection</span>
            </div>
            <div className="mobile-tip-item">
              <span className="tip-text">• Use toolbar toggle to show/hide tools</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MobileHelpModal;
