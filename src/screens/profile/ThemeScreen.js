import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { COLORS } from '../../constants/theme';

const THEMES = [
    { id: 'light', label: 'Light Mode', icon: 'sunny-outline' },
    { id: 'dark', label: 'Dark Mode', icon: 'moon-outline' },
    { id: 'system', label: 'System Default', icon: 'phone-portrait-outline' },
];

export default function ThemeScreen() {
    const [selectedTheme, setSelectedTheme] = useState('system');

    useEffect(() => {
        loadTheme();
    }, []);

    const loadTheme = async () => {
        try {
            const theme = await AsyncStorage.getItem('userTheme');
            if (theme) setSelectedTheme(theme);
        } catch (error) {
            console.error('Error loading theme:', error);
        }
    };

    const handleSelectTheme = async (themeId) => {
        setSelectedTheme(themeId);
        try {
            await AsyncStorage.setItem('userTheme', themeId);
            // In a real app, you would use a Context to update the theme globally
        } catch (error) {
            console.error('Error saving theme:', error);
        }
    };

    return (
        <View style={styles.container}>
            <Text style={styles.header}>Choose Appearance</Text>
            <View style={styles.options}>
                {THEMES.map((theme) => (
                    <TouchableOpacity
                        key={theme.id}
                        style={[
                            styles.option,
                            selectedTheme === theme.id && styles.selectedOption
                        ]}
                        onPress={() => handleSelectTheme(theme.id)}
                    >
                        <View style={styles.optionLeft}>
                            <Ionicons name={theme.icon} size={24} color={COLORS.text} />
                            <Text style={styles.optionLabel}>{theme.label}</Text>
                        </View>
                        {selectedTheme === theme.id && (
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
    optionLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    optionLabel: {
        fontSize: 16,
        color: COLORS.text,
    },
});
