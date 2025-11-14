// src/services/brandKit.js
class BrandKitService {
  constructor() {
    this.storageKey = 'brandKits';
  }

  // Get all brand kits
  getBrandKits() {
    try {
      const kits = localStorage.getItem(this.storageKey);
      return kits ? JSON.parse(kits) : [];
    } catch (error) {
      console.error('Error loading brand kits:', error);
      return [];
    }
  }

  // Get a specific brand kit
  getBrandKit(id) {
    const kits = this.getBrandKits();
    return kits.find(kit => kit.id === id);
  }

  // Save a new brand kit
  saveBrandKit(brandKit) {
    const kits = this.getBrandKits();
    const newKit = {
      id: Date.now().toString(),
      name: brandKit.name || 'Untitled Brand Kit',
      colors: this.normalizeColors(brandKit.colors || []),
      fonts: brandKit.fonts || [],
      logos: brandKit.logos || [],
      colorMapping: brandKit.colorMapping || {},
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    kits.push(newKit);
    localStorage.setItem(this.storageKey, JSON.stringify(kits));
    return newKit;
  }

  // Normalize colors to include roles
  normalizeColors(colors) {
    if (!colors || colors.length === 0) return [];
    
    // If colors already have roles, return as is
    if (colors[0] && typeof colors[0] === 'object' && colors[0].role) {
      return colors;
    }
    
    // Convert simple color array to structured format
    return colors.map((color, index) => {
      let role = 'accent';
      if (index === 0) role = 'primary';
      else if (index === 1) role = 'secondary';
      
      return {
        color: typeof color === 'string' ? color : color.color,
        role,
        name: this.getColorName(role, index)
      };
    });
  }

  getColorName(role, index) {
    if (role === 'primary') return 'Primary';
    if (role === 'secondary') return 'Secondary';
    return `Accent ${index - 1}`;
  }

  // Update an existing brand kit
  updateBrandKit(id, updates) {
    const kits = this.getBrandKits();
    const index = kits.findIndex(kit => kit.id === id);
    
    if (index !== -1) {
      kits[index] = {
        ...kits[index],
        ...updates,
        updatedAt: new Date().toISOString()
      };
      localStorage.setItem(this.storageKey, JSON.stringify(kits));
      return kits[index];
    }
    return null;
  }

  // Delete a brand kit
  deleteBrandKit(id) {
    const kits = this.getBrandKits();
    const filtered = kits.filter(kit => kit.id !== id);
    localStorage.setItem(this.storageKey, JSON.stringify(filtered));
    return true;
  }

  // Extract brand colors from current design with context
  extractColorsFromDesign(elements) {
    const colorMap = new Map();
    const excludeColors = ['transparent', '#ffffff', '#fff', 'white', '#000000', '#000', 'black'];
    
    elements.forEach(element => {
      const elementRole = this.determineElementRole(element);
      const color = element.fill || element.stroke || element.color;
      
      if (color && !excludeColors.includes(color.toLowerCase())) {
        if (!colorMap.has(color)) {
          colorMap.set(color, { color, roles: new Set(), count: 0 });
        }
        const colorData = colorMap.get(color);
        colorData.roles.add(elementRole);
        colorData.count++;
      }
    });

    // Sort by usage frequency and assign roles
    const sortedColors = Array.from(colorMap.values())
      .sort((a, b) => b.count - a.count)
      .slice(0, 8);
    
    return sortedColors.map((data, index) => {
      let role = 'accent';
      if (data.roles.has('background') || index === 0) role = 'primary';
      else if (data.roles.has('shape') || index === 1) role = 'secondary';
      
      return {
        color: data.color,
        role,
        name: role === 'primary' ? 'Primary' : role === 'secondary' ? 'Secondary' : `Accent ${index - 1}`,
        originalRoles: Array.from(data.roles)
      };
    });
  }

  determineElementRole(element) {
    if (element.type === 'text') return 'text';
    if (['line', 'path'].includes(element.type)) return 'line';
    
    const area = (element.width || 100) * (element.height || 100);
    if (area > 50000) return 'background';
    if (['rect', 'circle', 'triangle', 'star', 'polygon'].includes(element.type)) return 'shape';
    
    return 'other';
  }

  // Extract fonts from current design
  extractFontsFromDesign(elements) {
    const fonts = new Set();
    
    elements.forEach(element => {
      if (element.type === 'text' && element.fontFamily) {
        fonts.add(element.fontFamily);
      }
    });

    return Array.from(fonts);
  }
}

const brandKitService = new BrandKitService();
export default brandKitService;
