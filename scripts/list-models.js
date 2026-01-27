const { GoogleGenerativeAI } = require('@google/generative-ai');
const fs = require('fs');

const API_KEY = 'AIzaSyCgkoIlR5ipEY3sdzMb8sBHLHPjcXoQmP8';

async function listModels() {
    try {
        console.log('Fetching models...');
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${API_KEY}`);
        const data = await response.json();

        if (data.models) {
            console.log(`Found ${data.models.length} models.`);
            fs.writeFileSync('models.json', JSON.stringify(data.models, null, 2));
            console.log('Models written to models.json');

            // Also log to console for immediate visibility if short enough
            data.models.forEach(m => {
                console.log(`- ${m.name}`);
            });
        } else {
            console.log('No models found or error:', data);
        }
    } catch (error) {
        console.error('Error listing models:', error);
    }
}

listModels();
