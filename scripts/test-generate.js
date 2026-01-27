const { GoogleGenerativeAI } = require('@google/generative-ai');

const API_KEY = 'AIzaSyCgkoIlR5ipEY3sdzMb8sBHLHPjcXoQmP8';
const genAI = new GoogleGenerativeAI(API_KEY);

async function testGenerate() {
    try {
        console.log('Testing generation with gemini-2.5-flash...');
        const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

        const prompt = 'Say "Hello, World!" if you can hear me.';
        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();

        console.log('Success! Response:', text);
    } catch (error) {
        console.error('Generation Error:', error);
    }
}

testGenerate();
