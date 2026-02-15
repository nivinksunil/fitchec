import { createContext, useContext, useState } from 'react';
import { auth } from '../config/firebase';
import { getWardrobeItems } from '../services/wardrobeService';

const WardrobeContext = createContext();

export const WardrobeProvider = ({ children }) => {
    const [wardrobeItems, setWardrobeItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [lastFetched, setLastFetched] = useState(null);

    const fetchItems = async (forceRetry = false) => {
        const user = auth.currentUser;
        if (!user) {
            setLoading(false);
            return;
        }

        // Cache 5 minutes
        const now = Date.now();
        if (!forceRetry && lastFetched && (now - lastFetched < 5 * 60 * 1000) && wardrobeItems.length > 0) {
            console.log('Using cached wardrobe items');
            return;
        }

        try {
            console.log('Fetching wardrobe items from local storage...');
            setLoading(true);
            const items = await getWardrobeItems(user.uid);
            setWardrobeItems(items);
            setLastFetched(now);
        } catch (error) {
            console.error("Error fetching wardrobe items in context:", error);
        } finally {
            setLoading(false);
        }
    };

    // Helper to add item locally without refetching
    const addItemLocally = (newItem) => {
        setWardrobeItems(prev => [newItem, ...prev]);
    };

    // Helper to remove item locally without refetching
    const removeItemLocally = (itemId) => {
        setWardrobeItems(prev => prev.filter(item => item.id !== itemId));
    };

    // Helper to update an item's fields locally without refetching
    const updateItemLocally = (itemId, updates) => {
        setWardrobeItems(prev => prev.map(item =>
            item.id === itemId ? { ...item, ...updates } : item
        ));
    };

    return (
        <WardrobeContext.Provider value={{
            wardrobeItems,
            loading,
            fetchItems,
            addItemLocally,
            removeItemLocally,
            updateItemLocally
        }}>
            {children}
        </WardrobeContext.Provider>
    );
};

export const useWardrobe = () => useContext(WardrobeContext);
