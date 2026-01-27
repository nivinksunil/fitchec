
import { Ionicons } from '@expo/vector-icons';
import { Camera } from 'expo-camera';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { WebView } from 'react-native-webview';
import { COLORS } from '../../constants/theme';

export default function ARTryOnScreen({ route, navigation }) {
    const { modelUrl, imageUrl } = route.params || {};
    const [hasPermission, setHasPermission] = useState(null);
    const [webviewLoaded, setWebviewLoaded] = useState(false);
    const webviewRef = useRef(null);

    useEffect(() => {
        (async () => {
            const { status } = await Camera.requestCameraPermissionsAsync();
            setHasPermission(status === 'granted');
        })();
    }, []);

    if (hasPermission === null) {
        return <View style={styles.center}><ActivityIndicator size="large" color={COLORS.primary} /></View>;
    }
    if (hasPermission === false) {
        return <View style={styles.center}><Text style={styles.text}>No access to camera</Text></View>;
    }

    // Pass data to WebView
    const injectedData = modelUrl ?
        JSON.stringify({ type: 'setModel', url: modelUrl }) :
        JSON.stringify({ type: 'setOutfit', url: imageUrl });

    const handleWebViewMessage = (event) => {
        try {
            const data = JSON.parse(event.nativeEvent.data);
            console.log("WebView Log:", data.message);
        } catch (e) {
            console.log("WebView Message:", event.nativeEvent.data);
        }
    };

    return (
        <View style={styles.container}>
            <WebView
                ref={webviewRef}
                style={styles.webview}
                source={require('../../../assets/ar/tryon.html')}
                originWhitelist={['*']}
                allowsInlineMediaPlayback
                javaScriptEnabled
                mediaPlaybackRequiresUserAction={false}
                allowFileAccess={true}
                allowUniversalAccessFromFileURLs={true}
                domStorageEnabled={true}
                onMessage={handleWebViewMessage}
                onLoadEnd={() => {
                    setWebviewLoaded(true);
                    // Inject data once loaded
                    if (webviewRef.current) {
                        console.log("Injecting data into WebView:", injectedData);
                        webviewRef.current.postMessage(injectedData);
                    }
                }}
            />

            {/* Overlay UI */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <Ionicons name="close-circle" size={40} color="white" />
                </TouchableOpacity>
            </View>

            {webviewLoaded && modelUrl && (
                <Text style={styles.debugText}>3D Mode</Text>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: 'black',
    },
    webview: {
        flex: 1,
        backgroundColor: 'transparent',
    },
    center: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: COLORS.background,
    },
    text: {
        color: COLORS.text,
        fontSize: 18,
    },
    header: {
        position: 'absolute',
        top: 50,
        left: 20,
        zIndex: 10,
    },
    backButton: {
        opacity: 0.8,
    },
    debugText: {
        position: 'absolute',
        bottom: 20,
        left: 20,
        color: 'white',
        backgroundColor: 'rgba(0,0,0,0.5)',
        padding: 5,
    }
});
