import { Ionicons } from '@expo/vector-icons';
import { FlatList, ImageBackground, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { COLORS } from '../constants/theme';

const TRENDING_LOOKS = [
    {
        id: '1',
        title: 'Street Chic',
        subtitle: 'Perfect for coffee dates',
        likes: 2845,
        image: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=500&q=80'
    },
    {
        id: '2',
        title: 'Power Dressing',
        subtitle: 'Business casual',
        likes: 3341,
        image: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=500&q=80'
    },
    {
        id: '3',
        title: 'Weekend Vibes',
        subtitle: 'Effortless style',
        likes: 1923,
        image: 'https://images.unsplash.com/photo-1552664730-d307ca884978?w=500&q=80'
    },
];

export default function TrendingLooksSection({ onSeeAll }) {
    const renderItem = ({ item }) => (
        <TouchableOpacity style={styles.card}>
            <ImageBackground
                source={{ uri: item.image }}
                style={styles.cardImage}
                imageStyle={styles.cardImageStyle}
            >
                <View style={styles.cardOverlay}>
                    <Text style={styles.cardTitle}>{item.title}</Text>
                </View>
            </ImageBackground>
            <View style={styles.cardFooter}>
                <Text style={styles.cardSubtitle}>{item.subtitle}</Text>
                <View style={styles.likesContainer}>
                    <Ionicons name="heart" size={12} color={COLORS.primary} />
                    <Text style={styles.likesText}>{item.likes.toLocaleString()}</Text>
                </View>
            </View>
        </TouchableOpacity>
    );

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.sectionTitle}>Trending Looks</Text>
                <TouchableOpacity onPress={onSeeAll}>
                    <Text style={styles.seeAllText}>See all →</Text>
                </TouchableOpacity>
            </View>

            <FlatList
                data={TRENDING_LOOKS}
                renderItem={renderItem}
                keyExtractor={item => item.id}
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.listContent}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        marginBottom: 25,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        marginBottom: 15,
    },
    sectionTitle: {
        fontSize: 22,
        fontWeight: 'bold',
        color: COLORS.text,
        fontFamily: 'serif',
    },
    seeAllText: {
        fontSize: 14,
        color: COLORS.primary,
        fontWeight: '500',
    },
    listContent: {
        paddingHorizontal: 20,
        gap: 15,
    },
    card: {
        width: 160,
    },
    cardImage: {
        width: 160,
        height: 220,
        marginBottom: 8,
    },
    cardImageStyle: {
        borderRadius: 15,
    },
    cardOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.2)',
        justifyContent: 'flex-end',
        padding: 12,
        borderRadius: 15,
    },
    cardTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#FFFFFF',
    },
    cardFooter: {
        gap: 4,
    },
    cardSubtitle: {
        fontSize: 12,
        color: COLORS.textLight,
    },
    likesContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    likesText: {
        fontSize: 11,
        color: COLORS.textMuted,
    },
});
