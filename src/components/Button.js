import { ActivityIndicator, StyleSheet, Text, TouchableOpacity } from 'react-native';
import { COLORS } from '../constants/theme';

export default function Button({ title, onPress, loading, type = 'primary', style }) {
    const backgroundColor = type === 'primary' ? COLORS.black : 'transparent';
    const textColor = type === 'primary' ? COLORS.white : COLORS.black;
    const border = type === 'outline' ? { borderWidth: 1, borderColor: COLORS.border } : {};

    return (
        <TouchableOpacity
            style={[styles.button, { backgroundColor }, border, style]}
            onPress={onPress}
            disabled={loading}
        >
            {loading ? (
                <ActivityIndicator color={textColor} />
            ) : (
                <Text style={[styles.text, { color: textColor }]}>{title}</Text>
            )}
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    button: {
        paddingVertical: 16,
        paddingHorizontal: 24,
        borderRadius: 25,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 10,
        width: '100%',
    },
    text: {
        fontSize: 15,
        fontWeight: '600',
    },
});
