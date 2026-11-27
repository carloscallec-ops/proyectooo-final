const express = require('express');
const cors = require('cors');
const multer = require('multer');
const pdfParse = require('pdf-parse');
const mammoth = require('mammoth');
const path = require('path');
require('dotenv').config();

const app = express();
const port = process.env.PORT || 3001;

app.use(cors());
app.use(express.json({ limit: '25mb' }));

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 20 * 1024 * 1024 }
});

async function extractTextFromFile(buffer, mimeType, filename) {
  const extension = path.extname(filename).toLowerCase();
  
  if (mimeType === 'application/pdf' || extension === '.pdf') {
    const pdfData = await pdfParse(buffer);
    return pdfData.text;
  } else if (
    mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' || 
    extension === '.docx'
  ) {
    const docxData = await mammoth.extractRawText({ buffer });
    return docxData.value;
  } else {
    return buffer.toString('utf-8');
  }
}

const SYSTEM_PROMPT = `
Eres un asistente legal experto en análisis, revisión y gestión documental de contratos.
Tu tarea es clasificar de manera estricta y precisa el contrato provisto en una de las siguientes tres (3) categorías principales:
1. "Jugadores" (Contratos de deportistas profesionales, futbolistas, cesión de derechos federativos/deportivos, premios deportivos, cláusulas de rescisión deportiva, acuerdos de fichaje o representación de atletas).
2. "Administrativos" (Contratos laborales estándar, directivos, prestación de servicios profesionales internos, RRHH, arrendamiento de oficinas, contratos de confidencialidad NDA internos, servicios contables/jurídicos).
3. "Proveedores" (Contratos comerciales con suplidores externos, suministro de materiales, logística, mantenimiento, indumentaria/uniformes, catering, servicios SaaS/tecnología externa, marketing publicitario/patrocinios externos).

Debes responder ÚNICAMENTE en formato JSON válido estructurado con los siguientes campos:
{
  "categoria": "Jugadores" | "Administrativos" | "Proveedores",
  "confianza": number (0 a 100),
  "resumen": "Resumen ejecutivo del contrato en 2 a 3 oraciones.",
  "partesInvolucradas": ["Nombre Parte 1", "Nombre Parte 2"],
  "objetoContrato": "Descripción clara del objetivo o propósito central del acuerdo.",
  "vigencia": "Fecha de inicio, finalización o duración estipulada.",
  "remuneracionOValor": "Monto económico, esquema de pagos, salario o 'No especificado'.",
  "clausulasClave": [
    {
      "titulo": "Nombre de la cláusula o punto clave",
      "descripcion": "Breve explicación de la relevancia"
    }
  ],
  "riesgosOAlertas": [
    "Alerta 1 o riesgo identificado (ej: cláusula de rescisión unilateral, penalidades altas, exclusividad)"
  ],
  "recomendaciones": [
    "Sugerencia legal o administrativa para este tipo de contrato"
  ]
}
No agregues texto explicativo antes ni después del bloque JSON.
`;

// Consulta dinámica a Google AI Studio para ver los modelos soportados exactamente por tu API Key
async function callGeminiRestApi(apiKey, prompt) {
  let availableModels = [];

  try {
    const listRes = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`);
    const listData = await listRes.json();

    if (listData.models && Array.isArray(listData.models)) {
      availableModels = listData.models
        .filter(m => m.supportedGenerationMethods && m.supportedGenerationMethods.includes('generateContent'))
        .map(m => m.name.replace(/^models\//, ''));
    }
  } catch (err) {
    console.warn('No se pudo listar modelos dinámicamente:', err.message);
  }

  // Si no se pudo listar, usar los nombres canónicos
  if (availableModels.length === 0) {
    availableModels = [
      'gemini-2.5-flash-lite',
      'gemini-2.0-flash-lite',
      'gemini-2.0-flash',
      'gemini-1.5-flash-latest',
      'gemini-1.5-flash',
      'gemini-1.5-flash-8b'
    ];
  } else {
    // Priorizar los Flash-Lite y Flash gratuitos que estén en tu cuenta
    const priority = ['flash-lite', 'flash', 'pro'];
    availableModels.sort((a, b) => {
      const aScore = priority.findIndex(p => a.toLowerCase().includes(p));
      const bScore = priority.findIndex(p => b.toLowerCase().includes(p));
      return (aScore === -1 ? 99 : aScore) - (bScore === -1 ? 99 : bScore);
    });
  }

  let lastError = null;

  for (const model of availableModels) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
    
    const payload = {
      contents: [
        {
          parts: [{ text: prompt }]
        }
      ],
      generationConfig: {
        temperature: 0.2,
        responseMimeType: 'application/json'
      }
    };

    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await res.json();

      if (res.ok && data.candidates && data.candidates[0]?.content?.parts?.[0]?.text) {
        return {
          text: data.candidates[0].content.parts[0].text,
          modelUsed: model
        };
      }

      if (data.error) {
        lastError = new Error(`[${model}]: ${data.error.message || JSON.stringify(data.error)}`);
        if (data.error.code === 400 && data.error.message?.includes('API key not valid')) {
          throw lastError;
        }
        if (data.error.code === 403 && data.error.message?.includes('free tier is not available')) {
          throw lastError;
        }
      }
    } catch (reqErr) {
      lastError = reqErr;
      if (reqErr.message?.includes('API key not valid') || reqErr.message?.includes('free tier is not available')) {
        throw reqErr;
      }
    }
  }

  throw lastError || new Error('No se pudo procesar con los modelos disponibles.');
}

app.post('/api/analyze', upload.single('contractFile'), async (req, res) => {
  try {
    const userApiKey = req.headers['x-gemini-api-key'] || process.env.GEMINI_API_KEY;
    
    if (!userApiKey) {
      return res.status(400).json({
        error: 'No se ha detectado la API Key de Google Gemini. Por favor configúrala en el botón superior o en las variables de entorno de Railway.'
      });
    }

    let contractText = '';

    if (req.file) {
      contractText = await extractTextFromFile(req.file.buffer, req.file.mimetype, req.file.originalname);
    } else if (req.body && req.body.text) {
      contractText = req.body.text;
    }

    if (!contractText || contractText.trim().length < 20) {
      return res.status(400).json({
        error: 'El texto del contrato es demasiado corto o no se pudo extraer contenido legible del archivo.'
      });
    }

    const truncatedText = contractText.slice(0, 70000);
    const prompt = `${SYSTEM_PROMPT}\n\nTEXTO DEL CONTRATO A ANALIZAR:\n\n${truncatedText}`;

    let resultData;
    try {
      resultData = await callGeminiRestApi(userApiKey, prompt);
    } catch (apiErr) {
      if (apiErr.message && apiErr.message.includes('free tier is not available')) {
        return res.status(403).json({
          error: 'Error 403: Tu clave de API actual está ligada a un proyecto con restricciones. Ve a https://aistudio.google.com/apikey y crea una clave seleccionando "Create API key in new project" (este sí tiene el nivel 100% gratuito habilitado).'
        });
      }
      throw apiErr;
    }

    const responseText = resultData.text;
    let analysisResult;
    try {
      analysisResult = JSON.parse(responseText);
    } catch (parseError) {
      const jsonMatch = responseText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        analysisResult = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error('No se pudo interpretar el formato JSON del modelo.');
      }
    }

    return res.json({
      success: true,
      filename: req.file ? req.file.originalname : 'Texto directo',
      filesize: req.file ? req.file.size : contractText.length,
      analyzedAt: new Date().toISOString(),
      modelUsed: resultData.modelUsed,
      analysis: analysisResult
    });

  } catch (err) {
    console.error('Error durante el análisis del contrato:', err);
    return res.status(500).json({
      error: err.message || 'Ocurrió un error inesperado al procesar el contrato con Google Gemini.'
    });
  }
});

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'Agente Analizador de Contratos - Autodiscovery Gemini',
    timestamp: new Date().toISOString()
  });
});

const clientBuildPath = path.join(__dirname, 'client', 'dist');
app.use(express.static(clientBuildPath));

app.use((req, res) => {
  if (req.path.startsWith('/api')) {
    return res.status(404).json({ error: 'Ruta API no encontrada' });
  }
  const indexPath = path.join(clientBuildPath, 'index.html');
  res.sendFile(indexPath, (err) => {
    if (err) {
      res.status(200).send('Servidor backend activo. Compila el cliente con `npm run build` para servir la interfaz web.');
    }
  });
});

app.listen(port, () => {
  console.log(`Servidor de análisis de contratos activo en http://localhost:${port}`);
});
