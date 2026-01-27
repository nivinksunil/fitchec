import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, KeyboardAvoidingView, Platform, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { auth } from '../../config/firebase';
import { COLORS } from '../../constants/theme';
import { addComment, deleteComment, getComments } from '../../services/feedService';

export default function CommentsScreen({ route, navigation }) {
    const { postId, postUserName } = route.params;
    const [comments, setComments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [commentText, setCommentText] = useState('');
    const [posting, setPosting] = useState(false);

    useEffect(() => {
        fetchComments();
    }, []);

    const fetchComments = async () => {
        try {
            const fetchedComments = await getComments(postId);
            setComments(fetchedComments.filter(c => !c.deleted));
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleAddComment = async () => {
        if (!commentText.trim()) return;

        setPosting(true);
        try {
            const user = auth.currentUser;
            if (!user) {
                Alert.alert('Error', 'Please log in to comment');
                return;
            }

            const userName = user.displayName || user.email?.split('@')[0] || 'User';
            const newComment = await addComment(postId, user.uid, userName, commentText.trim());

            setComments([newComment, ...comments]);
            setCommentText('');
        } catch (error) {
            Alert.alert('Error', 'Failed to post comment');
        } finally {
            setPosting(false);
        }
    };

    const handleDeleteComment = async (commentId) => {
        try {
            const user = auth.currentUser;
            if (!user) return;

            await deleteComment(postId, commentId, user.uid);
            setComments(comments.filter(c => c.id !== commentId));
        } catch (error) {
            Alert.alert('Error', error.message || 'Failed to delete comment');
        }
    };

    const renderComment = ({ item }) => {
        const user = auth.currentUser;
        const isOwnComment = item.userId === user?.uid;

        return (
            <View style={styles.commentContainer}>
                <View style={styles.commentHeader}>
                    <View style={styles.avatar}>
                        <Ionicons name="person" size={16} color={COLORS.white} />
                    </View>
                    <View style={styles.commentContent}>
                        <Text style={styles.commentUser}>{item.userName}</Text>
                        <Text style={styles.commentText}>{item.text}</Text>
                    </View>
                    {isOwnComment && (
                        <TouchableOpacity onPress={() => handleDeleteComment(item.id)}>
                            <Ionicons name="trash-outline" size={18} color={COLORS.textLight} />
                        </TouchableOpacity>
                    )}
                </View>
            </View>
        );
    };

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.container}
            keyboardVerticalOffset={0}
        >
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()}>
                    <Ionicons name="arrow-back" size={24} color={COLORS.text} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Comments</Text>
                <View style={{ width: 24 }} />
            </View>

            {loading ? (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color={COLORS.black} />
                </View>
            ) : (
                <FlatList
                    data={comments}
                    renderItem={renderComment}
                    keyExtractor={item => item.id}
                    contentContainerStyle={styles.commentsList}
                    ListEmptyComponent={
                        <View style={styles.emptyState}>
                            <Ionicons name="chatbubbles-outline" size={48} color={COLORS.textMuted} />
                            <Text style={styles.emptyText}>No comments yet</Text>
                            <Text style={styles.emptySubtext}>Be the first to comment!</Text>
                        </View>
                    }
                />
            )}

            <View style={styles.inputContainer}>
                <View style={styles.avatar}>
                    <Ionicons name="person" size={16} color={COLORS.white} />
                </View>
                <TextInput
                    style={styles.input}
                    placeholder="Add a comment..."
                    placeholderTextColor={COLORS.textMuted}
                    value={commentText}
                    onChangeText={setCommentText}
                    multiline
                    maxLength={500}
                />
                <TouchableOpacity
                    onPress={handleAddComment}
                    disabled={!commentText.trim() || posting}
                    style={styles.postButton}
                >
                    {posting ? (
                        <ActivityIndicator size="small" color={COLORS.primary} />
                    ) : (
                        <Text style={[
                            styles.postButtonText,
                            !commentText.trim() && styles.postButtonTextDisabled
                        ]}>
                            Post
                        </Text>
                    )}
                </TouchableOpacity>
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
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingTop: 60,
        paddingBottom: 15,
        borderBottomWidth: 0.5,
        borderBottomColor: COLORS.border,
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: COLORS.text,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    commentsList: {
        paddingVertical: 10,
    },
    commentContainer: {
        paddingHorizontal: 20,
        paddingVertical: 12,
    },
    commentHeader: {
        flexDirection: 'row',
        alignItems: 'flex-start',
    },
    avatar: {
        width: 28,
        height: 28,
        borderRadius: 14,
        backgroundColor: COLORS.surface,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 10,
    },
    commentContent: {
        flex: 1,
    },
    commentUser: {
        fontWeight: '600',
        color: COLORS.text,
        marginBottom: 4,
    },
    commentText: {
        color: COLORS.text,
        lineHeight: 20,
    },
    emptyState: {
        alignItems: 'center',
        paddingTop: 100,
    },
    emptyText: {
        marginTop: 10,
        color: COLORS.textMuted,
        fontSize: 16,
        fontWeight: '600',
    },
    emptySubtext: {
        marginTop: 5,
        color: COLORS.textLight,
        fontSize: 14,
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 12,
        borderTopWidth: 0.5,
        borderTopColor: COLORS.border,
        backgroundColor: COLORS.background,
    },
    input: {
        flex: 1,
        backgroundColor: COLORS.surface,
        borderRadius: 20,
        paddingHorizontal: 15,
        paddingVertical: 8,
        marginHorizontal: 10,
        fontSize: 15,
        color: COLORS.text,
        maxHeight: 100,
    },
    postButton: {
        paddingHorizontal: 12,
    },
    postButtonText: {
        color: COLORS.primary,
        fontWeight: '600',
        fontSize: 15,
    },
    postButtonTextDisabled: {
        color: COLORS.textMuted,
    },
});
