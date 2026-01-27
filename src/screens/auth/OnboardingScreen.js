import { doc, updateDoc } from 'firebase/firestore';
import { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Button from '../../components/Button';
import { auth, db } from '../../config/firebase';
import { COLORS } from '../../constants/theme';

const STYLES = ['Casual', 'Streetwear', 'Formal', 'Ethnic', 'Minimalist', 'Bohemian'];
const BODY_TYPES = ['Slim', 'Athletic', 'Regular', 'Curvy', 'Plus Size'];

export default function OnboardingScreen({ navigation }) {
    const [selectedStyles, setSelectedStyles] = useState([]);
    const [selectedBodyType, setSelectedBodyType] = useState(null);
    const [loading, setLoading] = useState(false);

    const toggleStyle = (style) => {
        if (selectedStyles.includes(style)) {
            setSelectedStyles(selectedStyles.filter(s => s !== style));
        } else {
            setSelectedStyles([...selectedStyles, style]);
        }
    };

    const handleComplete = async () => {
        if (selectedStyles.length === 0 || !selectedBodyType) {
            Alert.alert('Incomplete', 'Please select at least one style and your body type.');
            return;
        }

        setLoading(true);
        try {
            const user = auth.currentUser;
            if (user) {
                await updateDoc(doc(db, "users", user.uid), {
                    preferences: {
                        styles: selectedStyles,
                        bodyType: selectedBodyType
                    },
                    onboardingCompleted: true
                });
                // Navigation handled by AppNavigator or parent
                // navigation.replace('Main'); 
            }
        } catch (error) {
            Alert.alert('Error', error.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <ScrollView contentContainerStyle={styles.container}>
            <Text style={styles.title}>Tell us about you</Text>
            <Text style={styles.subtitle}>Help us personalize your style feed.</Text>

            <Text style={styles.sectionTitle}>What styles do you like?</Text>
            <View style={styles.chipContainer}>
                {STYLES.map(style => (
                    <TouchableOpacity
                        key={style}
                        style={[styles.chip, selectedStyles.includes(style) && styles.chipSelected]}
                        onPress={() => toggleStyle(style)}
                    >
                        <Text style={[styles.chipText, selectedStyles.includes(style) && styles.chipTextSelected]}>
                            {style}
                        </Text>
                    </TouchableOpacity>
                ))}
            </View>

            <Text style={styles.sectionTitle}>What's your body type?</Text>
            <View style={styles.chipContainer}>
                {BODY_TYPES.map(type => (
                    <TouchableOpacity
                        key={type}
                        style={[styles.chip, selectedBodyType === type && styles.chipSelected]}
                        onPress={() => setSelectedBodyType(type)}
                    >
                        <Text style={[styles.chipText, selectedBodyType === type && styles.chipTextSelected]}>
                            {type}
                        </Text>
                    </TouchableOpacity>
                ))}
            </View>

            <View style={styles.footer}>
                <Button title="Complete Profile" onPress={handleComplete} loading={loading} />
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flexGrow: 1,
        padding: 20,
        backgroundColor: COLORS.background,
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        color: COLORS.primary,
        marginBottom: 10,
        marginTop: 40,
    },
    subtitle: {
        fontSize: 16,
        color: COLORS.textLight,
        marginBottom: 30,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: COLORS.text,
        marginBottom: 15,
        marginTop: 10,
    },
    chipContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        marginBottom: 20,
    },
    chip: {
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: COLORS.gray,
        marginRight: 10,
        marginBottom: 10,
        backgroundColor: COLORS.white,
    },
    chipSelected: {
        backgroundColor: COLORS.primary,
        borderColor: COLORS.primary,
    },
    chipText: {
        color: COLORS.text,
        fontSize: 14,
    },
    chipTextSelected: {
        color: COLORS.white,
        fontWeight: 'bold',
    },
    footer: {
        marginTop: 30,
    },
});
