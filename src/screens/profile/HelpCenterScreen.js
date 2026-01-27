import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { LayoutAnimation, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, UIManager, View } from 'react-native';
import { COLORS } from '../../constants/theme';

if (Platform.OS === 'android') {
    if (UIManager.setLayoutAnimationEnabledExperimental) {
        UIManager.setLayoutAnimationEnabledExperimental(true);
    }
}

const FAQS = [
    {
        id: '1',
        question: 'How do I add items to my wardrobe?',
        answer: 'Go to the Wardrobe tab and tap the "+" button. You can upload a photo or take a new one using your camera.'
    },
    {
        id: '2',
        question: 'How does the AI Stylist work?',
        answer: 'Our AI analyzes your wardrobe items and suggests outfits based on color theory, current trends, and your personal style preferences.'
    },
    {
        id: '3',
        question: 'Can I share my outfits?',
        answer: 'Yes! You can share your created outfits to the "Trending" feed or export them to share on social media.'
    },
    {
        id: '4',
        question: 'How do I reset my password?',
        answer: 'Go to the Login screen and tap "Forgot Password". Follow the instructions sent to your email.'
    },
];

export default function HelpCenterScreen() {
    const [expandedId, setExpandedId] = useState(null);

    const toggleExpand = (id) => {
        LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
        setExpandedId(expandedId === id ? null : id);
    };

    return (
        <ScrollView style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.title}>How can we help?</Text>
                <Text style={styles.subtitle}>Find answers to common questions</Text>
            </View>

            <View style={styles.faqList}>
                {FAQS.map((faq) => (
                    <View key={faq.id} style={styles.faqItem}>
                        <TouchableOpacity
                            style={styles.questionContainer}
                            onPress={() => toggleExpand(faq.id)}
                        >
                            <Text style={styles.question}>{faq.question}</Text>
                            <Ionicons
                                name={expandedId === faq.id ? 'chevron-up' : 'chevron-down'}
                                size={20}
                                color={COLORS.text}
                            />
                        </TouchableOpacity>
                        {expandedId === faq.id && (
                            <View style={styles.answerContainer}>
                                <Text style={styles.answer}>{faq.answer}</Text>
                            </View>
                        )}
                    </View>
                ))}
            </View>

            <View style={styles.contactSection}>
                <Text style={styles.contactTitle}>Still need help?</Text>
                <TouchableOpacity style={styles.contactButton}>
                    <Ionicons name="mail-outline" size={20} color="#fff" />
                    <Text style={styles.contactButtonText}>Contact Support</Text>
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
    header: {
        padding: 20,
        paddingTop: 30,
        backgroundColor: COLORS.white,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        color: COLORS.text,
        marginBottom: 8,
    },
    subtitle: {
        fontSize: 16,
        color: COLORS.textLight,
    },
    faqList: {
        padding: 20,
    },
    faqItem: {
        backgroundColor: COLORS.white,
        marginBottom: 10,
        borderRadius: 12,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: COLORS.border,
    },
    questionContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 16,
    },
    question: {
        fontSize: 16,
        fontWeight: '600',
        color: COLORS.text,
        flex: 1,
        marginRight: 10,
    },
    answerContainer: {
        padding: 16,
        paddingTop: 0,
        backgroundColor: '#f9f9f9',
    },
    answer: {
        fontSize: 14,
        color: COLORS.textLight,
        lineHeight: 20,
    },
    contactSection: {
        padding: 20,
        alignItems: 'center',
        marginBottom: 30,
    },
    contactTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: COLORS.text,
        marginBottom: 15,
    },
    contactButton: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.black,
        paddingVertical: 12,
        paddingHorizontal: 24,
        borderRadius: 25,
        gap: 8,
    },
    contactButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
});
