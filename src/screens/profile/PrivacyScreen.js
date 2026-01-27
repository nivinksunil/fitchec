import { useState } from 'react';
import { Linking, StyleSheet, Switch, Text, TouchableOpacity, View } from 'react-native';
import { COLORS } from '../../constants/theme';

export default function PrivacyScreen() {
    const [profileVisibility, setProfileVisibility] = useState(true);
    const [dataUsage, setDataUsage] = useState(true);

    const ToggleItem = ({ label, value, onValueChange, description }) => (
        <View style={styles.item}>
            <View style={styles.textContainer}>
                <Text style={styles.label}>{label}</Text>
                {description && <Text style={styles.description}>{description}</Text>}
            </View>
            <Switch
                trackColor={{ false: '#767577', true: COLORS.black }}
                thumbColor={value ? '#f4f3f4' : '#f4f3f4'}
                ios_backgroundColor="#3e3e3e"
                onValueChange={onValueChange}
                value={value}
            />
        </View>
    );

    const LinkItem = ({ label, url }) => (
        <TouchableOpacity style={styles.linkItem} onPress={() => Linking.openURL(url)}>
            <Text style={styles.linkLabel}>{label}</Text>
            <Text style={styles.arrow}>›</Text>
        </TouchableOpacity>
    );

    return (
        <View style={styles.container}>
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Visibility</Text>
                <ToggleItem
                    label="Public Profile"
                    description="Allow others to see your outfits and collections"
                    value={profileVisibility}
                    onValueChange={setProfileVisibility}
                />
            </View>

            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Data</Text>
                <ToggleItem
                    label="Personalized Ads"
                    value={dataUsage}
                    onValueChange={setDataUsage}
                />
            </View>

            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Legal</Text>
                <LinkItem label="Privacy Policy" url="https://example.com/privacy" />
                <LinkItem label="Terms of Service" url="https://example.com/terms" />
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
    section: {
        marginBottom: 30,
    },
    sectionTitle: {
        fontSize: 14,
        fontWeight: '600',
        color: COLORS.textMuted,
        marginBottom: 15,
        textTransform: 'uppercase',
        letterSpacing: 1,
    },
    item: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,
    },
    textContainer: {
        flex: 1,
        marginRight: 10,
    },
    label: {
        fontSize: 16,
        color: COLORS.text,
        marginBottom: 4,
    },
    description: {
        fontSize: 12,
        color: COLORS.textLight,
    },
    linkItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 16,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,
    },
    linkLabel: {
        fontSize: 16,
        color: COLORS.text,
    },
    arrow: {
        fontSize: 20,
        color: COLORS.textMuted,
    },
});
