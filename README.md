# Shhh

Extensión de Chrome minimalista ultra sigilosa para consultas de IA rápidas.

## Características
- **Sin interfaz visible**: Sin popups intrusivos ni mensajes de "Cargando...". Al activarse, parece que no ocurre nada.
- **Tú decides tu sigilo**: TODO es configurable desde las opciones: el color del texto y fondo exacto, su grado de transparencia, la tipografía (fuente), bordes, tiempo de pantalla, sombras y dónde sale en pantalla. 
- **Atajos Teclado Flexibles**: Opciones para cambiar la tecla directamente desde tu menú de extensiones de Chrome (`chrome://extensions/shortcuts`).
- **Completamente invisible**: Aparece literalmente como pequeño texto sin caja y puedes configurar la posición.
- **Ocultación Rápida**: Un botón del pánico (por defecto `Alt+X`) para borrar la respuesta de la pantalla en una fracción de segundo en caso de urgencia.

## Instalación
Para instalarla:

1. Modifica la tecla que desees entrando en Chrome (`chrome://extensions/shortcuts`).
2. Visita la página de gestor de Extensiones en Chrome (`chrome://extensions/`).
3. En la esquina superior derecha, activa el interruptor que dice **Modo desarrollador**.
4. Haz clic en el botón superior izquierdo que dice **Cargar Descomprimida** ("Load unpacked").
5. Selecciona esta carpeta que contiene todos los archivos. 

## Configuración y Tutorial
Por motivos de privacidad, rapidez extrema y para evitar bloqueos gratuitos usamos la potente API de **Groq** con el modelo libre LLaMa 3 (70B).

1. Ve a [Groq Console API Keys](https://console.groq.com/keys) e inicia sesión.
2. Haz clic en **"Create API key"** y copia la clave.
3. En tus extensiones (`chrome://extensions/`), localiza **"Shhh"** y haz clic en **Detalles**, y luego en **Opciones de la extensión**.
4. Pega tu API de Groq en la caja.
5. Ajusta los parámetros de sigilo (colores exactos, transparencias exactas a decimales, bordes, tipografía).
6. Haz clic en el botón de Configurar Teclas para elegir qué teclas activan y ocultan la herramienta, abriendo el gestor nativo de Chrome.
7. Pulsa **Guardar Ajustes**.

## Uso

*   **Selecciona** cualquier texto o pregunta en tu pantalla con el ratón.
*   Pulsa la combinación mágica (por defecto **`Alt+Z`** / `Option+Z` en Mac). ¡Ojo, no verás nada! Se procesa en las sombras y en 1-2 segundos sale la respuesta con la estética que diseñaste.
*   Pulsa tu atajo de escape (por defecto **`Alt+X`** / `Option+X` en Mac) para limpiar y abatir cualquier rastro en pantalla.
