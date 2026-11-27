# Clasificador & Analizador de Contratos IA (React + Google Gemini + Railway)

Aplicación web desarrollada en **React (Vite)** y **Node.js/Express** que permite cargar, clasificar y analizar contratos legales y comerciales de manera inteligente mediante el modelo de lenguaje de **Google Gemini** en su **nivel gratuito (Free Tier)** de Google AI Studio.

---

## 🎯 Categorías de Clasificación

El agente analiza automáticamente el contenido del contrato (vía archivo PDF, Word DOCX o texto plano) y lo asigna a una de tres categorías:

1. **Jugadores**: Contratos deportivos de futbolistas/atletas, derechos federativos, cláusulas de rescisión deportiva, premios por rendimiento, acuerdos de fichaje o representación deportiva.
2. **Administrativos**: Contratos laborales de personal de oficina, acuerdos de prestación de servicios contables, jurídicos, directivos, RRHH, arriendos o acuerdos de confidencialidad (NDA).
3. **Proveedores**: Contratos comerciales de suministro de material deportivo/uniformes, logística, mantenimiento, empresas de catering, servicios tecnológicos o patrocinios externos.

Además de clasificar, extrae de manera estructurada:
- Nivel de confianza del modelo (%)
- Resumen ejecutivo
- Partes involucradas
- Vigencia y plazos
- Remuneración o valor económico
- Cláusulas clave
- Riesgos y alertas legales
- Recomendaciones operativas

---

## 🔑 Obtención de la Google API Key (Nivel Gratuito)

1. Ingresa a [Google AI Studio](https://aistudio.google.com/docs/get-started).
2. Inicia sesión con tu cuenta de Google.
3. Haz clic en **"Get API key"** y crea una clave para tu proyecto.
4. En el nivel gratuito (*Free Tier*), cuentas con cuota suficiente para procesar análisis de contratos sin costo.

---

## 🚀 Ejecución en Local

### 1. Clonar o ingresar al directorio del proyecto:
```bash
cd "agente contratos"
```

### 2. Configurar variables de entorno (opcional):
Copia `.env.example` a `.env`:
```bash
cp .env.example .env
```
Y añade tu clave:
```env
GEMINI_API_KEY=tu_clave_de_google_ai_studio_aqui
PORT=3001
```
*(Nota: Si no deseas configurar el archivo `.env`, puedes ingresar tu API Key directamente desde el botón en la cabecera de la aplicación web).*

### 3. Compilar cliente e iniciar servidor:
```bash
npm run build
npm start
```
Abre en tu navegador: [http://localhost:3001](http://localhost:3001)

Para desarrollo simultáneo de cliente y servidor:
```bash
npm run dev
```

---

## ☁️ Despliegue en Railway

La aplicación está completamente configurada para ser desplegada en **Railway** con un solo clic o mediante repositorio de GitHub:

### Opción 1: Despliegue desde GitHub
1. Sube este proyecto a tu repositorio de GitHub:
   ```bash
   git init
   git add .
   git commit -m "Initial commit - Agente Clasificador de Contratos"
   git remote add origin <tu-repositorio-url>
   git push -u origin main
   ```
2. En [Railway](https://railway.com/), haz clic en **New Project** > **Deploy from GitHub repo**.
3. Selecciona tu repositorio.
4. En la pestaña **Variables** del servicio en Railway, agrega:
   - `GEMINI_API_KEY`: Tu clave de Google AI Studio.
5. Railway detectará automáticamente el archivo `Dockerfile` y `railway.json`, compilará el frontend en React y pondrá en marcha el servicio con el endpoint de verificación `/api/health`.
6. En la pestaña **Settings** > **Networking**, haz clic en **Generate Domain** para obtener tu enlace público HTTPS.

---

## 🛠️ Tecnologías Utilizadas

- **Frontend**: React 19, Vite, Lucide Icons, CSS moderno responsivo.
- **Backend**: Node.js, Express, Multer, `pdf-parse` (extracción de PDF), `mammoth` (extracción de DOCX).
- **Inteligencia Artificial**: `@google/genai` (Google Gen AI SDK oficial) con el modelo `gemini-2.5-flash` / `gemini-1.5-flash` en formato estructurado JSON.
- **Infraestructura**: Dockerfile multi-stage, `railway.json`.
