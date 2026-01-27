import { Ionicons } from '@expo/vector-icons';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import CuratedCollectionCard from '../../components/CuratedCollectionCard';
import QuickActionButtons from '../../components/QuickActionButtons';
import TodaysPickCard from '../../components/TodaysPickCard';
import TrendingLooksSection from '../../components/TrendingLooksSection';
import { COLORS } from '../../constants/theme';

const CURATED_COLLECTIONS = [
    {
        id: '1',
        title: 'Date Night Essentials',
        outfitCount: 12,
        colors: ['#F4C2C2', '#FBE5E5']
    },
    {
        id: '2',
        title: 'Work from Home Chic',
        outfitCount: 8,
        colors: ['#D4C5F9', '#E8DCFF']
    },
    {
        id: '3',
        title: 'Weekend Casual',
        outfitCount: 15,
        colors: ['#C2E7F4', '#E5F7FB']
    },
];

export default function HomeScreen({ navigation }) {
    const handleTryAR = () => {
        navigation.navigate('TryOn');
    };

    const handleFavorite = () => {
        Alert.alert('Added to Favorites', 'This outfit has been saved to your favorites!');
    };

    const handleGeneratorPress = () => {
        navigation.navigate('Generator');
    };

    const handleTrendingPress = () => {
        navigation.navigate('Trending');
    };

    const handleTrendingSeeAll = () => {
        navigation.navigate('Trending');
    };

    const handleCollectionPress = () => {
        Alert.alert('Collection', 'Collection details coming soon!');
    };

    return (
        <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
            {/* Header */}
            <View style={styles.header}>
                <View>
                    <Text style={styles.logo}>FitCheck</Text>
                    <Text style={styles.date}>
                        {new Date().toLocaleDateString('en-US', {
                            weekday: 'long',
                            month: 'long',
                            day: 'numeric'
                        })}
                    </Text>
                </View>
                <TouchableOpacity>
                    <Ionicons name="heart-outline" size={24} color={COLORS.text} />
                </TouchableOpacity>
            </View>

            {/* Today's Pick Card */}
            <TodaysPickCard onTryAR={handleTryAR} onFavorite={handleFavorite} />

            {/* Quick Action Buttons */}
            <QuickActionButtons
                onGeneratorPress={handleGeneratorPress}
                onTrendingPress={handleTrendingPress}
            />

            {/* Trending Looks Section */}
            <TrendingLooksSection onSeeAll={handleTrendingSeeAll} />

            {/* Curated for You Section */}
            <View style={styles.curatedSection}>
                <Text style={styles.sectionTitle}>Curated for You</Text>
                {CURATED_COLLECTIONS.map((collection) => (
                    <CuratedCollectionCard
                        key={collection.id}
                        title={collection.title}
                        outfitCount={collection.outfitCount}
                        colors={collection.colors}
                        onPress={handleCollectionPress}
                    />
                ))}
            </View>

            {/* Bottom Spacing */}
            <View style={styles.bottomSpacing} />
        </ScrollView>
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
        alignItems: 'flex-start',
        paddingHorizontal: 20,
        paddingTop: 60,
        paddingBottom: 20,
    },
    logo: {
        fontSize: 28,
        fontWeight: 'bold',
        color: COLORS.text,
    },
    date: {
        fontSize: 12,
        color: COLORS.textLight,
        marginTop: 4,
    },
    curatedSection: {
        paddingHorizontal: 20,
        marginBottom: 20,
    },
    sectionTitle: {
        fontSize: 22,
        fontWeight: 'bold',
        color: COLORS.text,
        marginBottom: 15,
        fontFamily: 'serif',
    },
    bottomSpacing: {
        height: 20,
    },
});
