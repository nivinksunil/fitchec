import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Alert, Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Button from '../../components/Button';
import { auth } from '../../config/firebase';
import { COLORS } from '../../constants/theme';
import { useWardrobe } from '../../context/WardrobeContext';
import { generate3DModel } from '../../services/meshyService';
import { deleteWardrobeItem } from '../../services/wardrobeService';


export default function ItemDetailsScreen({ route, navigation }) {
    const { item } = route.params;
    const { removeItemLocally } = useWardrobe();

    const [loading, setLoading] = useState(false);

    const handleGenerate3D = async () => {
        if (item.model3dUrl) {
            navigation.navigate('TryOn', { modelUrl: item.model3dUrl });
            return;
        }

        setLoading(true);
        Alert.alert("Meshy 3D", "Generating 3D model... This may take up to a minute.");
        try {
            const modelUrl = await generate3DModel(item.imageUrl);
            setLoading(false);
            navigation.navigate('TryOn', { modelUrl });
        } catch (error) {
            setLoading(false);
            Alert.alert("Error", "Failed to generate 3D model: " + error.message);
        }
    };

    const handleEdit = () => {
        Alert.alert('Edit Item', 'Edit functionality coming soon!');
    };

    const handleDelete = () => {
        Alert.alert(
            'Delete Item',
            'Are you sure you want to delete this item from your wardrobe?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            const user = auth.currentUser;
                            if (user) {
                                await deleteWardrobeItem(user.uid, item.id);
                                removeItemLocally(item.id);

                                Alert.alert('Deleted', 'Item removed from wardrobe', [
                                    { text: 'OK', onPress: () => navigation.goBack() }
                                ]);
                            } else {
                                Alert.alert('Error', 'User not logged in');
                            }
                        } catch (error) {
                            Alert.alert('Error', 'Failed to delete item: ' + error.message);
                        }
                    }
                }
            ]
        );
    };

    const handleAddToOutfit = () => {
        Alert.alert('Add to Outfit', 'Outfit creation feature coming soon!');
    };

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                {navigation.canGoBack() && (
                    <TouchableOpacity onPress={() => navigation.goBack()} style={styles.headerButton}>
                        <Ionicons name="arrow-back" size={24} color={COLORS.text} />
                    </TouchableOpacity>
                )}
                <TouchableOpacity onPress={handleEdit} style={styles.headerButton}>
                    <Ionicons name="create-outline" size={24} color={COLORS.text} />
                </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
                {/* Image */}
                <Image source={{ uri: item.imageUrl }} style={styles.image} />

                {/* Details */}
                <View style={styles.details}>
                    <Text style={styles.category}>{item.category}</Text>

                    {item.color && (
                        <View style={styles.infoRow}>
                            <Ionicons name="color-palette-outline" size={20} color={COLORS.textLight} />
                            <Text style={styles.infoText}>{item.color}</Text>
                        </View>
                    )}

                    {item.brand && (
                        <View style={styles.infoRow}>
                            <Ionicons name="pricetag-outline" size={20} color={COLORS.textLight} />
                            <Text style={styles.infoText}>{item.brand}</Text>
                        </View>
                    )}

                    <View style={styles.infoRow}>
                        <Ionicons name="calendar-outline" size={20} color={COLORS.textLight} />
                        <Text style={styles.infoText}>
                            Added {item.createdAt?.toDate ? new Date(item.createdAt.toDate()).toLocaleDateString() : 'Recently'}
                        </Text>
                    </View>

                    {/* Action Buttons */}
                    <View style={styles.actions}>
                        <TouchableOpacity style={styles.primaryButton} onPress={handleAddToOutfit}>
                            <Ionicons name="shirt-outline" size={20} color="#FFFFFF" />
                            <Text style={styles.primaryButtonText}>Add to Outfit</Text>
                        </TouchableOpacity>

                        <Button
                            title={loading ? "Generating 3D..." : "View in 3D (AR)"}
                            onPress={handleGenerate3D}
                            loading={loading}
                            style={{ backgroundColor: COLORS.secondary, marginTop: 10 }}
                        // If secondary is light, we might need dark text, but assuming secondary is visible
                        />

                        <TouchableOpacity style={styles.deleteButton} onPress={handleDelete}>
                            <Ionicons name="trash-outline" size={20} color={COLORS.error} />
                            <Text style={styles.deleteButtonText}>Delete Item</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </ScrollView>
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
        backgroundColor: COLORS.background,
    },
    headerButton: {
        padding: 8,
    },
    image: {
        width: '100%',
        height: 500,
        resizeMode: 'cover',
    },
    details: {
        padding: 20,
    },
    category: {
        fontSize: 28,
        fontWeight: 'bold',
        color: COLORS.text,
        marginBottom: 20,
    },
    infoRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 15,
        gap: 10,
    },
    infoText: {
        fontSize: 16,
        color: COLORS.textLight,
    },
    actions: {
        marginTop: 30,
        gap: 15,
    },
    primaryButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: COLORS.black,
        paddingVertical: 16,
        borderRadius: 12,
        gap: 10,
    },
    primaryButtonText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#FFFFFF',
    },
    deleteButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'transparent',
        paddingVertical: 16,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: COLORS.error,
        gap: 10,
    },
    deleteButtonText: {
        fontSize: 16,
        fontWeight: '600',
        color: COLORS.error,
    },
});
