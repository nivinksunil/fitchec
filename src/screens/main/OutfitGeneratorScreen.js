import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import { useState } from 'react';
import { Alert, Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Button from '../../components/Button';
import { COLORS } from '../../constants/theme';
import { generateOutfit } from '../../services/recommendationService';

const OCCASIONS = ['Casual', 'Formal', 'Party', 'Date', 'Gym'];
const WEATHERS = ['Sunny', 'Rainy', 'Cold', 'Mild'];

export default function OutfitGeneratorScreen() {
    const navigation = useNavigation();
    const [selectedOccasion, setSelectedOccasion] = useState('Casual');
    const [selectedWeather, setSelectedWeather] = useState('Sunny');
    const [generatedOutfit, setGeneratedOutfit] = useState(null);
    const [loading, setLoading] = useState(false);

    const handleTryOn = () => {
        if (!generatedOutfit) return;
        // Navigate to the Tab screen 'TryOn', passing the outfit data
        navigation.navigate('TryOn', { outfit: generatedOutfit });
    };

    const handleGenerate = async () => {
        setLoading(true);
        setGeneratedOutfit(null);
        try {
            const outfit = await generateOutfit({
                occasion: selectedOccasion,
                weather: selectedWeather,
            });
            setGeneratedOutfit(outfit);
        } catch (error) {
            Alert.alert('Oops', error.message);
        } finally {
            setLoading(false);
        }
    };

    const handleSaveOutfit = async () => {
        if (!generatedOutfit) return;

        try {
            const newItem = {
                id: Date.now().toString(),
                ...generatedOutfit,
                occasion: selectedOccasion,
                weather: selectedWeather,
                dateCreated: new Date().toISOString(),
                matchScore: Math.floor(Math.random() * 20) + 80, // Mock score 80-99
            };

            const savedRaw = await AsyncStorage.getItem('savedOutfits');
            const savedOutfits = savedRaw ? JSON.parse(savedRaw) : [];

            savedOutfits.unshift(newItem);

            await AsyncStorage.setItem('savedOutfits', JSON.stringify(savedOutfits));

            Alert.alert('Success', 'Outfit saved to your wardrobe! (Local Storage)');
        } catch (error) {
            console.error('Error saving outfit:', error);
            Alert.alert('Error', 'Failed to save outfit');
        }
    };

    return (
        <ScrollView contentContainerStyle={styles.container}>
            <Text style={styles.title}>Outfit Generator</Text>

            <Text style={styles.label}>Occasion</Text>
            <View style={styles.chipContainer}>
                {OCCASIONS.map(occ => (
                    <TouchableOpacity
                        key={occ}
                        style={[styles.chip, selectedOccasion === occ && styles.chipSelected]}
                        onPress={() => setSelectedOccasion(occ)}
                    >
                        <Text style={[styles.chipText, selectedOccasion === occ && styles.chipTextSelected]}>
                            {occ}
                        </Text>
                    </TouchableOpacity>
                ))}
            </View>

            <Text style={styles.label}>Weather</Text>
            <View style={styles.chipContainer}>
                {WEATHERS.map(w => (
                    <TouchableOpacity
                        key={w}
                        style={[styles.chip, selectedWeather === w && styles.chipSelected]}
                        onPress={() => setSelectedWeather(w)}
                    >
                        <Text style={[styles.chipText, selectedWeather === w && styles.chipTextSelected]}>
                            {w}
                        </Text>
                    </TouchableOpacity>
                ))}
            </View>

            <Button title="Generate Outfit" onPress={handleGenerate} loading={loading} />

            {generatedOutfit && (
                <View style={styles.resultContainer}>
                    <Text style={styles.resultTitle}>Your Look</Text>

                    {/* Debug Log */}
                    {console.log('Generated Outfit Check:', JSON.stringify(generatedOutfit, null, 2))}

                    <Button
                        title="Visualize in AR ✨"
                        onPress={handleTryOn}
                        style={{ marginBottom: 10, backgroundColor: COLORS.black }}
                    />

                    <Button
                        title="Save to Wardrobe ❤️"
                        onPress={handleSaveOutfit}
                        style={{ marginBottom: 20, backgroundColor: COLORS.secondary }}
                    />

                    <View style={styles.outfitGrid}>
                        <View style={styles.outfitItem}>
                            <Text style={styles.itemLabel}>Top</Text>
                            {/* Paranoid Image Render */}
                            {typeof generatedOutfit.top?.imageUrl === 'string' ? (
                                <Image source={{ uri: generatedOutfit.top.imageUrl }} style={styles.itemImage} />
                            ) : (
                                <View style={[styles.itemImage, { backgroundColor: '#eee', justifyContent: 'center' }]}>
                                    <Text style={{ textAlign: 'center' }}>Invalid Image</Text>
                                </View>
                            )}
                        </View>

                        <View style={styles.outfitItem}>
                            <Text style={styles.itemLabel}>Bottom</Text>
                            {typeof generatedOutfit.bottom?.imageUrl === 'string' ? (
                                <Image source={{ uri: generatedOutfit.bottom.imageUrl }} style={styles.itemImage} />
                            ) : (
                                <View style={[styles.itemImage, { backgroundColor: '#eee' }]} />
                            )}
                        </View>

                        {generatedOutfit.shoes && (
                            <View style={styles.outfitItem}>
                                <Text style={styles.itemLabel}>Shoes</Text>
                                {typeof generatedOutfit.shoes?.imageUrl === 'string' ? (
                                    <Image source={{ uri: generatedOutfit.shoes.imageUrl }} style={styles.itemImage} />
                                ) : null}
                            </View>
                        )}

                        {generatedOutfit.accessory && (
                            <View style={styles.outfitItem}>
                                <Text style={styles.itemLabel}>Accessory</Text>
                                {typeof generatedOutfit.accessory?.imageUrl === 'string' ? (
                                    <Image source={{ uri: generatedOutfit.accessory.imageUrl }} style={styles.itemImage} />
                                ) : null}
                            </View>
                        )}
                    </View>
                </View>
            )}
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flexGrow: 1,
        padding: 20,
        backgroundColor: COLORS.background,
        paddingTop: 50,
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        color: COLORS.primary,
        marginBottom: 20,
    },
    label: {
        fontSize: 16,
        fontWeight: '600',
        color: COLORS.text,
        marginBottom: 10,
    },
    chipContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        marginBottom: 20,
    },
    chip: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: COLORS.gray,
        marginRight: 10,
        marginBottom: 10,
        backgroundColor: COLORS.white,
    },
    chipSelected: {
        backgroundColor: COLORS.primary,
        borderColor: COLORS.primary,
    },
    chipText: {
        color: COLORS.text,
        fontSize: 14,
    },
    chipTextSelected: {
        color: COLORS.white,
        fontWeight: 'bold',
    },
    resultContainer: {
        marginTop: 30,
        padding: 15,
        backgroundColor: COLORS.white,
        borderRadius: 12,
        elevation: 3,
    },
    resultTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: COLORS.text,
        marginBottom: 15,
        textAlign: 'center',
    },
    outfitGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
    },
    outfitItem: {
        width: '48%',
        marginBottom: 15,
        alignItems: 'center',
    },
    itemLabel: {
        fontSize: 14,
        color: COLORS.textLight,
        marginBottom: 5,
    },
    itemImage: {
        width: '100%',
        height: 120,
        borderRadius: 8,
        resizeMode: 'cover',
    },
});
