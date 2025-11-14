// API Test utility
import apiService from '../services/api';

export const testApiConnection = async () => {
  console.log('Testing API connection...');
  
  try {
    // Test health check
    const health = await apiService.healthCheck();
    console.log('✅ Health check passed:', health);
    
    // Test template index
    const templates = await apiService.getTemplateIndex();
    console.log('✅ Template index loaded:', templates?.length || 0, 'templates');
    
    // Test local templates
    const localTemplates = await apiService.getLocalTemplates();
    console.log('✅ Local templates loaded:', localTemplates?.length || 0, 'templates');
    
    return {
      success: true,
      health,
      templateCount: templates?.length || 0,
      localTemplateCount: localTemplates?.length || 0
    };
  } catch (error) {
    console.error('❌ API test failed:', error);
    return {
      success: false,
      error: error.message
    };
  }
};

// Test individual API endpoints
export const testApiEndpoints = async () => {
  const results = {};
  
  // Test health
  try {
    await apiService.healthCheck();
    results.health = '✅ Working';
  } catch (error) {
    results.health = `❌ Failed: ${error.message}`;
  }
  
  // Test templates
  try {
    const templates = await apiService.getTemplateIndex();
    results.templates = `✅ Working (${templates?.length || 0} templates)`;
  } catch (error) {
    results.templates = `❌ Failed: ${error.message}`;
  }
  
  // Test local templates
  try {
    const localTemplates = await apiService.getLocalTemplates();
    results.localTemplates = `✅ Working (${localTemplates?.length || 0} templates)`;
  } catch (error) {
    results.localTemplates = `❌ Failed: ${error.message}`;
  }
  
  return results;
};