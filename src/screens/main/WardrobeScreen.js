import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, Image, RefreshControl, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { COLORS } from '../../constants/theme';
import { useWardrobe } from '../../context/WardrobeContext';
import { getBroadCategory, matchesCategory } from '../../utils/categoryMapper';

const CATEGORIES = ['All', 'Tops', 'Bottoms', 'Dresses', 'Shoes', 'Accessories'];

export default function WardrobeScreen({ navigation }) {
    const { wardrobeItems: items, loading, fetchItems } = useWardrobe();
    const [filteredItems, setFilteredItems] = useState([]);
    const [refreshing, setRefreshing] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('All');

    // Calculate item counts per category
    const categoryCounts = useMemo(() => {
        const counts = {};
        items.forEach(item => {
            const broadCat = getBroadCategory(item.category);
            counts[broadCat] = (counts[broadCat] || 0) + 1;
        });
        return counts;
    }, [items]);

    // Initial fetch handled by Context, but we trigger it on focus to ensure freshness if needed
    useFocusEffect(
        useCallback(() => {
            fetchItems();
        }, [])
    );

    useEffect(() => {
        filterItems();
    }, [searchQuery, selectedCategory, items]);


    const filterItems = () => {
        let filtered = items;

        // Filter by category using the category mapper
        if (selectedCategory !== 'All') {
            filtered = filtered.filter(item =>
                matchesCategory(item.category, selectedCategory)
            );
        }

        // Filter by search query
        if (searchQuery) {
            filtered = filtered.filter(item =>
                item.category?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                item.brand?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                item.color?.toLowerCase().includes(searchQuery.toLowerCase())
            );
        }

        setFilteredItems(filtered);
    };

    const onRefresh = () => {
        setRefreshing(true);
        fetchItems();
    };

    const renderItem = ({ item }) => (
        <TouchableOpacity
            style={styles.itemContainer}
            onPress={() => navigation.navigate('ItemDetails', { item })}
        >
            <Image source={{ uri: item.imageUrl }} style={styles.itemImage} />
            <View style={styles.itemInfo}>
                <Text style={styles.itemCategory} numberOfLines={1}>{item.category}</Text>
                {item.brand ? <Text style={styles.itemBrand} numberOfLines={1}>{item.brand}</Text> : null}
            </View>
        </TouchableOpacity>
    );

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.title}>My Wardrobe</Text>
                <Text style={styles.itemCount}>{filteredItems.length} items in your collection</Text>
            </View>

            {/* Search Bar */}
            <View style={styles.searchContainer}>
                <Ionicons name="search" size={20} color={COLORS.textLight} style={styles.searchIcon} />
                <TextInput
                    style={styles.searchInput}
                    placeholder="Search your wardrobe..."
                    value={searchQuery}
                    onChangeText={setSearchQuery}
                    placeholderTextColor={COLORS.textMuted}
                />
                <TouchableOpacity
                    style={styles.filterButton}
                    onPress={() => navigation.navigate('AddItem')}
                >
                    <Ionicons name="add" size={24} color={COLORS.white} />
                </TouchableOpacity>
            </View>

            {/* Category Filters */}
            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={styles.categoriesContainer}
                contentContainerStyle={styles.categoriesContent}
            >
                {CATEGORIES.map((category) => (
                    <TouchableOpacity
                        key={category}
                        style={[
                            styles.categoryChip,
                            selectedCategory === category && styles.categoryChipActive
                        ]}
                        onPress={() => setSelectedCategory(category)}
                    >
                        <Text style={[
                            styles.categoryText,
                            selectedCategory === category && styles.categoryTextActive
                        ]}>
                            {category}
                            {selectedCategory === category && (
                                <Text style={styles.categoryCount}>
                                    {' '}({category === 'All' ? items.length : (categoryCounts[category] || 0)})
                                </Text>
                            )}
                        </Text>
                    </TouchableOpacity>
                ))}
            </ScrollView>

            {loading ? (
                <View style={styles.center}>
                    <ActivityIndicator size="large" color={COLORS.primary} />
                </View>
            ) : filteredItems.length === 0 ? (
                <View style={styles.center}>
                    <Ionicons name="shirt-outline" size={64} color={COLORS.textMuted} />
                    <Text style={styles.emptyText}>
                        {searchQuery || selectedCategory !== 'All'
                            ? 'No items match your filters'
                            : 'No items yet. Add some clothes!'}
                    </Text>
                    {!searchQuery && selectedCategory === 'All' && (
                        <TouchableOpacity
                            style={styles.addButton}
                            onPress={() => navigation.navigate('AddItem')}
                        >
                            <Text style={styles.addButtonText}>Add Item</Text>
                        </TouchableOpacity>
                    )}
                </View>
            ) : (
                <FlatList
                    data={filteredItems}
                    renderItem={renderItem}
                    keyExtractor={(item) => item.id}
                    numColumns={2}
                    contentContainerStyle={styles.list}
                    style={{ flex: 1 }}
                    refreshControl={
                        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                    }
                />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    header: {
        paddingHorizontal: 20,
        paddingTop: 60,
        paddingBottom: 15,
    },
    title: {
        fontSize: 32,
        fontWeight: 'bold',
        color: COLORS.text,
    },
    itemCount: {
        fontSize: 14,
        color: COLORS.textLight,
        marginTop: 4,
    },
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginHorizontal: 20,
        marginBottom: 15,
        backgroundColor: COLORS.surface,
        borderRadius: 12,
        paddingHorizontal: 15,
        height: 50,
    },
    searchIcon: {
        marginRight: 10,
    },
    searchInput: {
        flex: 1,
        fontSize: 15,
        color: COLORS.text,
    },
    filterButton: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: COLORS.black,
        justifyContent: 'center',
        alignItems: 'center',
        marginLeft: 10,
    },
    categoriesContainer: {
        marginBottom: 15,
    },
    categoriesContent: {
        paddingHorizontal: 20,
        gap: 8,
        alignItems: 'center', // Prevents chips from stretching vertically
    },
    categoryChip: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 15,
        backgroundColor: COLORS.surface,
        marginRight: 8,
    },
    categoryChipActive: {
        backgroundColor: COLORS.black,
    },
    categoryText: {
        fontSize: 13,
        fontWeight: '600',
        color: COLORS.text,
    },
    categoryTextActive: {
        color: COLORS.white,
    },
    categoryCount: {
        fontSize: 12,
        opacity: 0.8,
        fontWeight: '400',
    },
    list: {
        paddingHorizontal: 10,
        paddingBottom: 20,
    },
    itemContainer: {
        flex: 1,
        margin: 10,
        backgroundColor: COLORS.white,
        borderRadius: 15,
        overflow: 'hidden',
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 3,
    },
    itemImage: {
        width: '100%',
        height: 180,
        resizeMode: 'cover',
    },
    itemInfo: {
        padding: 8,
    },
    itemCategory: {
        fontWeight: '600',
        fontSize: 12,
        color: COLORS.text,
        marginBottom: 2,
    },
    itemBrand: {
        fontSize: 10,
        color: COLORS.textLight,
    },
    center: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 40,
    },
    emptyText: {
        fontSize: 16,
        color: COLORS.textLight,
        textAlign: 'center',
        marginTop: 15,
        marginBottom: 20,
    },
    addButton: {
        backgroundColor: COLORS.black,
        paddingVertical: 12,
        paddingHorizontal: 30,
        borderRadius: 25,
    },
    addButtonText: {
        color: COLORS.white,
        fontWeight: '600',
        fontSize: 14,
    },
});
