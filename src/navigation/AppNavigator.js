import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { onAuthStateChanged } from 'firebase/auth';
import { useEffect, useState } from 'react';
import { auth } from '../config/firebase';

import WelcomeScreen from '../screens/auth/WelcomeScreen'; // Use Welcome Screen as Splash
import AuthNavigator from './AuthNavigator';
import MainNavigator from './MainNavigator';

const Stack = createNativeStackNavigator();

import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '../config/firebase'; // Ensure db is imported
import PersonalPreferencesScreen from '../screens/onboarding/PersonalPreferencesScreen';

export default function AppNavigator() {
    const [user, setUser] = useState(null);
    const [initializing, setInitializing] = useState(true);
    const [onboardingCompleted, setOnboardingCompleted] = useState(false);
    const [checkingOnboarding, setCheckingOnboarding] = useState(true);
    const [showSplash, setShowSplash] = useState(true);

    useEffect(() => {
        let unsubscribeProfile = () => { };

        // Ensure splash shows for at least 1000ms (1 second) for branding
        const splashTimer = setTimeout(() => {
            setShowSplash(false);
        }, 1000);

        const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
            setUser(user);
            if (user) {
                // If user is logged in, check their onboarding status
                setCheckingOnboarding(true);
                unsubscribeProfile = onSnapshot(doc(db, "users", user.uid), (doc) => {
                    const userData = doc.data();
                    // Only force onboarding if it is EXPLICITLY false (set during new registration)
                    // Treat undefined/missing (legacy users) as true/completed
                    if (userData && userData.onboardingCompleted === false) {
                        setOnboardingCompleted(false);
                    } else {
                        setOnboardingCompleted(true);
                    }
                    setCheckingOnboarding(false);
                    if (initializing) setInitializing(false);
                }, (error) => {
                    console.error("Error fetching user profile:", error);
                    setCheckingOnboarding(false);
                    if (initializing) setInitializing(false);
                });
            } else {
                // No user
                setOnboardingCompleted(false);
                setCheckingOnboarding(false);
                if (initializing) setInitializing(false);
            }
        });

        return () => {
            unsubscribeAuth();
            unsubscribeProfile();
            clearTimeout(splashTimer);
        };
    }, []);

    if (showSplash || initializing || (user && checkingOnboarding)) {
        return <WelcomeScreen navigation={{ replace: () => { } }} />;
    }

    return (
        <NavigationContainer>
            <Stack.Navigator screenOptions={{ headerShown: false }}>
                {user ? (
                    onboardingCompleted ? (
                        <Stack.Screen name="Main" component={MainNavigator} />
                    ) : (
                        <Stack.Screen name="PersonalPreferences" component={PersonalPreferencesScreen} />
                    )
                ) : (
                    <Stack.Screen name="Auth" component={AuthNavigator} />
                )}
            </Stack.Navigator>
        </NavigationContainer>
    );
}
