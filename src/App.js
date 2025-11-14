import React, { useState, useEffect } from 'react';
import './App.css';
import DesignEditor from './components/DesignEditor/DesignEditor';
import TemplateList from './components/TemplateList/TemplateList';
import { getProductById } from './data/products';
import DesignEditorMobile from './components/DesignEditorMobile/DesignEditorMobile';
import apiService from './services/api';
import Loader from './components/Loader/Loader';
import { useAlert } from './components/DesignEditor/hooks/useAlert';
import { useToast } from './components/DesignEditor/hooks/useToast';
import AlertDialog from './components/DesignEditor/components/AlertDialog';
import Toast from './components/DesignEditor/components/Toast';
import alertService from './utils/alertService';

function App() {
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [loadedTemplate, setLoadedTemplate] = useState(null);
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Alert system
  const { alertState, showConfirm, closeAlert } = useAlert();
  const { toasts, showSuccess, showError, showWarning, showInfo, hideToast } = useToast();

  // Register global handlers
  useEffect(() => {
    alertService.setHandlers({
      toast: { showSuccess, showError, showWarning, showInfo },
      confirm: { showConfirm }
    });
  }, [showConfirm, showSuccess, showError, showWarning, showInfo]);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth <= 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    const initApp = async () => {
      const urlParams = new URLSearchParams(window.location.search);
      const type = urlParams.get('type');
      const templateId = urlParams.get('template');

      if (!type) {
        setSelectedProduct(null);
        setError(null);
        setTimeout(() => setIsLoading(false), 1000);
        return;
      }

      const product = getProductById(type);
      console.log(product)
      if (!product) {
        setError(`Invalid design type: ${type}. Valid types are: flyer, banner, visiting-card, travel-cup`);
        setIsLoading(false);
        return;
      }

      setSelectedProduct(product);

      if (templateId) {
        await loadTemplate(templateId);
      }

      setError(null);
      setTimeout(() => setIsLoading(false), 1500);
    };

    initApp();
  }, []);

  const loadTemplate = async (templateId) => {
    try {
      // Try to load from API first
      const templateData = await apiService.getTemplateById(templateId);
      setLoadedTemplate(templateData);
    } catch (error) {
      console.warn('Could not load template from API, trying direct fetch:', error);
      try {
        const response = await fetch(`https://editor.demo-customproject.com/backend/templates/${templateId}.json`);
        const data = await response.json();
        setLoadedTemplate(data);
      } catch (fetchError) {
        console.warn('Could not load template from file, trying localStorage:', fetchError);
        try {
          const templateData = JSON.parse(localStorage.getItem(`template-${templateId}`) || 'null');
          if (templateData) {
            setLoadedTemplate(templateData);
          }
        } catch (e) {
          console.error('Could not load template from localStorage:', e);
        }
      }
    }
  };

  const handleSaveProject = (projectData) => {
    console.log('Project saved:', projectData);
  };

  const getSavedTemplates = () => {
    try {
      return JSON.parse(localStorage.getItem('designTemplates') || '[]');
    } catch (error) {
      return [];
    }
  };

  const loadTemplateById = (templateId, designType) => {
    window.location.href = `?type=${designType}&template=${templateId}`;
  };

  const handleSelectTemplate = (template) => {
    if (template.designType === 'custom') {
      // For custom templates, we need to handle them differently
      setSelectedProduct({ id: 'custom', name: 'Custom Canvas', image: null });
      setLoadedTemplate(template);
    } else {
      window.location.href = `?type=${template.designType}&template=${template.id}`;
    }
  };

  const deleteTemplate = async (templateId, event) => {
    event.stopPropagation();
    const confirmed = await showConfirm({
      title: 'Delete Template',
      message: 'Are you sure you want to delete this template? This action cannot be undone.',
      confirmText: 'Delete',
      cancelText: 'Cancel'
    });

    if (confirmed) {
      try {
        // Try to delete from API first
        await apiService.deleteTemplate(templateId);
      } catch (error) {
        console.warn('Could not delete template from API:', error);
      }
      
      // Also remove from localStorage
      const templates = getSavedTemplates();
      const updatedTemplates = templates.filter(t => t.id !== templateId);
      localStorage.setItem('designTemplates', JSON.stringify(updatedTemplates));
      window.location.reload();
    }
  };



  if (error) {
    return (
      <div className="App" style={{ padding: '2rem', textAlign: 'center' }}>
        <h2>Error</h2>
        <p>{error}</p>
        <p>Examples:</p>
        <ul style={{ textAlign: 'left', display: 'inline-block' }}>
          <li><code>?type=flyer</code> - A4 Flyer design</li>
          <li><code>?type=banner</code> - Web banner design</li>
          <li><code>?type=visiting-card</code> - Business card design</li>
          <li><code>?type=travel-cup</code> - Travel cup design</li>
        </ul>
      </div>
    );
  }

  if (!selectedProduct) {
    const savedTemplates = getSavedTemplates();

    return (
      <>
        {isLoading && <Loader />}
        <div className="App" style={{ visibility: isLoading ? 'hidden' : 'visible' }}>
          <div className="home-page">
            <div className="home-content">
              {savedTemplates.length > 0 && (
                <section className="saved-templates">
                  <div className="gallery-header-section">
                    <div className="gallery-header-content">
                      <h1 className="gallery-main-title">Saved Templates</h1>
                    </div>
                  </div>
                  <div className="template-grid">
                    {savedTemplates.map((template) => (
                      <div key={template.id} className="template-card" onClick={() => loadTemplateById(template.id, template.designType)}>
                        <button className="delete-btn" onClick={(e) => deleteTemplate(template.id, e)}>×</button>
                        <img src={template.preview} alt={template.name} className="template-image" />
                        <div className="template-details">
                          <h4>{template.name}</h4>
                          <span className="template-type">{template.designType}</span>
                          <span className="template-date">{new Date(template.createdAt).toLocaleDateString()}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              )}
              <section className="default-templates">
                <TemplateList onSelectTemplate={handleSelectTemplate} />
              </section>
            </div>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      {isLoading && <Loader />}
      <div className="App" style={{ visibility: isLoading ? 'hidden' : 'visible' }}>
        {
          isMobile ? <DesignEditorMobile
            product={selectedProduct}
            template={loadedTemplate}
            onSave={handleSaveProject}
            isMobile={isMobile}
            designType={selectedProduct?.id}
            handleSelectTemplate={handleSelectTemplate}
          /> :
            <DesignEditor
              product={selectedProduct}
              template={loadedTemplate}
              onSave={handleSaveProject}
              isMobile={isMobile}
              designType={selectedProduct?.id}
              handleSelectTemplate={handleSelectTemplate}
            />
        }
        
        {/* Alert Dialog (for confirmations only) */}
        <AlertDialog
          isOpen={alertState.isOpen}
          onClose={closeAlert}
          onConfirm={alertState.onConfirm}
          title={alertState.title}
          message={alertState.message}
          type={alertState.type}
          confirmText={alertState.confirmText}
          cancelText={alertState.cancelText}
          showCancel={alertState.showCancel}
        />

        {/* Toast Notifications */}
        {toasts.map(toast => (
          <Toast
            key={toast.id}
            message={toast.message}
            type={toast.type}
            isVisible={true}
            onClose={() => hideToast(toast.id)}
            duration={toast.duration}
          />
        ))}
      </div>
    </>
  );
}

export default App;
