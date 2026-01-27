// This is a mock service. In a real app, you would call OpenAI or another LLM API here.

export const sendMessageToAI = async (message, userProfile) => {
    return new Promise((resolve) => {
        setTimeout(() => {
            const lowerMsg = message.toLowerCase();
            let response = "That's a great question! Based on your style, I'd suggest keeping it simple.";

            if (lowerMsg.includes('party')) {
                response = "For a party, you can't go wrong with a bold color. Try pairing your black jeans with a vibrant top!";
            } else if (lowerMsg.includes('date')) {
                response = "Ooh, a date! Go for something classy but comfortable. Maybe that blue shirt you added recently?";
            } else if (lowerMsg.includes('formal') || lowerMsg.includes('work')) {
                response = "For work, stick to neutrals. Your grey trousers would look sharp with a white crisp shirt.";
            } else if (lowerMsg.includes('buy') || lowerMsg.includes('shop')) {
                response = "I think you should look for some beige chinos to complete your wardrobe. They are very versatile.";
            }

            resolve({
                id: Date.now().toString(),
                text: response,
                sender: 'ai',
                timestamp: new Date(),
            });
        }, 1500); // Simulate network delay
    });
};
