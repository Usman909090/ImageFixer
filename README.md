# ImgFixer

A powerful Chrome/Edge extension for resizing, converting, and optimizing images with precision control over dimensions, format, and file size.

## Features

### 🎨 Format Support
- **Input Formats**: JPG, PNG, GIF, BMP, WebP, SVG, TIFF, ICO, AVIF
- **Output Formats**: JPEG, PNG, WebP, GIF, BMP, TIFF, ICO, AVIF

### ✨ Key Capabilities
- **Resize Images**: Adjust dimensions with locked aspect ratio option
- **Format Conversion**: Convert between 8 different image formats
- **Quality Control**: Adjust quality for lossy formats (JPEG, WebP, AVIF)
- **Target Size Optimization**: Automatically optimize to meet specific file size requirements
- **Real-time Preview**: See changes before processing
- **Visual Feedback**: Clear indicators when image is processed
- **Image Info Display**: View current and original dimensions and file sizes
- **Copy to Clipboard**: Instantly copy processed images
- **Quick Download**: Save processed images with one click

## Installation

### From Source
1. Clone or download this repository
2. Open Chrome/Edge and navigate to `chrome://extensions/` or `edge://extensions/`
3. Enable **Developer mode** (toggle in top-right)
4. Click **Load unpacked**
5. Select the `ImgFixer` folder
6. The extension icon will appear in your browser toolbar

## Usage

### Basic Workflow
1. Click the ImgFixer icon in your browser toolbar
2. Click **Upload Image** and select your image
3. Adjust settings as needed:
   - **Dimensions**: Set width/height (lock aspect ratio option available)
   - **Format**: Choose output format
   - **Quality**: Adjust compression (for JPEG, WebP, AVIF)
   - **Target Size**: Set desired file size in KB (optional)
4. Click **🔧 Process Image**
5. Use **📋 Copy** or **💾 Download** buttons

### Smart Optimization
- **Lossy Formats** (JPEG, WebP, AVIF): Optimized by adjusting quality
- **Lossless Formats** (PNG, GIF, BMP, TIFF, ICO): Optimized by scaling dimensions

## Technical Details

### Format Handling
The extension intelligently handles different format types:
- **Lossless formats** maintain quality by reducing dimensions when target size is set
- **Lossy formats** use binary search algorithm to find optimal quality for target size
- Real-time size estimation updates as you adjust settings

### File Structure
```
ImgFixer/
├── manifest.json       # Extension configuration
├── popup.html          # UI interface
├── popup.js           # Core functionality
├── style.css          # Styling
├── icon16.png         # 16x16 icon
├── icon48.png         # 48x48 icon
└── icon128.png        # 128x128 icon
```

## Browser Compatibility
- ✅ Google Chrome (Manifest V3)
- ✅ Microsoft Edge (Chromium)
- ✅ Brave Browser
- ✅ Other Chromium-based browsers

## Features in Detail

### Dimension Control
- Precise width and height input
- Lock aspect ratio to maintain proportions
- Real-time canvas preview

### Format Conversion
- Supports 8 output formats
- Accepts 9+ input formats
- Quality adjustment for lossy formats

### File Size Optimization
- Set target size in KB
- Automatic optimization algorithm
- Visual progress feedback
- Comparison with original size

### Visual Feedback
- ✓ Processed badge on completion
- Green border highlighting
- Pulse animation on update
- Current vs original comparison

## Version
**1.0.0** - Initial Release

## License
MIT License - Feel free to use and modify

## Author
Built with ❤️ for efficient image processing

---

**Need Help?**
If you encounter any issues or have suggestions, please open an issue in the repository.
