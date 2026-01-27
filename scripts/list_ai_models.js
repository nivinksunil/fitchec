const { GoogleGenerativeAI } = require("@google/generative-ai");
const fs = require('fs');
const API_KEY = "AIzaSyDkhoMWh6MJqM-BvVYIpaTAKDQtayTn7PE";

async function listModels() {
    try {
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${API_KEY}`);
        const data = await response.json();
        if (data.models) {
            const names = data.models.map(m => m.name).join('\n');
            fs.writeFileSync('available_models.txt', names);
            console.log("Wrote models to available_models.txt");
        }
    } catch (e) {
        console.error("Error listing models:", e);
    }
}

listModels();
