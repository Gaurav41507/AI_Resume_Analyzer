const { GoogleGenerativeAI } = require("@google/generative-ai");

// Initialize the Google Generative AI with your API Key
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const analyzeResume = async (req, res) => {
  try {
    const { resume, jobDesc } = req.body;

    // 1. Validation: Ensure data is actually arriving
    if (!resume || !jobDesc) {
      return res.status(400).json({ 
        result: "Missing required fields: please provide both resume and jobDesc." 
      });
    }

    // DEBUG: Check if API Key is loaded (removable after testing)
    if (!process.env.GEMINI_API_KEY) {
      console.error("CRITICAL: GEMINI_API_KEY is not defined in environment variables.");
      return res.status(500).json({ result: "Server Configuration Error: API Key Missing" });
    }

    
   const model = genAI.getGenerativeModel(
  { model: "gemini-2.5-flash" }, 
  { apiVersion: "v1" }
);

    // 3. Construct the Prompt
   const prompt = `
You are an expert AI career advisor.

STRICTLY return ONLY valid JSON (no extra text).

Format:
{
  "score": number,
  "skills": ["skill1", "skill2"],
  "missing_skills": ["skill1", "skill2"],
  "suggestions": ["suggestion1", "suggestion2"]
}

Rules:
- Score must be between 0-100
- Skills should be concise
- Missing skills must be realistic
- Suggestions must be actionable

Resume:
${resume}

Job Description:
${jobDesc}
`;

    // 4. Generate Content
    const result = await model.generateContent(prompt);
    
    // 5. Safely handle the response
    if (result && result.response) {
      const text = result.response.text();

let parsed;
try {
  parsed = JSON.parse(text);
} catch (err) {
  console.warn("AI returned non-JSON, sending raw text");
  return res.json({ result: text }); // fallback
}

return res.json({ result: parsed });
    } else {
      throw new Error("Empty response from Gemini AI");
    }

  } catch (error) {
    // Log detailed error for debugging
    console.error("--- Gemini API Error Details ---");
    console.error("Message:", error.message);
    if (error.status) console.error("Status Code:", error.status);
    
    // Send user-friendly error to frontend
    res.status(500).json({ 
      error: error.message, 
      result: "Error from Gemini AI ❌" 
    });
  }
};

module.exports = { analyzeResume };