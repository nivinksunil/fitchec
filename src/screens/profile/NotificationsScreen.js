import { useState } from 'react';
import { StyleSheet, Switch, Text, View } from 'react-native';
import { COLORS } from '../../constants/theme';

export default function NotificationsScreen() {
    const [pushEnabled, setPushEnabled] = useState(true);
    const [emailEnabled, setEmailEnabled] = useState(true);
    const [orderUpdates, setOrderUpdates] = useState(true);
    const [promotions, setPromotions] = useState(false);

    const ToggleItem = ({ label, value, onValueChange }) => (
        <View style={styles.item}>
            <Text style={styles.label}>{label}</Text>
            <Switch
                trackColor={{ false: '#767577', true: COLORS.black }}
                thumbColor={value ? '#f4f3f4' : '#f4f3f4'}
                ios_backgroundColor="#3e3e3e"
                onValueChange={onValueChange}
                value={value}
            />
        </View>
    );

    return (
        <View style={styles.container}>
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>General</Text>
                <ToggleItem
                    label="Push Notifications"
                    value={pushEnabled}
                    onValueChange={setPushEnabled}
                />
                <ToggleItem
                    label="Email Notifications"
                    value={emailEnabled}
                    onValueChange={setEmailEnabled}
                />
            </View>

            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Activity</Text>
                <ToggleItem
                    label="Order Updates"
                    value={orderUpdates}
                    onValueChange={setOrderUpdates}
                />
                <ToggleItem
                    label="Promotions & Offers"
                    value={promotions}
                    onValueChange={setPromotions}
                />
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
    label: {
        fontSize: 16,
        color: COLORS.text,
    },
});
