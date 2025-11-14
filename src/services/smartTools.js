// src/services/smartTools.js
class SmartToolsService {
  constructor() {
    this.baseUrl = 'https://leditor.demonodeversion.com:6486';
  }

  // Background removal using remove.bg API or similar
  async removeBackground(imageFile) {
    try {
      const formData = new FormData();
      formData.append('image', imageFile);

      const response = await fetch(`${this.baseUrl}/api/remove-background`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Background removal failed');
      }

      const blob = await response.blob();
      return URL.createObjectURL(blob);
    } catch (error) {
      console.warn('API background removal failed, using fallback:', error);
      // Fallback: return original image
      return URL.createObjectURL(imageFile);
    }
  }

  // Smart alignment suggestions
  calculateSmartAlignment(elements, canvasSize) {
    const suggestions = [];
    
    elements.forEach((element, index) => {
      elements.slice(index + 1).forEach(otherElement => {
        // Check horizontal alignment
        if (Math.abs(element.y - otherElement.y) < 5) {
          suggestions.push({
            type: 'horizontal',
            elements: [element.id, otherElement.id],
            y: (element.y + otherElement.y) / 2
          });
        }
        
        // Check vertical alignment
        if (Math.abs(element.x - otherElement.x) < 5) {
          suggestions.push({
            type: 'vertical',
            elements: [element.id, otherElement.id],
            x: (element.x + otherElement.x) / 2
          });
        }
      });
    });

    return suggestions;
  }

  // Auto-distribute elements
  distributeElements(elements, direction = 'horizontal') {
    if (elements.length < 3) return elements;

    const sorted = [...elements].sort((a, b) => 
      direction === 'horizontal' ? a.x - b.x : a.y - b.y
    );

    const first = sorted[0];
    const last = sorted[sorted.length - 1];
    const totalSpace = direction === 'horizontal' 
      ? last.x - first.x 
      : last.y - first.y;
    const spacing = totalSpace / (sorted.length - 1);

    return sorted.map((el, i) => ({
      ...el,
      [direction === 'horizontal' ? 'x' : 'y']: 
        first[direction === 'horizontal' ? 'x' : 'y'] + (spacing * i)
    }));
  }
}

const smartToolsService = new SmartToolsService();
export default smartToolsService;
