import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { COLORS } from '../../constants/theme';
import { useWardrobe } from '../../context/WardrobeContext';
import { getCurrentWeather } from '../../services/weatherService';

const OCCASIONS = [
    'Casual', 'Work', 'Party', 'Date', 'Gym', 'Travel', 'Wedding', 'Formal'
];

const WEATHER_TYPES = [
    { id: 'sunny', icon: 'sunny', label: 'Sunny' },
    { id: 'cloudy', icon: 'cloudy', label: 'Cloudy' },
    { id: 'rainy', icon: 'rainy', label: 'Rainy' },
    { id: 'cold', icon: 'snow', label: 'Cold' },
    { id: 'hot', icon: 'thermometer', label: 'Hot' },
];

export default function StyleInputScreen({ navigation }) {
    const { wardrobeItems } = useWardrobe();
    const [selectedOccasion, setSelectedOccasion] = useState(null);
    const [selectedWeather, setSelectedWeather] = useState(null);
    const [temperature, setTemperature] = useState(null);
    const [detectingWeather, setDetectingWeather] = useState(true);
    const [weatherDetectionFailed, setWeatherDetectionFailed] = useState(false);

    useEffect(() => {
        detectWeather();
    }, []);

    const detectWeather = async () => {
        const weatherData = await getCurrentWeather();
        if (weatherData) {
            setSelectedWeather(weatherData.type);
            setTemperature(weatherData.temperature);
            setWeatherDetectionFailed(false);
        } else {
            setWeatherDetectionFailed(true);
        }
        setDetectingWeather(false);
    };

    const handleGenerate = () => {
        if (selectedOccasion && selectedWeather) {
            // Check if wardrobe has items
            if (!wardrobeItems || wardrobeItems.length === 0) {
                Alert.alert(
                    'Wardrobe Empty',
                    'You need to add some items to your wardrobe first! Go to the Wardrobe tab and add your clothing items.',
                    [
                        { text: 'Cancel', style: 'cancel' },
                        {
                            text: 'Go to Wardrobe',
                            onPress: () => navigation.navigate('Wardrobe')
                        }
                    ]
                );
                return;
            }

            navigation.navigate('OutfitRecommendation', {
                occasion: selectedOccasion,
                weather: selectedWeather
            });
        }
    };

    return (
        <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()}>
                    <Ionicons name="arrow-back" size={24} color={COLORS.text} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Details</Text>
                <View style={{ width: 24 }} />
            </View>

            <View style={styles.section}>
                <View style={styles.sectionHeaderRow}>
                    <Text style={styles.sectionTitle}>What's the weather?</Text>
                    {detectingWeather ? (
                        <View style={styles.detectingContainer}>
                            <ActivityIndicator size="small" color={COLORS.textLight} />
                            <Text style={styles.detectingText}>Auto-detecting...</Text>
                        </View>
                    ) : weatherDetectionFailed ? (
                        <TouchableOpacity
                            style={styles.retryContainer}
                            onPress={detectWeather}
                        >
                            <Ionicons name="refresh" size={16} color={COLORS.textLight} />
                            <Text style={styles.retryText}>Retry</Text>
                        </TouchableOpacity>
                    ) : temperature !== null && (
                        <View style={styles.temperatureContainer}>
                            <Ionicons name="thermometer-outline" size={16} color={COLORS.textLight} />
                            <Text style={styles.temperatureText}>{temperature}°C</Text>
                        </View>
                    )}
                </View>
                {weatherDetectionFailed && (
                    <View style={styles.warningBanner}>
                        <Ionicons name="warning-outline" size={16} color="#F57C00" />
                        <Text style={styles.warningText}>
                            Couldn't detect weather. Enable location services in device settings or select manually.
                        </Text>
                    </View>
                )}
                <View style={styles.weatherGrid}>
                    {WEATHER_TYPES.map((type) => (
                        <TouchableOpacity
                            key={type.id}
                            style={[
                                styles.weatherCard,
                                selectedWeather === type.id && styles.selectedCard
                            ]}
                            onPress={() => setSelectedWeather(type.id)}
                        >
                            <Ionicons
                                name={type.icon}
                                size={32}
                                color={selectedWeather === type.id ? COLORS.white : COLORS.text}
                            />
                            <Text style={[
                                styles.cardLabel,
                                selectedWeather === type.id && styles.selectedText
                            ]}>{type.label}</Text>
                        </TouchableOpacity>
                    ))}
                </View>
            </View>

            <View style={styles.section}>
                <Text style={styles.sectionTitle}>What's the occasion?</Text>
                <View style={styles.chipsContainer}>
                    {OCCASIONS.map((occasion) => (
                        <TouchableOpacity
                            key={occasion}
                            style={[
                                styles.chip,
                                selectedOccasion === occasion && styles.selectedChip
                            ]}
                            onPress={() => setSelectedOccasion(occasion)}
                        >
                            <Text style={[
                                styles.chipText,
                                selectedOccasion === occasion && styles.selectedText
                            ]}>{occasion}</Text>
                        </TouchableOpacity>
                    ))}
                </View>
            </View>

            <View style={styles.footer}>
                <TouchableOpacity
                    style={[
                        styles.generateButton,
                        (!selectedOccasion || !selectedWeather) && styles.disabledButton
                    ]}
                    onPress={handleGenerate}
                    disabled={!selectedOccasion || !selectedWeather}
                >
                    <Text style={styles.generateButtonText}>Generate Outfit</Text>
                </TouchableOpacity>
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    contentContainer: {
        padding: 20,
        paddingTop: 60,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 30,
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: COLORS.text,
    },
    section: {
        marginBottom: 30,
    },
    sectionTitle: {
        fontSize: 22,
        fontWeight: 'bold',
        color: COLORS.text,
    },
    sectionHeaderRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
    },
    detectingContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    detectingText: {
        fontSize: 12,
        color: COLORS.textLight,
    },
    temperatureContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        backgroundColor: COLORS.surface,
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 20,
    },
    temperatureText: {
        fontSize: 14,
        fontWeight: '600',
        color: COLORS.text,
    },
    retryContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        backgroundColor: COLORS.surface,
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 20,
    },
    retryText: {
        fontSize: 12,
        color: COLORS.textLight,
    },
    warningBanner: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        backgroundColor: '#FFF3E0',
        padding: 12,
        borderRadius: 10,
        marginTop: 12,
        marginBottom: 8,
    },
    warningText: {
        flex: 1,
        fontSize: 12,
        color: '#F57C00',
        lineHeight: 16,
    },
    weatherGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 15,
    },
    weatherCard: {
        width: '30%',
        aspectRatio: 1,
        backgroundColor: COLORS.surface,
        borderRadius: 15,
        justifyContent: 'center',
        alignItems: 'center',
        gap: 5,
    },
    selectedCard: {
        backgroundColor: COLORS.black,
    },
    cardLabel: {
        fontSize: 14,
        fontWeight: '600',
        color: COLORS.text,
    },
    chipsContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 10,
    },
    chip: {
        paddingVertical: 10,
        paddingHorizontal: 20,
        borderRadius: 25,
        backgroundColor: COLORS.surface,
        borderWidth: 1,
        borderColor: 'transparent',
    },
    selectedChip: {
        backgroundColor: COLORS.black,
    },
    chipText: {
        fontSize: 16,
        color: COLORS.text,
        fontWeight: '500',
    },
    selectedText: {
        color: COLORS.white,
    },
    footer: {
        marginTop: 20,
    },
    generateButton: {
        backgroundColor: COLORS.black,
        padding: 18,
        borderRadius: 15,
        alignItems: 'center',
    },
    disabledButton: {
        backgroundColor: COLORS.border,
    },
    generateButtonText: {
        color: COLORS.white,
        fontSize: 18,
        fontWeight: 'bold',
    },
});
