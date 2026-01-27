
import { MESHY_API_KEY, MESHY_API_URL } from '../config/meshy';

export const generate3DModel = async (imageUrl) => {
    try {
        console.log("Generating 3D model with Meshy...");

        // 1. Create Task (POST)
        const createResponse = await fetch(MESHY_API_URL, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${MESHY_API_KEY}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                image_url: imageUrl,
                enable_pbr: true,
            })
        });

        const taskData = await createResponse.json();

        if (taskData.error) {
            throw new Error(taskData.error.message);
        }
        if (taskData.message) {
            throw new Error(taskData.message);
        }

        const taskId = taskData.result;
        console.log(`Meshy Task Started: ${taskId}`);

        // 2. Poll for Status (GET)
        return new Promise((resolve, reject) => {
            const pollInterval = setInterval(async () => {
                try {
                    const statusResponse = await fetch(`${MESHY_API_URL}/${taskId}`, {
                        headers: {
                            'Authorization': `Bearer ${MESHY_API_KEY}`,
                        },
                    });
                    const statusData = await statusResponse.json();
                    console.log("Meshy Poll Result:", JSON.stringify(statusData)); // Debug logging

                    if (statusData.status === 'SUCCEEDED') {
                        clearInterval(pollInterval);
                        console.log("Meshy Task Succeeded:", statusData.model_urls.glb);
                        resolve(statusData.model_urls.glb);
                    } else if (statusData.status === 'FAILED') {
                        clearInterval(pollInterval);
                        reject(new Error("Meshy task failed."));
                    } else {
                        console.log(`Meshy Status: ${statusData.status} (${statusData.progress}%)`);
                    }
                } catch (err) {
                    clearInterval(pollInterval);
                    reject(err);
                }
            }, 3000); // Check every 3 seconds
        });

    } catch (error) {
        console.error("Meshy Service Error:", error);
        throw error;
    }
};
