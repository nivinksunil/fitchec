import { addDoc, arrayRemove, arrayUnion, collection, deleteDoc, doc, getDoc, getDocs, increment, limit, orderBy, query, updateDoc } from 'firebase/firestore';
import { CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET, CLOUDINARY_DESTROY_URL, CLOUDINARY_UPLOAD_PRESET, CLOUDINARY_URL } from '../config/cloudinary';
import { db } from '../config/firebase';
import sha1 from '../utils/sha1';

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

export const createPost = async (userId, userName, imageUri, caption, outfitItems = []) => {
    try {
        console.log("createPost: Starting...");

        // Upload image to Cloudinary
        console.log("createPost: Uploading image...");
        const downloadURL = await uploadToCloudinary(imageUri);
        console.log("createPost: Image uploaded:", downloadURL);

        // Create post document in Firestore
        console.log("createPost: Adding to Firestore...");
        const docRef = await addDoc(collection(db, "posts"), {
            userId,
            userName,
            imageUrl: downloadURL,
            caption,
            outfitItems, // Array of wardrobe item IDs
            likes: 0,
            likedBy: [],
            commentCount: 0,
            createdAt: serverTimestamp(),
        });
        console.log("createPost: Firestore document created with ID:", docRef.id);

        return { id: docRef.id, imageUrl: downloadURL };
    } catch (error) {
        console.error("Error creating post: ", error);
        throw error;
    }
};

export const getFeedPosts = async (limitCount = 20) => {
    try {
        const q = query(
            collection(db, "posts"),
            orderBy("createdAt", "desc"),
            limit(limitCount)
        );

        const querySnapshot = await getDocs(q);
        const posts = [];
        querySnapshot.forEach((doc) => {
            posts.push({ id: doc.id, ...doc.data() });
        });
        return posts;
    } catch (error) {
        console.error("Error fetching feed posts: ", error);
        throw error;
    }
};

export const toggleLike = async (postId, userId) => {
    try {
        const postRef = doc(db, "posts", postId);

        // Get current post to check if user already liked
        const postSnapshot = await getDoc(postRef);
        const post = postSnapshot.data();

        const hasLiked = post.likedBy?.includes(userId);

        if (hasLiked) {
            // Unlike
            await updateDoc(postRef, {
                likes: increment(-1),
                likedBy: arrayRemove(userId)
            });
            return false;
        } else {
            // Like
            await updateDoc(postRef, {
                likes: increment(1),
                likedBy: arrayUnion(userId)
            });
            return true;
        }
    } catch (error) {
        console.error("Error toggling like: ", error);
        throw error;
    }
};

export const addComment = async (postId, userId, userName, commentText) => {
    try {
        const commentsRef = collection(db, "posts", postId, "comments");
        const docRef = await addDoc(commentsRef, {
            userId,
            userName,
            text: commentText,
            createdAt: new Date(),
        });

        // Increment comment count on post
        const postRef = doc(db, "posts", postId);
        await updateDoc(postRef, {
            commentCount: increment(1)
        });

        return { id: docRef.id, userId, userName, text: commentText, createdAt: new Date() };
    } catch (error) {
        console.error("Error adding comment: ", error);
        throw error;
    }
};

export const getComments = async (postId) => {
    try {
        const q = query(
            collection(db, "posts", postId, "comments"),
            orderBy("createdAt", "desc")
        );

        const querySnapshot = await getDocs(q);
        const comments = [];
        querySnapshot.forEach((doc) => {
            comments.push({ id: doc.id, ...doc.data() });
        });
        return comments;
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
                // Extract public_id using regex or split
                // URL example: https://res.cloudinary.com/cloud_name/image/upload/v1234/folder/public_id.jpg
                const regex = /\/v\d+\/(.+)\.\w+$/;
                const match = imageUrl.match(regex);

                if (match && match[1]) {
                    const publicId = match[1];
                    const timestamp = Math.floor(Date.now() / 1000).toString();

                    // Generate Signature
                    // Signature is SHA1("public_id=xxx&timestamp=xxx&api_secret=xxx") - params sorted alphabetically
                    // Params: public_id, timestamp
                    // Sorted: public_id, timestamp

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

        // 2. Delete Firestore Document
        const postRef = doc(db, "posts", postId);
        await deleteDoc(postRef);
        console.log('Firestore document deleted:', postId);

        return true;
    } catch (error) {
        console.error("Error deleting post:", error);
        throw error;
    }
};
