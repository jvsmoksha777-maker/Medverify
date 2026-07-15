// ── camera.js — Camera open, capture, close ──

let cameraStream = null;

// Open camera modal and start video stream
async function openCamera() {
  document.getElementById('cameraModal').classList.add('open');
  try {
    cameraStream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } },
      audio: false
    });
    document.getElementById('cameraVideo').srcObject = cameraStream;
    document.getElementById('camStatus').textContent = 'Hold steady — frame the medicine label clearly';
  } catch (err) {
    document.getElementById('camStatus').textContent = 'Camera access denied. Please allow camera permission in your browser settings.';
  }
}

// Stop camera stream and close modal
function closeCamera() {
  if (cameraStream) {
    cameraStream.getTracks().forEach(track => track.stop());
    cameraStream = null;
  }
  document.getElementById('cameraModal').classList.remove('open');
  document.getElementById('cameraVideo').srcObject = null;
}

// Capture current video frame as base64 image
function captureFrame() {
  const video = document.getElementById('cameraVideo');
  if (!video.srcObject) return;

  const canvas = document.createElement('canvas');
  canvas.width = video.videoWidth || 1280;
  canvas.height = video.videoHeight || 720;
  canvas.getContext('2d').drawImage(video, 0, 0);

  const dataUrl = canvas.toDataURL('image/jpeg', 0.92);
  closeCamera();

  // Load captured image into preview
  loadImageFromDataUrl(dataUrl);

  // Auto analyze after capture
  analyzeImage();
}