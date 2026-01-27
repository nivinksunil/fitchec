import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Button from '../../components/Button';
import Input from '../../components/Input';
import { COLORS } from '../../constants/theme';
import { loginUser } from '../../services/authService';

export default function LoginScreen({ navigation }) {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);

    const handleLogin = async () => {
        console.log('Login button pressed');
        if (!email || !password) {
            console.log('Validation failed: missing email or password');
            Alert.alert('Error', 'Please fill in all fields');
            return;
        }

        setLoading(true);
        try {
            console.log('Attempting to login with:', email);
            const user = await loginUser(email, password);
            console.log('Login successful, user:', user.uid);
        } catch (error) {
            console.error('Login error:', error);
            let message = 'Something went wrong. Please try again.';

            if (error.code === 'auth/invalid-credential' || error.message.includes('invalid-credential')) {
                message = 'Invalid email or password. Please check your credentials.';
            } else if (error.code === 'auth/user-not-found' || error.message.includes('user-not-found')) {
                message = 'No account found with this email.';
            } else if (error.code === 'auth/wrong-password' || error.message.includes('wrong-password')) {
                message = 'Incorrect password. Please try again.';
            } else if (error.code === 'auth/invalid-email' || error.message.includes('invalid-email')) {
                message = 'Please enter a valid email address.';
            } else if (error.code === 'auth/too-many-requests') {
                message = 'Too many login attempts. Please reset your password or try again later.';
            } else {
                // Fallback to the raw message if it's something else, but cleaner
                message = error.message.replace('Firebase: ', '').replace(/\(auth\/.*\)\.?/, '').trim();
            }

            Alert.alert('Login Failed', message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            style={styles.container}
        >
            <View style={styles.header}>
                {navigation.canGoBack() && (
                    <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                        <Text style={styles.backText}>←</Text>
                    </TouchableOpacity>
                )}
            </View>

            <View style={styles.content}>
                <View style={styles.brandContainer}>
                    <Text style={styles.logo}>FITCHECK</Text>
                    <Text style={styles.subtitle}>AI FASHION STYLIST</Text>
                </View>

                <Text style={styles.title}>Welcome Back</Text>
                <Text style={styles.description}>Login to continue</Text>

                <View style={styles.form}>
                    <Input
                        label="EMAIL ADDRESS"
                        value={email}
                        onChangeText={setEmail}
                        placeholder="your@email.com"
                        keyboardType="email-address"
                        autoCapitalize="none"
                    />
                    <Input
                        label="PASSWORD"
                        value={password}
                        onChangeText={setPassword}
                        placeholder="••••••"
                        secureTextEntry
                    />

                    <Button
                        title="Login"
                        onPress={handleLogin}
                        loading={loading}
                        style={styles.loginButton}
                    />
                </View>

                <TouchableOpacity onPress={() => navigation.navigate('Signup')}>
                    <Text style={styles.signupText}>
                        Don't have an account? <Text style={styles.signupLink}>Sign up</Text>
                    </Text>
                </TouchableOpacity>

                <View style={styles.divider}>
                    <View style={styles.line} />
                    <Text style={styles.dividerText}>OR CONTINUE WITH</Text>
                    <View style={styles.line} />
                </View>

                <View style={styles.socialButtons}>
                    <TouchableOpacity style={styles.socialButton}>
                        <Text style={styles.socialButtonText}>Google</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.socialButton}>
                        <Text style={styles.socialButtonText}>Apple</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    header: {
        paddingTop: 50,
        paddingHorizontal: 20,
    },
    backButton: {
        width: 40,
        height: 40,
        justifyContent: 'center',
    },
    backText: {
        fontSize: 24,
        color: COLORS.text,
    },
    content: {
        flex: 1,
        paddingHorizontal: 30,
        justifyContent: 'center',
    },
    brandContainer: {
        alignItems: 'center',
        marginBottom: 40,
    },
    logo: {
        fontSize: 24,
        fontWeight: '300',
        letterSpacing: 4,
        color: COLORS.text,
    },
    subtitle: {
        fontSize: 10,
        letterSpacing: 2,
        color: COLORS.textLight,
        marginTop: 4,
    },
    title: {
        fontSize: 32,
        fontWeight: 'bold',
        color: COLORS.text,
        textAlign: 'center',
        marginBottom: 8,
    },
    description: {
        fontSize: 14,
        color: COLORS.textLight,
        textAlign: 'center',
        marginBottom: 40,
    },
    form: {
        marginBottom: 20,
    },
    loginButton: {
        marginTop: 10,
    },
    signupText: {
        textAlign: 'center',
        color: COLORS.textLight,
        fontSize: 14,
    },
    signupLink: {
        color: COLORS.text,
        fontWeight: '600',
    },
    divider: {
        flexDirection: 'row',
        alignItems: 'center',
        marginVertical: 30,
    },
    line: {
        flex: 1,
        height: 1,
        backgroundColor: COLORS.border,
    },
    dividerText: {
        marginHorizontal: 15,
        fontSize: 11,
        color: COLORS.textMuted,
        letterSpacing: 1,
    },
    socialButtons: {
        flexDirection: 'row',
        gap: 15,
    },
    socialButton: {
        flex: 1,
        paddingVertical: 15,
        borderRadius: 25,
        borderWidth: 1,
        borderColor: COLORS.border,
        alignItems: 'center',
    },
    socialButtonText: {
        fontSize: 14,
        fontWeight: '600',
        color: COLORS.text,
    },
});
