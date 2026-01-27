import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { ImageBackground, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const OUTFIT_IMAGES = [
    {
        url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&q=80',
        title: 'Business Casual',
        description: 'A polished and professional look perfect for the office. Curated based on your style preferences.'
    },
    {
        url: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=800&q=80',
        title: 'Summer Elegance',
        description: 'Light and breezy outfit perfect for warm days. Style meets comfort in this curated selection.'
    },
    {
        url: 'https://images.unsplash.com/photo-1539008835657-9e8e9680c956?w=800&q=80',
        title: 'Evening Sophistication',
        description: 'A sophisticated look perfect for dinner or events. Elegantly curated for special occasions.'
    },
    {
        url: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=800&q=80',
        title: 'Street Style',
        description: 'Urban chic with an edge. A trendy outfit curated for your everyday adventures.'
    },
    {
        url: 'https://images.unsplash.com/photo-1445205170230-053b83016050?w=800&q=80',
        title: 'Autumn Warmth',
        description: 'Cozy elegance in rich earth tones. Perfect for those crisp fall days with effortless style.'
    }
];

export default function TodaysPickCard({ onTryAR, onFavorite }) {
    const [currentIndex, setCurrentIndex] = useState(0);

    useEffect(() => {
        const interval = setInterval(() => {
            setCurrentIndex((prevIndex) => (prevIndex + 1) % OUTFIT_IMAGES.length);
        }, 5000); // Change image every 5 seconds

        return () => clearInterval(interval);
    }, []);

    const currentOutfit = OUTFIT_IMAGES[currentIndex];

    return (
        <View style={styles.container}>
            <ImageBackground
                source={{ uri: currentOutfit.url }}
                style={styles.background}
                imageStyle={styles.imageStyle}
            >
                <View style={styles.overlay}>
                    <View style={styles.header}>
                        <View style={styles.badge}>
                            <Text style={styles.badgeText}>TODAY'S PICK</Text>
                        </View>
                        <TouchableOpacity style={styles.favoriteButton} onPress={onFavorite}>
                            <Ionicons name="heart-outline" size={24} color="#FFFFFF" />
                        </TouchableOpacity>
                    </View>

                    <View style={styles.content}>
                        <Text style={styles.title}>{currentOutfit.title}</Text>
                        <Text style={styles.description}>
                            {currentOutfit.description}
                        </Text>

                        <TouchableOpacity style={styles.arButton} onPress={onTryAR}>
                            <Ionicons name="camera" size={20} color="#000000" />
                            <Text style={styles.arButtonText}>Try with AR</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </ImageBackground>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        marginHorizontal: 20,
        marginBottom: 20,
        borderRadius: 20,
        overflow: 'hidden',
        elevation: 5,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
    },
    background: {
        width: '100%',
        height: 400,
    },
    imageStyle: {
        borderRadius: 20,
    },
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.3)',
        padding: 20,
        justifyContent: 'space-between',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    badge: {
        backgroundColor: 'rgba(255,255,255,0.9)',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 20,
    },
    badgeText: {
        fontSize: 10,
        fontWeight: '700',
        color: '#000000',
        letterSpacing: 1,
    },
    favoriteButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'rgba(255,255,255,0.2)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    content: {
        gap: 10,
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#FFFFFF',
        fontFamily: 'serif',
    },
    description: {
        fontSize: 14,
        color: '#FFFFFF',
        lineHeight: 20,
        opacity: 0.9,
    },
    arButton: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
        paddingVertical: 12,
        paddingHorizontal: 20,
        borderRadius: 25,
        alignSelf: 'flex-start',
        gap: 8,
        marginTop: 10,
    },
    arButtonText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#000000',
    },
});
