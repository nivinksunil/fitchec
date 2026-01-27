import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useState } from 'react';
import { Dimensions, FlatList, Image, Linking, RefreshControl, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import FeedPost from '../../components/FeedPost';
import { auth } from '../../config/firebase';
import { COLORS } from '../../constants/theme';
import { deletePost, getFeedPosts, toggleLike } from '../../services/feedService';
import { getVogueTrends } from '../../services/vogueService';

const { width } = Dimensions.get('window');

export default function TrendingScreen({ navigation }) {
    const [activeTab, setActiveTab] = useState('community'); // 'community' or 'news'
    const [posts, setPosts] = useState([]);
    const [newsItems, setNewsItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const fetchData = async () => {
        setLoading(true);
        try {
            if (activeTab === 'community') {
                const feedPosts = await getFeedPosts();
                setPosts(feedPosts);
            } else {
                const trends = await getVogueTrends();
                setNewsItems(trends);
            }
        } catch (error) {
            console.error(error);
            Alert.alert("Error", "Failed to load posts. " + error.message);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useFocusEffect(
        useCallback(() => {
            fetchData();
        }, [activeTab])
    );

    const onRefresh = () => {
        setRefreshing(true);
        fetchData();
    };

    const handleLike = async (item) => {
        try {
            const user = auth.currentUser;
            if (!user) return;

            const isLiked = await toggleLike(item.id, user.uid);

            setPosts(prevPosts => {
                return prevPosts.map(post => {
                    if (post.id === item.id) {
                        return {
                            ...post,
                            likes: isLiked ? post.likes + 1 : post.likes - 1,
                            likedBy: isLiked
                                ? [...(post.likedBy || []), user.uid]
                                : (post.likedBy || []).filter(id => id !== user.uid)
                        };
                    }
                    return post;
                });
            });
        } catch (error) {
            console.error(error);
        }
    };

    const handleDeletePost = async (item) => {
        try {
            setLoading(true);
            await deletePost(item.id, item.imageUrl, auth.currentUser?.uid);

            // Remove from local state
            setPosts(prevPosts => prevPosts.filter(post => post.id !== item.id));

        } catch (error) {
            console.error("Failed to delete post:", error);
            // Optionally show alert
        } finally {
            setLoading(false);
        }
    };

    const handleComment = (item) => {
        navigation.navigate('Comments', { postId: item.id, postUserName: item.userName });
    };

    const handleProfile = (userId) => {
        // Navigate to user profile if implemented, or generic profile view
        // navigation.navigate('UserProfile', { userId });
        console.log("Navigate to profile:", userId);
    };

    const openArticle = (url) => {
        Linking.openURL(url);
    };

    const renderNewsItem = ({ item }) => (
        <TouchableOpacity style={styles.newsCard} onPress={() => openArticle(item.link)}>
            <Image source={{ uri: item.imageUrl }} style={styles.newsImage} />
            <View style={styles.newsContent}>
                <Text style={styles.newsTitle} numberOfLines={2}>{item.title}</Text>
                <Text style={styles.newsDate}>{new Date(item.pubDate).toLocaleDateString()}</Text>
                <Text style={styles.readMore}>Read on Vogue ›</Text>
            </View>
        </TouchableOpacity>
    );

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <Text style={styles.headerTitle}>Trending</Text>

                {/* Custom Tab Control */}
                <View style={styles.tabContainer}>
                    <TouchableOpacity
                        style={[styles.tab, activeTab === 'community' && styles.activeTab]}
                        onPress={() => setActiveTab('community')}
                    >
                        <Text style={[styles.tabText, activeTab === 'community' && styles.activeTabText]}>Community</Text>
                    </TouchableOpacity>
                    <View style={styles.tabDivider} />
                    <TouchableOpacity
                        style={[styles.tab, activeTab === 'news' && styles.activeTab]}
                        onPress={() => setActiveTab('news')}
                    >
                        <Text style={[styles.tabText, activeTab === 'news' && styles.activeTabText]}>News</Text>
                    </TouchableOpacity>
                </View>

                {activeTab === 'community' && (
                    <TouchableOpacity style={styles.addButton} onPress={() => navigation.navigate('CreatePost')}>
                        <Ionicons name="add-circle-outline" size={28} color={COLORS.text} />
                    </TouchableOpacity>
                )}
            </View>

            <FlatList
                data={activeTab === 'community' ? posts : newsItems}
                renderItem={({ item }) => (
                    activeTab === 'community' ? (
                        <FeedPost
                            item={item}
                            userId={auth.currentUser?.uid}
                            onLike={handleLike}
                            onComment={handleComment}
                            onProfile={handleProfile}
                            onDelete={handleDeletePost}
                        />
                    ) : (
                        renderNewsItem({ item })
                    )
                )}
                keyExtractor={item => item.id}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
                contentContainerStyle={{ paddingBottom: 20 }}
                showsVerticalScrollIndicator={false}
                ListEmptyComponent={
                    !loading && (
                        <View style={styles.emptyState}>
                            <Ionicons name={activeTab === 'community' ? "images-outline" : "newspaper-outline"} size={64} color={COLORS.textMuted} />
                            <Text style={styles.emptyText}>No {activeTab === 'community' ? 'posts' : 'news'} yet</Text>
                        </View>
                    )
                }
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    header: {
        paddingTop: 50,
        paddingBottom: 10,
        backgroundColor: COLORS.background,
        borderBottomWidth: 0.5,
        borderBottomColor: COLORS.border,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 15,
        zIndex: 10,
    },
    headerTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: COLORS.text,
        fontFamily: 'System', // iOS clean font usually
    },
    tabContainer: {
        flexDirection: 'row',
        position: 'absolute',
        top: 55,
        left: 0,
        right: 0,
        justifyContent: 'center',
        alignItems: 'center',
        pointerEvents: 'box-none', // Let touches pass through if needed for sides, but buttons catch them
    },
    // Alternative tab style: simple text switcher in middle
    tab: {
        paddingHorizontal: 12,
        paddingVertical: 5,
    },
    activeTab: {
        // borderBottomWidth: 2,
        // borderBottomColor: COLORS.text,
    },
    tabText: {
        fontSize: 16,
        color: COLORS.textMuted,
        fontWeight: '600',
    },
    activeTabText: {
        color: COLORS.text,
        fontWeight: 'bold',
    },
    tabDivider: {
        width: 1,
        height: 14,
        backgroundColor: COLORS.border,
        marginHorizontal: 5,
    },
    addButton: {
        // positioned relatively in flex container now
    },
    newsCard: {
        margin: 15,
        marginBottom: 0,
        backgroundColor: COLORS.surface,
        borderRadius: 8, // Less rounded for news
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: COLORS.border,
    },
    newsImage: {
        width: '100%',
        height: 200,
        resizeMode: 'cover',
    },
    newsContent: {
        padding: 15,
    },
    newsTitle: {
        fontSize: 17,
        fontWeight: '700',
        color: COLORS.text,
        marginBottom: 8,
        lineHeight: 22,
    },
    newsDate: {
        fontSize: 12,
        color: COLORS.textMuted,
        marginBottom: 8,
    },
    readMore: {
        color: COLORS.primary, // Using primary color for link
        fontWeight: '600',
        fontSize: 13,
    },
    emptyState: {
        alignItems: 'center',
        paddingTop: 100,
    },
    emptyText: {
        marginTop: 10,
        color: COLORS.textMuted,
        fontSize: 16,
    },
});
