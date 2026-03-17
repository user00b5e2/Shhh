// Restores select box and checkbox state using the preferences
// stored in chrome.storage.
function restore_options() {
  chrome.storage.local.get({
    apiKey: '',
    aiModel: 'gemini-3-flash',
    fontFamily: 'monospace',
    fontSize: '10',
    textColor: '#ffffff',
    textOpacity: '1.0',
    bgColor: '#000000',
    bgOpacity: '0.2',
    borderRadius: '2',
    textShadow: false,
    showReasoning: false,
    validationMode: false,
    allowOpenQuestions: false,
    lowercaseLetters: false,
    duration: '3000',
    xPos: 'left',
    yPos: 'bottom'
  }, function(items) {
    document.getElementById('apiKey').value = items.apiKey;
    document.getElementById('aiModel').value = items.aiModel;
    document.getElementById('fontFamily').value = items.fontFamily;
    document.getElementById('fontSize').value = items.fontSize;
    document.getElementById('textColor').value = items.textColor;
    document.getElementById('textOpacity').value = items.textOpacity;
    document.getElementById('bgColor').value = items.bgColor;
    document.getElementById('bgOpacity').value = items.bgOpacity;
    document.getElementById('borderRadius').value = items.borderRadius;
    document.getElementById('textShadow').checked = items.textShadow;
    document.getElementById('showReasoning').checked = items.showReasoning;
    document.getElementById('validationMode').checked = items.validationMode;
    document.getElementById('allowOpenQuestions').checked = items.allowOpenQuestions;
    document.getElementById('lowercaseLetters').checked = items.lowercaseLetters;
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
    aiModel: document.getElementById('aiModel').value,
    fontFamily: document.getElementById('fontFamily').value,
    fontSize: document.getElementById('fontSize').value,
    textColor: document.getElementById('textColor').value,
    textOpacity: document.getElementById('textOpacity').value,
    bgColor: document.getElementById('bgColor').value,
    bgOpacity: document.getElementById('bgOpacity').value,
    borderRadius: document.getElementById('borderRadius').value,
    textShadow: document.getElementById('textShadow').checked,
    showReasoning: document.getElementById('showReasoning').checked,
    validationMode: document.getElementById('validationMode').checked,
    allowOpenQuestions: document.getElementById('allowOpenQuestions').checked,
    lowercaseLetters: document.getElementById('lowercaseLetters').checked,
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

document.getElementById('btnLoadModels').addEventListener('click', async () => {
  const apiKey = document.getElementById('apiKey').value.trim();
  const status = document.getElementById('status');
  const select = document.getElementById('aiModel');
  const btn = document.getElementById('btnLoadModels');

  if (!apiKey) {
    status.style.color = '#ff6b6b';
    status.textContent = 'Primero debes introducir una API Key de Google válida.';
    return;
  }

  btn.disabled = true;
  btn.textContent = '⏳ Cargando...';
  status.textContent = 'Conectando con Google AI Studio...';
  status.style.color = '#e0e0e0';

  try {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`);
    if (!response.ok) {
      throw new Error(`Error ${response.status}: Revisa la API Key o la facturación.`);
    }
    const data = await response.json();
    
    // Filtrar los modelos que sirven para generateContent y excluir embebidos
    let availableModels = data.models.filter(m => 
      m.supportedGenerationMethods && 
      m.supportedGenerationMethods.includes("generateContent") &&
      m.name.includes("gemini") &&
      !m.name.includes("embedding")
    );

    // Ordenar los modelos: Más nuevos y potentes primero
    const getScore = (name) => {
      let score = 0;
      if (name.includes("3.1")) score += 3100;
      else if (name.includes("3.0") || name.includes("-3-")) score += 3000;
      else if (name.includes("2.5")) score += 2500;
      else if (name.includes("2.0") || name.includes("-2-")) score += 2000;
      else if (name.includes("1.5")) score += 1500;
      else if (name.includes("1.0") || name.includes("-1-")) score += 1000;
      
      // Pro > Flash > Flash-Lite
      if (name.includes("pro")) score += 50;
      else if (name.includes("flash")) score += 25;
      
      // Penalizar versiones en pruebas o recortadas para no tapar a las estables directas
      if (name.includes("lite")) score -= 5;
      if (name.includes("exp") || name.includes("preview")) score -= 10;
      
      return score;
    };

    availableModels.sort((a, b) => getScore(b.name) - getScore(a.name));

    if (availableModels.length === 0) {
      throw new Error("No se encontraron modelos compatibles.");
    }

    const currentSelected = select.value;
    select.innerHTML = '';
    
    // Agrupar visualmente o simplemente listar
    const optgroup = document.createElement('optgroup');
    optgroup.label = "Modelos Encontrados Directamente en la API";
    
    availableModels.forEach(m => {
      const option = document.createElement('option');
      const slug = m.name.replace('models/', '');
      option.value = slug;
      option.textContent = `${m.displayName} (${slug})`;
      if (slug === currentSelected) {
        option.selected = true;
      }
      optgroup.appendChild(option);
    });
    
    select.appendChild(optgroup);

    status.style.color = '#4caf50';
    status.textContent = `¡Éxito! Se cargaron ${availableModels.length} modelos que están GARANTIZADOS de funcionar en tu cuenta.`;

  } catch (error) {
    status.style.color = '#ff6b6b';
    status.textContent = 'Falló la carga: ' + error.message;
  } finally {
    btn.disabled = false;
    btn.textContent = '🔄 Cargar Mis Modelos';
  }
});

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
  const showReasoning = document.getElementById('showReasoning').checked;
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
