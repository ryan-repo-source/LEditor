// src/services/api.js
class ApiService {
  constructor() {
    this.baseUrl = 'https://leditor.demonodeversion.com:6486';
    this.timeout = 10000; // 10 seconds timeout
  }

  // Helper method to make API requests with timeout
  async makeRequest(url, options = {}) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.timeout);

    try {
      const response = await fetch(url, {
        ...options,
        signal: controller.signal,
        headers: {
          'Content-Type': 'application/json',
          ...options.headers,
        },
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return response;
    } catch (error) {
      clearTimeout(timeoutId);
      if (error.name === 'AbortError') {
        throw new Error('Request timeout');
      }
      throw error;
    }
  }

  // Template operations
  async getTemplateIndex() {
    try {
      const response = await this.makeRequest(`${this.baseUrl}/api/templates`);
      return await response.json();
    } catch (error) {
      console.warn('Failed to fetch template index from API:', error);
      throw error;
    }
  }

  async getTemplateUrl(templateId) {
    try {
      const response = await this.makeRequest(`${this.baseUrl}/api${templateId}`);
      const data = await response.json();
      return data;
    } catch (error) {
      console.warn('Failed to get template URL from API:', error);
      throw error;
    }
  }

  async saveTemplate(templateData) {
    try {
      const response = await this.makeRequest(`${this.baseUrl}/api/save-template`, {
        method: 'POST',
        body: JSON.stringify(templateData),
      });
      return await response.json();
    } catch (error) {
      console.warn('Failed to save template to API:', error);
      throw error;
    }
  }

  async deleteTemplate(templateId) {
    try {
      const response = await this.makeRequest(`${this.baseUrl}/api/templates/${templateId}`, {
        method: 'DELETE',
      });
      return await response.json();
    } catch (error) {
      console.warn('Failed to delete template from API:', error);
      throw error;
    }
  }

  // Design operations
  async saveDesign(designData) {
    try {
      const response = await this.makeRequest(`${this.baseUrl}/api/designs`, {
        method: 'POST',
        body: JSON.stringify(designData),
      });
      return await response.json();
    } catch (error) {
      console.warn('Failed to save design to API:', error);
      throw error;
    }
  }

  async getDesign(designId) {
    try {
      const response = await this.makeRequest(`${this.baseUrl}/api/designs/${designId}`);
      return await response.json();
    } catch (error) {
      console.warn('Failed to get design from API:', error);
      throw error;
    }
  }

  async getDesigns() {
    try {
      const response = await this.makeRequest(`${this.baseUrl}/api/designs`);
      return await response.json();
    } catch (error) {
      console.warn('Failed to get designs from API:', error);
      throw error;
    }
  }

  // Upload operations
  async uploadImage(file, type = 'image') {
    try {
      const formData = new FormData();
      formData.append('image', file);
      formData.append('type', type);

      const response = await fetch(`${this.baseUrl}/api/upload`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.warn('Failed to upload image to API:', error);
      throw error;
    }
  }

  // Helper method to get full image URL from path
  getImageUrl(imagePath) {
    if (!imagePath) return null;
    
    // If it's already a full URL, return as is
    if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
      return imagePath;
    }
    
    // If it's a relative path, prepend the base URL
    return `${this.baseUrl}${imagePath.startsWith('/') ? '' : '/'}${imagePath}`;
  }

  // Export operations
  async exportDesignAsJSON(designData) {
    try {
      const response = await this.makeRequest(`${this.baseUrl}/api/export/json`, {
        method: 'POST',
        body: JSON.stringify(designData),
      });
      return await response.json();
    } catch (error) {
      console.warn('Failed to export design as JSON from API:', error);
      throw error;
    }
  }

  async exportDesignAsPNG(designData) {
    try {
      const response = await this.makeRequest(`${this.baseUrl}/api/export/png`, {
        method: 'POST',
        body: JSON.stringify(designData),
      });
      return await response.blob();
    } catch (error) {
      console.warn('Failed to export design as PNG from API:', error);
      throw error;
    }
  }

  async exportDesignAsPDF(designData) {
    try {
      const response = await this.makeRequest(`${this.baseUrl}/api/export/pdf`, {
        method: 'POST',
        body: JSON.stringify(designData),
      });
      return await response.blob();
    } catch (error) {
      console.warn('Failed to export design as PDF from API:', error);
      throw error;
    }
  }

  // Health check
  async healthCheck() {
    try {
      const response = await this.makeRequest(`${this.baseUrl}/api/health`);
      return await response.json();
    } catch (error) {
      console.warn('API health check failed:', error);
      return { status: 'error', message: error.message };
    }
  }

  // Background removal
  async removeBackground(file) {
    try {
      const formData = new FormData();
      formData.append('image', file);

      const response = await fetch(`${this.baseUrl}/api/remove-background`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.blob();
    } catch (error) {
      console.warn('Failed to remove background via API:', error);
      throw error;
    }
  }
}

// Create and export a singleton instance
const apiService = new ApiService();
export default apiService;