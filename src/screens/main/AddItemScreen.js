import { Ionicons } from '@expo/vector-icons';
import * as ImageManipulator from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';
import { useState } from 'react';
import { ActivityIndicator, Alert, Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Button from '../../components/Button';
import Input from '../../components/Input';
import { auth } from '../../config/firebase';
import { COLORS } from '../../constants/theme';
import { useWardrobe } from '../../context/WardrobeContext';
import { detectClothingCategory } from '../../services/aiService';
import { generateAndSave3DModel, saveWardrobeItem, uploadImageToCloudinary } from '../../services/wardrobeService';

export default function AddItemScreen({ navigation }) {
    const { addItemLocally } = useWardrobe();
    const [image, setImage] = useState(null);
    const [category, setCategory] = useState('');
    const [color, setColor] = useState('');
    const [brand, setBrand] = useState('');
    const [loading, setLoading] = useState(false);
    const [detecting, setDetecting] = useState(false);
    const [aiSuggestion, setAiSuggestion] = useState(null);
    const [uploadTask, setUploadTask] = useState(null);

    const processImage = async (uri) => {
        try {
            // Resize image to max 1080px width
            const manipResult = await ImageManipulator.manipulateAsync(
                uri,
                [{ resize: { width: 1080 } }],
                { compress: 0.7, format: ImageManipulator.SaveFormat.JPEG }
            );

            const finalUri = manipResult.uri;
            setImage(finalUri);

            // OPTIMISTIC UPLOAD START: Start uploading immediately!
            console.log('Starting optimistic upload...');
            const uploadPromise = uploadImageToCloudinary(finalUri)
                .then(url => {
                    console.log('Optimistic upload finished:', url);
                    return url;
                })
                .catch(err => {
                    console.error('Optimistic upload failed:', err);
                    return null; // Handle failure later
                });
            setUploadTask(uploadPromise);

            setDetecting(true);
            setAiSuggestion(null);

            const detection = await detectClothingCategory(finalUri);
            console.log('AI Detection result:', detection);

            if (detection.confidence !== 'low') {
                setAiSuggestion(detection);
                setCategory(detection.category || '');
                setColor(detection.color || '');
                setBrand(detection.brand && detection.brand !== 'Unknown' ? detection.brand : '');
            }
        } catch (error) {
            console.error('Processing error:', error);
            Alert.alert('Error', 'Failed to process image');
        } finally {
            setDetecting(false);
        }
    };

    const takePhoto = async () => {
        const permission = await ImagePicker.requestCameraPermissionsAsync();

        if (!permission.granted) {
            Alert.alert('Permission Required', 'Camera permission is needed to take photos.');
            return;
        }

        const result = await ImagePicker.launchCameraAsync({
            allowsEditing: true,
            aspect: [4, 3],
            quality: 0.5,
        });

        if (!result.canceled) {
            await processImage(result.assets[0].uri);
        }
    };

    const pickImage = async () => {
        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [4, 3],
            quality: 0.5,
        });

        if (!result.canceled) {
            await processImage(result.assets[0].uri);
        }
    };

    const handleAddItem = async () => {
        if (!image) {
            Alert.alert('Error', 'Please select an image');
            return;
        }
        if (!category) {
            Alert.alert('Error', 'Please enter a category (e.g., Shirt, Pants)');
            return;
        }

        setLoading(true);
        try {
            const user = auth.currentUser;
            if (user) {
                let imageUrl = null;

                if (uploadTask) {
                    console.log('Waiting for optimistic upload to complete...');
                    imageUrl = await uploadTask;
                }

                // Fallback if optimistic upload failed or wasn't started
                if (!imageUrl) {
                    console.log('Optimistic upload missing/failed, uploading now...');
                    imageUrl = await uploadImageToCloudinary(image);
                }

                console.log('Saving item with URL:', imageUrl);
                try {
                    const newItem = await saveWardrobeItem(user.uid, imageUrl, category, color, brand);
                    console.log('Item saved, adding locally...');

                    // Add to local context immediately
                    addItemLocally({ ...newItem, category, color, brand, createdAt: new Date() });
                    console.log('Item added locally.');

                    // Auto-generate 3D model in background (fire-and-forget)
                    console.log('[Auto-3D] Starting background 3D generation...');
                    generateAndSave3DModel(newItem.id, imageUrl).catch(err => {
                        console.warn('[Auto-3D] Background 3D generation failed:', err.message);
                    });

                    Alert.alert('Success', 'Item added to wardrobe!', [
                        { text: 'OK', onPress: () => navigation.goBack() }
                    ]);
                } catch (fsError) {
                    console.error("Save failed:", fsError);
                    throw fsError;
                }
            } else {
                Alert.alert('Error', 'User not logged in');
            }
        } catch (error) {
            Alert.alert('Error', 'Failed to upload item: ' + error.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <ScrollView contentContainerStyle={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <Ionicons name="arrow-back" size={24} color={COLORS.text} />
                </TouchableOpacity>
                <Text style={styles.title}>Add New Item</Text>
                <View style={styles.placeholder} />
            </View>

            {/* Image Display */}
            {image ? (
                <View style={styles.imageContainer}>
                    <Image source={{ uri: image }} style={styles.image} />
                    {detecting && (
                        <View style={styles.detectingOverlay}>
                            <ActivityIndicator size="large" color="#FFFFFF" />
                            <Text style={styles.detectingText}>Analyzing image...</Text>
                        </View>
                    )}
                    {aiSuggestion && (
                        <View style={styles.aiBadge}>
                            <Ionicons name="sparkles" size={12} color="#FFFFFF" />
                            <Text style={styles.aiBadgeText}>
                                AI: {aiSuggestion.style || ''} {aiSuggestion.pattern || ''}
                            </Text>
                        </View>
                    )}
                </View>
            ) : (
                <View style={styles.imagePlaceholder}>
                    <Ionicons name="image-outline" size={48} color={COLORS.textMuted} />
                    <Text style={styles.placeholderText}>No image selected</Text>
                </View>
            )}

            {/* Photo Buttons */}
            <View style={styles.photoButtons}>
                <TouchableOpacity onPress={takePhoto} style={styles.photoButton}>
                    <Ionicons name="camera" size={24} color={COLORS.white} />
                    <Text style={styles.photoButtonText}>Take Photo</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={pickImage} style={styles.photoButton}>
                    <Ionicons name="images" size={24} color={COLORS.white} />
                    <Text style={styles.photoButtonText}>Choose from Gallery</Text>
                </TouchableOpacity>
            </View>

            {/* Form Fields */}
            <Input
                label="Category"
                value={category}
                onChangeText={setCategory}
                placeholder="e.g. T-Shirt, Jeans, Sneakers"
            />

            <View style={styles.quickCategoriesContainer}>
                <Text style={styles.quickCategoriesLabel}>Quick Tags:</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.quickCategoriesContent}>
                    {['Tops', 'Bottoms', 'Dresses', 'Shoes', 'Accessories'].map((cat) => (
                        <TouchableOpacity
                            key={cat}
                            style={[
                                styles.quickCategoryChip,
                                category === cat && styles.quickCategoryChipActive
                            ]}
                            onPress={() => setCategory(cat)}
                        >
                            <Text style={[
                                styles.quickCategoryText,
                                category === cat && styles.quickCategoryTextActive
                            ]}>{cat}</Text>
                        </TouchableOpacity>
                    ))}
                </ScrollView>
            </View>
            <Input
                label="Color"
                value={color}
                onChangeText={setColor}
                placeholder="e.g. Blue, Black"
            />
            <Input
                label="Brand"
                value={brand}
                onChangeText={setBrand}
                placeholder="e.g. Nike, Zara (Optional)"
            />

            <Button
                title="Add to Wardrobe"
                onPress={handleAddItem}
                loading={loading}
                style={{ marginTop: 20 }}
            />
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flexGrow: 1,
        padding: 20,
        backgroundColor: COLORS.background,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
    },
    backButton: {
        padding: 8,
    },
    title: {
        fontSize: 20,
        fontWeight: 'bold',
        color: COLORS.text,
    },
    placeholder: {
        width: 40,
    },
    imageContainer: {
        alignItems: 'center',
        marginBottom: 20,
        position: 'relative',
    },
    image: {
        width: '100%',
        height: 300,
        borderRadius: 15,
    },
    detectingOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0,0,0,0.7)',
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 15,
    },
    detectingText: {
        color: '#FFFFFF',
        marginTop: 10,
        fontSize: 14,
    },
    aiBadge: {
        position: 'absolute',
        top: 15,
        right: 15,
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(139, 92, 246, 0.9)',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 20,
        gap: 5,
    },
    aiBadgeText: {
        color: '#FFFFFF',
        fontSize: 11,
        fontWeight: '600',
    },
    imagePlaceholder: {
        width: '100%',
        height: 300,
        backgroundColor: COLORS.surface,
        borderRadius: 15,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 20,
        borderWidth: 2,
        borderColor: COLORS.border,
        borderStyle: 'dashed',
    },
    placeholderText: {
        color: COLORS.textMuted,
        marginTop: 10,
        fontSize: 14,
    },
    photoButtons: {
        flexDirection: 'row',
        gap: 10,
        marginBottom: 25,
    },
    photoButton: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: COLORS.black,
        paddingVertical: 16,
        borderRadius: 12,
        gap: 8,
    },
    photoButtonText: {
        color: COLORS.white,
        fontSize: 14,
        fontWeight: '600',
    },
    quickCategoriesContainer: {
        marginBottom: 20,
    },
    quickCategoriesLabel: {
        fontSize: 14,
        fontWeight: '600',
        color: COLORS.text,
        marginBottom: 10,
    },
    quickCategoriesContent: {
        gap: 8,
        alignItems: 'center',
    },
    quickCategoryChip: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 15,
        backgroundColor: COLORS.surface,
        borderWidth: 1,
        borderColor: COLORS.border,
    },
    quickCategoryChipActive: {
        backgroundColor: COLORS.black,
        borderColor: COLORS.black,
    },
    quickCategoryText: {
        fontSize: 13,
        color: COLORS.textLight,
        fontWeight: '500',
    },
    quickCategoryTextActive: {
        color: COLORS.white,
    },
});
