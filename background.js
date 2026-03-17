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
  
  chrome.storage.local.get([
    'apiKey', 'aiModel', 'fontFamily', 'fontSize', 'textColor', 'textOpacity', 
    'bgColor', 'bgOpacity', 'borderRadius', 'textShadow', 
    'showReasoning', 'validationMode', 'allowOpenQuestions', 'lowercaseLetters', 
    'duration', 'xPos', 'yPos'
  ], async function(result) {
    const apiKey = result.apiKey;
    const aiModel = result.aiModel || 'gemini-3-flash';
    const isDebug = result.showReasoning || false;
    const isValidation = result.validationMode || false;
    const allowOpen = result.allowOpenQuestions || false;
    const forceLower = result.lowercaseLetters || false;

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

    if (!t) {
      if (isDebug) showToast(tabId, "⚠️ Error: No has seleccionado texto", cfg);
      return;
    }
    if (!apiKey) {
      if (isDebug) showToast(tabId, "⚠️ Error: Falta API Key en opciones", cfg);
      return;
    }

    if (isDebug) {
      showToast(tabId, isValidation ? "⏳ Validando respuesta (Consenso)..." : "⏳ Consultando Gemini...", cfg);
    }

    async function fetchGemini() {
      try {
        const promptText = `Eres un experto infalible en resolver tests, exámenes y acertijos de lógica matemática y deductiva.
Para no fallar nunca, DEBES seguir estas reglas escrupulosamente:
1. DEBES razonar tu respuesta paso a paso. Todo tu razonamiento analítico DEBE estar contenido obligatoriamente dentro de etiquetas <think> y </think>.
2. Después de cerrar la etiqueta </think>, SI EL TEXTO TIENE OPCIONES (A, B, C, D, etc.), tu salida final FUERA de esa etiqueta DEBE SER ÚNICAMENTE LA LETRA CORRECTA EN MAYÚSCULAS. NADA MÁS. (Ejemplo: "C"). No pongas puntos, no expliques.
3. SI EL TEXTO NO TIENE OPCIONES Y ${allowOpen ? 'ESTÁ PERMITIDO RESPONDER ABIERTAMENTE' : 'NO ESTÁ PERMITIDO'}: ${allowOpen ? 'Responde de forma extremadamente concisa (1 o 2 palabras).' : 'DEBES RESPONDER EXCLUSIVAMENTE CON EL SÍMBOLO: ∅ (indicando que no hay letra ganadora). NADA MÁS.'}

Texto de la pregunta:\n"${t}"`;

        const requestBody = {
          contents: [{ parts: [{ text: promptText }] }],
          generationConfig: { temperature: isValidation ? 0.3 : 0.1, maxOutputTokens: 2048 }
        };

        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${aiModel}:generateContent?key=${apiKey}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(requestBody)
        });

        if (!response.ok) {
          const errorText = await response.text();
          let errorMessage = "Desconocido";
          try {
            errorMessage = JSON.parse(errorText).error?.message || errorText;
          } catch(e) { errorMessage = errorText; }
          if (isDebug) showToast(tabId, `⚠️ Error Gemini ${response.status}: ${errorMessage.substring(0, 150)}`, cfg);
          return null;
        }

        const data = await response.json();
        
        if (data.candidates && data.candidates.length > 0 && data.candidates[0].content) {
          let answer = data.candidates[0].content.parts[0].text;
          if (answer.includes('</think>')) answer = answer.split('</think>').pop();
          answer = answer.replace(/<think>[\s\S]*?<\/think>/gi, '').trim();
          
          if (answer.length > 3) {
            const regexFinalLetter = /([A-E])(?:[\.\*\s_]*)$/i;
            const match = answer.match(regexFinalLetter);
            if (match && match[1]) {
              answer = match[1].toUpperCase();
            } else {
              const fb = answer.match(/\b([A-E])\b(?=[^\b]*$)/i) || answer.match(/([A-E])/i);
              if (fb && fb[1]) {
                answer = fb[1].toUpperCase();
              } else {
                if (!allowOpen) {
                  answer = "∅";
                } else {
                  answer = answer.substring(0, 30) + "...";
                }
              }
            }
          }
          
          if (answer === "∅" && allowOpen) {
             // Avoid outputting empty symbol if user allowed open answers but AI got confused
          } else if (answer.length === 1 && /[A-Ea-e]/.test(answer)) {
            answer = forceLower ? answer.toLowerCase() : answer.toUpperCase();
          }
          
          return answer;
        } else {
           if (isDebug) {
             let reason = data.promptFeedback?.blockReason || data.candidates?.[0]?.finishReason || "Desconocida";
             showToast(tabId, `⚠️ Bloqueado por IA. Razón: ${reason}`, cfg);
           }
           return null;
        }
      } catch (error) {
        if (isDebug) showToast(tabId, `⚠️ Error de Red: ${error.message}`, cfg);
        return null;
      }
    }

    if (isValidation) {
      let answers = [];
      for (let i = 0; i < 5; i++) {
        let ans = await fetchGemini();
        if (!ans) break; 
        
        if (answers.includes(ans)) {
          showToast(tabId, ans, cfg);
          return;
        }
        
        answers.push(ans);
        if (isDebug) showToast(tabId, `⏳ Difieren (${answers.join(', ')}). Validando de nuevo...`, cfg);
        await new Promise(r => setTimeout(r, 800)); // Rate limit protection
      }
      
      if (answers.length > 0) {
        showToast(tabId, answers[0], cfg); // Fallback to first if exhausted
      }
    } else {
      let ans = await fetchGemini();
      if (ans) {
        showToast(tabId, ans, cfg);
      } else if (isDebug) {
        showToast(tabId, "⚠️ Sin respuesta de la IA.", cfg);
      }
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
