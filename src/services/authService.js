import AsyncStorage from '@react-native-async-storage/async-storage';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { auth } from '../config/firebase';

const USER_PROFILE_KEY = 'user_profile_';

export const registerUser = async (email, password, name) => {
    try {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;

        // Create user profile in AsyncStorage
        const profileData = {
            uid: user.uid,
            email: user.email,
            displayName: name,
            createdAt: new Date().toISOString(),
            onboardingCompleted: false,
        };
        await AsyncStorage.setItem(USER_PROFILE_KEY + user.uid, JSON.stringify(profileData));

        return user;
    } catch (error) {
        throw error;
    }
};

export const loginUser = async (email, password) => {
    try {
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        return userCredential.user;
    } catch (error) {
        throw error;
    }
};

export const logoutUser = async () => {
    try {
        await signOut(auth);
    } catch (error) {
        throw error;
    }
};

// Helper to get user profile from AsyncStorage
export const getUserProfile = async (uid) => {
    try {
        const profileJson = await AsyncStorage.getItem(USER_PROFILE_KEY + uid);
        return profileJson ? JSON.parse(profileJson) : null;
    } catch (error) {
        console.error('Error getting user profile:', error);
        return null;
    }
};

// Helper to update user profile in AsyncStorage
export const updateUserProfile = async (uid, updates) => {
    try {
        const existing = await getUserProfile(uid);
        const updated = { ...existing, ...updates, updatedAt: new Date().toISOString() };
        await AsyncStorage.setItem(USER_PROFILE_KEY + uid, JSON.stringify(updated));
        return updated;
    } catch (error) {
        console.error('Error updating user profile:', error);
        throw error;
    }
};
