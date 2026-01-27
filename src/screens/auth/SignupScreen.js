import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text } from 'react-native';
import Button from '../../components/Button';
import Input from '../../components/Input';
import { COLORS } from '../../constants/theme';
import { registerUser } from '../../services/authService';

export default function SignupScreen({ navigation }) {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSignup = async () => {
        console.log('Signup button pressed');
        if (!name || !email || !password) {
            console.log('Validation failed: missing fields');
            Alert.alert('Error', 'Please fill in all fields');
            return;
        }

        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email.trim())) {
            Alert.alert('Invalid Email', 'Please enter a valid email address');
            return;
        }

        if (password.length < 6) {
            Alert.alert('Weak Password', 'Password must be at least 6 characters long');
            return;
        }

        setLoading(true);
        try {
            console.log('Attempting to register:', email.trim());
            await registerUser(email.trim(), password, name);
            console.log('Registration successful');
            console.log('Registration successful');
            // Navigation handled by onAuthStateChanged in AppNavigator
        } catch (error) {
            console.error('Registration error:', error);
            const errorMessage = error.code === 'auth/email-already-in-use'
                ? 'This email is already registered. Please login instead.'
                : error.message;
            Alert.alert('Registration Failed', errorMessage);
        } finally {
            setLoading(false);
        }
    };

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            style={styles.container}
        >
            <ScrollView contentContainerStyle={styles.scrollContainer}>
                <Text style={styles.title}>Create Account</Text>
                <Text style={styles.subtitle}>Join FitCheck today</Text>

                <Input
                    label="Full Name"
                    value={name}
                    onChangeText={setName}
                    placeholder="John Doe"
                />
                <Input
                    label="Email"
                    value={email}
                    onChangeText={setEmail}
                    placeholder="hello@example.com"
                    keyboardType="email-address"
                />
                <Input
                    label="Password"
                    value={password}
                    onChangeText={setPassword}
                    placeholder="********"
                    secureTextEntry
                />

                <Button title="Sign Up" onPress={handleSignup} loading={loading} />

                <Button
                    title="Already have an account? Login"
                    onPress={() => {
                        if (navigation.canGoBack()) {
                            navigation.goBack();
                        } else {
                            navigation.navigate('Login');
                        }
                    }}
                    type="outline"
                />
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    scrollContainer: {
        flexGrow: 1,
        justifyContent: 'center',
        padding: 20,
    },
    title: {
        fontSize: 32,
        fontWeight: 'bold',
        color: COLORS.primary,
        marginBottom: 10,
    },
    subtitle: {
        fontSize: 16,
        color: COLORS.textLight,
        marginBottom: 30,
    },
});
