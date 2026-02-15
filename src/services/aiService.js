import { GoogleGenerativeAI } from '@google/generative-ai';
import * as FileSystem from 'expo-file-system/legacy';
import { AI_CONFIG } from '../config/ai';
import { getBroadCategory } from '../utils/categoryMapper';

// Lazy initialization to prevent startup crashes
// Last Updated: 2026-02-13T23:40
let model = null;

const getModel = () => {
    if (!model) {
        if (!AI_CONFIG.apiKey) {
            console.error("AI_CONFIG.apiKey is missing!");
            throw new Error("AI API Key is missing");
        }
        const genAI = new GoogleGenerativeAI(AI_CONFIG.apiKey);
        model = genAI.getGenerativeModel({
            model: AI_CONFIG.modelName
        });
    }
    return model;
};

// Helper for retry logic
const generateWithRetry = async (promptOrParts, retries = 3, delay = 1000) => {
    const aiModel = getModel();
    for (let i = 0; i < retries; i++) {
        try {
            return await aiModel.generateContent(promptOrParts);
        } catch (error) {
            const isOverloaded = error.message?.includes('503') || error.message?.includes('Overloaded');

            // If it's the last retry or not a 503 error, throw it
            if (i === retries - 1 || !isOverloaded) {
                throw error;
            }

            // Wait before retrying (exponential backoff)
            await new Promise(resolve => setTimeout(resolve, delay * Math.pow(2, i)));
        }
    }
};

export const generateOutfitRecommendation = async (wardrobeItems, weather, occasion, userProfile = {}) => {
    try {
        if (!wardrobeItems || wardrobeItems.length === 0) {
            throw new Error("Wardrobe is empty");
        }

        const { gender, bodyShape, fitPreference } = userProfile;
        const profileContext = `
            User Profile:
            - Gender: ${gender || "Unspecified"}
            - Body Shape: ${bodyShape || "Unspecified"}
            - Fit Preference: ${fitPreference || "Unspecified"}
        `;

        // 1. Prepare Wardrobe Data for Prompt
        // We only send necessary fields to save tokens and avoid confusion
        const inventory = wardrobeItems.map(item => ({
            id: item.id,
            category: item.category,
            broadCategory: getBroadCategory(item.category), // Add broad category for AI
            // Add description/tags if you have them in your object, 
            // for now relying on category + maybe existing metadata
            details: item.description || item.tags || "No details",
            color: item.color || "Unknown"
        }));

        // 2. Construct Prompt
        const prompt = `
            You are an expert fashion stylist.
            ${profileContext}
            User Context:
            - Weather: ${weather}
            - Occasion: ${occasion}

            Wardrobe Inventory (JSON format):
            ${JSON.stringify(inventory)}

            Task:
            Select ONE complete outfit from the inventory that is most appropriate for the weather, occasion, and user profile.
            Consider the user's body shape and gender when selecting items. e.g. If specific fit preference is 'Oversized', prefer items that fit that style.
            
            A complete outfit consists of:
            - One Top (broadCategory: Tops)
            - One Bottom (broadCategory: Bottoms)
            - One Pair of Shoes (broadCategory: Shoes)
            - One Accessory (broadCategory: Accessories) - Optional but recommended

            Requirements:
            - You MUST pick items strictly from the provided inventory list using their IDs.
            - Use the "broadCategory" field to identify item types (Tops, Bottoms, Shoes, Accessories).
            - If no suitable item exists for a category (e.g., no formal shoes), pick the next best option or omit it if absolutely impossible (but prefer picking).
            - Dresses can be used as BOTH top and bottom if broadCategory is "Dresses".
            - Return the response STRICTLY as a JSON object. Do not include markdown formatting like \`\`\`json.
            
            Response Format:
            {
                "topId": "id_of_top",
                "bottomId": "id_of_bottom",
                "shoesId": "id_of_shoes",
                "accessoryId": "id_of_accessory_or_null",
                "matchScore": number_between_60_and_100,
                "trendScore": number_between_60_and_100,
                "reasoning": "Short explanation of why this outfit works."
            }
        `;

        // 3. Call API
        const result = await generateWithRetry(prompt);
        const responseText = result.response.text();

        // 4. Parse Response
        // Clean up markdown if model outputs it despite instructions
        const cleanJson = responseText.replace(/```json/g, '').replace(/```/g, '').trim();
        const recommendation = JSON.parse(cleanJson);

        return recommendation;

    } catch (error) {
        console.error("AI Stylist Error:", error);
        throw error;
    }
}


export const detectClothingCategory = async (imageUri) => {
    try {
        const base64 = await FileSystem.readAsStringAsync(imageUri, {
            encoding: FileSystem.EncodingType.Base64,
        });

        const prompt = `Analyze this clothing item image in detail.

Identify and return the following information:
1. **Category**: Specific type (e.g., T-Shirt, Jeans, Sneakers, Dress, Jacket, Hoodie, etc.)
2. **Color**: Primary color(s)
3. **Brand**: If visible, otherwise "Unknown"
4. **Style**: Style description (e.g., Casual, Formal, Sporty, Vintage)
5. **Pattern**: Pattern type if any (e.g., Solid, Striped, Floral, Plaid)
6. **Material**: Fabric type if identifiable (e.g., Cotton, Denim, Leather)
7. **Description**: Brief detailed description of the item
8. **Confidence**: Your confidence level (high/medium/low)

Return ONLY a JSON object in this exact format:
{
    "category": "string",
    "color": "string",
    "brand": "string",
    "style": "string",
    "pattern": "string",
    "material": "string",
    "description": "string",
    "confidence": "high" | "medium" | "low"
}`;

        const result = await generateWithRetry([
            prompt,
            {
                inlineData: {
                    data: base64,
                    mimeType: "image/jpeg",
                },
            },
        ]);

        const responseText = result.response.text();
        const cleanJson = responseText.replace(/```json/g, '').replace(/```/g, '').trim();
        const detection = JSON.parse(cleanJson);

        return detection;

    } catch (error) {
        console.error("AI Detection Error:", error);
        return {
            category: 'Unknown',
            color: 'Unknown',
            brand: 'Unknown',
            style: 'Unknown',
            pattern: 'Unknown',
            material: 'Unknown',
            description: 'Could not analyze image',
            confidence: 'low'
        };
    }
};

export const getFashionAdvice = async (userMessage) => {
    try {
        const prompt = `You are FitBot, a friendly and knowledgeable AI fashion assistant for the FitCheck app.
        
User's question: "${userMessage}"

Provide helpful, concise fashion advice. Keep responses under 3 sentences unless the question requires more detail.
Be encouraging and positive. If asked about outfit recommendations, styling tips, fashion trends, or wardrobe advice, provide specific actionable suggestions.`;

        const result = await generateWithRetry(prompt);
        const responseText = result.response.text();

        return responseText.trim();
    } catch (error) {
        console.error("AI Error:", error);
        throw error;
    }
};
