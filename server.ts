import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const app = express();
const PORT = 3000;

// Parse JSON bodies
app.use(express.json());

// Lazy-loaded Gemini AI client
let aiClient: GoogleGenAI | null = null;

function getAIClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error('GEMINI_API_KEY environment variable is required');
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiClient;
}

// 1. Health check route
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// 2. Site analysis route
app.post('/api/gemini/analyze-site', async (req, res) => {
  try {
    const { alerts, equipment, materials, logs } = req.body;
    const ai = getAIClient();

    const prompt = `You are SiteSense AI, an advanced AI construction safety and site operational specialist.
Analyze the current site metrics and generate high-value operational and safety insights.

Current active alerts:
${JSON.stringify(alerts, null, 2)}

Machinery and Equipment status:
${JSON.stringify(equipment, null, 2)}

Material Inventory levels:
${JSON.stringify(materials, null, 2)}

Recent site logs:
${JSON.stringify(logs, null, 2)}

Provide up to 5 critical, actionable insights prioritizing Safety violations/hazards, maintenance alerts, resource/worker allocation mismatches, and materials running below threshold levels.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        systemInstruction: 'You analyze raw construction data to identify concrete, non-obvious hazards, maintenance predictions, and stock depletion risks. Respond only in the requested JSON structure.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.ARRAY,
          description: 'A list of key site insights and safety recommendations.',
          items: {
            type: Type.OBJECT,
            properties: {
              category: {
                type: Type.STRING,
                description: 'The category of the insight: safety, efficiency, resource, or maintenance',
              },
              severity: {
                type: Type.STRING,
                description: 'The severity of the issue: low, medium, or high',
              },
              title: {
                type: Type.STRING,
                description: 'Brief headline of the insight',
              },
              description: {
                type: Type.STRING,
                description: 'Detailed explanation of the current risk or inefficiency found in the data',
              },
              recommendation: {
                type: Type.STRING,
                description: 'Actionable preventive measure or recommended next step',
              },
            },
            required: ['category', 'severity', 'title', 'description', 'recommendation'],
          },
        },
      },
    });

    const text = response.text || '[]';
    res.json(JSON.parse(text));
  } catch (error: any) {
    console.error('Error in /api/gemini/analyze-site:', error);
    res.status(500).json({ error: error.message || 'Internal server error' });
  }
});

// 3. Automated Report Generator route
app.post('/api/gemini/generate-report', async (req, res) => {
  try {
    const { reportType, logs, milestones, alerts, equipment, materials } = req.body;
    const ai = getAIClient();

    const prompt = `Generate a comprehensive ${reportType} report for our construction site monitoring platform SiteSense.

Recent Daily Logs:
${JSON.stringify(logs, null, 2)}

Project Milestones Status:
${JSON.stringify(milestones, null, 2)}

Active Safety Alerts:
${JSON.stringify(alerts, null, 2)}

Equipment Utilization & Fuel Status:
${JSON.stringify(equipment, null, 2)}

Material Stock Levels & Forecasted Demand:
${JSON.stringify(materials, null, 2)}

Provide a structured analysis for the site manager outlining:
1. Executive Summary: What is the overall project health percentage and general status?
2. Safety & Risk Management: Evaluation of safety incidents, PPE compliance, and recommendations.
3. Equipment Fleet Performance: Utilization details, critical maintenance alerts, and fuel efficiency.
4. Material & Resource Logistics: Stock status, critical shortage forecasts, and procurement recommendations.
5. Critical Path Recommendations: Steps to prevent delay in milestones.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        systemInstruction: 'You generate formal engineering construction reports. Use professional, clear language and factual breakdowns. Output JSON conforming to the requested schema.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: {
              type: Type.STRING,
              description: 'Executive summary summarizing project completion and site health.',
            },
            safetyAnalysis: {
              type: Type.STRING,
              description: 'Analysis of recent safety compliance and hazardous mitigation actions.',
            },
            equipmentUtilization: {
              type: Type.STRING,
              description: 'Fleet health review, under-utilized machines, and upcoming service targets.',
            },
            materialForecast: {
              type: Type.STRING,
              description: 'Forecasting demand, identifying reorder timelines, and shipping buffer suggestions.',
            },
            progressRecommendation: {
              type: Type.STRING,
              description: 'Strategic actionable recommendations to keep critical path milestones on schedule.',
            },
            rawAIResult: {
              type: Type.STRING,
              description: 'Full beautifully styled markdown report containing sub-headers, lists, and tables suitable for printing.',
            },
          },
          required: ['summary', 'safetyAnalysis', 'equipmentUtilization', 'materialForecast', 'progressRecommendation', 'rawAIResult'],
        },
      },
    });

    const text = response.text || '{}';
    res.json(JSON.parse(text));
  } catch (error: any) {
    console.error('Error in /api/gemini/generate-report:', error);
    res.status(500).json({ error: error.message || 'Internal server error' });
  }
});

// Setup Vite Dev server or static asset serving
async function bootstrap() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    // Serve client SPA
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SiteSense Full-Stack Server listening on http://0.0.0.0:${PORT}`);
  });
}

bootstrap();
