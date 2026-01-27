const fs = require('fs');
const { GoogleGenerativeAI } = require('@google/generative-ai');

const API_KEY = 'AIzaSyBkHRO1nDWV9rcDR2Xt1VMazD6mOjcv_8c';

async function listModels() {
    try {
        console.log('Fetching available models...');
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${API_KEY}`);
        const data = await response.json();

        let output = '';
        if (data.models) {
            output += 'Available Models:\n';
            data.models.forEach(model => {
                if (model.supportedGenerationMethods && model.supportedGenerationMethods.includes('generateContent')) {
                    output += `- ${model.name} (${model.displayName})\n`;
                }
            });
        } else {
            output += 'No models found or error: ' + JSON.stringify(data);
        }

        fs.writeFileSync('models.txt', output);
        console.log('Wrote models to models.txt');
    } catch (error) {
        console.error('Error listing models:', error);
        fs.writeFileSync('models.txt', 'Error: ' + error.message);
    }
}

listModels();
