export const products = [
  {
    id: 'travel-cup',
    name: 'Travel Cup',
    type: 'product',
    price: 24.99,
    image: '/images/products/travel-cup.png',
    printArea: { width: 830, height: 830, unit: 'px' },
    description: 'Insulated travel cup with leak-proof lid'
  },
  {
    id: 'flyer',
    name: 'A4 Flyer',
    type: 'design',
    printArea: { width: 794, height: 1123, unit: 'px' }, // A4 at 96 DPI
    description: 'Professional A4 flyer design'
  },
  {
    id: 'banner',
    name: 'Web Banner',
    type: 'design',
    printArea: { width: 1200, height: 300, unit: 'px' },
    description: 'Web banner for digital marketing'
  },
  {
    id: 'visiting-card',
    name: 'Visiting Card',
    type: 'design',
    printArea: { width: 340, height: 204, unit: 'px' },
    description: 'Professional business card design'
  },
  {
    id: 'mobile-cover',
    name: 'Mobile Back Cover',
    type: 'product',
    price: 19.99,
    image: '/images/products/mobile-cover.png',
    printArea: { width: 900, height: 900, unit: 'px' },
    description: 'Custom mobile phone back cover'
  },
  {
    id: 'custom',
    name: 'Custom Canvas',
    type: 'design',
    printArea: { width: 800, height: 600, unit: 'px' },
    description: 'Custom canvas with user-defined dimensions'
  }
];

export const getProductById = (productId) => {
  return products.find(product => product.id === productId);
};

export const getAllProducts = () => {
  return products;
};