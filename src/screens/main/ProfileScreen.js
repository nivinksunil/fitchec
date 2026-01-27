import { Ionicons } from '@expo/vector-icons';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { auth } from '../../config/firebase';
import { COLORS } from '../../constants/theme';
import { logoutUser } from '../../services/authService';

export default function ProfileScreen({ navigation }) {
    const user = auth.currentUser;

    const handleLogout = async () => {
        Alert.alert(
            'Logout',
            'Are you sure you want to logout?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Logout',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            await logoutUser();
                        } catch (error) {
                            Alert.alert('Error', 'Failed to logout');
                        }
                    }
                }
            ]
        );
    };

    const MenuItem = ({ icon, title, onPress, danger }) => (
        <TouchableOpacity
            style={styles.menuItem}
            onPress={onPress}
        >
            <View style={styles.menuLeft}>
                <Ionicons
                    name={icon}
                    size={24}
                    color={danger ? COLORS.error : COLORS.text}
                />
                <Text style={[styles.menuText, danger && styles.dangerText]}>
                    {title}
                </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={COLORS.textMuted} />
        </TouchableOpacity>
    );

    return (
        <ScrollView style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <Text style={styles.headerTitle}>Profile</Text>
            </View>

            {/* User Info Card */}
            <View style={styles.userCard}>
                <View style={styles.avatar}>
                    <Ionicons name="person" size={48} color={COLORS.white} />
                </View>
                <Text style={styles.userName}>
                    {user?.displayName || user?.email?.split('@')[0] || 'User'}
                </Text>
                <Text style={styles.userEmail}>{user?.email}</Text>
            </View>

            {/* Menu Sections */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>ACCOUNT</Text>
                <View style={styles.menuContainer}>
                    <MenuItem
                        icon="person-outline"
                        title="Edit Profile"
                        onPress={() => navigation.navigate('EditProfile')}
                    />
                    <MenuItem
                        icon="notifications-outline"
                        title="Notifications"
                        onPress={() => navigation.navigate('Notifications')}
                    />
                    <MenuItem
                        icon="lock-closed-outline"
                        title="Privacy"
                        onPress={() => navigation.navigate('Privacy')}
                    />
                </View>
            </View>

            <View style={styles.section}>
                <Text style={styles.sectionTitle}>PREFERENCES</Text>
                <View style={styles.menuContainer}>
                    <MenuItem
                        icon="color-palette-outline"
                        title="Theme"
                        onPress={() => navigation.navigate('Theme')}
                    />
                    <MenuItem
                        icon="language-outline"
                        title="Language"
                        onPress={() => navigation.navigate('Language')}
                    />
                </View>
            </View>

            <View style={styles.section}>
                <Text style={styles.sectionTitle}>SUPPORT</Text>
                <View style={styles.menuContainer}>
                    <MenuItem
                        icon="help-circle-outline"
                        title="Help Center"
                        onPress={() => navigation.navigate('HelpCenter')}
                    />
                    <MenuItem
                        icon="information-circle-outline"
                        title="About"
                        onPress={() => Alert.alert('FitCheck', 'Version 1.0.0\nYour AI Fashion Stylist')}
                    />
                </View>
            </View>

            {/* Logout Button */}
            <TouchableOpacity
                style={styles.logoutButton}
                onPress={handleLogout}
            >
                <Ionicons name="log-out-outline" size={24} color={COLORS.error} />
                <Text style={styles.logoutText}>Logout</Text>
            </TouchableOpacity>

            <View style={{ height: 40 }} />
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    header: {
        paddingHorizontal: 20,
        paddingTop: 60,
        paddingBottom: 20,
    },
    headerTitle: {
        fontSize: 32,
        fontWeight: 'bold',
        color: COLORS.text,
    },
    userCard: {
        alignItems: 'center',
        paddingVertical: 30,
        marginHorizontal: 20,
        marginBottom: 20,
        backgroundColor: COLORS.white,
        borderRadius: 15,
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 3,
    },
    avatar: {
        width: 100,
        height: 100,
        borderRadius: 50,
        backgroundColor: COLORS.black,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 15,
    },
    userName: {
        fontSize: 24,
        fontWeight: 'bold',
        color: COLORS.text,
        marginBottom: 5,
    },
    userEmail: {
        fontSize: 14,
        color: COLORS.textLight,
    },
    section: {
        marginBottom: 25,
    },
    sectionTitle: {
        fontSize: 12,
        fontWeight: '600',
        color: COLORS.textMuted,
        letterSpacing: 1,
        paddingHorizontal: 20,
        marginBottom: 10,
    },
    menuContainer: {
        backgroundColor: COLORS.white,
        marginHorizontal: 20,
        borderRadius: 15,
        overflow: 'hidden',
    },
    menuItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 16,
        paddingHorizontal: 20,
        borderBottomWidth: 0.5,
        borderBottomColor: COLORS.border,
    },
    menuLeft: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    menuText: {
        fontSize: 16,
        color: COLORS.text,
        marginLeft: 15,
    },
    dangerText: {
        color: COLORS.error,
    },
    logoutButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginHorizontal: 20,
        paddingVertical: 16,
        backgroundColor: COLORS.white,
        borderRadius: 15,
        borderWidth: 1,
        borderColor: COLORS.error,
        marginTop: 10,
    },
    logoutText: {
        fontSize: 16,
        fontWeight: '600',
        color: COLORS.error,
        marginLeft: 10,
    },
});
