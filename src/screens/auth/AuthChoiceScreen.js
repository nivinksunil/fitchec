import { LinearGradient } from 'expo-linear-gradient';
import { ImageBackground, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function AuthChoiceScreen({ navigation }) {
    return (
        <View style={styles.container}>
            <ImageBackground
                source={require('../../../assets/images/welcome-bg.png')}
                style={styles.background}
                resizeMode="cover"
            >
                <LinearGradient
                    colors={['rgba(0,0,0,0.3)', 'rgba(0,0,0,0.7)', '#000000']}
                    style={styles.gradient}
                >
                    <View style={styles.content}>
                        <View style={styles.header}>
                            <Text style={styles.title}>FITCHECK</Text>
                            <Text style={styles.subtitle}>AI FASHION STYLIST</Text>
                        </View>

                        <View style={styles.footer}>
                            <Text style={styles.mainText}>Welcome to FitCheck</Text>

                            <Text style={styles.description}>
                                Choose an option to continue
                            </Text>

                            <TouchableOpacity
                                style={styles.primaryButton}
                                onPress={() => navigation.navigate('Signup')}
                            >
                                <Text style={styles.primaryButtonText}>Sign Up</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={styles.secondaryButton}
                                onPress={() => navigation.navigate('Login')}
                            >
                                <Text style={styles.secondaryButtonText}>Login</Text>
                            </TouchableOpacity>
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
        justifyContent: 'flex-end',
    },
    content: {
        flex: 1,
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        paddingBottom: 50,
        paddingTop: 100,
    },
    header: {
        alignItems: 'center',
    },
    title: {
        fontSize: 36,
        fontWeight: 'bold',
        color: '#FFFFFF',
        letterSpacing: 4,
        marginBottom: 10,
    },
    subtitle: {
        fontSize: 12,
        color: '#CCCCCC',
        letterSpacing: 3,
        textTransform: 'uppercase',
    },
    footer: {
        width: '100%',
    },
    mainText: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#FFFFFF',
        textAlign: 'center',
        fontFamily: 'serif',
        marginBottom: 10,
    },
    description: {
        fontSize: 14,
        color: '#CCCCCC',
        textAlign: 'center',
        marginBottom: 40,
    },
    primaryButton: {
        backgroundColor: '#000000',
        paddingVertical: 18,
        borderRadius: 30,
        alignItems: 'center',
        marginBottom: 15,
        borderWidth: 1,
        borderColor: '#333',
    },
    primaryButtonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '600',
    },
    secondaryButton: {
        backgroundColor: 'transparent',
        paddingVertical: 18,
        borderRadius: 30,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#FFFFFF',
    },
    secondaryButtonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '600',
    },
});
