import { LinearGradient } from 'expo-linear-gradient';
import { useEffect } from 'react';
import { ImageBackground, StyleSheet, Text, View } from 'react-native';

export default function WelcomeScreen({ navigation }) {
    useEffect(() => {
        const timer = setTimeout(() => {
            navigation.replace('Login');
        }, 2000); // Auto-navigate after 2 seconds

        return () => clearTimeout(timer);
    }, [navigation]);

    return (
        <View style={styles.container}>
            <ImageBackground
                source={require('../../../assets/images/welcome-bg.png')}
                style={styles.background}
                resizeMode="cover"
            >
                <LinearGradient
                    colors={['rgba(0,0,0,0.1)', 'rgba(0,0,0,0.6)', '#000000']}
                    style={styles.gradient}
                >
                    <View style={styles.content}>
                        <View style={styles.centerContent}>
                            <Text style={styles.title}>FITCHECK</Text>
                            <Text style={styles.subtitle}>AI FASHION STYLIST</Text>
                            <Text style={styles.tagline}>Your Personal AI Fashion Stylist</Text>
                        </View>
                    </View>
                </LinearGradient>
            </ImageBackground>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#000',
    },
    background: {
        flex: 1,
        width: '100%',
        height: '100%',
    },
    gradient: {
        flex: 1,
    },
    content: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 20,
    },
    centerContent: {
        alignItems: 'center',
    },
    title: {
        fontSize: 48,
        fontWeight: 'bold',
        color: '#FFFFFF',
        letterSpacing: 6,
        marginBottom: 15,
    },
    subtitle: {
        fontSize: 14,
        color: '#CCCCCC',
        letterSpacing: 4,
        textTransform: 'uppercase',
        marginBottom: 30,
    },
    tagline: {
        fontSize: 18,
        color: '#FFFFFF',
        textAlign: 'center',
        fontFamily: 'serif',
        opacity: 0.9,
    },
});
