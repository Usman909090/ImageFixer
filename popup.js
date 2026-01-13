// DOM Elements
const fileInput = document.getElementById('fileInput');
const uploadBtn = document.getElementById('uploadBtn');
const uploadSection = document.getElementById('uploadSection');
const previewSection = document.getElementById('previewSection');
const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
const widthInput = document.getElementById('widthInput');
const heightInput = document.getElementById('heightInput');
const lockAspectRatio = document.getElementById('lockAspectRatio');
const formatSelect = document.getElementById('formatSelect');
const qualitySlider = document.getElementById('qualitySlider');
const qualityValue = document.getElementById('qualityValue');
const targetSizeInput = document.getElementById('targetSizeInput');
const fixBtn = document.getElementById('fixBtn');
const downloadActions = document.getElementById('downloadActions');
const downloadBtn = document.getElementById('downloadBtn');
const copyBtn = document.getElementById('copyBtn');
const resetBtn = document.getElementById('resetBtn');
const statusMessage = document.getElementById('statusMessage');
const qualityGroup = document.getElementById('qualityGroup');
const sizeWarning = document.getElementById('sizeWarning');
const fileSizeInfo = document.getElementById('fileSizeInfo');
const estimatedSize = document.getElementById('estimatedSize');
const processedBadge = document.getElementById('processedBadge');
const currentDimensions = document.getElementById('currentDimensions');
const currentSize = document.getElementById('currentSize');
const originalInfo = document.getElementById('originalInfo');
const originalDimensions = document.getElementById('originalDimensions');
const originalSize = document.getElementById('originalSize');

// State
let originalImage = null;
let aspectRatio = 1;
let processedDataUrl = null;
let originalImageWidth = 0;
let originalImageHeight = 0;
let originalImageSize = 0;

// Event Listeners
uploadBtn.addEventListener('click', () => fileInput.click());
fileInput.addEventListener('change', handleFileUpload);
widthInput.addEventListener('input', handleWidthChange);
heightInput.addEventListener('input', handleHeightChange);
formatSelect.addEventListener('change', handleFormatChange);
qualitySlider.addEventListener('input', updateQualityValue);
targetSizeInput.addEventListener('input', () => {
  updateEstimatedSize();
  handleFormatChange(); // Update PNG warning visibility
});
fixBtn.addEventListener('click', handleFixImage);
copyBtn.addEventListener('click', handleCopy);
downloadBtn.addEventListener('click', handleDownload);
resetBtn.addEventListener('click', resetApp);

// File Upload Handler
function handleFileUpload(e) {
  const file = e.target.files[0];
  if (!file) return;

  if (!file.type.startsWith('image/')) {
    showStatus('Please select a valid image file', 'error');
    return;
  }

  const reader = new FileReader();
  reader.onload = (event) => {
    const img = new Image();
    img.onload = () => {
      originalImage = img;
      aspectRatio = img.width / img.height;
      originalImageWidth = img.width;
      originalImageHeight = img.height;
      
      // Calculate original file size from data URL
      originalImageSize = (getBase64FileSize(event.target.result) / 1024).toFixed(1);
      
      // Initialize inputs
      widthInput.value = img.width;
      heightInput.value = img.height;
      
      // Draw original image
      drawImage();
      
      // Display original image info
      currentDimensions.textContent = `${img.width} × ${img.height}px`;
      currentSize.textContent = `${originalImageSize} KB`;
      processedBadge.style.display = 'none';
      document.querySelector('.preview-container').classList.remove('processed');
      originalInfo.style.display = 'none';
      
      updateEstimatedSize();
      
      // Show preview section
      uploadSection.style.display = 'none';
      previewSection.style.display = 'block';
      
      showStatus('Image loaded successfully!', 'success');
      setTimeout(() => hideStatus(), 2000);
    };
    img.src = event.target.result;
  };
  reader.readAsDataURL(file);
}

// Draw Image on Canvas
function drawImage() {
  if (!originalImage) return;
  
  const width = parseInt(widthInput.value) || originalImage.width;
  const height = parseInt(heightInput.value) || originalImage.height;
  
  canvas.width = width;
  canvas.height = height;
  
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(originalImage, 0, 0, width, height);
}

// Width Change Handler
function handleWidthChange() {
  if (lockAspectRatio.checked && originalImage) {
    const newWidth = parseInt(widthInput.value);
    if (newWidth > 0) {
      const newHeight = Math.round(newWidth / aspectRatio);
      heightInput.value = newHeight;
    }
  }
  drawImage();
  updateEstimatedSize();
}

// Height Change Handler
function handleHeightChange() {
  if (lockAspectRatio.checked && originalImage) {
    const newHeight = parseInt(heightInput.value);
    if (newHeight > 0) {
      const newWidth = Math.round(newHeight * aspectRatio);
      widthInput.value = newWidth;
    }
  }
  drawImage();
  updateEstimatedSize();
}

// Format Change Handler
function handleFormatChange() {
  const format = formatSelect.value;
  const hasTargetSize = targetSizeInput.value && parseFloat(targetSizeInput.value) > 0;
  
  // Lossless formats: PNG, GIF, BMP, TIFF, ICO
  const losslessFormats = ['image/png', 'image/gif', 'image/bmp', 'image/tiff', 'image/x-icon'];
  const isLossless = losslessFormats.includes(format);
  
  // Show/hide quality controls based on format
  if (isLossless) {
    qualityGroup.style.opacity = '0.5';
    qualitySlider.disabled = true;
    // Show info about lossless optimization method if target size is set
    sizeWarning.style.display = hasTargetSize ? 'block' : 'none';
    sizeWarning.textContent = 'Lossless format - size reduced by scaling dimensions';
  } else {
    qualityGroup.style.opacity = '1';
    qualitySlider.disabled = false;
    sizeWarning.style.display = 'none';
  }
  updateEstimatedSize();
}

// Update Quality Value Display
function updateQualityValue() {
  qualityValue.textContent = qualitySlider.value + '%';
  updateEstimatedSize();
}

// Update Estimated File Size
function updateEstimatedSize() {
  if (!originalImage) return;
  
  const format = formatSelect.value;
  const quality = qualitySlider.value / 100;
  
  // Redraw to get current dimensions
  drawImage();
  
  // Get estimated size
  const dataUrl = canvas.toDataURL(format, quality);
  const sizeBytes = getBase64FileSize(dataUrl);
  const sizeKB = (sizeBytes / 1024).toFixed(1);
  
  estimatedSize.textContent = sizeKB;
  fileSizeInfo.style.display = 'block';
  
  // Check against target
  const targetSizeKB = parseFloat(targetSizeInput.value);
  if (targetSizeKB && targetSizeKB > 0 && format !== 'image/png') {
    if (parseFloat(sizeKB) > targetSizeKB) {
      estimatedSize.style.color = '#e74c3c';
      estimatedSize.textContent = `${sizeKB} (will optimize to ≤${targetSizeKB})`;
    } else {
      estimatedSize.style.color = '#27ae60';
      estimatedSize.textContent = `${sizeKB} (under target)`;
    }
  } else {
    estimatedSize.style.color = '#2c3e50';
  }
}

// Fix Image Handler
async function handleFixImage() {
  if (!originalImage) return;
  
  try {
    fixBtn.disabled = true;
    fixBtn.textContent = '⚙️ Processing...';
    showStatus('Processing image...', 'info');
    
    processedDataUrl = await processImage();
    
    if (!processedDataUrl) {
      fixBtn.disabled = false;
      fixBtn.textContent = '🔧 Process Image';
      return;
    }
    
    const actualSizeKB = (getBase64FileSize(processedDataUrl) / 1024).toFixed(1);
    
    // Display processed image in main canvas
    const img = new Image();
    img.onload = () => {
      // Add visual feedback - highlight the preview container
      const previewContainer = document.querySelector('.preview-container');
      if (previewContainer) {
        // Remove class first to retrigger animation if clicked multiple times
        previewContainer.classList.remove('updated');
        // Force reflow to restart animation
        void previewContainer.offsetWidth;
        previewContainer.classList.add('updated');
        
        // Add permanent processed state
        setTimeout(() => {
          previewContainer.classList.add('processed');
        }, 600);
      }
      
      // Update main canvas with processed image
      canvas.width = img.width;
      canvas.height = img.height;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0);
      
      // Update dimension inputs to match processed image
      widthInput.value = img.width;
      heightInput.value = img.height;
      
      // Show processed badge
      processedBadge.style.display = 'flex';
      
      // Update current image info
      currentDimensions.textContent = `${img.width} × ${img.height}px`;
      currentSize.textContent = `${actualSizeKB} KB`;
      currentSize.style.color = '#27ae60';
      
      // Show original info for comparison
      originalDimensions.textContent = `${originalImageWidth} × ${originalImageHeight}px`;
      originalSize.textContent = `${originalImageSize} KB`;
      originalInfo.style.display = 'flex';
      
      // Update file size info
      estimatedSize.textContent = actualSizeKB;
      estimatedSize.style.color = '#27ae60';
      fileSizeInfo.style.display = 'block';
      
      // Remove highlight after animation
      setTimeout(() => {
        if (previewContainer) {
          previewContainer.classList.remove('updated');
        }
      }, 2500);
    };
    img.src = processedDataUrl;
    
    showStatus(`✅ Image processed successfully! (${actualSizeKB} KB)`, 'success');
    
    // Show download/copy buttons, keep Process button visible
    downloadActions.style.display = 'flex';
    fixBtn.disabled = false;
    fixBtn.textContent = '🔧 Process Image';
    
  } catch (error) {
    console.error('Fix error:', error);
    showStatus('Error processing image: ' + error.message, 'error');
    fixBtn.disabled = false;
    fixBtn.textContent = '🔧 Process Image';
  }
}

// Copy Handler
async function handleCopy() {
  if (!processedDataUrl) return;
  
  try {
    copyBtn.disabled = true;
    copyBtn.textContent = '⏳ Copying...';
    
    const actualSizeKB = (getBase64FileSize(processedDataUrl) / 1024).toFixed(1);
    
    // Convert data URL to blob
    const response = await fetch(processedDataUrl);
    const blob = await response.blob();
    
    // Check clipboard write permission
    if (!navigator.clipboard || !navigator.clipboard.write) {
      throw new Error('Clipboard API not supported');
    }
    
    // Create PNG blob if current format might not be supported by clipboard
    let clipboardBlob = blob;
    const format = formatSelect.value;
    
    // Convert to PNG for better clipboard compatibility
    if (format !== 'image/png') {
      const img = new Image();
      await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = reject;
        img.src = processedDataUrl;
      });
      
      const tempCanvas = document.createElement('canvas');
      tempCanvas.width = img.width;
      tempCanvas.height = img.height;
      const tempCtx = tempCanvas.getContext('2d');
      tempCtx.drawImage(img, 0, 0);
      
      clipboardBlob = await new Promise(resolve => tempCanvas.toBlob(resolve, 'image/png'));
    }
    
    // Copy to clipboard
    await navigator.clipboard.write([
      new ClipboardItem({ 'image/png': clipboardBlob })
    ]);
    
    showStatus(`📋 Image copied to clipboard! Size: ${actualSizeKB} KB`, 'success');
    
  } catch (error) {
    console.error('Copy error:', error);
    showStatus('Copy failed: ' + error.message + ' (Try downloading instead)', 'error');
  } finally {
    copyBtn.disabled = false;
    copyBtn.textContent = '📋 Copy';
  }
}

// Download Handler
async function handleDownload() {
  if (!processedDataUrl) return;
  
  try {
    downloadBtn.disabled = true;
    downloadBtn.textContent = '⏳ Saving...';
    
    const actualSizeKB = (getBase64FileSize(processedDataUrl) / 1024).toFixed(1);
    
    // Trigger download
    const link = document.createElement('a');
    const extension = getFileExtension(formatSelect.value);
    link.download = `imgfixer-${Date.now()}.${extension}`;
    link.href = processedDataUrl;
    link.click();
    
    showStatus(`💾 Downloaded! Final size: ${actualSizeKB} KB`, 'success');
    
  } catch (error) {
    console.error('Download error:', error);
    showStatus('Error downloading image: ' + error.message, 'error');
  } finally {
    downloadBtn.disabled = false;
    downloadBtn.textContent = '💾 Download';
  }
}

// Process Image (shared by copy and download)
async function processImage() {
  const format = formatSelect.value;
  const targetSizeKB = parseFloat(targetSizeInput.value);
  let finalDataUrl;
  
  // Redraw image with current dimensions
  drawImage();
  
  // Lossless formats: PNG, GIF, BMP, TIFF, ICO
  const losslessFormats = ['image/png', 'image/gif', 'image/bmp', 'image/tiff', 'image/x-icon'];
  const isLossless = losslessFormats.includes(format);
  
  if (targetSizeKB && targetSizeKB > 0) {
    if (isLossless) {
      // Lossless: Optimize by reducing dimensions
      showStatus(`Optimizing ${format.split('/')[1].toUpperCase()} by scaling dimensions...`, 'info');
      finalDataUrl = await optimizePngByDimensions(targetSizeKB, format);
      
      if (!finalDataUrl) {
        showStatus('Could not achieve target size. Image is already at minimum practical size.', 'error');
        return null;
      }
    } else {
      // JPEG/WebP/AVIF: Use binary search on quality
      showStatus(`Optimizing to ${targetSizeKB} KB...`, 'info');
      finalDataUrl = await optimizeImageSize(targetSizeKB, format);
      
      if (!finalDataUrl) {
        showStatus('Could not achieve target file size. Try increasing the target or reducing dimensions.', 'error');
        return null;
      }
    }
  } else {
    // Use specified quality or default
    const quality = qualitySlider.value / 100;
    finalDataUrl = canvas.toDataURL(format, quality);
  }
  
  return finalDataUrl;
}

// Lossless Format Dimension-based Optimization
async function optimizePngByDimensions(targetSizeKB, format = 'image/png') {
  const targetBytes = targetSizeKB * 1024;
  const originalWidth = parseInt(widthInput.value);
  const originalHeight = parseInt(heightInput.value);
  const formatName = format.split('/')[1].toUpperCase();
  
  // Try current dimensions first
  let testDataUrl = canvas.toDataURL(format);
  let testSize = getBase64FileSize(testDataUrl);
  
  if (testSize <= targetBytes) {
    return testDataUrl; // Already under target
  }
  
  // Binary search on scale factor
  let minScale = 0.1; // Minimum 10% of original size
  let maxScale = 1.0;
  let bestDataUrl = null;
  let bestScale = 0;
  let iterations = 0;
  const maxIterations = 15;
  
  while (iterations < maxIterations && (maxScale - minScale) > 0.05) {
    const midScale = (minScale + maxScale) / 2;
    const testWidth = Math.round(originalWidth * midScale);
    const testHeight = Math.round(originalHeight * midScale);
    
    // Create temporary canvas with scaled dimensions
    const tempCanvas = document.createElement('canvas');
    tempCanvas.width = testWidth;
    tempCanvas.height = testHeight;
    const tempCtx = tempCanvas.getContext('2d');
    tempCtx.drawImage(originalImage, 0, 0, testWidth, testHeight);
    
    testDataUrl = tempCanvas.toDataURL(format);
    testSize = getBase64FileSize(testDataUrl);
    
    const currentSizeKB = (testSize / 1024).toFixed(1);
    showStatus(`Optimizing ${formatName}... ${testWidth}x${testHeight} = ${currentSizeKB} KB`, 'info');
    
    if (testSize <= targetBytes) {
      // This size works, try larger
      bestDataUrl = testDataUrl;
      bestScale = midScale;
      minScale = midScale;
    } else {
      // Too large, try smaller
      maxScale = midScale;
    }
    
    iterations++;
    await new Promise(resolve => setTimeout(resolve, 10));
  }
  
  if (bestDataUrl) {
    // Update inputs to show final dimensions
    const finalWidth = Math.round(originalWidth * bestScale);
    const finalHeight = Math.round(originalHeight * bestScale);
    widthInput.value = finalWidth;
    heightInput.value = finalHeight;
    drawImage(); // Redraw canvas with final dimensions
    
    const finalSize = (getBase64FileSize(bestDataUrl) / 1024).toFixed(1);
    showStatus(`${formatName} optimized to ${finalWidth}x${finalHeight} (${finalSize} KB)`, 'success');
    return bestDataUrl;
  }
  
  return null;
}

// Binary Search File Size Optimization
async function optimizeImageSize(targetSizeKB, format) {
  const targetBytes = targetSizeKB * 1024;
  let minQuality = 0.01;
  let maxQuality = 1.0;
  let bestDataUrl = null;
  let iterations = 0;
  const maxIterations = 15;
  
  while (iterations < maxIterations && (maxQuality - minQuality) > 0.01) {
    const midQuality = (minQuality + maxQuality) / 2;
    const dataUrl = canvas.toDataURL(format, midQuality);
    const fileSize = getBase64FileSize(dataUrl);
    
    if (fileSize <= targetBytes) {
      // This quality works, try higher
      bestDataUrl = dataUrl;
      minQuality = midQuality;
    } else {
      // Too large, try lower quality
      maxQuality = midQuality;
    }
    
    iterations++;
    
    // Update status with progress
    const currentSizeKB = (fileSize / 1024).toFixed(1);
    showStatus(`Optimizing... ${currentSizeKB} KB (Target: ${targetSizeKB} KB)`, 'info');
    
    // Allow UI to update
    await new Promise(resolve => setTimeout(resolve, 10));
  }
  
  // If we found a solution, return it
  if (bestDataUrl) {
    const finalSize = (getBase64FileSize(bestDataUrl) / 1024).toFixed(1);
    showStatus(`Optimized to ${finalSize} KB`, 'success');
    return bestDataUrl;
  }
  
  // If we couldn't reach target, try minimum quality as last resort
  const lastAttempt = canvas.toDataURL(format, 0.01);
  const lastAttemptSize = getBase64FileSize(lastAttempt);
  
  if (lastAttemptSize <= targetBytes) {
    return lastAttempt;
  }
  
  return null;
}

// Calculate file size from base64 data URL
function getBase64FileSize(dataUrl) {
  const base64 = dataUrl.split(',')[1];
  const padding = (base64.match(/=/g) || []).length;
  return (base64.length * 0.75) - padding;
}

// Get file extension from format
function getFileExtension(format) {
  const extensions = {
    'image/jpeg': 'jpg',
    'image/png': 'png',
    'image/webp': 'webp',
    'image/bmp': 'bmp',
    'image/gif': 'gif',
    'image/tiff': 'tiff',
    'image/svg+xml': 'svg',
    'image/x-icon': 'ico',
    'image/avif': 'avif'
  };
  return extensions[format] || 'jpg';
}

// Status Message Helpers
function showStatus(message, type) {
  statusMessage.textContent = message;
  statusMessage.className = `status-message ${type}`;
}

function hideStatus() {
  statusMessage.style.display = 'none';
  statusMessage.className = 'status-message';
}

// Reset App
function resetApp() {
  originalImage = null;
  aspectRatio = 1;
  processedDataUrl = null;
  originalImageWidth = 0;
  originalImageHeight = 0;
  originalImageSize = 0;
  fileInput.value = '';
  widthInput.value = '';
  heightInput.value = '';
  targetSizeInput.value = '';
  qualitySlider.value = 90;
  qualityValue.textContent = '90%';
  formatSelect.value = 'image/jpeg';
  lockAspectRatio.checked = true;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  previewSection.style.display = 'none';
  uploadSection.style.display = 'block';
  fileSizeInfo.style.display = 'none';
  downloadActions.style.display = 'none';
  processedBadge.style.display = 'none';
  originalInfo.style.display = 'none';
  document.querySelector('.preview-container')?.classList.remove('processed', 'updated');
  hideStatus();
  handleFormatChange(); // Reset format-specific UI states
}
