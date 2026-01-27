import { Ionicons } from '@expo/vector-icons';
import * as ImageManipulator from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';
import { useState } from 'react';
import { Alert, Image, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import Button from '../../components/Button';
import { auth } from '../../config/firebase';
import { COLORS } from '../../constants/theme';
import { createPost } from '../../services/feedService';

export default function CreatePostScreen({ navigation }) {
    const [image, setImage] = useState(null);
    const [caption, setCaption] = useState('');
    const [loading, setLoading] = useState(false);

    const pickImage = async () => {
        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.7,
        });

        if (!result.canceled) {
            // Compress image to speed up upload
            const manipResult = await ImageManipulator.manipulateAsync(
                result.assets[0].uri,
                [{ resize: { width: 1080 } }], // Max 1080px width
                { compress: 0.7, format: ImageManipulator.SaveFormat.JPEG }
            );
            setImage(manipResult.uri);
        }
    };

    const handlePost = async () => {
        if (!image) {
            Alert.alert('Error', 'Please select an image');
            return;
        }

        console.log('Attempting to create post with image:', image);

        setLoading(true);
        try {
            const user = auth.currentUser;
            if (user) {
                // Get user display name or email
                const userName = user.displayName || user.email?.split('@')[0] || 'User';

                console.log("Calling createPost...");
                await createPost(user.uid, userName, image, caption);
                console.log("Post created successfully. Navigating back...");

                // Stop loading
                setLoading(false);

                // Show success message briefly or just navigate
                // Using explicit stack screen name 'TrendingFeed'
                navigation.navigate('TrendingFeed');
            } else {
                Alert.alert('Error', 'User not logged in');
                setLoading(false);
            }
        } catch (error) {
            console.error("Create post error:", error);
            Alert.alert('Error', 'Failed to create post: ' + error.message);
            setLoading(false);
        }
        // removing finally block to handle setLoading explicitly before nav
    };

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            style={styles.container}
        >
            <ScrollView contentContainerStyle={styles.scrollContent}>
                {/* Header */}
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => navigation.goBack()}>
                        <Ionicons name="close" size={28} color={COLORS.text} />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>New Post</Text>
                    <View style={{ width: 28 }} />
                </View>

                {/* Image Picker */}
                <TouchableOpacity onPress={pickImage} style={styles.imagePicker}>
                    {image ? (
                        <Image source={{ uri: image }} style={styles.image} />
                    ) : (
                        <View style={styles.placeholder}>
                            <Ionicons name="camera" size={48} color={COLORS.textMuted} />
                            <Text style={styles.placeholderText}>Tap to add photo</Text>
                        </View>
                    )}
                </TouchableOpacity>

                {/* Caption Input */}
                <View style={styles.captionContainer}>
                    <TextInput
                        style={styles.captionInput}
                        placeholder="Write a caption..."
                        placeholderTextColor={COLORS.textMuted}
                        value={caption}
                        onChangeText={setCaption}
                        multiline
                        maxLength={500}
                    />
                    <Text style={styles.charCount}>{caption.length}/500</Text>
                </View>

                {/* Tips */}
                <View style={styles.tipsContainer}>
                    <Ionicons name="bulb-outline" size={20} color={COLORS.textLight} />
                    <Text style={styles.tipsText}>
                        Share your outfit of the day and inspire others!
                    </Text>
                </View>

                {/* Post Button */}
                <Button
                    title="Share Post"
                    onPress={handlePost}
                    loading={loading}
                    style={styles.postButton}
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
    scrollContent: {
        flexGrow: 1,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingTop: 60,
        paddingBottom: 20,
        borderBottomWidth: 0.5,
        borderBottomColor: COLORS.border,
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: COLORS.text,
    },
    imagePicker: {
        margin: 20,
        borderRadius: 15,
        overflow: 'hidden',
        aspectRatio: 1,
        backgroundColor: COLORS.surface,
    },
    image: {
        width: '100%',
        height: '100%',
        resizeMode: 'cover',
    },
    placeholder: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: COLORS.border,
        borderStyle: 'dashed',
        borderRadius: 15,
    },
    placeholderText: {
        marginTop: 12,
        fontSize: 16,
        color: COLORS.textMuted,
    },
    captionContainer: {
        marginHorizontal: 20,
        marginBottom: 20,
    },
    captionInput: {
        backgroundColor: COLORS.surface,
        borderRadius: 12,
        padding: 15,
        fontSize: 15,
        color: COLORS.text,
        minHeight: 100,
        textAlignVertical: 'top',
    },
    charCount: {
        fontSize: 12,
        color: COLORS.textMuted,
        textAlign: 'right',
        marginTop: 8,
    },
    tipsContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.surface,
        marginHorizontal: 20,
        padding: 15,
        borderRadius: 12,
        marginBottom: 30,
    },
    tipsText: {
        flex: 1,
        marginLeft: 12,
        fontSize: 14,
        color: COLORS.textLight,
        lineHeight: 20,
    },
    postButton: {
        marginHorizontal: 20,
        marginBottom: 30,
    },
});
