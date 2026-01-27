import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { doc, getDoc } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { auth, db } from '../../config/firebase';
import { COLORS } from '../../constants/theme';
import { useWardrobe } from '../../context/WardrobeContext';
import { generateOutfitRecommendation } from '../../services/aiService';

export default function OutfitRecommendationScreen({ route, navigation }) {
    const { occasion, weather } = route.params;
    const { wardrobeItems } = useWardrobe();
    const [loading, setLoading] = useState(true);
    const [outfit, setOutfit] = useState(null);

    useEffect(() => {
        generateOutfit();
    }, []);

    const generateOutfit = async () => {
        setLoading(true);
        try {
            // Fetch User Profile for AI Context
            let userProfile = {};
            const user = auth.currentUser;
            if (user) {
                try {
                    const docRef = doc(db, 'users', user.uid);
                    const docSnap = await getDoc(docRef);
                    if (docSnap.exists()) {
                        userProfile = docSnap.data();
                    }
                } catch (err) {
                    if (!err.message.includes("offline")) {
                        console.log('Error fetching user profile for outfit gen:', err);
                    }
                    // Continue without profile if fetch fails
                }
            }

            // Call AI Service
            const recommendation = await generateOutfitRecommendation(wardrobeItems, weather, occasion, userProfile);

            // Map IDs back to full item objects
            const top = wardrobeItems.find(i => i.id === recommendation.topId);
            const bottom = wardrobeItems.find(i => i.id === recommendation.bottomId);
            const shoes = wardrobeItems.find(i => i.id === recommendation.shoesId);
            const accessory = wardrobeItems.find(i => i.id === recommendation.accessoryId);

            const newOutfit = {
                id: Date.now().toString(),
                top,
                bottom,
                shoes,
                accessory,
                matchScore: recommendation.matchScore,
                trendScore: recommendation.trendScore,
                reasoning: recommendation.reasoning,
                dateCreated: new Date().toISOString(),
                weather,
                occasion,
            };
            setOutfit(newOutfit);
        } catch (error) {
            console.error("Failed to generate outfit:", error);

            // Show specific error message based on error type
            if (error.message === "Wardrobe is empty") {
                Alert.alert(
                    "Wardrobe Empty",
                    "You need to add some items to your wardrobe first! Go to the Wardrobe tab and add your clothing items.",
                    [
                        { text: 'OK', onPress: () => navigation.goBack() }
                    ]
                );
            } else {
                Alert.alert(
                    "Stylist Error",
                    "Could not create an outfit just yet. Please try again!",
                    [
                        { text: 'Try Again', onPress: generateOutfit },
                        { text: 'Go Back', onPress: () => navigation.goBack(), style: 'cancel' }
                    ]
                );
            }
        } finally {
            setLoading(false);
        }
    };

    const handleSaveOutfit = async () => {
        try {
            const savedRaw = await AsyncStorage.getItem('savedOutfits');
            const saved = savedRaw ? JSON.parse(savedRaw) : [];
            const updated = [outfit, ...saved];
            await AsyncStorage.setItem('savedOutfits', JSON.stringify(updated));
            Alert.alert('Success', 'Outfit saved to your collection!');
        } catch (error) {
            Alert.alert('Error', 'Failed to save outfit');
        }
    };

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={COLORS.black} />
                <Text style={styles.loadingText}>Curating your look...</Text>
            </View>
        );
    }

    if (!outfit) {
        return (
            <View style={styles.container}>
                <View style={[styles.header, { padding: 20, paddingTop: 60 }]}>
                    <TouchableOpacity onPress={() => navigation.goBack()}>
                        <Ionicons name="close" size={24} color={COLORS.text} />
                    </TouchableOpacity>
                </View>
                <View style={[styles.loadingContainer, { justifyContent: 'center' }]}>
                    <Ionicons name="alert-circle-outline" size={48} color={COLORS.textLight} />
                    <Text style={[styles.loadingText, { textAlign: 'center', marginTop: 10, paddingHorizontal: 40 }]}>
                        We couldn't generate an outfit just yet. Make sure you have enough items in your wardrobe!
                    </Text>
                    <TouchableOpacity
                        style={[styles.saveButton, { marginTop: 20, paddingHorizontal: 30 }]}
                        onPress={() => navigation.navigate('Wardrobe')}
                    >
                        <Text style={styles.saveButtonText}>Go to Wardrobe</Text>
                    </TouchableOpacity>
                </View>
            </View>
        );
    }

    return (
        <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()}>
                    <Ionicons name="close" size={24} color={COLORS.text} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Your Look</Text>
                <TouchableOpacity onPress={handleSaveOutfit}>
                    <Ionicons name="bookmark-outline" size={24} color={COLORS.text} />
                </TouchableOpacity>
            </View>

            <View style={styles.scoreContainer}>
                <View style={[styles.scoreBadge, { backgroundColor: '#E8F5E9' }]}>
                    <Text style={[styles.scoreLabel, { color: '#2E7D32' }]}>Match {outfit.matchScore}%</Text>
                </View>
                <View style={[styles.scoreBadge, { backgroundColor: '#FFF3E0' }]}>
                    <Text style={[styles.scoreLabel, { color: '#EF6C00' }]}>Trend {outfit.trendScore}%</Text>
                </View>
            </View>

            {outfit.reasoning && (
                <View style={styles.reasoningContainer}>
                    <Text style={styles.reasoningText}>"{outfit.reasoning}"</Text>
                </View>
            )}

            <View style={styles.outfitGrid}>
                {/* Top */}
                <View style={styles.gridItemLarge}>
                    <Text style={styles.itemLabel}>Top</Text>
                    {outfit.top ? (
                        <Image source={{ uri: outfit.top.imageUrl }} style={styles.itemImage} resizeMode="cover" />
                    ) : (
                        <View style={styles.placeholder}>
                            <Ionicons name="shirt-outline" size={40} color={COLORS.textLight} />
                            <Text style={styles.placeholderText}>No tops found</Text>
                        </View>
                    )}
                </View>

                {/* Bottom */}
                <View style={styles.gridItemLarge}>
                    <Text style={styles.itemLabel}>Bottom</Text>
                    {outfit.bottom ? (
                        <Image source={{ uri: outfit.bottom.imageUrl }} style={styles.itemImage} resizeMode="cover" />
                    ) : (
                        <View style={styles.placeholder}>
                            <Ionicons name="layers-outline" size={40} color={COLORS.textLight} />
                            <Text style={styles.placeholderText}>No bottoms found</Text>
                        </View>
                    )}
                </View>

                {/* Shoes */}
                <View style={styles.gridItemSmall}>
                    <Text style={styles.itemLabel}>Shoes</Text>
                    {outfit.shoes ? (
                        <Image source={{ uri: outfit.shoes.imageUrl }} style={styles.itemImage} resizeMode="cover" />
                    ) : (
                        <View style={styles.placeholder}>
                            <Ionicons name="logo-snapchat" size={24} color={COLORS.textLight} />
                        </View>
                    )}
                </View>

                {/* Accessory */}
                <View style={styles.gridItemSmall}>
                    <Text style={styles.itemLabel}>Accessory</Text>
                    {outfit.accessory ? (
                        <Image source={{ uri: outfit.accessory.imageUrl }} style={styles.itemImage} resizeMode="cover" />
                    ) : (
                        <View style={styles.placeholder}>
                            <Ionicons name="watch-outline" size={24} color={COLORS.textLight} />
                        </View>
                    )}
                </View>
            </View>

            <View style={styles.actions}>
                <TouchableOpacity style={styles.regenerateButton} onPress={generateOutfit}>
                    <Ionicons name="refresh" size={20} color={COLORS.black} />
                    <Text style={styles.regenerateText}>Regenerate</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.saveButton} onPress={handleSaveOutfit}>
                    <Text style={styles.saveButtonText}>Save this Look</Text>
                </TouchableOpacity>
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    contentContainer: {
        padding: 20,
        paddingTop: 60,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: COLORS.background,
    },
    loadingText: {
        marginTop: 15,
        fontSize: 16,
        color: COLORS.textLight,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: COLORS.text,
    },
    scoreContainer: {
        flexDirection: 'row',
        gap: 10,
        marginBottom: 25,
    },
    scoreBadge: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 20,
    },
    scoreLabel: {
        fontSize: 12,
        fontWeight: 'bold',
    },
    reasoningContainer: {
        marginBottom: 20,
        padding: 15,
        backgroundColor: COLORS.surface,
        borderRadius: 12,
    },
    reasoningText: {
        fontSize: 14,
        fontStyle: 'italic',
        color: COLORS.textLight,
        lineHeight: 20,
    },
    outfitGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 10,
        marginBottom: 30,
    },
    gridItemLarge: {
        width: '48%',
        aspectRatio: 0.8,
        backgroundColor: COLORS.surface,
        borderRadius: 15,
        overflow: 'hidden',
        padding: 10,
    },
    gridItemSmall: {
        width: '48%',
        aspectRatio: 1,
        backgroundColor: COLORS.surface,
        borderRadius: 15,
        overflow: 'hidden',
        padding: 10,
    },
    itemLabel: {
        fontSize: 12,
        color: COLORS.textLight,
        marginBottom: 5,
    },
    itemImage: {
        width: '100%',
        height: '85%',
        borderRadius: 10,
    },
    placeholder: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        opacity: 0.5,
    },
    placeholderText: {
        marginTop: 5,
        fontSize: 12,
        color: COLORS.textLight,
    },
    actions: {
        gap: 15,
    },
    regenerateButton: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 15,
        backgroundColor: COLORS.surface,
        borderRadius: 15,
        gap: 8,
    },
    regenerateText: {
        color: COLORS.black,
        fontWeight: '600',
        fontSize: 16,
    },
    saveButton: {
        backgroundColor: COLORS.black,
        padding: 18,
        borderRadius: 15,
        alignItems: 'center',
    },
    saveButtonText: {
        color: COLORS.white,
        fontSize: 18,
        fontWeight: 'bold',
    },
});
