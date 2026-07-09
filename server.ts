import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Endpoint to generate recipes
app.post("/api/generate-recipes", async (req, res) => {
  try {
    const { ingredients } = req.body;

    if (!ingredients || !Array.isArray(ingredients) || ingredients.length === 0) {
      res.status(400).json({ error: "Please provide a list of ingredients." });
      return;
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      res.status(500).json({ 
        error: "Gemini API key is not configured. Please add GEMINI_API_KEY to your Secrets / environment variables in AI Studio." 
      });
      return;
    }

    // Lazily initialize the GoogleGenAI client to avoid startup validation crashes
    const ai = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });

    const ingredientsList = ingredients.join(", ");
    
    const prompt = `Generate exactly 3 diverse, delicious, and creative recipe suggestions based on the ingredients the user has.
User's available ingredients: [${ingredientsList}]

Strict criteria:
1. Generate EXACTLY 3 recipes.
2. For each recipe:
   - Provide a title and description.
   - Categorize difficulty as exactly 'Easy', 'Medium', or 'Hard'.
   - Calculate cookingTime in minutes as an integer.
   - List ALL ingredients required for the recipe. For each ingredient:
     - If it matches or is extremely similar to one of the user's available ingredients (e.g. user listed 'garlic' and recipe uses 'garlic cloves'), set 'hasIt' to true.
     - If it is not in the user's list (including pantry staples like oil, water, salt, or main items like chicken, rice, pasta), set 'hasIt' to false so they know they need to get or verify they have it.
     - Provide the exact 'amount' needed (e.g., "1 tbsp", "2 cloves", "1/2 cup", "to taste").
   - Provide clear, sequential, numbered instructions.`;

    const requestConfig = {
      contents: prompt,
      config: {
        systemInstruction: "You are a professional world-class culinary chef. You excel at suggesting amazing, restaurant-quality dishes that can be easily prepared at home based on what ingredients are available in the user's pantry.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            recipes: {
              type: Type.ARRAY,
              description: "List of exactly 3 suggested recipes.",
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  description: { type: Type.STRING },
                  cookingTime: { type: Type.INTEGER },
                  difficulty: { type: Type.STRING, description: "Must be exactly 'Easy', 'Medium', or 'Hard'" },
                  ingredients: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        name: { type: Type.STRING },
                        hasIt: { type: Type.BOOLEAN },
                        amount: { type: Type.STRING }
                      },
                      required: ["name", "hasIt", "amount"]
                    }
                  },
                  instructions: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING }
                  }
                },
                required: ["title", "description", "cookingTime", "difficulty", "ingredients", "instructions"]
              }
            }
          },
          required: ["recipes"]
        }
      }
    };

    // Helper to generate with retries and backoff
    const generateWithRetry = async (modelName: string, maxRetries = 3, initialDelay = 1000) => {
      let delay = initialDelay;
      for (let attempt = 1; attempt <= maxRetries; attempt++) {
        try {
          console.log(`Sending recipe generation request to ${modelName} (Attempt ${attempt}/${maxRetries})...`);
          const res = await ai.models.generateContent({
            model: modelName,
            ...requestConfig
          });
          return res;
        } catch (err: any) {
          const errMsg = err.message || "";
          const isUnavailableOrRateLimit = 
            errMsg.includes("503") || 
            errMsg.includes("UNAVAILABLE") || 
            errMsg.includes("429") || 
            errMsg.includes("Resource has been exhausted") ||
            err.status === 503 ||
            err.status === 429;

          if (isUnavailableOrRateLimit && attempt < maxRetries) {
            console.warn(`Model ${modelName} returned temporary error. Retrying in ${delay}ms...`, err);
            await new Promise((resolve) => setTimeout(resolve, delay));
            delay *= 2;
          } else {
            throw err;
          }
        }
      }
      throw new Error(`Failed after ${maxRetries} attempts on model ${modelName}`);
    };

    let response;
    const modelsToTry = [
      "gemini-3.5-flash",
      "gemini-3.1-flash-lite",
      "gemini-2.5-flash",
      "gemini-1.5-flash"
    ];

    let lastError: any = null;

    for (const modelName of modelsToTry) {
      try {
        response = await generateWithRetry(modelName);
        if (response) {
          break;
        }
      } catch (err: any) {
        console.warn(`Model '${modelName}' failed: ${err.message || err}. Trying next model...`);
        lastError = err;
      }
    }

    if (!response) {
      throw new Error(
        `All recipe generator services are currently experiencing extremely high demand. Please try again in a few moments. (Details: ${lastError?.message || lastError})`
      );
    }

    const text = response.text;
    if (!text) {
      throw new Error("No response returned from the Gemini model.");
    }

    const parsedData = JSON.parse(text.trim());
    res.json(parsedData);
  } catch (error: any) {
    console.error("Error generating recipes:", error);
    res.status(500).json({ 
      error: "Failed to generate recipes. Please try again in a few moments.",
      details: error.message || error 
    });
  }
});

// Vite middleware and routing
async function start() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`PantryChef server running at http://localhost:${PORT}`);
  });
}

start();
