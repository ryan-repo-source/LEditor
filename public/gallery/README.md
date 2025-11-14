# Art Gallery Images

This folder contains categorized images for the Art Gallery feature in the Design Editor.

## How to Add Images

### Method 1: Using index.json (Recommended)

1. **Add your images** to the appropriate category folder
2. **Update the index.json file** in that folder to list your images
3. **Example**: If you add `abstract-_1.jpg` to `abstract-_68.jpg` in the `abstract/` folder, update `abstract/index.json`:

```json
[
  "abstract-_1.jpg",
  "abstract-_2.jpg",
  "abstract-_3.jpg",
  ...
  "abstract-_68.jpg"
]
```

### Method 2: Automatic Detection (Fallback)

If no index.json exists, the system will try to auto-detect images using common naming patterns.

1. **Choose the appropriate category folder** based on your image type:
   - `nature/` - Natural landscapes, animals, plants
   - `abstract/` - Abstract art, patterns, geometric designs
   - `business/` - Business-related images, office, corporate
   - `people/` - Photos of people, portraits, groups
   - `backgrounds/` - Background images, wallpapers
   - `textures/` - Texture patterns, materials
   - `patterns/` - Repeating patterns, designs
   - `icons/` - Icon images, symbols
   - `photography/` - General photography
   - `illustrations/` - Illustrated artwork
   - `graphics/` - Digital graphics, designs
   - `logos/` - Logo designs, branding

2. **Supported Image Formats:**
   - JPG/JPEG
   - PNG
   - SVG
   - WebP

3. **Naming Convention:**
   - Use descriptive names: `mountain-landscape.jpg`, `business-meeting.png`
   - Avoid spaces (use hyphens or underscores)
   - Keep names short but descriptive

4. **Image Requirements:**
   - Recommended size: 300x300px to 1000x1000px
   - Keep file sizes reasonable (under 2MB for web performance)
   - Ensure images are properly licensed for your use

## Usage

Once you add images to the folders, they will automatically appear in the Art Gallery tab in the Design Editor. Users can:

- Browse images by category
- Click on any image to add it to the canvas
- Images will be added as draggable, resizable elements

## Example Structure

```
public/gallery/
├── nature/
│   ├── forest-sunset.jpg
│   ├── ocean-waves.png
│   └── mountain-peak.jpg
├── business/
│   ├── office-meeting.jpg
│   ├── handshake.png
│   └── laptop-workspace.jpg
└── abstract/
    ├── geometric-pattern.svg
    ├── color-splash.png
    └── modern-design.jpg
```

## Notes

- The gallery will show placeholder icons for missing images
- Images are loaded dynamically when the gallery tab is opened
- All images are served from the public folder for optimal performance
- The gallery automatically detects available images in each category folder