// Restores select box and checkbox state using the preferences
// stored in chrome.storage.
function restore_options() {
  chrome.storage.local.get({
    apiKey: '',
    fontFamily: 'monospace',
    fontSize: '10',
    textColor: '#ffffff',
    textOpacity: '1.0',
    bgColor: '#000000',
    bgOpacity: '0.2',
    borderRadius: '2',
    textShadow: false,
    duration: '3000',
    xPos: 'left',
    yPos: 'bottom'
  }, function(items) {
    document.getElementById('apiKey').value = items.apiKey;
    document.getElementById('fontFamily').value = items.fontFamily;
    document.getElementById('fontSize').value = items.fontSize;
    document.getElementById('textColor').value = items.textColor;
    document.getElementById('textOpacity').value = items.textOpacity;
    document.getElementById('bgColor').value = items.bgColor;
    document.getElementById('bgOpacity').value = items.bgOpacity;
    document.getElementById('borderRadius').value = items.borderRadius;
    document.getElementById('textShadow').checked = items.textShadow;
    document.getElementById('duration').value = items.duration;
    document.getElementById('xPos').value = items.xPos;
    document.getElementById('yPos').value = items.yPos;
  });
}

// Saves options to chrome.storage
function save_options() {
  var key = document.getElementById('apiKey').value.trim();
  
  if (!key) {
    var status = document.getElementById('status');
    status.style.color = '#ff6b6b';
    status.textContent = 'La clave no puede estar vacía.';
    setTimeout(function() {
      status.textContent = '';
      status.style.color = '#4caf50';
    }, 2000);
    return;
  }

  chrome.storage.local.set({
    apiKey: key,
    fontFamily: document.getElementById('fontFamily').value,
    fontSize: document.getElementById('fontSize').value,
    textColor: document.getElementById('textColor').value,
    textOpacity: document.getElementById('textOpacity').value,
    bgColor: document.getElementById('bgColor').value,
    bgOpacity: document.getElementById('bgOpacity').value,
    borderRadius: document.getElementById('borderRadius').value,
    textShadow: document.getElementById('textShadow').checked,
    duration: document.getElementById('duration').value,
    xPos: document.getElementById('xPos').value,
    yPos: document.getElementById('yPos').value
  }, function() {
    var status = document.getElementById('status');
    status.style.color = '#4caf50';
    status.textContent = 'Ajustes guardados correctamente.';
    setTimeout(function() {
      status.textContent = '';
    }, 2500);
  });
}

document.addEventListener('DOMContentLoaded', () => {
  restore_options();
  
  // Update preview on any input change
  const inputs = document.querySelectorAll('input, select');
  inputs.forEach(input => {
    input.addEventListener('input', updatePreview);
    input.addEventListener('change', updatePreview);
  });
});

document.getElementById('save').addEventListener('click', save_options);

// Open Chrome shortcuts page
document.getElementById('openShortcuts').addEventListener('click', () => {
  chrome.tabs.create({ url: 'chrome://extensions/shortcuts' });
});

function hexToRgba(hex, alpha) {
  let r = 0, g = 0, b = 0;
  if (hex && hex.length === 7) {
    r = parseInt(hex.slice(1, 3), 16);
    g = parseInt(hex.slice(3, 5), 16);
    b = parseInt(hex.slice(5, 7), 16);
  }
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function updatePreview() {
  const preview = document.getElementById('previewToast');
  if (!preview) return;

  const fontFamily = document.getElementById('fontFamily').value;
  const fontSize = document.getElementById('fontSize').value;
  const textColor = document.getElementById('textColor').value;
  const textOpacity = document.getElementById('textOpacity').value;
  const bgColor = document.getElementById('bgColor').value;
  const bgOpacity = document.getElementById('bgOpacity').value;
  const borderRadius = document.getElementById('borderRadius').value;
  const textShadow = document.getElementById('textShadow').checked;
  const xPos = document.getElementById('xPos').value;
  const yPos = document.getElementById('yPos').value;

  preview.style.fontFamily = fontFamily;
  preview.style.fontSize = fontSize + 'px';
  preview.style.color = hexToRgba(textColor, textOpacity);
  preview.style.backgroundColor = hexToRgba(bgColor, bgOpacity);
  preview.style.borderRadius = borderRadius + 'px';
  
  if (textShadow) {
    preview.style.textShadow = '1px 1px 0 #000, -1px -1px 0 #000, 1px -1px 0 #000, -1px 1px 0 #000';
    preview.style.fontWeight = 'bold';
    preview.style.letterSpacing = '0.5px';
  } else {
    preview.style.textShadow = 'none';
    preview.style.fontWeight = 'normal';
    preview.style.letterSpacing = 'normal';
  }

  // Update position within the relative parent container
  preview.style.top = yPos === 'top' ? '5px' : 'auto';
  preview.style.bottom = yPos === 'bottom' ? '5px' : 'auto';
  preview.style.left = xPos === 'left' ? '5px' : 'auto';
  preview.style.right = xPos === 'right' ? '5px' : 'auto';
}
