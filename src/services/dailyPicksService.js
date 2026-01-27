import { collection, getDocs, orderBy, query, where } from 'firebase/firestore';
import { db } from '../config/firebase';

export const getTodaysPick = async (userId) => {
    try {
        // Get user's wardrobe items
        const q = query(
            collection(db, "wardrobe"),
            where("userId", "==", userId),
            orderBy("createdAt", "desc")
        );

        const querySnapshot = await getDocs(q);
        const items = [];
        querySnapshot.forEach((doc) => {
            items.push({ id: doc.id, ...doc.data() });
        });

        if (items.length === 0) {
            return null;
        }

        // Simple algorithm: Pick items from different categories
        const tops = items.filter(item =>
            item.category?.toLowerCase().includes('shirt') ||
            item.category?.toLowerCase().includes('top') ||
            item.category?.toLowerCase().includes('blouse')
        );
        const bottoms = items.filter(item =>
            item.category?.toLowerCase().includes('pant') ||
            item.category?.toLowerCase().includes('jean') ||
            item.category?.toLowerCase().includes('skirt')
        );
        const dresses = items.filter(item =>
            item.category?.toLowerCase().includes('dress')
        );

        // If there's a dress, use it as the main piece
        if (dresses.length > 0) {
            const randomDress = dresses[Math.floor(Math.random() * dresses.length)];
            return {
                title: "Elegant Evening",
                description: "A sophisticated look perfect for tonight's dinner. Curated based on your style preferences.",
                mainItem: randomDress,
                items: [randomDress],
                category: "EVENING"
            };
        }

        // Otherwise, combine top and bottom
        if (tops.length > 0 && bottoms.length > 0) {
            const randomTop = tops[Math.floor(Math.random() * tops.length)];
            const randomBottom = bottoms[Math.floor(Math.random() * bottoms.length)];

            return {
                title: "Casual Chic",
                description: "Perfect for a day out. Mix and match from your wardrobe.",
                mainItem: randomTop,
                items: [randomTop, randomBottom],
                category: "CASUAL"
            };
        }

        // Fallback: just return a random item
        const randomItem = items[Math.floor(Math.random() * items.length)];
        return {
            title: "Today's Pick",
            description: "A great choice from your wardrobe.",
            mainItem: randomItem,
            items: [randomItem],
            category: "TODAY'S PICK"
        };
    } catch (error) {
        console.error("Error getting today's pick:", error);
        return null;
    }
};
