// ── storage.js — API key save/load from localStorage ──

const STORAGE_KEY = 'medverify_apikey';
const STORAGE_SAVE = 'medverify_savekey';

// Load saved API key on page start
function loadSavedKey() {
  const shouldSave = localStorage.getItem(STORAGE_SAVE) === 'true';
  const savedKey = localStorage.getItem(STORAGE_KEY);

  const checkbox = document.getElementById('saveKeyCheckbox');
  const input = document.getElementById('apikey');
  const badge = document.getElementById('keySavedBadge');

  if (shouldSave && savedKey) {
    input.value = savedKey;
    checkbox.checked = true;
    badge.style.display = 'inline';
  }
}

// Save or clear key based on checkbox
function handleKeySave() {
  const checkbox = document.getElementById('saveKeyCheckbox');
  const input = document.getElementById('apikey');
  const badge = document.getElementById('keySavedBadge');

  if (checkbox.checked && input.value.trim()) {
    localStorage.setItem(STORAGE_KEY, input.value.trim());
    localStorage.setItem(STORAGE_SAVE, 'true');
    badge.style.display = 'inline';
  } else {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.setItem(STORAGE_SAVE, 'false');
    badge.style.display = 'none';
  }
}

// Save key whenever input changes (if checkbox is checked)
function handleKeyInput() {
  const checkbox = document.getElementById('saveKeyCheckbox');
  const badge = document.getElementById('keySavedBadge');

  if (checkbox.checked) {
    handleKeySave();
  } else {
    badge.style.display = 'none';
  }
}

// Get current API key from input
function getApiKey() {
  return document.getElementById('apikey').value.trim();
}