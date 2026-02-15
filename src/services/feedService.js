import AsyncStorage from '@react-native-async-storage/async-storage';
import { CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET, CLOUDINARY_DESTROY_URL, CLOUDINARY_UPLOAD_PRESET, CLOUDINARY_URL } from '../config/cloudinary';
import sha1 from '../utils/sha1';

const POSTS_KEY = 'feed_posts';

const uploadToCloudinary = async (imageUri) => {
    try {
        if (!imageUri) {
            throw new Error("No image URI provided for upload");
        }

        console.log('Starting upload to Cloudinary (Feed)...', imageUri.substring(0, 50) + "...");

        const formData = new FormData();
        formData.append('file', {
            uri: imageUri,
            type: 'image/jpeg',
            name: 'upload.jpg',
        });
        formData.append('upload_preset', CLOUDINARY_UPLOAD_PRESET);

        // specific timeout logic
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 30000); // 30 second timeout

        console.log('Sending request to:', CLOUDINARY_URL);

        try {
            const response = await fetch(CLOUDINARY_URL, {
                method: 'POST',
                body: formData,
                signal: controller.signal,
            });
            clearTimeout(timeoutId);

            console.log('Upload Response Status:', response.status);

            if (!response.ok) {
                const text = await response.text();
                console.error("Cloudinary error text:", text);
                throw new Error(`Upload failed with status ${response.status}`);
            }

            const data = await response.json();

            if (data.secure_url) {
                console.log('Upload successful:', data.secure_url);
                return data.secure_url;
            } else {
                console.error("Cloudinary error response:", data);
                throw new Error(data.error?.message || "Failed to upload image to Cloudinary");
            }
        } catch (fetchError) {
            clearTimeout(timeoutId);
            if (fetchError.name === 'AbortError') {
                throw new Error("Upload timed out. Please check your internet connection.");
            }
            throw fetchError;
        }
    } catch (error) {
        console.error("Error uploading to Cloudinary:", error);
        throw error;
    }
};

// Get all posts from AsyncStorage
const getAllPosts = async () => {
    try {
        const raw = await AsyncStorage.getItem(POSTS_KEY);
        return raw ? JSON.parse(raw) : [];
    } catch (error) {
        console.error('Error reading posts:', error);
        return [];
    }
};

// Save all posts to AsyncStorage
const savePosts = async (posts) => {
    await AsyncStorage.setItem(POSTS_KEY, JSON.stringify(posts));
};

export const createPost = async (userId, userName, imageUri, caption, outfitItems = []) => {
    try {
        console.log("createPost: Starting...");

        // Upload image to Cloudinary
        console.log("createPost: Uploading image...");
        const downloadURL = await uploadToCloudinary(imageUri);
        console.log("createPost: Image uploaded:", downloadURL);

        // Create post in AsyncStorage
        const newPost = {
            id: Date.now().toString(),
            userId,
            userName,
            imageUrl: downloadURL,
            caption,
            outfitItems,
            likes: 0,
            likedBy: [],
            commentCount: 0,
            comments: [],
            createdAt: new Date().toISOString(),
        };

        const posts = await getAllPosts();
        posts.unshift(newPost); // Add to beginning
        await savePosts(posts);

        console.log("createPost: Post saved with ID:", newPost.id);
        return { id: newPost.id, imageUrl: downloadURL };
    } catch (error) {
        console.error("Error creating post: ", error);
        throw error;
    }
};

export const getFeedPosts = async (limitCount = 20) => {
    try {
        const posts = await getAllPosts();
        // Sort by createdAt desc and limit
        return posts
            .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
            .slice(0, limitCount);
    } catch (error) {
        console.error("Error fetching feed posts: ", error);
        throw error;
    }
};

export const toggleLike = async (postId, userId) => {
    try {
        const posts = await getAllPosts();
        const postIndex = posts.findIndex(p => p.id === postId);
        if (postIndex === -1) throw new Error('Post not found');

        const post = posts[postIndex];
        const hasLiked = post.likedBy?.includes(userId);

        if (hasLiked) {
            post.likes = Math.max(0, (post.likes || 0) - 1);
            post.likedBy = (post.likedBy || []).filter(id => id !== userId);
        } else {
            post.likes = (post.likes || 0) + 1;
            post.likedBy = [...(post.likedBy || []), userId];
        }

        posts[postIndex] = post;
        await savePosts(posts);
        return !hasLiked;
    } catch (error) {
        console.error("Error toggling like: ", error);
        throw error;
    }
};

export const addComment = async (postId, userId, userName, commentText) => {
    try {
        const posts = await getAllPosts();
        const postIndex = posts.findIndex(p => p.id === postId);
        if (postIndex === -1) throw new Error('Post not found');

        const newComment = {
            id: Date.now().toString(),
            userId,
            userName,
            text: commentText,
            createdAt: new Date().toISOString(),
        };

        const post = posts[postIndex];
        post.comments = post.comments || [];
        post.comments.unshift(newComment);
        post.commentCount = (post.commentCount || 0) + 1;

        posts[postIndex] = post;
        await savePosts(posts);

        return newComment;
    } catch (error) {
        console.error("Error adding comment: ", error);
        throw error;
    }
};

export const getComments = async (postId) => {
    try {
        const posts = await getAllPosts();
        const post = posts.find(p => p.id === postId);
        if (!post) return [];
        return (post.comments || []).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    } catch (error) {
        console.error("Error fetching comments: ", error);
        throw error;
    }
};

export const deletePost = async (postId, imageUrl, userId) => {
    try {
        console.log(`Attempting to delete post ${postId}...`);

        // 1. Delete image from Cloudinary
        if (imageUrl && imageUrl.includes('cloudinary.com')) {
            try {
                const regex = /\/v\d+\/(.+)\.\w+$/;
                const match = imageUrl.match(regex);

                if (match && match[1]) {
                    const publicId = match[1];
                    const timestamp = Math.floor(Date.now() / 1000).toString();

                    const params = {
                        public_id: publicId,
                        timestamp: timestamp,
                    };

                    const sortedKeys = Object.keys(params).sort();
                    const stringToSign = sortedKeys.map(key => `${key}=${params[key]}`).join('&') + CLOUDINARY_API_SECRET;
                    const signature = sha1(stringToSign);

                    const formData = new FormData();
                    formData.append('public_id', publicId);
                    formData.append('api_key', CLOUDINARY_API_KEY);
                    formData.append('timestamp', timestamp);
                    formData.append('signature', signature);

                    console.log('Deleting from Cloudinary:', publicId);
                    const response = await fetch(CLOUDINARY_DESTROY_URL, {
                        method: 'POST',
                        body: formData,
                    });

                    const result = await response.json();
                    console.log('Cloudinary Destroy Result:', result);
                }
            } catch (cloudError) {
                console.error("Failed to delete image from Cloudinary (continuing...):", cloudError);
            }
        }

        // 2. Delete from AsyncStorage
        const posts = await getAllPosts();
        const filtered = posts.filter(p => p.id !== postId);
        await savePosts(filtered);
        console.log('Post deleted from storage:', postId);

        return true;
    } catch (error) {
        console.error("Error deleting post:", error);
        throw error;
    }
};
