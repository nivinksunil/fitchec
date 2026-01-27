import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { COLORS } from '../constants/theme';

export default function QuickActionButtons({ onGeneratorPress, onTrendingPress }) {
    return (
        <View style={styles.container}>
            <TouchableOpacity style={styles.button} onPress={onGeneratorPress}>
                <View style={styles.iconContainer}>
                    <Ionicons name="sparkles" size={24} color="#FFFFFF" />
                </View>
                <View>
                    <Text style={styles.buttonTitle}>AI</Text>
                    <Text style={styles.buttonTitle}>GENERATOR</Text>
                    <Text style={styles.buttonSubtitle}>Create outfits</Text>
                </View>
            </TouchableOpacity>

            <TouchableOpacity style={styles.button} onPress={onTrendingPress}>
                <View style={styles.iconContainer}>
                    <Ionicons name="trending-up" size={24} color="#FFFFFF" />
                </View>
                <View>
                    <Text style={styles.buttonTitle}>TRENDING</Text>
                    <Text style={styles.buttonSubtitle}>What's hot</Text>
                </View>
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        paddingHorizontal: 20,
        gap: 15,
        marginBottom: 25,
    },
    button: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F5F5F5',
        padding: 20,
        borderRadius: 15,
        gap: 15,
    },
    iconContainer: {
        width: 50,
        height: 50,
        borderRadius: 25,
        backgroundColor: '#000000',
        justifyContent: 'center',
        alignItems: 'center',
    },
    buttonTitle: {
        fontSize: 11,
        fontWeight: '700',
        color: '#000000',
        letterSpacing: 0.5,
    },
    buttonSubtitle: {
        fontSize: 10,
        color: COLORS.textMuted,
        marginTop: 2,
    },
});
