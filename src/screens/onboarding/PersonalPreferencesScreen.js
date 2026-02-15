import { Ionicons } from '@expo/vector-icons';
import Slider from '@react-native-community/slider';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { auth } from '../../config/firebase';
import { COLORS } from '../../constants/theme';
import { updateUserProfile } from '../../services/authService';

const BODY_TYPES = ['Petite', 'Average', 'Tall', 'Plus Size', 'Athletic'];
const TOP_SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
const BOTTOM_SIZES = ['26', '28', '30', '32', '34', '36', '38', '40'];

export default function PersonalPreferencesScreen({ navigation, route }) {
    const [selectedBodyType, setSelectedBodyType] = useState('');
    const [height, setHeight] = useState(170);
    const [budget, setBudget] = useState(1000);
    const [topSize, setTopSize] = useState('M');
    const [bottomSize, setBottomSize] = useState('30');

    const handleComplete = async () => {
        try {
            const user = auth.currentUser;
            if (user) {
                await updateUserProfile(user.uid, {
                    bodyType: selectedBodyType,
                    height,
                    budget,
                    topSize,
                    bottomSize,
                    onboardingCompleted: true,
                    preferencesCompletedAt: new Date().toISOString(),
                });
            }
            // Navigation handled by onAuthStateChanged in AppNavigator
        } catch (error) {
            console.error("Error saving preferences:", error);
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => auth.signOut()} style={styles.backButton}>
                    <Ionicons name="log-out-outline" size={24} color={COLORS.text} />
                    <Text style={{ marginLeft: 5, color: COLORS.text }}>Logout</Text>
                </TouchableOpacity>
                <Text style={styles.title}>Personal Preferences</Text>
                <Text style={styles.subtitle}>
                    Help us personalize your styling recommendations
                </Text>
            </View>

            <ScrollView
                style={styles.scrollView}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                {/* Body Type */}
                <View style={styles.section}>
                    <Text style={styles.sectionLabel}>BODY TYPE</Text>
                    <View style={styles.optionsGrid}>
                        {BODY_TYPES.map((type) => (
                            <TouchableOpacity
                                key={type}
                                style={[
                                    styles.optionButton,
                                    selectedBodyType === type && styles.optionButtonSelected
                                ]}
                                onPress={() => setSelectedBodyType(type)}
                            >
                                <Text style={[
                                    styles.optionText,
                                    selectedBodyType === type && styles.optionTextSelected
                                ]}>{type}</Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>

                {/* Height */}
                <View style={styles.section}>
                    <Text style={styles.sectionLabel}>HEIGHT</Text>
                    <View style={styles.heightDisplay}>
                        <Text style={styles.heightValue}>{height} cm</Text>
                        <Text style={styles.heightValueAlt}>{(height / 30.48).toFixed(1)} ft</Text>
                    </View>
                    <Slider
                        style={styles.slider}
                        minimumValue={140}
                        maximumValue={210}
                        step={1}
                        value={height}
                        onValueChange={setHeight}
                        minimumTrackTintColor={COLORS.primary}
                        maximumTrackTintColor={COLORS.border}
                        thumbTintColor={COLORS.primary}
                    />
                    <View style={styles.sliderLabels}>
                        <Text style={styles.sliderLabel}>140 cm</Text>
                        <Text style={styles.sliderLabel}>210 cm</Text>
                    </View>
                </View>

                {/* Monthly Fashion Budget */}
                <View style={styles.section}>
                    <Text style={styles.sectionLabel}>MONTHLY FASHION BUDGET</Text>
                    <Text style={styles.budgetValue}>${budget}</Text>
                    <Slider
                        style={styles.slider}
                        minimumValue={100}
                        maximumValue={5000}
                        step={50}
                        value={budget}
                        onValueChange={setBudget}
                        minimumTrackTintColor={COLORS.primary}
                        maximumTrackTintColor={COLORS.border}
                        thumbTintColor={COLORS.primary}
                    />
                </View>

                {/* Clothing Size */}
                <View style={styles.section}>
                    <Text style={styles.sectionLabel}>CLOTHING SIZE</Text>
                    <View style={styles.sizeRow}>
                        <View style={styles.sizeColumn}>
                            <Text style={styles.sizeLabel}>Top</Text>
                            <View style={styles.sizeOptionsRow}>
                                {TOP_SIZES.map((size) => (
                                    <TouchableOpacity
                                        key={size}
                                        style={[
                                            styles.sizeButton,
                                            topSize === size && styles.sizeButtonSelected
                                        ]}
                                        onPress={() => setTopSize(size)}
                                    >
                                        <Text style={[
                                            styles.sizeText,
                                            topSize === size && styles.sizeTextSelected
                                        ]}>{size}</Text>
                                    </TouchableOpacity>
                                ))}
                            </View>
                        </View>
                    </View>
                    <View style={styles.sizeRow}>
                        <View style={styles.sizeColumn}>
                            <Text style={styles.sizeLabel}>Bottom</Text>
                            <View style={styles.sizeOptionsRow}>
                                {BOTTOM_SIZES.map((size) => (
                                    <TouchableOpacity
                                        key={size}
                                        style={[
                                            styles.sizeButton,
                                            bottomSize === size && styles.sizeButtonSelected
                                        ]}
                                        onPress={() => setBottomSize(size)}
                                    >
                                        <Text style={[
                                            styles.sizeText,
                                            bottomSize === size && styles.sizeTextSelected
                                        ]}>{size}</Text>
                                    </TouchableOpacity>
                                ))}
                            </View>
                        </View>
                    </View>
                </View>
            </ScrollView>

            <View style={styles.footer}>
                <TouchableOpacity
                    style={[styles.completeButton, !selectedBodyType && styles.disabledButton]}
                    onPress={handleComplete}
                    disabled={!selectedBodyType}
                >
                    <Text style={styles.completeButtonText}>Complete Setup</Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    header: {
        paddingHorizontal: 20,
        paddingTop: 10,
        paddingBottom: 20,
    },
    backButton: {
        marginBottom: 15,
        flexDirection: 'row',
        alignItems: 'center',
    },
    title: {
        fontSize: 32,
        fontWeight: 'bold',
        color: COLORS.text,
        marginBottom: 10,
        fontFamily: 'serif',
    },
    subtitle: {
        fontSize: 14,
        color: COLORS.textLight,
        lineHeight: 20,
    },
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        paddingHorizontal: 20,
        paddingBottom: 100,
    },
    section: {
        marginBottom: 30,
    },
    sectionLabel: {
        fontSize: 11,
        fontWeight: '600',
        color: COLORS.textMuted,
        letterSpacing: 1,
        marginBottom: 15,
    },
    optionsGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 10,
    },
    optionButton: {
        paddingVertical: 12,
        paddingHorizontal: 20,
        borderRadius: 25,
        borderWidth: 1,
        borderColor: COLORS.border,
        backgroundColor: 'transparent',
    },
    optionButtonSelected: {
        backgroundColor: COLORS.primary,
        borderColor: COLORS.primary,
    },
    optionText: {
        fontSize: 14,
        color: COLORS.text,
        fontWeight: '500',
    },
    optionTextSelected: {
        color: '#000000',
    },
    heightDisplay: {
        flexDirection: 'row',
        alignItems: 'baseline',
        marginBottom: 10,
    },
    heightValue: {
        fontSize: 32,
        fontWeight: 'bold',
        color: COLORS.text,
        marginRight: 10,
    },
    heightValueAlt: {
        fontSize: 16,
        color: COLORS.textLight,
    },
    slider: {
        width: '100%',
        height: 40,
    },
    sliderLabels: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    sliderLabel: {
        fontSize: 12,
        color: COLORS.textMuted,
    },
    budgetValue: {
        fontSize: 32,
        fontWeight: 'bold',
        color: COLORS.text,
        marginBottom: 10,
    },
    sizeRow: {
        marginBottom: 15,
    },
    sizeColumn: {
        flex: 1,
    },
    sizeLabel: {
        fontSize: 14,
        color: COLORS.textLight,
        marginBottom: 10,
    },
    sizeOptionsRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    sizeButton: {
        paddingVertical: 8,
        paddingHorizontal: 16,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: COLORS.border,
        backgroundColor: 'transparent',
    },
    sizeButtonSelected: {
        backgroundColor: COLORS.primary,
        borderColor: COLORS.primary,
    },
    sizeText: {
        fontSize: 14,
        color: COLORS.text,
        fontWeight: '500',
    },
    sizeTextSelected: {
        color: '#000000',
    },
    footer: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        padding: 20,
        backgroundColor: COLORS.background,
        borderTopWidth: 1,
        borderTopColor: COLORS.border,
    },
    completeButton: {
        backgroundColor: '#000000',
        paddingVertical: 18,
        borderRadius: 30,
        alignItems: 'center',
    },
    disabledButton: {
        opacity: 0.5,
    },
    completeButtonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '600',
    },
});
