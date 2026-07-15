// ── main.js — Core UI logic and app initialization ──

let currentBase64Image = null;

// Initialize app on load
document.addEventListener('DOMContentLoaded', () => {
  if (typeof loadSavedKey === 'function') {
    loadSavedKey();
  }
});

// Handle file selection from file input
function handleFileSelect(event) {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (e) => {
    loadImageFromDataUrl(e.target.result);
  };
  reader.readAsDataURL(file);
}

// Load base64 image into preview and prepare for analysis
function loadImageFromDataUrl(dataUrl) {
  // Extract just the base64 part, discarding the data URI prefix (e.g. "data:image/jpeg;base64,")
  currentBase64Image = dataUrl.split(',')[1];
  
  const previewImg = document.getElementById('previewImg');
  previewImg.src = dataUrl;
  
  document.getElementById('scanZone').style.display = 'none';
  document.getElementById('previewWrap').style.display = 'block';
  document.getElementById('analyzeBtn').style.display = 'flex';
  document.getElementById('results').style.display = 'none';
}

// Remove current image and reset UI
function removeImage() {
  currentBase64Image = null;
  document.getElementById('fileInput').value = '';
  document.getElementById('previewImg').src = '';
  
  document.getElementById('scanZone').style.display = 'flex';
  document.getElementById('previewWrap').style.display = 'none';
  document.getElementById('analyzeBtn').style.display = 'none';
  document.getElementById('results').style.display = 'none';
}

// Start analysis process
async function analyzeImage() {
  if (!currentBase64Image) {
    alert('Please provide a medicine image first.');
    return;
  }
  
  const apiKey = getApiKey();
  if (!apiKey) {
    alert('Please enter your Google Gemini API key.');
    document.getElementById('apikey').focus();
    return;
  }
  
  // Show loading overlay
  document.getElementById('loadingOverlay').classList.add('active');
  
  try {
    const data = await callGeminiAPI(apiKey, currentBase64Image);
    renderResults(data);
  } catch (error) {
    console.error('Analysis error:', error);
    alert('Error analyzing medicine: ' + error.message);
  } finally {
    // Hide loading overlay
    document.getElementById('loadingOverlay').classList.remove('active');
  }
}

// Print or export the results page
function exportReport() {
  window.print();
}