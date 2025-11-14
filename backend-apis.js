// Add these APIs to your existing server.js file

const sharp = require('sharp'); // npm install sharp

// Print-ready export API
app.post('/api/export/print-ready', async (req, res) => {
  try {
    const { image, designType, format, includeBleed, includeCropMarks, colorMode, resolution, specs } = req.body;
    
    // Remove data URL prefix
    const base64Data = image.replace(/^data:image\/\w+;base64,/, '');
    const imageBuffer = Buffer.from(base64Data, 'base64');
    
    // Calculate dimensions
    const bleedPx = includeBleed ? Math.round(specs.bleed * 11.81) : 0; // mm to px at 300dpi
    const cropMarkSize = includeCropMarks ? 60 : 0;
    
    // Process image with sharp
    let processedImage = sharp(imageBuffer);
    
    // Get image metadata
    const metadata = await processedImage.metadata();
    const finalWidth = metadata.width + (bleedPx * 2) + (cropMarkSize * 2);
    const finalHeight = metadata.height + (bleedPx * 2) + (cropMarkSize * 2);
    
    // Create canvas with bleed and crop marks
    const canvas = sharp({
      create: {
        width: finalWidth,
        height: finalHeight,
        channels: 4,
        background: { r: 255, g: 255, b: 255, alpha: 1 }
      }
    });
    
    // Composite the design image
    const compositeOps = [{
      input: imageBuffer,
      top: cropMarkSize + bleedPx,
      left: cropMarkSize + bleedPx
    }];
    
    // Add crop marks if requested
    if (includeCropMarks) {
      const cropMarkSvg = generateCropMarksSVG(finalWidth, finalHeight, cropMarkSize, bleedPx);
      compositeOps.push({
        input: Buffer.from(cropMarkSvg),
        top: 0,
        left: 0
      });
    }
    
    const outputBuffer = await canvas.composite(compositeOps).png({ quality: 100 }).toBuffer();
    
    res.setHeader('Content-Type', 'image/png');
    res.setHeader('Content-Disposition', `attachment; filename="print-ready-${Date.now()}.png"`);
    res.send(outputBuffer);
    
  } catch (error) {
    console.error('Print export error:', error);
    res.status(500).json({ error: 'Failed to export print-ready file' });
  }
});

// Background removal API (requires remove.bg API key or similar service)
app.post('/api/remove-background', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No image provided' });
    }
    
    // Option 1: Use remove.bg API
    // const REMOVE_BG_API_KEY = process.env.REMOVE_BG_API_KEY;
    // const FormData = require('form-data');
    // const formData = new FormData();
    // formData.append('image_file', fs.createReadStream(req.file.path));
    // formData.append('size', 'auto');
    // 
    // const response = await fetch('https://api.remove.bg/v1.0/removebg', {
    //   method: 'POST',
    //   headers: { 'X-Api-Key': REMOVE_BG_API_KEY },
    //   body: formData
    // });
    // const resultBuffer = await response.buffer();
    
    // Option 2: Simple client-side processing (fallback)
    // For now, return original image with note
    const imageBuffer = fs.readFileSync(req.file.path);
    
    res.setHeader('Content-Type', 'image/png');
    res.send(imageBuffer);
    
    // Clean up uploaded file
    fs.unlinkSync(req.file.path);
    
  } catch (error) {
    console.error('Background removal error:', error);
    res.status(500).json({ error: 'Failed to remove background' });
  }
});

// Helper function to generate crop marks SVG
function generateCropMarksSVG(width, height, markSize, bleed) {
  const positions = [
    { x: bleed, y: bleed }, // Top-left
    { x: width - bleed, y: bleed }, // Top-right
    { x: bleed, y: height - bleed }, // Bottom-left
    { x: width - bleed, y: height - bleed } // Bottom-right
  ];
  
  let marks = '';
  positions.forEach(pos => {
    // Horizontal marks
    marks += `<line x1="${pos.x - markSize}" y1="${pos.y}" x2="${pos.x - 5}" y2="${pos.y}" stroke="black" stroke-width="2"/>`;
    marks += `<line x1="${pos.x + 5}" y1="${pos.y}" x2="${pos.x + markSize}" y2="${pos.y}" stroke="black" stroke-width="2"/>`;
    // Vertical marks
    marks += `<line x1="${pos.x}" y1="${pos.y - markSize}" x2="${pos.x}" y2="${pos.y - 5}" stroke="black" stroke-width="2"/>`;
    marks += `<line x1="${pos.x}" y1="${pos.y + 5}" x2="${pos.x}" y2="${pos.y + markSize}" stroke="black" stroke-width="2"/>`;
  });
  
  return `<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">${marks}</svg>`;
}
