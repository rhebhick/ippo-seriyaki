import { GoogleGenerativeAI } from "@google/generative-ai";

export const generateQuestions = async (apiKey, topic, count = 3, type = 'quiz') => {
    if (!apiKey) throw new Error("API Key is required");

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    let prompt = "";
    if (type === 'quiz') {
        prompt = `Generate ${count} multiple-choice questions about "${topic}". 
    Format the output as a JSON array of objects with keys: "id" (random string), "questionText", "options" (array of 4 strings), "correct" (the correct answer string matching one option). 
    Do not use markdown code blocks. Just return the JSON array.`;
    } else {
        // Debug mode
        prompt = `Generate ${count} programming debugging challenges about "${topic}" (or general programming if topic is vague).
    Each challenge should have a snippet of code with a logical or syntax error.
    Format the output as a JSON array of objects with keys: "id" (random string), "type": "debug", "language" (e.g., "javascript", "python"), "code" (the buggy code as a string), "answer" (the expected correct output or fixed line), "instructions" (what to fix).
    Do not use markdown code blocks. Just return the JSON array.`;
    }

    try {
        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();

        // Clean up potential markdown formatting if model ignores instructions
        const cleanText = text.replace(/```json/g, '').replace(/```/g, '').trim();

        return JSON.parse(cleanText);
    } catch (error) {
        console.error("AI Generation Error:", error);
        throw new Error("Failed to generate questions. Please check your API Key or try again.");
    }
};
