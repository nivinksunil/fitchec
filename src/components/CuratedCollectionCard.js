import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, Text, TouchableOpacity } from 'react-native';

export default function CuratedCollectionCard({ title, outfitCount, colors, onPress }) {
    return (
        <TouchableOpacity style={styles.container} onPress={onPress} activeOpacity={0.8}>
            <LinearGradient
                colors={colors}
                style={styles.gradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
            >
                <Text style={styles.title}>{title}</Text>
                <Text style={styles.count}>{outfitCount} outfits curated</Text>
                <Text style={styles.exploreText}>Explore collection →</Text>
            </LinearGradient>
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    container: {
        marginBottom: 15,
        borderRadius: 20,
        overflow: 'hidden',
        elevation: 3,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 3.84,
    },
    gradient: {
        padding: 20,
        minHeight: 120,
        justifyContent: 'space-between',
    },
    title: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#000000',
        marginBottom: 8,
    },
    count: {
        fontSize: 13,
        color: '#000000',
        opacity: 0.7,
        marginBottom: 12,
    },
    exploreText: {
        fontSize: 13,
        fontWeight: '600',
        color: '#000000',
    },
});
