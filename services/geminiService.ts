import { GoogleGenAI, Type } from "@google/genai";
import { ECGAnalysisResult } from "../types";

const processEnvApiKey = process.env.API_KEY;

if (!processEnvApiKey) {
  console.error("API_KEY falta en las variables de entorno.");
}

const ai = new GoogleGenAI({ apiKey: processEnvApiKey || '' });

// Helper to simulate digital signal data based on heart rate
const generateSimulatedSignal = (hr: number): { time: number; voltage: number }[] => {
  const data = [];
  const beatDuration = 60000 / hr;
  const pointsPerBeat = 100;
  
  for (let i = 0; i < 300; i++) {
    const t = i * (beatDuration / pointsPerBeat);
    const phase = i % pointsPerBeat;
    let v = 0;
    
    // Simple P-QRS-T simulation
    if (phase > 10 && phase < 20) v = 0.15; // P wave
    else if (phase > 25 && phase < 30) v = -0.1; // Q
    else if (phase >= 30 && phase < 35) v = 1.2; // R
    else if (phase >= 35 && phase < 40) v = -0.3; // S
    else if (phase > 60 && phase < 80) v = 0.25; // T wave
    
    data.push({ time: t, voltage: v + (Math.random() * 0.05) }); // Add noise
  }
  return data;
};

export const analyzeECGImage = async (base64Image: string, context?: string): Promise<ECGAnalysisResult> => {
  if (!processEnvApiKey) {
    throw new Error("Clave API no configurada");
  }

  // Usamos gemini-1.5-flash que es la versión estable actual para evitar errores 404
  const model = "gemini-1.5-flash"; 

  const prompt = `
    Eres un asistente experto cardiólogo. Analiza estrictamente la imagen de ECG proporcionada.
    
    Realiza las siguientes tareas:
    1. Evalúa la calidad de la imagen (¿es legible?).
    2. Estima las siguientes medidas: Frecuencia Cardíaca (lpm), Intervalo PR (ms), Duración QRS (ms), Intervalo QT (ms), QTc (ms) y Eje QRS (grados).
    3. Identifica hallazgos en estas categorías: Ritmo (Rhythm), Conducción (Conducción), Repolarización (Repolarization), Isquemia/Hipertrofia (Ischemia/Hypertrophy) u Otros (Other).
    4. Proporciona un resumen de interpretación estructurado en ESPAÑOL.
    5. Asigna un nivel de gravedad a los hallazgos (normal, warning, critical).

    Contexto del Paciente: ${context || 'Ninguno proporcionado.'}

    Devuelve la respuesta en formato JSON estrictamente.
    IMPORTANTE: Mantén los valores de los enumerados (enums) de 'category' y 'severity' en INGLÉS para compatibilidad con el sistema (Rhythm, Conduction, Repolarization, Other; normal, warning, critical), pero el texto de 'description' e 'interpretation' debe estar en ESPAÑOL.
  `;

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: {
        parts: [
          { inlineData: { mimeType: "image/png", data: base64Image } },
          { text: prompt }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            measurements: {
              type: Type.OBJECT,
              properties: {
                heartRate: { type: Type.NUMBER },
                prInterval: { type: Type.NUMBER },
                qrsDuration: { type: Type.NUMBER },
                qtInterval: { type: Type.NUMBER },
                qtcInterval: { type: Type.NUMBER },
                axis: { type: Type.NUMBER },
              },
              required: ["heartRate", "prInterval", "qrsDuration", "qtInterval", "axis"]
            },
            findings: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  category: { type: Type.STRING, enum: ["Rhythm", "Conduction", "Repolarization", "Other"] },
                  description: { type: Type.STRING },
                  severity: { type: Type.STRING, enum: ["normal", "warning", "critical"] }
                }
              }
            },
            interpretation: { type: Type.STRING },
            confidenceScore: { type: Type.NUMBER, description: "Confidence in readability 0-100" }
          }
        }
      }
    });

    const resultText = response.text;
    if (!resultText) throw new Error("Sin respuesta de la IA");

    const parsedData = JSON.parse(resultText);

    // Enrich with simulated signal data for visualization
    return {
      ...parsedData,
      simulatedDigitalSignal: generateSimulatedSignal(parsedData.measurements.heartRate || 75)
    };

  } catch (error: any) {
    console.error("Análisis fallido:", error);
    let msg = "No se pudo interpretar la imagen del ECG.";
    
    if (error.toString().includes('404')) {
        msg += " El modelo de IA no está disponible o no existe (404).";
    } else if (error.toString().includes('403') || error.toString().includes('API key')) {
        msg += " Verifica que tu API Key sea válida y tenga permisos.";
    }
    
    throw new Error(msg);
  }
};