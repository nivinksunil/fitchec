import { Ionicons } from '@expo/vector-icons';
import { useRef, useState } from 'react';
import { Animated, Dimensions, KeyboardAvoidingView, PanResponder, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { COLORS } from '../constants/theme';

const { width, height } = Dimensions.get('window');

export default function FitBot() {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([
        { id: 1, text: "Hi! I'm FitBot, your AI fashion stylist! How can I help you today?", sender: 'bot' }
    ]);
    const [inputText, setInputText] = useState('');

    // Draggable position
    const pan = useRef(new Animated.ValueXY({ x: width - 80, y: height - 200 })).current;

    const panResponder = useRef(
        PanResponder.create({
            onStartShouldSetPanResponder: () => !isOpen,
            onMoveShouldSetPanResponder: () => !isOpen,
            onPanResponderGrant: () => {
                pan.setOffset({
                    x: pan.x._value,
                    y: pan.y._value
                });
                pan.setValue({ x: 0, y: 0 }); // reset value to avoid jump
            },
            onPanResponderMove: Animated.event(
                [null, { dx: pan.x, dy: pan.y }],
                { useNativeDriver: false }
            ),
            onPanResponderRelease: (e, gestureState) => {
                pan.flattenOffset();

                // Check if it was a tap (very small movement)
                if (Math.abs(gestureState.dx) < 5 && Math.abs(gestureState.dy) < 5) {
                    setIsOpen(true);
                    return;
                }

                // Boundary checks
                let newX = pan.x._value;
                let newY = pan.y._value;

                // Keep within horizontal bounds (padding of 20)
                if (newX < 20) newX = 20;
                if (newX > width - 80) newX = width - 80;

                // Keep within vertical bounds
                if (newY < 50) newY = 50; // Top padding
                if (newY > height - 100) newY = height - 100; // Bottom padding

                // Snap back animation
                Animated.spring(pan, {
                    toValue: { x: newX, y: newY },
                    useNativeDriver: false,
                    friction: 5
                }).start();
            }
        })
    ).current;

    const handleSend = async () => {
        if (!inputText.trim()) return;

        const userMessage = {
            id: Date.now(),
            text: inputText,
            sender: 'user'
        };

        setMessages(prev => [...prev, userMessage]);
        const currentInput = inputText;
        setInputText('');

        // Show typing indicator
        const typingMessage = {
            id: Date.now() + 0.5,
            text: 'Typing...',
            sender: 'bot',
            isTyping: true
        };
        setMessages(prev => [...prev, typingMessage]);

        try {
            // Get AI response
            const { getFashionAdvice } = require('../services/aiService');
            const aiResponse = await getFashionAdvice(currentInput);

            // Remove typing indicator and add real response
            setMessages(prev => {
                const filtered = prev.filter(m => !m.isTyping);
                return [...filtered, {
                    id: Date.now() + 1,
                    text: aiResponse,
                    sender: 'bot'
                }];
            });
        } catch (error) {
            console.error('AI Error:', error);
            // Remove typing indicator and show error
            setMessages(prev => {
                const filtered = prev.filter(m => !m.isTyping);
                return [...filtered, {
                    id: Date.now() + 1,
                    text: "I'm having trouble connecting right now. Please try again!",
                    sender: 'bot'
                }];
            });
        }
    };

    if (isOpen) {
        return (
            <View style={styles.chatContainer}>
                <KeyboardAvoidingView
                    behavior={Platform.OS === "ios" ? "padding" : "height"}
                    style={styles.chatContent}
                >
                    {/* Header */}
                    <View style={styles.chatHeader}>
                        <View style={styles.botInfo}>
                            <View style={styles.botAvatar}>
                                <Ionicons name="sparkles" size={20} color={COLORS.white} />
                            </View>
                            <View>
                                <Text style={styles.botName}>FitBot</Text>
                                <Text style={styles.botStatus}>AI Fashion Stylist</Text>
                            </View>
                        </View>
                        <TouchableOpacity onPress={() => setIsOpen(false)}>
                            <Ionicons name="close" size={28} color={COLORS.text} />
                        </TouchableOpacity>
                    </View>

                    {/* Messages */}
                    <ScrollView
                        style={styles.messagesContainer}
                        contentContainerStyle={styles.messagesContent}
                    >
                        {messages.map((message) => (
                            <View
                                key={message.id}
                                style={[
                                    styles.messageBubble,
                                    message.sender === 'user' ? styles.userBubble : styles.botBubble
                                ]}
                            >
                                <Text style={[
                                    styles.messageText,
                                    message.sender === 'user' && styles.userText
                                ]}>
                                    {message.text}
                                </Text>
                            </View>
                        ))}
                    </ScrollView>

                    {/* Input */}
                    <View style={styles.inputContainer}>
                        <TextInput
                            style={styles.input}
                            placeholder="Ask me anything..."
                            placeholderTextColor={COLORS.textMuted}
                            value={inputText}
                            onChangeText={setInputText}
                            onSubmitEditing={handleSend}
                        />
                        <TouchableOpacity
                            style={styles.sendButton}
                            onPress={handleSend}
                        >
                            <Ionicons name="send" size={20} color={COLORS.white} />
                        </TouchableOpacity>
                    </View>
                </KeyboardAvoidingView>
            </View>
        );
    }

    return (
        <Animated.View
            style={[
                styles.fabContainer,
                {
                    transform: [
                        { translateX: pan.x },
                        { translateY: pan.y }
                    ]
                }
            ]}
            {...panResponder.panHandlers}
        >
            <View
                style={styles.fab}
            >
                <Ionicons name="sparkles" size={28} color={COLORS.white} />
            </View>
        </Animated.View>
    );
}

const styles = StyleSheet.create({
    fabContainer: {
        position: 'absolute',
        zIndex: 1000,
    },
    fab: {
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: COLORS.black,
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 8,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
    },
    chatContainer: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: COLORS.background,
        zIndex: 1000,
    },
    chatContent: {
        flex: 1,
    },
    chatHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingTop: 60,
        paddingBottom: 15,
        borderBottomWidth: 0.5,
        borderBottomColor: COLORS.border,
        backgroundColor: COLORS.background,
    },
    botInfo: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    botAvatar: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: COLORS.black,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    botName: {
        fontSize: 18,
        fontWeight: 'bold',
        color: COLORS.text,
    },
    botStatus: {
        fontSize: 12,
        color: COLORS.textLight,
    },
    messagesContainer: {
        flex: 1,
    },
    messagesContent: {
        padding: 20,
    },
    messageBubble: {
        maxWidth: '80%',
        padding: 12,
        borderRadius: 15,
        marginBottom: 10,
    },
    botBubble: {
        alignSelf: 'flex-start',
        backgroundColor: COLORS.surface,
    },
    userBubble: {
        alignSelf: 'flex-end',
        backgroundColor: COLORS.black,
    },
    messageText: {
        fontSize: 15,
        color: COLORS.text,
        lineHeight: 20,
    },
    userText: {
        color: COLORS.white,
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 15,
        borderTopWidth: 0.5,
        borderTopColor: COLORS.border,
        backgroundColor: COLORS.background,
    },
    input: {
        flex: 1,
        backgroundColor: COLORS.surface,
        borderRadius: 25,
        paddingHorizontal: 20,
        paddingVertical: 12,
        fontSize: 15,
        color: COLORS.text,
        marginRight: 10,
    },
    sendButton: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: COLORS.black,
        justifyContent: 'center',
        alignItems: 'center',
    },
});
