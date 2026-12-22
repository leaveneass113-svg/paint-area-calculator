import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import multer from 'multer';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const upload = multer({ storage: multer.memoryStorage() });
let aiClient: GoogleGenAI | null = null;

function getAI() {
  if (!aiClient) {
    if (!process.env.GEMINI_API_KEY) {
      throw new Error('GEMINI_API_KEY environment variable is required');
    }
    aiClient = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Route to analyze floor plan
  app.post('/api/analyze-plan', upload.single('planImage'), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: 'No image uploaded' });
      }

      if (!process.env.GEMINI_API_KEY) {
        return res.status(503).json({ error: 'Floor plan analysis is not configured. Set GEMINI_API_KEY and try again.' });
      }

      const mimeType = req.file.mimetype;
      const base64EncodeString = req.file.buffer.toString('base64');

      const systemInstruction = `You are a professional construction estimator. Analyze the floor plan image to extract rooms and their dimensions for painting calculation.
For each room found, extract:
- name: Room name in Thai (e.g. ห้องนอน, ห้องน้ำ, ทางเดิน).
- calculationMode: Decide if it is better to calculate by 'wall' (individual width/height) or 'perimeter' (total length). Use 'wall' if the plan specifies only certain walls are painted.
- paintSide: Recommend 'interior', 'exterior', or 'both'. Usually 'interior'.
- perimeters: If using perimeter mode, extract the perimeter lengths.
- walls: If using wall mode, extract the individual walls (use Thai for names). If only specific walls are painted, list ONLY those walls.
- deductions: Extract doors and windows to deduct from the paint area (use Thai for names, e.g. ประตู, หน้าต่าง).
  Pay close attention to Thai architectural symbols:
  - Circle (รูปวงกลม) or text like 'ป.1', 'D1': Represents a Door (ประตู).
  - Hexagon (รูปหกเหลี่ยม) or text like 'น.1', 'W1': Represents a Window (หน้าต่าง).
  - Triangle (รูปสามเหลี่ยม) or text like 'ผ.1': Represents a Wall (ผนัง).
  Count the exact quantity of each door/window symbol in the room for the 'quantity' field.
- includeCeiling: Determine if ceiling paint should be included (typically true for interior rooms).
- ceilingArea: Estimate the ceiling area (floor area) of the room in square meters based on room dimensions.
  - IMPORTANT: If dimensions for doors/windows are not shown in the plan, use standard sizes:
    - Standard Door: 0.9m width x 2.0m height.
    - Standard Window: 1.2m width x 1.2m height.
    - Standard Ceiling Height (if not specified): 2.8m.`;

      try {
        const response = await getAI().models.generateContent({
          model: "gemini-helium",
          contents: [
            {
              inlineData: {
                mimeType: mimeType,
                data: base64EncodeString,
              }
            },
            "Extract the room dimensions from this floor plan. Return ONLY JSON matching the schema."
          ],
          config: {
            systemInstruction,
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.ARRAY,
              description: "List of rooms extracted from the floor plan",
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  calculationMode: { type: Type.STRING, description: "Either 'wall' or 'perimeter'" },
                  paintSide: { type: Type.STRING, description: "Either 'interior', 'exterior', or 'both'" },
                  height: { type: Type.STRING, description: "Standard height if using perimeter mode, typically '2.8'" },
                  includeCeiling: { type: Type.BOOLEAN, description: "Whether to include ceiling painting for this room" },
                  ceilingArea: { type: Type.STRING, description: "The estimated ceiling area (floor area) in square meters" },
                  perimeters: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        name: { type: Type.STRING },
                        perimeter: { type: Type.STRING },
                        height: { type: Type.STRING }
                      },
                      required: ["name", "perimeter", "height"]
                    }
                  },
                  walls: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        name: { type: Type.STRING },
                        width: { type: Type.STRING },
                        height: { type: Type.STRING },
                        quantity: { type: Type.STRING },
                        sides: { type: Type.STRING, description: "'1' or '2'" }
                      },
                      required: ["name", "width", "height", "quantity"]
                    }
                  },
                  deductions: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        name: { type: Type.STRING },
                        width: { type: Type.STRING },
                        height: { type: Type.STRING },
                        quantity: { type: Type.STRING },
                        sides: { type: Type.STRING, description: "'1' or '2'" }
                      },
                      required: ["name", "width", "height", "quantity"]
                    }
                  }
                },
                required: ["name", "calculationMode", "paintSide", "perimeters", "walls", "deductions", "includeCeiling", "ceilingArea"]
              }
            }
          }
        });

        let text = response.text;
        if (!text) {
          throw new Error("No response from AI");
        }

        text = text.trim();
        if (text.startsWith('```json')) {
          text = text.substring(7);
        } else if (text.startsWith('```')) {
          text = text.substring(3);
        }
        if (text.endsWith('```')) {
          text = text.substring(0, text.length - 3);
        }
        text = text.trim();

        const rooms = JSON.parse(text);
        return res.json({ rooms });
      } catch (error: any) {
        console.warn('Floor plan AI analysis failed:', error.message);
        return res.status(502).json({ error: 'Floor plan analysis failed. Please try again.' });
      }
    } catch (error: any) {
      console.error('Error analyzing plan:', error);
      res.status(500).json({ error: error.message || 'Failed to analyze floor plan' });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  // Global error handler to ensure JSON responses for API routes
  app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
    console.error('Unhandled error:', err);
    if (req.path.startsWith('/api/')) {
      res.status(500).json({ error: err.message || 'Internal Server Error' });
    } else {
      next(err);
    }
  });

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
