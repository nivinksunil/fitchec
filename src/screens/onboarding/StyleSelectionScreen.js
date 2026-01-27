import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { FlatList, ImageBackground, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS } from '../../constants/theme';

const STYLES = [
    { id: '1', name: 'Minimal', image: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=500&q=80' },
    { id: '2', name: 'Streetwear', image: 'https://images.unsplash.com/photo-1552374196-1ab2a1c593e8?w=500&q=80' },
    { id: '3', name: 'Formal', image: 'https://images.unsplash.com/photo-1594938298603-c8148c47e356?w=500&q=80' },
    { id: '4', name: 'Casual', image: 'https://images.unsplash.com/photo-1552664730-d307ca884978?w=500&q=80' },
    { id: '5', name: 'Party', image: 'https://images.unsplash.com/photo-1566737236500-c8ac43014a67?w=500&q=80' },
    { id: '6', name: 'Ethnic', image: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=500&q=80' },
];

export default function StyleSelectionScreen({ navigation }) {
    const [selectedStyles, setSelectedStyles] = useState([]);

    const toggleStyle = (id) => {
        setSelectedStyles(prev => {
            if (prev.includes(id)) {
                return prev.filter(styleId => styleId !== id);
            } else {
                return [...prev, id];
            }
        });
    };

    const handleContinue = () => {
        navigation.navigate('PersonalPreferences', { styles: selectedStyles });
    };

    const renderItem = ({ item }) => {
        const isSelected = selectedStyles.includes(item.id);
        return (
            <TouchableOpacity
                style={styles.cardContainer}
                onPress={() => toggleStyle(item.id)}
                activeOpacity={0.8}
            >
                <ImageBackground
                    source={{ uri: item.image }}
                    style={styles.cardImage}
                    imageStyle={styles.cardImageRadius}
                >
                    <View style={[styles.overlay, isSelected && styles.selectedOverlay]}>
                        <Text style={styles.cardTitle}>{item.name}</Text>
                        {isSelected && (
                            <View style={styles.checkIcon}>
                                <Ionicons name="checkmark-circle" size={24} color={COLORS.primary} />
                            </View>
                        )}
                    </View>
                </ImageBackground>
            </TouchableOpacity>
        );
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <Ionicons name="arrow-back" size={24} color={COLORS.text} />
                </TouchableOpacity>
                <Text style={styles.title}>What's Your Style?</Text>
                <Text style={styles.subtitle}>
                    Select all styles that inspire you. This helps us curate your perfect wardrobe.
                </Text>
            </View>

            <FlatList
                data={STYLES}
                renderItem={renderItem}
                keyExtractor={item => item.id}
                numColumns={2}
                contentContainerStyle={styles.listContent}
                columnWrapperStyle={styles.columnWrapper}
                showsVerticalScrollIndicator={false}
            />

            <View style={styles.footer}>
                <TouchableOpacity
                    style={[styles.continueButton, selectedStyles.length === 0 && styles.disabledButton]}
                    onPress={handleContinue}
                    disabled={selectedStyles.length === 0}
                >
                    <Text style={styles.continueButtonText}>
                        Continue ({selectedStyles.length} selected)
                    </Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    header: {
        paddingHorizontal: 20,
        paddingTop: 10,
        paddingBottom: 20,
    },
    backButton: {
        marginBottom: 15,
    },
    title: {
        fontSize: 32,
        fontWeight: 'bold',
        color: COLORS.text,
        marginBottom: 10,
        fontFamily: 'serif',
    },
    subtitle: {
        fontSize: 14,
        color: COLORS.textLight,
        lineHeight: 20,
    },
    listContent: {
        paddingHorizontal: 15,
        paddingBottom: 100,
    },
    columnWrapper: {
        justifyContent: 'space-between',
    },
    cardContainer: {
        width: '48%',
        aspectRatio: 0.8,
        marginBottom: 15,
        borderRadius: 15,
        overflow: 'hidden',
    },
    cardImage: {
        flex: 1,
        justifyContent: 'flex-end',
    },
    cardImageRadius: {
        borderRadius: 15,
    },
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.2)',
        justifyContent: 'flex-end',
        padding: 15,
    },
    selectedOverlay: {
        backgroundColor: 'rgba(0,0,0,0.4)',
        borderWidth: 2,
        borderColor: COLORS.primary,
        borderRadius: 15,
    },
    cardTitle: {
        color: '#FFFFFF',
        fontSize: 18,
        fontWeight: 'bold',
        textShadowColor: 'rgba(0, 0, 0, 0.75)',
        textShadowOffset: { width: -1, height: 1 },
        textShadowRadius: 10,
    },
    checkIcon: {
        position: 'absolute',
        top: 10,
        right: 10,
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
    },
    footer: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        padding: 20,
        backgroundColor: COLORS.background,
        borderTopWidth: 1,
        borderTopColor: COLORS.border,
    },
    continueButton: {
        backgroundColor: '#666666', // Matching the grey button in screenshot
        paddingVertical: 18,
        borderRadius: 30,
        alignItems: 'center',
    },
    disabledButton: {
        opacity: 0.5,
    },
    continueButtonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '600',
    },
});
