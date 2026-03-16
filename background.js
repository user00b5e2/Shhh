chrome.commands.onCommand.addListener((command) => {
  if (command === "ask-ai") {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs[0]) {
        chrome.scripting.executeScript(
          {
            target: { tabId: tabs[0].id },
            func: getSelectedText,
          },
          (results) => {
            if (results && results[0] && results[0].result) {
              const text = results[0].result;
              processTextWithAI(text, tabs[0].id);
            }
          }
        );
      }
    });
  } else if (command === "hide-toast") {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs[0]) {
        chrome.scripting.executeScript({
          target: { tabId: tabs[0].id },
          func: () => {
             const existing = document.getElementById('ai-edu-toast');
             if (existing) { existing.remove(); }
          }
        });
      }
    });
  }
});

function getSelectedText() {
  return window.getSelection().toString().trim();
}

async function processTextWithAI(text, tabId) {
  const t = text ? text.trim() : "";
  if (!t) return;

  chrome.storage.local.get([
    'apiKey', 'fontFamily', 'fontSize', 'textColor', 'textOpacity', 
    'bgColor', 'bgOpacity', 'borderRadius', 'textShadow', 
    'duration', 'xPos', 'yPos'
  ], async function(result) {
    const apiKey = result.apiKey;
    if (!apiKey) return;

    // Config defaults
    const cfg = {
      fontFamily: result.fontFamily || "monospace",
      fontSize: result.fontSize || "10",
      textColor: result.textColor || "#ffffff",
      textOpacity: result.textOpacity || "1.0",
      bgColor: result.bgColor || "#000000",
      bgOpacity: result.bgOpacity || "0.2",
      borderRadius: result.borderRadius || "2",
      textShadow: result.textShadow || false,
      duration: parseInt(result.duration) || 3000,
      xPos: result.xPos || "left",
      yPos: result.yPos || "bottom"
    };

    try {
      const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: 'llama-3.3-70b-versatile',
          messages: [
            {
              role: 'system',
              content: 'Eres un asistente educativo muy directo. Te pasarán un texto que contiene una pregunta y posiblemente opciones. Tu única tarea es devolver la RESPUESTA CORRECTA exacta, de la forma más breve, clara y directa posible. No des explicaciones ni detalles, solo la respuesta.'
            },
            {
              role: 'user',
              content: `Texto:\n"${t}"`
            }
          ],
          temperature: 0.1
        })
      });

      if (!response.ok) return;

      const data = await response.json();
      if (data.choices && data.choices[0] && data.choices[0].message) {
        const answer = data.choices[0].message.content.trim();
        showToast(tabId, answer, cfg);
      }
    } catch (error) {
      // SIlent fail to be completely stealthy
    }
  });
}

function showToast(tabId, message, cfg) {
  chrome.scripting.executeScript({
    target: { tabId: tabId },
    func: (msg, settings) => {
      const existing = document.getElementById('ai-edu-toast');
      if (existing) { existing.remove(); }
      
      const toast = document.createElement('div');
      toast.id = 'ai-edu-toast';
      toast.textContent = msg;
      
      function hexToRgba(hex, alpha) {
        let r = 0, g = 0, b = 0;
        if (hex && hex.length === 7) {
          r = parseInt(hex.slice(1, 3), 16);
          g = parseInt(hex.slice(3, 5), 16);
          b = parseInt(hex.slice(5, 7), 16);
        }
        return `rgba(${r}, ${g}, ${b}, ${alpha})`;
      }

      const styles = {
        position: 'fixed',
        backgroundColor: hexToRgba(settings.bgColor, settings.bgOpacity),
        color: hexToRgba(settings.textColor, settings.textOpacity),
        padding: '2px 4px',
        borderRadius: settings.borderRadius + 'px',
        zIndex: '2147483647',
        fontFamily: settings.fontFamily,
        fontSize: settings.fontSize + 'px',
        fontWeight: 'normal',
        maxWidth: '300px',
        pointerEvents: 'none',
        transition: 'opacity 0.2s ease',
        opacity: '1',
      };

      if (settings.textShadow) {
        styles.textShadow = '1px 1px 0 #000, -1px -1px 0 #000, 1px -1px 0 #000, -1px 1px 0 #000';
        styles.fontWeight = 'bold';
        styles.letterSpacing = '0.5px';
      }

      if (settings.yPos === 'top') { styles.top = '5px'; } else { styles.bottom = '5px'; }
      if (settings.xPos === 'left') { styles.left = '5px'; } else { styles.right = '5px'; }

      Object.assign(toast.style, styles);
      document.body.appendChild(toast);
      
      setTimeout(() => {
        if (document.body.contains(toast)) {
          toast.style.opacity = '0';
          setTimeout(() => toast.remove(), 200);
        }
      }, settings.duration);
    },
    args: [message, cfg]
  });
}
