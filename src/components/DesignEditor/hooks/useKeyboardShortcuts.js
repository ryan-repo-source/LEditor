// src/components/DesignEditor/hooks/useKeyboardShortcuts.js
import { useEffect } from 'react';

export const useKeyboardShortcuts = (state, actions) => {
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

      switch (e.code) {
        case 'Delete':
        case 'Backspace':
          e.preventDefault();
          if (state.selectedId || state.selectedIds.length > 0) {
            if (state.selectedIds.length > 0) {
              // Delete multiple selected elements
              state.setElements(prev => prev.filter(el => !state.selectedIds.includes(el.id)));
              state.setSelectedIds([]);
              actions.saveToHistory();
            } else {
              actions.deleteSelected();
            }
          }
          break;
        case 'KeyZ':
          if (e.ctrlKey || e.metaKey) {
            e.preventDefault();
            e.shiftKey ? actions.redo() : actions.undo();
          }
          break;
        case 'KeyY':
          if (e.ctrlKey || e.metaKey) {
            e.preventDefault();
            actions.redo();
          }
          break;
        case 'KeyD':
          if ((e.ctrlKey || e.metaKey) && state.selectedId) {
            e.preventDefault();
            actions.duplicateSelected();
          }
          break;
        case 'KeyS':
          if (e.ctrlKey || e.metaKey) {
            e.preventDefault();
            actions.handleSave();
          }
          break;
        case 'KeyE':
          if (e.ctrlKey || e.metaKey) {
            e.preventDefault();
            actions.handleExport();
          }
          break;
        case 'Escape':
          e.preventDefault();
          state.setSelectedId(null);
          state.setIsPreviewMode(false);
          break;
        case 'KeyT':
          if (!e.ctrlKey && !e.metaKey) {
            e.preventDefault();
            actions.addElement('text');
          }
          break;
        case 'KeyR':
          if (!e.ctrlKey && !e.metaKey) {
            e.preventDefault();
            actions.addElement('rect');
          }
          break;
        case 'KeyC':
          if (!e.ctrlKey && !e.metaKey) {
            e.preventDefault();
            actions.addElement('circle');
          }
          break;
        case 'KeyV':
          if (!e.ctrlKey && !e.metaKey) {
            e.preventDefault();
            actions.setTransformTool();
          }
          break;
        case 'KeyM':
          if (!e.ctrlKey && !e.metaKey) {
            e.preventDefault();
            actions.setMoveTool();
          }
          break;
        case 'KeyP':
          if (!e.ctrlKey && !e.metaKey) {
            e.preventDefault();
            actions.setPenTool();
          }
          break;
        case 'ArrowUp':
          if (state.selectedId) {
            e.preventDefault();
            const element = state.elements.find(el => el.id === state.selectedId);
            if (element) {
              actions.handleTransform(state.selectedId, { y: element.y - 1 });
            }
          }
          break;
        case 'ArrowDown':
          if (state.selectedId) {
            e.preventDefault();
            const element = state.elements.find(el => el.id === state.selectedId);
            if (element) {
              actions.handleTransform(state.selectedId, { y: element.y + 1 });
            }
          }
          break;
        case 'ArrowLeft':
          if (state.selectedId) {
            e.preventDefault();
            const element = state.elements.find(el => el.id === state.selectedId);
            if (element) {
              actions.handleTransform(state.selectedId, { x: element.x - 1 });
            }
          }
          break;
        case 'ArrowRight':
          if (state.selectedId) {
            e.preventDefault();
            const element = state.elements.find(el => el.id === state.selectedId);
            if (element) {
              actions.handleTransform(state.selectedId, { x: element.x + 1 });
            }
          }
          break;
        case 'KeyG':
          if (e.ctrlKey || e.metaKey) {
            e.preventDefault();
            if (e.shiftKey) {
              actions.ungroupElements();
            } else if (state.selectedIds.length > 1) {
              actions.groupElements();
            }
          }
          break;
        case 'KeyA':
          if (e.ctrlKey || e.metaKey) {
            e.preventDefault();
            state.setSelectedIds(state.elements.map(el => el.id));
            state.setSelectedId(null);
          }
          break;
        case 'F1':
          e.preventDefault();
          state.setShowHelp(!state.showHelp);
          break;
        case 'Space':
          if (e.target.tagName !== 'INPUT' && e.target.tagName !== 'TEXTAREA') {
            e.preventDefault();
            state.setIsSpacePressed(true);
          }
          break;
        default:
          break;
      }
    };

    const handleKeyUp = (e) => {
      if (e.code === 'Space') {
        e.preventDefault();
        state.setIsSpacePressed(false);
      }
    };

    const handleWheel = (e) => {
      if (e.ctrlKey) {
        e.preventDefault();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('wheel', handleWheel, { passive: false });

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('wheel', handleWheel);
    };
  }, [state, actions]);
};
