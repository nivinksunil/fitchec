import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { COLORS } from '../../constants/theme';

export default function StyleEntryScreen({ navigation }) {
    return (
        <View style={styles.container}>
            <View style={styles.content}>
                <View style={styles.iconContainer}>
                    <Ionicons name="sparkles" size={60} color={COLORS.white} />
                </View>

                <Text style={styles.title}>FitCheck Stylist</Text>
                <Text style={styles.subtitle}>
                    Let AI create the perfect outfit from your wardrobe based on today's weather and your occasion.
                </Text>

                <TouchableOpacity
                    style={styles.mainButton}
                    onPress={() => navigation.navigate('StyleInput')}
                >
                    <Text style={styles.mainButtonText}>Style Me</Text>
                    <Ionicons name="arrow-forward" size={24} color={COLORS.white} />
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.secondaryButton}
                    onPress={() => navigation.navigate('SavedOutfits')}
                >
                    <Text style={styles.secondaryButtonText}>View Saved Outfits</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
        justifyContent: 'center',
        padding: 20,
    },
    content: {
        alignItems: 'center',
        gap: 20,
    },
    iconContainer: {
        width: 120,
        height: 120,
        borderRadius: 60,
        backgroundColor: COLORS.black,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 20,
    },
    title: {
        fontSize: 32,
        fontWeight: 'bold',
        color: COLORS.text,
        textAlign: 'center',
    },
    subtitle: {
        fontSize: 16,
        color: COLORS.textLight,
        textAlign: 'center',
        marginBottom: 40,
        lineHeight: 24,
    },
    mainButton: {
        backgroundColor: COLORS.black,
        paddingVertical: 18,
        paddingHorizontal: 40,
        borderRadius: 30,
        width: '100%',
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 10,
    },
    mainButtonText: {
        color: COLORS.white,
        fontSize: 18,
        fontWeight: 'bold',
    },
    secondaryButton: {
        paddingVertical: 15,
    },
    secondaryButtonText: {
        color: COLORS.text,
        fontSize: 16,
        fontWeight: '600',
    },
});
