# Shhh

Extensión de Chrome minimalista ultra sigilosa para consultas de IA súper rápidas.

## Características Principales
- **Invisibilidad Visual**: Sin popups intrusivos ni mensajes de "Cargando...". Al activarse, parece que no ocurre nada.
- **Tú Decides Tu Sigilo**: TODO es configurable desde las opciones: el color del texto y fondo exacto, su grado de transparencia, la tipografía (fuente), bordes, tiempo de pantalla, sombras y dónde sale en la pantalla. 
- **Atajos Flexibles**: Ocultación rápida. Un botón del pánico (por defecto `Alt+X`) para borrar la respuesta de la pantalla en una fracción de segundo.
- **Cargador Dinámico de IA**: Conecta directamente a tu cuenta de Google AI Studio permitiéndote elegir entre decenas de modelos (como Gemini 3.1 Pro y 2.5 Flash) que tengas activados, bloqueando errores.
- **Reconocimiento de Letra Estricto**: La IA razona en segundo plano, pero la extensión destruye todo el texto e imprime SOLO la letra correcta (A, B, C...).
- **Validación Astuta (High Accuracy)**: Fuerza a la IA a debatir consigo misma validando su propia respuesta varias veces en bucle hasta que dos conclusiones coinciden, aniquilando alucinaciones lógicas.
- **Control de Formato y Preguntas Abiertas**: Permite forzar salida en minúsculas y decidir si la IA responde libremente a preguntas de desarrollo o si devuelve el símbolo de conjunto vacío "∅" para mantener el sigilo.

## Instalación
1. Visita la página del gestor de Extensiones en Chrome (`chrome://extensions/`).
2. En la esquina superior derecha, activa el interruptor que dice **Modo desarrollador**.
3. Haz clic en el botón superior izquierdo que dice **Cargar Descomprimida** ("Load unpacked").
4. Selecciona esta carpeta que contiene todos los archivos. 

## Configuración del Cerebro (Google AI Studio)
Para sacarle todo el partido a la IA de ultimísima generación, utilizamos **Gemini**. Google ofrece acceso a sus modelos más veloces (**Gemini Flash**) de forma **totalmente gratuita y con límites inmensos** (1500 consultas gratis al día).

1. Ve a [Google AI Studio](https://aistudio.google.com/app/apikey) e inicia sesión con tu cuenta de Google.
2. Haz clic en el botón azul de **"Create API key"**. Cópiala (empieza por `AIzaSy...`).
3. En las extensiones de tu navegador (`chrome://extensions/`), localiza **"Shhh"** y haz clic en **Detalles > Opciones de la extensión**.
4. Pega tu API de Google en la caja de Ajustes.
5. Pulsa el botón **"🔄 Buscar"** para cargar dinámicamente todos los modelos disponibles en tu cuenta. Selecciona tu favorito de la lista desplegable.
    * **Modelos Pro (Premium):** Si quieres usar **Gemini 3.1 Pro** sin recibir Error 404, DEBES ir a [Google AI Studio Billing](https://aistudio.google.com/app/billing), vincular una tarjeta y activar el plan Pay-As-You-Go. Solamente te cobrarán una fracción minúscula de céntimo ($0.003) por pregunta.
6. Ajusta los parámetros visuales en el simulador de pantalla y guarda.

## Uso en Acción
*   **Selecciona** cualquier texto o pregunta de tu pantalla.
*   Pulsa la combinación mágica (Por defecto **`Alt+Z`** / `Option+Z` en Mac).
*   En las sombras, la IA validará la respuesta. Tras 1-2 segundos aparecerá elegantemente la respuesta, casi imperceptible para el ojo ajeno, con la estética y posición que configuraste.
*   Pulsa el botón de escape (Por defecto **`Alt+X`** / `Option+X` en Mac) para limpiar cualquier rastro de la pantalla en milisegundos.
