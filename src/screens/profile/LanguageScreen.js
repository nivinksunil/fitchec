import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { COLORS } from '../../constants/theme';

const LANGUAGES = [
    { id: 'en', label: 'English', native: 'English' },
    { id: 'es', label: 'Spanish', native: 'Español' },
    { id: 'fr', label: 'French', native: 'Français' },
    { id: 'de', label: 'German', native: 'Deutsch' },
];

export default function LanguageScreen() {
    const [selectedLanguage, setSelectedLanguage] = useState('en');

    useEffect(() => {
        loadLanguage();
    }, []);

    const loadLanguage = async () => {
        try {
            const lang = await AsyncStorage.getItem('userLanguage');
            if (lang) setSelectedLanguage(lang);
        } catch (error) {
            console.error('Error loading language:', error);
        }
    };

    const handleSelectLanguage = async (langId) => {
        setSelectedLanguage(langId);
        try {
            await AsyncStorage.setItem('userLanguage', langId);
            // In a real app, you would use i18n to update the language globally
        } catch (error) {
            console.error('Error saving language:', error);
        }
    };

    return (
        <View style={styles.container}>
            <Text style={styles.header}>Select Language</Text>
            <View style={styles.options}>
                {LANGUAGES.map((lang) => (
                    <TouchableOpacity
                        key={lang.id}
                        style={[
                            styles.option,
                            selectedLanguage === lang.id && styles.selectedOption
                        ]}
                        onPress={() => handleSelectLanguage(lang.id)}
                    >
                        <View>
                            <Text style={styles.optionLabel}>{lang.label}</Text>
                            <Text style={styles.optionSubLabel}>{lang.native}</Text>
                        </View>
                        {selectedLanguage === lang.id && (
                            <Ionicons name="checkmark-circle" size={24} color={COLORS.black} />
                        )}
                    </TouchableOpacity>
                ))}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
        padding: 20,
    },
    header: {
        fontSize: 16,
        color: COLORS.textLight,
        marginBottom: 20,
    },
    options: {
        backgroundColor: COLORS.white,
        borderRadius: 12,
        overflow: 'hidden',
    },
    option: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 16,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,
    },
    selectedOption: {
        backgroundColor: '#f8f8f8',
    },
    optionLabel: {
        fontSize: 16,
        color: COLORS.text,
        fontWeight: '500',
    },
    optionSubLabel: {
        fontSize: 14,
        color: COLORS.textLight,
        marginTop: 2,
    },
});
