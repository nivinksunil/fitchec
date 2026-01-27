import { onAuthStateChanged } from 'firebase/auth';
import { useEffect, useState } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import FitBot from './src/components/FitBot';
import { auth } from './src/config/firebase';
import AppNavigator from './src/navigation/AppNavigator';

import { WardrobeProvider } from './src/context/WardrobeContext';

import { sanitizeWardrobeData } from './src/services/wardrobeService';

export default function App() {
    const [user, setUser] = useState(null);

    useEffect(() => {
        // Run data sanitization on startup
        sanitizeWardrobeData();

        const unsubscribe = onAuthStateChanged(auth, (user) => {
            setUser(user);
        });
        return unsubscribe;
    }, []);

    return (
        <SafeAreaProvider>
            <WardrobeProvider>
                <AppNavigator />
                {user && <FitBot />}
            </WardrobeProvider>
        </SafeAreaProvider>
    );
}
