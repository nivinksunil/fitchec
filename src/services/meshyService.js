
import * as FileSystem from 'expo-file-system/legacy';
import { CLOUDINARY_RAW_URL, CLOUDINARY_UPLOAD_PRESET } from '../config/cloudinary';
import { MESHY_API_KEY, MESHY_API_URL } from '../config/meshy';

// Directory to store 3D models locally
const MODELS_DIR = `${FileSystem.documentDirectory}3d_models/`;

// Allowed clothing/costume categories for 3D generation
const CLOTHING_CATEGORIES = [
    'tops', 'bottoms', 'dresses', 'shoes', 'accessories',
    't-shirt', 'shirt', 'jeans', 'pants', 'dress', 'jacket',
    'hoodie', 'sneakers', 'coat', 'sweater', 'blazer',
    'skirt', 'shorts', 'vest', 'cardigan', 'polo',
    'blouse', 'tank top', 'sweatshirt',
    'boots', 'sandals', 'heels', 'loafers', 'flip flops',
    'hat', 'cap', 'scarf', 'belt', 'watch', 'bag',
    'handbag', 'backpack', 'sunglasses', 'jewelry',
    'necklace', 'bracelet', 'earrings', 'ring',
    'socks', 'tie', 'bow tie', 'gloves', 'shawl', 'stole',
    'track top', 'tracksuit', 'sweatsuit', 'activewear', 'gym wear', 'sportswear',
    'swimwear', 'bikini', 'swimsuit', 'trunks', 'bodysuit', 'leotard',
    'jumpsuit', 'romper', 'playsuit', 'dungarees', 'overalls',
    'gown', 'frock', 'maxi', 'midi', 'mini', 'tunic', 'kaftan', 'kimono',
    'saree', 'sari', 'blouse', 'choli', 'lehenga', 'ghagra', 'dupatta',
    'kurta', 'kurti', 'salwar', 'kameez', 'churidars', 'sherwani', 'dhoti', 'lungi',
    'suit', 'tuxedo', 'waistcoat', 'coat', 'overcoat', 'raincoat', 'poncho',
    'uniform', 'costume', 'cosplay', 'garment', 'apparel', 'outfit', 'attire',
    'ensemble', 'wardrobe', 'gear', 'wear', 'top', 'bottom',
];

// Check if the item category is a valid clothing/costume type
const isClothingItem = (category) => {
    return true; // Allow ALL items as per user request
    // Original logic preserved for reference but disabled:
    /*
    if (!category) return true;
    return CLOTHING_CATEGORIES.some(
        allowed => category.toLowerCase().includes(allowed) || allowed.includes(category.toLowerCase())
    );
    */
};

// Ensure the models directory exists
const ensureModelsDir = async () => {
    const dirInfo = await FileSystem.getInfoAsync(MODELS_DIR);
    if (!dirInfo.exists) {
        await FileSystem.makeDirectoryAsync(MODELS_DIR, { intermediates: true });
        console.log('[Meshy] Created 3d_models directory');
    }
};

// Optimize image URL for Meshy API requirements (1024x1024 max, JPEG)
// Meshy works best with images 300x300 to 4096x4096, ideally ~1024x1024
const optimizeImageForMeshy = (imageUrl) => {
    if (!imageUrl) return imageUrl;

    // For Cloudinary URLs, add on-the-fly resize transformations
    if (imageUrl.includes('res.cloudinary.com') && imageUrl.includes('/upload/')) {
        // Insert transformation: resize to fit 1024x1024 max, maintain aspect ratio, JPEG quality 90
        const optimized = imageUrl.replace(
            '/upload/',
            '/upload/w_1024,h_1024,c_limit,q_90,f_jpg/'
        );
        console.log('[Meshy] Optimized image URL for Meshy:', optimized);
        return optimized;
    }

    // Non-Cloudinary URLs pass through unchanged
    return imageUrl;
};

// Create a new 3D generation task, poll until complete, 
// download the GLB and save locally + try Cloudinary
export const generate3DModel = async (itemOrUrl) => {
    let imageUrl = typeof itemOrUrl === 'string' ? itemOrUrl : itemOrUrl.imageUrl;
    let item = typeof itemOrUrl === 'object' ? itemOrUrl : null;

    // Validate: only allow clothing/costume items
    const category = item?.category || '';
    if (category && !isClothingItem(category)) {
        throw new Error(`3D modeling is only available for clothing and costume items. "${category}" is not a supported category.`);
    }

    // Optimize image size for Meshy API
    imageUrl = optimizeImageForMeshy(imageUrl);

    try {
        console.log("[Meshy] Generating 3D model (Garment-Only Mode)...");

        // Construct a prompt that tells Meshy to ignore body parts
        const garmentType = item?.category || 'object';
        const color = item?.color || '';
        const brand = item?.brand || '';
        // Use a high-quality prompt for all items. We keep 'ghost mannequin' as it helps with clothing, 
        // and usually doesn't hurt accessories too much (just ensures no body parts).
        const texturePrompt = `High quality ${color} ${brand} ${garmentType}, smooth surface, clean texture, professional studio lighting, detailed materials, clear geometry, no background, 3D model.`;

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
                topology: 'quad', // Correct value allowed by Meshy API
                ai_model: 'latest',
                should_texture: true,
                texture_prompt: texturePrompt,
                capture_mode: 'object' // Tells Meshy this is an object, not a character
            })
        });

        const taskData = await createResponse.json();
        console.log("[Meshy] Create task response:", JSON.stringify(taskData));

        if (taskData.error) {
            throw new Error(taskData.error.message || JSON.stringify(taskData.error));
        }
        if (taskData.message && !taskData.result) {
            throw new Error(taskData.message);
        }

        const taskId = taskData.result;
        console.log(`[Meshy] Task Started: ${taskId}`);

        // 2. Poll for Status until SUCCEEDED
        const meshyGlbUrl = await pollForCompletion(taskId);
        console.log(`[Meshy] Got temporary GLB URL from Meshy`);

        // 3. Download GLB and save permanently
        const permanentUrl = await downloadAndSaveModel(meshyGlbUrl, taskId);
        console.log(`[Meshy] Permanent model URL: ${permanentUrl}`);

        return { taskId, modelUrl: permanentUrl };

    } catch (error) {
        console.error("[Meshy] Service Error:", error);
        throw error;
    }
};

// Poll a task until SUCCEEDED or FAILED
const pollForCompletion = (taskId) => {
    return new Promise((resolve, reject) => {
        let attempts = 0;
        const maxAttempts = 200; // 200 * 3s = 10 minutes max (fashion models take longer)

        const pollInterval = setInterval(async () => {
            attempts++;
            try {
                const statusData = await retrieveTask(taskId);

                if (statusData.status === 'SUCCEEDED') {
                    clearInterval(pollInterval);
                    if (statusData.model_urls && statusData.model_urls.glb) {
                        resolve(statusData.model_urls.glb);
                    } else {
                        reject(new Error("Task succeeded but no GLB URL found in response"));
                    }
                } else if (statusData.status === 'FAILED') {
                    clearInterval(pollInterval);
                    const errorMsg = statusData.task_error?.message || "Meshy task failed.";
                    reject(new Error(errorMsg));
                } else {
                    console.log(`[Meshy] Status: ${statusData.status} (${statusData.progress || 0}%) [attempt ${attempts}/${maxAttempts}]`);
                }

                if (attempts >= maxAttempts) {
                    clearInterval(pollInterval);
                    reject(new Error("Meshy task timed out after 3 minutes"));
                }
            } catch (err) {
                clearInterval(pollInterval);
                reject(err);
            }
        }, 3000);
    });
};

// Download GLB from Meshy and save it permanently
const downloadAndSaveModel = async (meshyGlbUrl, taskId) => {
    try {
        await ensureModelsDir();

        // Step 1: Download GLB to permanent local storage
        const localPath = `${MODELS_DIR}model_${taskId}.glb`;
        console.log(`[Meshy] Downloading GLB to: ${localPath}`);

        const downloadResult = await FileSystem.downloadAsync(meshyGlbUrl, localPath);
        console.log(`[Meshy] Download status: ${downloadResult.status}`);

        if (downloadResult.status !== 200) {
            throw new Error(`Failed to download GLB file. Status: ${downloadResult.status}`);
        }

        // Check file exists and has content
        const fileInfo = await FileSystem.getInfoAsync(localPath);
        console.log(`[Meshy] File size: ${fileInfo.size} bytes`);

        if (!fileInfo.exists || fileInfo.size === 0) {
            throw new Error("Downloaded GLB file is empty or missing");
        }

        // Step 2: Try uploading to Cloudinary for a network-accessible URL
        try {
            const cloudinaryUrl = await uploadToCloudinary(localPath, taskId);
            if (cloudinaryUrl) {
                console.log(`[Meshy] Cloudinary upload success: ${cloudinaryUrl}`);
                return cloudinaryUrl;
            }
        } catch (uploadError) {
            console.warn("[Meshy] Cloudinary upload failed, using local file:", uploadError.message);
        }

        // Fallback: return local file path
        console.log(`[Meshy] Using local file: ${localPath}`);
        return localPath;

    } catch (error) {
        console.error("[Meshy] Download/Save Error:", error);
        throw error;
    }
};

// Upload GLB to Cloudinary as a raw file
const uploadToCloudinary = async (localFilePath, taskId) => {
    console.log("[Meshy] Uploading GLB to Cloudinary...");

    const formData = new FormData();
    formData.append('file', {
        uri: localFilePath,
        type: 'application/octet-stream',
        name: `model_${taskId}.glb`,
    });
    formData.append('upload_preset', CLOUDINARY_UPLOAD_PRESET);
    formData.append('resource_type', 'raw');
    formData.append('folder', 'fitcheck_3d_models');

    const uploadResponse = await fetch(CLOUDINARY_RAW_URL, {
        method: 'POST',
        headers: {
            'Accept': 'application/json',
            // Do not set Content-Type for FormData
        },
        body: formData,
    });

    const uploadData = await uploadResponse.json();
    console.log("[Meshy] Cloudinary raw response status:", uploadResponse.status);

    if (uploadData.secure_url) {
        return uploadData.secure_url;
    } else {
        console.warn("[Meshy] Cloudinary response:", JSON.stringify(uploadData).substring(0, 300));
        return null;
    }
};

// Retrieve task status/result by taskId
export const retrieveTask = async (taskId) => {
    try {
        const response = await fetch(`${MESHY_API_URL}/${taskId}`, {
            headers: {
                'Authorization': `Bearer ${MESHY_API_KEY}`,
            },
        });
        const data = await response.json();
        return data;
    } catch (error) {
        console.error("[Meshy] Retrieve Error:", error);
        throw error;
    }
};

// Check if a local model file exists
export const checkLocalModel = async (taskId) => {
    try {
        const localPath = `${MODELS_DIR}model_${taskId}.glb`;
        const fileInfo = await FileSystem.getInfoAsync(localPath);
        if (fileInfo.exists && fileInfo.size > 0) {
            return localPath;
        }
        return null;
    } catch (error) {
        return null;
    }
};

// Get the model URL — checks local file first (most reliable), then HTTP
export const getModelUrl = async (item) => {
    // 1. If we have a local file path, verify it still exists (most reliable)
    if (item.model3dUrl && !item.model3dUrl.startsWith('http') && !item.model3dUrl.startsWith('data:')) {
        const fileInfo = await FileSystem.getInfoAsync(item.model3dUrl);
        if (fileInfo.exists && fileInfo.size > 0) {
            console.log('[getModelUrl] Using local file:', item.model3dUrl);
            return item.model3dUrl;
        }
    }

    // 2. If we have a taskId, check local storage for downloaded file
    if (item.meshyTaskId) {
        const localPath = await checkLocalModel(item.meshyTaskId);
        if (localPath) {
            console.log('[getModelUrl] Using local model from taskId:', localPath);
            return localPath;
        }
    }

    // 3. Fall back to HTTP URL (Cloudinary or other permanent URLs)
    if (item.model3dUrl && item.model3dUrl.startsWith('http')) {
        console.log('[getModelUrl] Using HTTP URL:', item.model3dUrl.substring(0, 80));
        return item.model3dUrl;
    }

    return null;
};
