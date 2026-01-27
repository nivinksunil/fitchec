import { Ionicons } from '@expo/vector-icons';
import { Alert, Dimensions, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { COLORS } from '../constants/theme';

const { width } = Dimensions.get('window');

const FeedPost = ({ item, userId, onLike, onComment, onProfile, onDelete }) => {
    const isLiked = item.likedBy?.includes(userId);

    const getTimeAgo = (date) => {
        if (!date) return '';
        const seconds = Math.floor((new Date() - new Date(date)) / 1000);

        let interval = seconds / 31536000;
        if (interval > 1) return Math.floor(interval) + "y";

        interval = seconds / 2592000;
        if (interval > 1) return Math.floor(interval) + "mo";

        interval = seconds / 86400;
        if (interval > 1) return Math.floor(interval) + "d";

        interval = seconds / 3600;
        if (interval > 1) return Math.floor(interval) + "h";

        interval = seconds / 60;
        if (interval > 1) return Math.floor(interval) + "m";

        return Math.floor(seconds) + "s";
    };

    const handleMoreOptions = () => {
        if (item.userId === userId) {
            Alert.alert(
                'Post Options',
                null,
                [
                    { text: 'Cancel', style: 'cancel' },
                    {
                        text: 'Delete Post',
                        style: 'destructive',
                        onPress: () => {
                            if (onDelete) {
                                onDelete(item);
                            }
                        }
                    }
                ]
            );
        } else {
            Alert.alert('Post Options', 'Report this post?', [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Report', onPress: () => Alert.alert('Reported', 'Thank you for keeping our community safe.') }
            ]);
        }
    };

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity style={styles.userInfo} onPress={() => onProfile && onProfile(item.userId)}>
                    <View style={styles.avatarContainer}>
                        {item.userAvatar ? (
                            <Image source={{ uri: item.userAvatar }} style={styles.avatar} />
                        ) : (
                            <Ionicons name="person" size={18} color={COLORS.white} />
                        )}
                    </View>
                    <Text style={styles.username}>{item.userName || 'User'}</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={handleMoreOptions}>
                    <Ionicons name="ellipsis-horizontal" size={20} color={COLORS.text} />
                </TouchableOpacity>
            </View>

            {/* Image */}
            <Image source={{ uri: item.imageUrl }} style={styles.image} />

            {/* Actions */}
            <View style={styles.actions}>
                <View style={styles.leftActions}>
                    <TouchableOpacity onPress={() => onLike(item)} style={styles.actionButton}>
                        <Ionicons
                            name={isLiked ? "heart" : "heart-outline"}
                            size={28}
                            color={isLiked ? "#FF3B30" : COLORS.text}
                        />
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => onComment(item)} style={styles.actionButton}>
                        <Ionicons name="chatbubble-outline" size={26} color={COLORS.text} />
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.actionButton}>
                        <Ionicons name="paper-plane-outline" size={26} color={COLORS.text} />
                    </TouchableOpacity>
                </View>
                <TouchableOpacity>
                    <Ionicons name="bookmark-outline" size={26} color={COLORS.text} />
                </TouchableOpacity>
            </View>

            {/* Likes & Caption */}
            <View style={styles.footer}>
                <Text style={styles.likes}>
                    {item.likes || 0} like{item.likes !== 1 ? 's' : ''}
                </Text>

                {item.caption && (
                    <Text style={styles.caption} numberOfLines={2}>
                        <Text style={styles.username}>{item.userName || 'User'} </Text>
                        {item.caption}
                    </Text>
                )}

                {item.commentCount > 0 && (
                    <TouchableOpacity onPress={() => onComment(item)}>
                        <Text style={styles.viewComments}>
                            View all {item.commentCount} comment{item.commentCount !== 1 ? 's' : ''}
                        </Text>
                    </TouchableOpacity>
                )}

                <Text style={styles.timestamp}>
                    {getTimeAgo(item.createdAt?.toDate ? item.createdAt.toDate() : item.createdAt)}
                </Text>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        marginBottom: 10,
        backgroundColor: COLORS.background,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 10,
        paddingVertical: 10,
    },
    userInfo: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    avatarContainer: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: COLORS.surface,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 10,
        overflow: 'hidden',
    },
    avatar: {
        width: 32,
        height: 32,
    },
    username: {
        fontWeight: 'bold',
        color: COLORS.text,
        fontSize: 14,
    },
    image: {
        width: width,
        height: width, // Square aspect ratio typically, or could be dynamic
        backgroundColor: COLORS.surface,
    },
    actions: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 12,
        paddingVertical: 10,
    },
    leftActions: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    actionButton: {
        marginRight: 16,
    },
    footer: {
        paddingHorizontal: 12,
    },
    likes: {
        fontWeight: 'bold',
        color: COLORS.text,
        marginBottom: 6,
        fontSize: 14,
    },
    caption: {
        color: COLORS.text,
        fontSize: 14,
        lineHeight: 18,
        marginBottom: 6,
    },
    viewComments: {
        color: COLORS.textMuted,
        fontSize: 14,
        marginBottom: 4,
    },
    timestamp: {
        color: COLORS.textMuted,
        fontSize: 12,
        marginTop: 2,
        marginBottom: 10,
    },
});

export default FeedPost;
