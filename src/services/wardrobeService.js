import AsyncStorage from '@react-native-async-storage/async-storage';
import { CLOUDINARY_UPLOAD_PRESET, CLOUDINARY_URL } from '../config/cloudinary';
import { generate3DModel } from './meshyService';

const WARDROBE_STORAGE_KEY = 'wardrobe_items';

// Alias for recommendationService
// Removed duplicate declaration here, defining it properly at the bottom


const uploadToCloudinary = async (imageUri) => {
    try {
        console.log('Starting upload to Cloudinary...');

        const formData = new FormData();
        formData.append('file', {
            uri: imageUri,
            type: 'image/jpeg',
            name: 'upload.jpg',
        });
        formData.append('upload_preset', CLOUDINARY_UPLOAD_PRESET);

        console.log('Sending request to:', CLOUDINARY_URL);
        const response = await fetch(CLOUDINARY_URL, {
            method: 'POST',
            body: formData,
        });

        console.log('Upload Response Status:', response.status);
        const data = await response.json();

        if (data.secure_url) {
            console.log('Upload successful:', data.secure_url);
            return data.secure_url;
        } else {
            console.error("Cloudinary error response:", data);
            throw new Error(data.error?.message || "Failed to upload image to Cloudinary");
        }
    } catch (error) {
        console.error("Error uploading to Cloudinary:", error);
        throw error;
    }
};

export const uploadImageToCloudinary = async (imageUri) => {
    return await uploadToCloudinary(imageUri);
};

// Renamed for clarity, but keeping alias below for backward compatibility if needed
export const saveWardrobeItem = async (userId, imageUrl, category, color, brand) => {
    try {
        console.log('Saving item to local storage...', { category, imageUrl });

        const existingItemsJson = await AsyncStorage.getItem(WARDROBE_STORAGE_KEY);
        const items = existingItemsJson ? JSON.parse(existingItemsJson) : [];

        const newItem = {
            id: Date.now().toString(),
            userId,
            imageUrl,
            category,
            color,
            brand,
            createdAt: new Date().toISOString(),
        };

        // Add to beginning of list
        items.unshift(newItem);

        await AsyncStorage.setItem(WARDROBE_STORAGE_KEY, JSON.stringify(items));
        console.log('Item saved locally:', newItem.id);

        // Trigger background 3D generation (Fire and forget)
        generateAndSave3DModel(newItem.id, imageUrl);

        return { id: newItem.id, imageUrl };
    } catch (error) {
        console.error("Error saving to local storage:", error);
        throw error;
    }
};

// Background process to generate 3D model and update storage
export const generateAndSave3DModel = async (itemId, imageUrl) => {
    try {
        console.log(`[Auto-3D] Starting background generation for item ${itemId}...`);
        const model3dUrl = await generate3DModel(imageUrl);

        console.log(`[Auto-3D] Model generated: ${model3dUrl}. Updating storage...`);
        const existingItemsJson = await AsyncStorage.getItem(WARDROBE_STORAGE_KEY);
        if (!existingItemsJson) return;

        let items = JSON.parse(existingItemsJson);
        const itemIndex = items.findIndex(item => item.id === itemId);

        if (itemIndex !== -1) {
            items[itemIndex].model3dUrl = model3dUrl;
            await AsyncStorage.setItem(WARDROBE_STORAGE_KEY, JSON.stringify(items));
            console.log(`[Auto-3D] Item ${itemId} updated with model3dUrl.`);
        }
    } catch (error) {
        console.error(`[Auto-3D] Failed to generate/save 3D model for item ${itemId}:`, error);
    }
};

export const addItemToWardrobe = async (userId, imageUri, category, color, brand) => {
    try {
        const downloadURL = await uploadImageToCloudinary(imageUri);
        const savedItem = await saveWardrobeItem(userId, downloadURL, category, color, brand);

        // Trigger background 3D generation (Fire and forget)
        generateAndSave3DModel(savedItem.id, downloadURL);

        return savedItem;
    } catch (error) {
        console.error("Detailed error adding item to wardrobe:", error);
        throw error;
    }
};

// Alias for backward compatibility
export const saveWardrobeItemToFirestore = saveWardrobeItem;

// Alias for internal use matches what recommendationService expects
export const getUserWardrobe = async () => {
    // In a real app we'd get the current user ID. 
    // For now, fetch all items or just pass a dummy ID if strict.
    // But getWardrobeItems filters by ID. 
    // Let's just return ALL items for the generator for now to be safe.
    const jsonValue = await AsyncStorage.getItem(WARDROBE_STORAGE_KEY);
    return jsonValue != null ? JSON.parse(jsonValue) : [];
};
export const deleteWardrobeItem = async (userId, itemId) => {
    try {
        console.log('Deleting item from local storage:', itemId);

        const existingItemsJson = await AsyncStorage.getItem(WARDROBE_STORAGE_KEY);
        if (!existingItemsJson) return;

        let items = JSON.parse(existingItemsJson);
        const initialCount = items.length;

        // Filter out the item to delete
        items = items.filter(item => item.id !== itemId);

        if (items.length !== initialCount) {
            await AsyncStorage.setItem(WARDROBE_STORAGE_KEY, JSON.stringify(items));
            console.log('Item deleted successfully from local storage');
        } else {
            console.log('Item not found in local storage');
        }
    } catch (error) {
        console.error("Error deleting item from local storage:", error);
        throw error;
    }
};

// Redundant export removed

export const getWardrobeItems = async (userId) => {
    try {
        const jsonValue = await AsyncStorage.getItem(WARDROBE_STORAGE_KEY);
        const allItems = jsonValue != null ? JSON.parse(jsonValue) : [];

        // Filter by user ID to simulate multi-user (even though it's local)
        const userItems = allItems.filter(item => item.userId === userId);
        return userItems;
    } catch (error) {
        console.error("Error fetching wardrobe items: ", error);
        throw error;
    }
};

// Data Sanitization Utility
export const sanitizeWardrobeData = async () => {
    try {
        const jsonValue = await AsyncStorage.getItem(WARDROBE_STORAGE_KEY);
        if (!jsonValue) return;

        let items = JSON.parse(jsonValue);
        let hasChanges = false;

        items = items.map(item => {
            // Check if imageUrl is an object { uri: ... } instead of a string
            if (item.imageUrl && typeof item.imageUrl === 'object' && item.imageUrl.uri) {
                console.log(`[Sanitizer] Fixing item ${item.id}: imageUrl was object`, item.imageUrl);
                hasChanges = true;
                return { ...item, imageUrl: item.imageUrl.uri };
            }
            return item;
        });

        if (hasChanges) {
            await AsyncStorage.setItem(WARDROBE_STORAGE_KEY, JSON.stringify(items));
            console.log('[Sanitizer] Wardrobe data Sanitized successfully.');
        } else {
            console.log('[Sanitizer] No data corruption found.');
        }

    } catch (error) {
        console.error("Error sanitizing wardrobe data:", error);
    }
};
