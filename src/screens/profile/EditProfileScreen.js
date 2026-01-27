import { updateProfile } from 'firebase/auth';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Button from '../../components/Button';
import Input from '../../components/Input';
import { auth, db } from '../../config/firebase';
import { COLORS } from '../../constants/theme';

const OPTIONS = {
    gender: ['Male', 'Female', 'Unisex'],
    bodyShape: ['Rectangle', 'Triangle', 'Inverted Triangle', 'Hourglass', 'Round', 'Athletic'],
    fitPreference: ['Tight', 'Regular', 'Oversized']
};

export default function EditProfileScreen({ navigation }) {
    const user = auth.currentUser;
    const [displayName, setDisplayName] = useState(user?.displayName || '');
    const [phoneNumber, setPhoneNumber] = useState(user?.phoneNumber || '');

    // New Profile Fields
    const [gender, setGender] = useState('');
    const [bodyShape, setBodyShape] = useState('');
    const [fitPreference, setFitPreference] = useState('');

    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const docRef = doc(db, 'users', user.uid);
                const docSnap = await getDoc(docRef);
                if (docSnap.exists()) {
                    const data = docSnap.data();
                    if (data.gender) setGender(data.gender);
                    if (data.bodyShape) setBodyShape(data.bodyShape);
                    if (data.fitPreference) setFitPreference(data.fitPreference);
                    if (data.phoneNumber) setPhoneNumber(data.phoneNumber);
                }
            } catch (error) {
                if (error.message.includes("offline")) {
                    console.log("Device is offline, skipping profile fetch.");
                } else {
                    console.error("Error fetching profile:", error);
                }
            }
        };
        fetchProfile();
    }, [user.uid]);

    const handleSave = async () => {
        setLoading(true);
        try {
            // Update Auth Profile
            await updateProfile(user, {
                displayName: displayName,
            });

            // Update Firestore Document
            const userRef = doc(db, 'users', user.uid);
            await updateDoc(userRef, {
                displayName: displayName,
                phoneNumber: phoneNumber,
                gender: gender,
                bodyShape: bodyShape,
                fitPreference: fitPreference,
                updatedAt: new Date(),
            });

            Alert.alert('Success', 'Profile updated successfully', [
                { text: 'OK', onPress: () => navigation.goBack() }
            ]);
        } catch (error) {
            console.error('Error updating profile:', error);
            Alert.alert('Error', 'Failed to update profile');
        } finally {
            setLoading(false);
        }
    };

    const renderOptionGroup = (label, options, value, onSelect) => (
        <View style={styles.section}>
            <Text style={styles.sectionLabel}>{label}</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.optionsContent}>
                {options.map((opt) => (
                    <TouchableOpacity
                        key={opt}
                        style={[styles.optionChip, value === opt && styles.optionChipActive]}
                        onPress={() => onSelect(opt)}
                    >
                        <Text style={[styles.optionText, value === opt && styles.optionTextActive]}>
                            {opt}
                        </Text>
                    </TouchableOpacity>
                ))}
            </ScrollView>
        </View>
    );

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.container}
        >
            <ScrollView showsVerticalScrollIndicator={false}>
                <View style={styles.header}>
                    <Text style={styles.title}>Edit Profile</Text>
                    <Text style={styles.subtitle}>Update your personal details for better recommendations</Text>
                </View>

                <View style={styles.form}>
                    <Input
                        label="Display Name"
                        value={displayName}
                        onChangeText={setDisplayName}
                        placeholder="Enter your name"
                    />
                    <Input
                        label="Phone Number"
                        value={phoneNumber}
                        onChangeText={setPhoneNumber}
                        placeholder="Enter your phone number"
                        keyboardType="phone-pad"
                    />

                    {renderOptionGroup('Gender', OPTIONS.gender, gender, setGender)}
                    {renderOptionGroup('Body Shape', OPTIONS.bodyShape, bodyShape, setBodyShape)}
                    {renderOptionGroup('Fit Preference', OPTIONS.fitPreference, fitPreference, setFitPreference)}

                    <Button
                        title="Save Changes"
                        onPress={handleSave}
                        loading={loading}
                        style={styles.saveButton}
                    />
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
        padding: 20,
    },
    header: {
        marginTop: 20,
        marginBottom: 30,
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        color: COLORS.text,
        marginBottom: 8,
    },
    subtitle: {
        fontSize: 16,
        color: COLORS.textLight,
    },
    form: {
        gap: 20,
        paddingBottom: 40,
    },
    section: {
        gap: 10,
    },
    sectionLabel: {
        fontSize: 14,
        fontWeight: '600',
        color: COLORS.text,
    },
    optionsContent: {
        gap: 10,
    },
    optionChip: {
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 20,
        backgroundColor: COLORS.surface,
        borderWidth: 1,
        borderColor: COLORS.border,
    },
    optionChipActive: {
        backgroundColor: COLORS.black,
        borderColor: COLORS.black,
    },
    optionText: {
        fontSize: 14,
        color: COLORS.text,
        fontWeight: '500',
    },
    optionTextActive: {
        color: COLORS.white,
    },
    saveButton: {
        marginTop: 20,
    },
});
