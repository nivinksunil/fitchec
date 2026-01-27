import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useState } from 'react';
import { FlatList, Image, RefreshControl, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { COLORS } from '../../constants/theme';

export default function SavedOutfitsScreen({ navigation }) {
    const [savedOutfits, setSavedOutfits] = useState([]);
    const [refreshing, setRefreshing] = useState(false);

    useFocusEffect(
        useCallback(() => {
            loadSavedOutfits();
        }, [])
    );

    const loadSavedOutfits = async () => {
        try {
            const savedRaw = await AsyncStorage.getItem('savedOutfits');
            if (savedRaw) {
                setSavedOutfits(JSON.parse(savedRaw));
            }
        } catch (error) {
            console.error('Error loading saved outfits:', error);
        }
    };

    const onRefresh = async () => {
        setRefreshing(true);
        await loadSavedOutfits();
        setRefreshing(false);
    };

    const renderOutfitItem = ({ item }) => (
        <View style={styles.outfitCard}>
            <View style={styles.outfitPreview}>
                <View style={styles.previewGrid}>
                    {item.top && <Image source={{ uri: item.top.imageUrl }} style={styles.smallImg} />}
                    {item.bottom && <Image source={{ uri: item.bottom.imageUrl }} style={styles.smallImg} />}
                    {item.shoes && <Image source={{ uri: item.shoes.imageUrl }} style={styles.smallImg} />}
                    {/* Fallback empty view to keep grid shape if < 4 items */}
                    {!item.top && <View style={styles.emptyImg} />}
                </View>
            </View>
            <View style={styles.outfitInfo}>
                <Text style={styles.occasionText}>{item.occasion}</Text>
                <Text style={styles.dateText}>
                    {new Date(item.dateCreated).toLocaleDateString()}
                </Text>
            </View>
            <View style={styles.scoreBadge}>
                <Text style={styles.scoreText}>{item.matchScore}%</Text>
            </View>
        </View>
    );

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()}>
                    <Ionicons name="arrow-back" size={24} color={COLORS.text} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Saved Outfits</Text>
                <View style={{ width: 24 }} />
            </View>

            <FlatList
                data={savedOutfits}
                renderItem={renderOutfitItem}
                keyExtractor={item => item.id}
                contentContainerStyle={styles.listContent}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[COLORS.primary]} />
                }
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <Ionicons name="albums-outline" size={50} color={COLORS.textLight} />
                        <Text style={styles.emptyText}>No saved outfits yet</Text>
                    </View>
                }
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingTop: 60,
        paddingBottom: 20,
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: COLORS.text,
    },
    listContent: {
        padding: 20,
    },
    outfitCard: {
        flexDirection: 'row',
        backgroundColor: COLORS.surface,
        borderRadius: 15,
        padding: 10,
        marginBottom: 15,
        alignItems: 'center',
    },
    outfitPreview: {
        width: 70,
        height: 70,
        borderRadius: 10,
        overflow: 'hidden',
        marginRight: 15,
    },
    previewGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        height: '100%',
    },
    smallImg: {
        width: '50%',
        height: '50%',
    },
    emptyImg: {
        width: '50%',
        height: '50%',
        backgroundColor: '#eee',
    },
    outfitInfo: {
        flex: 1,
        gap: 4,
    },
    occasionText: {
        fontSize: 16,
        fontWeight: '600',
        color: COLORS.text,
    },
    dateText: {
        fontSize: 12,
        color: COLORS.textLight,
    },
    scoreBadge: {
        backgroundColor: COLORS.white,
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 8,
    },
    scoreText: {
        fontSize: 12,
        fontWeight: 'bold',
        color: COLORS.success,
    },
    emptyContainer: {
        marginTop: 100,
        alignItems: 'center',
        gap: 10,
    },
    emptyText: {
        color: COLORS.textLight,
        fontSize: 16,
    },
});
