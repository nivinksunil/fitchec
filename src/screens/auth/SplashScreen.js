import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { COLORS } from '../../constants/theme';

export default function SplashScreen({ navigation }) {
    useEffect(() => {
        // Navigate to login after 2 seconds
        const timer = setTimeout(() => {
            navigation.replace('Login');
        }, 1000);

        return () => clearTimeout(timer);
    }, [navigation]);

    return (
        <View style={styles.container}>
            <View style={styles.content}>
                <Text style={styles.logo}>FITCHECK</Text>
                <Text style={styles.subtitle}>AI FASHION STYLIST</Text>

                <View style={styles.taglineContainer}>
                    <Text style={styles.tagline}>Your Personal AI</Text>
                    <Text style={styles.tagline}>Fashion Stylist</Text>
                    <Text style={styles.description}>
                        Discover curated outfits, build your digital wardrobe,
                        and get personalized styling advice powered by AI
                    </Text>
                </View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#2C2C2C',
        justifyContent: 'center',
        alignItems: 'center',
    },
    content: {
        alignItems: 'center',
        paddingHorizontal: 40,
    },
    logo: {
        fontSize: 48,
        fontWeight: '300',
        letterSpacing: 8,
        color: COLORS.white,
        marginBottom: 8,
    },
    subtitle: {
        fontSize: 12,
        letterSpacing: 3,
        color: COLORS.white,
        opacity: 0.8,
        marginBottom: 80,
    },
    taglineContainer: {
        alignItems: 'center',
    },
    tagline: {
        fontSize: 28,
        fontWeight: 'bold',
        color: COLORS.white,
        textAlign: 'center',
    },
    description: {
        fontSize: 14,
        color: COLORS.white,
        opacity: 0.7,
        textAlign: 'center',
        marginTop: 20,
        lineHeight: 22,
    },
});
