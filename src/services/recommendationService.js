import { getUserWardrobe } from './wardrobeService';

export const generateOutfit = async (filters) => {
    try {
        // 1. Fetch all user items
        const allItems = await getUserWardrobe();

        if (allItems.length === 0) {
            throw new Error("Wardrobe is empty! Add some clothes first.");
        }

        // 2. Filter items based on category
        const tops = allItems.filter(item => item.category === 'Top');
        const bottoms = allItems.filter(item => item.category === 'Bottom');
        const shoes = allItems.filter(item => item.category === 'Shoes');
        const accessories = allItems.filter(item => item.category === 'Accessory');

        if (tops.length === 0 || bottoms.length === 0) {
            throw new Error("Need at least one Top and one Bottom to generate an outfit.");
        }

        // 3. Basic Random Selection (MVP Logic)
        // In a real app, we would filter by 'filters.occasion' matching 'item.tags'

        const randomTop = tops[Math.floor(Math.random() * tops.length)];
        const randomBottom = bottoms[Math.floor(Math.random() * bottoms.length)];

        const outfit = {
            top: randomTop,
            bottom: randomBottom,
            shoes: shoes.length > 0 ? shoes[Math.floor(Math.random() * shoes.length)] : null,
            accessory: accessories.length > 0 ? accessories[Math.floor(Math.random() * accessories.length)] : null,
        };

        return outfit;
    } catch (error) {
        throw error;
    }
};
