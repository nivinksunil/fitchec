/**
 * Maps specific clothing items to broader wardrobe categories
 */

const CATEGORY_MAPPING = {
    // Tops
    'T-Shirt': 'Tops',
    'Shirt': 'Tops',
    'Blouse': 'Tops',
    'Top': 'Tops',
    'Tank Top': 'Tops',
    'Crop Top': 'Tops',
    'Sweater': 'Tops',
    'Sweatshirt': 'Tops',
    'Hoodie': 'Tops',
    'Cardigan': 'Tops',
    'Jacket': 'Tops',
    'Blazer': 'Tops',
    'Coat': 'Tops',
    'Polo': 'Tops',
    'Jersey': 'Tops',
    'Turtleneck': 'Tops',

    // Bottoms
    'Jeans': 'Bottoms',
    'Pants': 'Bottoms',
    'Trousers': 'Bottoms',
    'Shorts': 'Bottoms',
    'Skirt': 'Bottoms',
    'Leggings': 'Bottoms',
    'Joggers': 'Bottoms',
    'Sweatpants': 'Bottoms',
    'Chinos': 'Bottoms',
    'Cargo Pants': 'Bottoms',

    // Dresses
    'Dress': 'Dresses',
    'Gown': 'Dresses',
    'Maxi Dress': 'Dresses',
    'Mini Dress': 'Dresses',
    'Midi Dress': 'Dresses',
    'Sundress': 'Dresses',
    'Cocktail Dress': 'Dresses',

    // Shoes
    'Sneakers': 'Shoes',
    'Shoes': 'Shoes',
    'Boots': 'Shoes',
    'Sandals': 'Shoes',
    'Heels': 'Shoes',
    'Flats': 'Shoes',
    'Loafers': 'Shoes',
    'Oxfords': 'Shoes',
    'Slippers': 'Shoes',
    'Flip Flops': 'Shoes',
    'Wedges': 'Shoes',
    'Pumps': 'Shoes',
    'Running Shoes': 'Shoes',
    'Athletic Shoes': 'Shoes',

    // Accessories
    'Hat': 'Accessories',
    'Cap': 'Accessories',
    'Scarf': 'Accessories',
    'Belt': 'Accessories',
    'Tie': 'Accessories',
    'Bow Tie': 'Accessories',
    'Watch': 'Accessories',
    'Sunglasses': 'Accessories',
    'Glasses': 'Accessories',
    'Bag': 'Accessories',
    'Purse': 'Accessories',
    'Backpack': 'Accessories',
    'Jewelry': 'Accessories',
    'Necklace': 'Accessories',
    'Bracelet': 'Accessories',
    'Earrings': 'Accessories',
    'Ring': 'Accessories',
    'Gloves': 'Accessories',
    'Socks': 'Accessories',
};

/**
 * Get the broad category for a specific clothing item
 * @param {string} specificCategory - The specific category from AI detection (e.g., "T-Shirt")
 * @returns {string} - The broad category (e.g., "Tops") or the original if no mapping found
 */
export const getBroadCategory = (specificCategory) => {
    if (!specificCategory) return 'Unknown';

    // Check direct mapping first
    if (CATEGORY_MAPPING[specificCategory]) {
        return CATEGORY_MAPPING[specificCategory];
    }

    // Check case-insensitive partial matches
    const lowerCategory = specificCategory.toLowerCase();

    // Check if it contains key terms
    if (lowerCategory.includes('shirt') || lowerCategory.includes('top') ||
        lowerCategory.includes('sweater') || lowerCategory.includes('jacket') ||
        lowerCategory.includes('hoodie') || lowerCategory.includes('blazer') ||
        lowerCategory.includes('coat') || lowerCategory.includes('cardigan')) {
        return 'Tops';
    }

    if (lowerCategory.includes('jean') || lowerCategory.includes('pant') ||
        lowerCategory.includes('short') || lowerCategory.includes('skirt') ||
        lowerCategory.includes('trouser') || lowerCategory.includes('legging')) {
        return 'Bottoms';
    }

    if (lowerCategory.includes('dress') || lowerCategory.includes('gown')) {
        return 'Dresses';
    }

    if (lowerCategory.includes('shoe') || lowerCategory.includes('sneaker') ||
        lowerCategory.includes('boot') || lowerCategory.includes('sandal') ||
        lowerCategory.includes('heel') || lowerCategory.includes('flat') ||
        lowerCategory.includes('loafer')) {
        return 'Shoes';
    }

    if (lowerCategory.includes('hat') || lowerCategory.includes('cap') ||
        lowerCategory.includes('scarf') || lowerCategory.includes('belt') ||
        lowerCategory.includes('bag') || lowerCategory.includes('watch') ||
        lowerCategory.includes('glass') || lowerCategory.includes('jewelry')) {
        return 'Accessories';
    }

    // If no match found, return original
    return specificCategory;
};

/**
 * Check if an item belongs to a specific category
 * @param {string} itemCategory - The item's category
 * @param {string} filterCategory - The category to filter by
 * @returns {boolean} - Whether the item matches the filter
 */
export const matchesCategory = (itemCategory, filterCategory) => {
    if (!itemCategory || !filterCategory) return false;
    if (filterCategory === 'All') return true;

    const broadCategory = getBroadCategory(itemCategory);
    return broadCategory === filterCategory;
};
