import { createNativeStackNavigator } from '@react-navigation/native-stack';
import ProfileScreen from '../screens/main/ProfileScreen';
import EditProfileScreen from '../screens/profile/EditProfileScreen';
import HelpCenterScreen from '../screens/profile/HelpCenterScreen';
import LanguageScreen from '../screens/profile/LanguageScreen';
import NotificationsScreen from '../screens/profile/NotificationsScreen';
import PrivacyScreen from '../screens/profile/PrivacyScreen';
import ThemeScreen from '../screens/profile/ThemeScreen';

const Stack = createNativeStackNavigator();

export default function ProfileStackNavigator() {
    return (
        <Stack.Navigator
            screenOptions={{
                headerShown: true,
                headerBackTitleVisible: false,
                headerTintColor: '#000000',
            }}
        >
            <Stack.Screen
                name="ProfileMain"
                component={ProfileScreen}
                options={{ headerShown: false }}
            />
            <Stack.Screen
                name="EditProfile"
                component={EditProfileScreen}
                options={{ title: 'Edit Profile' }}
            />
            <Stack.Screen
                name="Notifications"
                component={NotificationsScreen}
                options={{ title: 'Notifications' }}
            />
            <Stack.Screen
                name="Privacy"
                component={PrivacyScreen}
                options={{ title: 'Privacy & Security' }}
            />
            <Stack.Screen
                name="Theme"
                component={ThemeScreen}
                options={{ title: 'App Theme' }}
            />
            <Stack.Screen
                name="Language"
                component={LanguageScreen}
                options={{ title: 'Language' }}
            />
            <Stack.Screen
                name="HelpCenter"
                component={HelpCenterScreen}
                options={{ title: 'Help Center' }}
            />
        </Stack.Navigator>
    );
}
