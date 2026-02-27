import { GoogleGenAI, Type } from "@google/genai";

// Initialize the Gemini API client
// The API key is handled by the platform in the frontend environment
const getAI = () => new GoogleGenAI({ apiKey: (process.env.GEMINI_API_KEY as string) });

export const scanReceipt = async (image: string) => {
  try {
    const ai = getAI();
    const [mimePart, base64Data] = image.split(';base64,');
    const mimeType = mimePart.split(':')[1] || 'image/jpeg';

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [
        {
          parts: [
            { text: "Analyze this receipt image and extract the transaction details. Be precise with the total amount and categorize it into one of the allowed categories." },
            { inlineData: { mimeType, data: base64Data } }
          ]
        }
      ],
      config: { 
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            amount: { type: Type.NUMBER, description: "The total amount spent as a number" },
            merchant: { type: Type.STRING, description: "The name of the store or merchant" },
            date: { type: Type.STRING, description: "The date of the transaction in YYYY-MM-DD format" },
            category: { 
              type: Type.STRING, 
              description: "The category of the expense",
              enum: ["Food", "Transport", "Shopping", "Bills", "Entertainment", "Healthcare", "Other"]
            }
          },
          required: ["amount", "merchant", "date", "category"]
        }
      }
    });
    
    return JSON.parse(response.text || "{}");
  } catch (error) {
    console.error("AI Scan Error:", error);
    throw new Error("AI Scan failed to process the receipt");
  }
};

export const getFinancialAdvice = async (expenses: any[], budget: number) => {
  try {
    const ai = getAI();
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Analyze these expenses: ${JSON.stringify(expenses)}. Budget: ${budget}. Provide 3 concise futuristic financial coaching tips.`
    });
    return response.text;
  } catch (error) {
    console.error("AI Coach Error:", error);
    throw new Error("AI Coach failed to provide advice");
  }
};
