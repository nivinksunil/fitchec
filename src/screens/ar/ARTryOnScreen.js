
import { Ionicons } from '@expo/vector-icons';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as FileSystem from 'expo-file-system/legacy';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { WebView } from 'react-native-webview';
import { COLORS } from '../../constants/theme';

export default function ARTryOnScreen({ route, navigation }) {
    const { modelUrl, imageUrl, previewMode } = route.params || {};
    const [webviewLoaded, setWebviewLoaded] = useState(false);
    const [webviewError, setWebviewError] = useState(null);
    const [permission, requestPermission] = useCameraPermissions();
    const [htmlSource, setHtmlSource] = useState(null);
    const [preparing, setPreparing] = useState(true);
    const [facing, setFacing] = useState('back');
    const webviewRef = useRef(null);

    const rawModelUrl = modelUrl || imageUrl;

    const toggleCamera = () => {
        setFacing(current => (current === 'back' ? 'front' : 'back'));
    };

    // Request camera permissions (only for AR mode)
    useEffect(() => {
        if (previewMode) {
            return;
        }
        if (!permission) {
            requestPermission();
        }
    }, [previewMode, permission]);

    // Prepare everything: Write a relative viewer.html next to the model file
    // This avoids OOM errors from reading large GLB files into JS memory
    useEffect(() => {
        let cancelled = false;

        const prepare = async () => {
            if (!rawModelUrl) {
                setPreparing(false);
                return;
            }

            try {
                if (rawModelUrl.startsWith('http')) {
                    console.log('[ARTryOn] HTTP model URL, using standard approach');
                    setHtmlSource({ type: 'asset' });
                    setPreparing(false);
                    return;
                }

                // Ensure proper file:// prefix for Expo FileSystem
                let filePath = rawModelUrl;
                if (!filePath.startsWith('file://')) {
                    filePath = 'file://' + filePath;
                }

                console.log('[ARTryOn] Checking model file:', filePath);
                const fileInfo = await FileSystem.getInfoAsync(filePath);
                if (!fileInfo.exists) {
                    throw new Error('Model file not found: ' + filePath);
                }
                console.log('[ARTryOn] File exists, size:', fileInfo.size, 'bytes');

                // Extract directory and filename
                const lastSlashIndex = filePath.lastIndexOf('/');
                const modelDir = filePath.substring(0, lastSlashIndex + 1);
                const modelFilename = filePath.substring(lastSlashIndex + 1);

                console.log('[ARTryOn] Model Dir:', modelDir);
                console.log('[ARTryOn] Model Filename:', modelFilename);

                if (cancelled) return;

                const isPreview = !!previewMode;
                // For AR mode, we want TRANSPARENT background to show native camera
                const bgStyle = isPreview
                    ? 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)'
                    : 'transparent';
                const badgeText = isPreview ? '3D PREVIEW' : 'AR ACTIVE';

                // Generate HTML that loads the model via relative path
                const html = `<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0, user-scalable=no">
    <title>3D Viewer</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { margin: 0; overflow: hidden; background: ${bgStyle}; font-family: -apple-system, sans-serif; }
        canvas { display: block; width: 100vw; height: 100vh; position: absolute; top: 0; left: 0; z-index: 2; }
        /* Removed video element as we use native camera background */
        #loading { position: absolute; top: 0; left: 0; width: 100%; height: 100%; display: flex; flex-direction: column; justify-content: center; align-items: center; color: white; background: rgba(12,12,20,0.8); z-index: 100; }
        .spinner { width: 40px; height: 40px; border: 3px solid rgba(255,255,255,0.1); border-top: 3px solid #e94560; border-radius: 50%; animation: spin 1s linear infinite; margin-bottom: 20px; }
        @keyframes spin { to { transform: rotate(360deg); } }
        #loading-text { font-size: 14px; }
        #progress-bar { width: 150px; height: 2px; background: rgba(255,255,255,0.1); margin-top: 15px; border-radius: 1px; overflow: hidden; }
        #progress-fill { height: 100%; width: 0%; background: #e94560; transition: width 0.2s; }
        #mode-badge { position: absolute; top: 60px; right: 20px; background: #e94560; color: white; padding: 4px 12px; border-radius: 15px; font-size: 11px; font-weight: 700; z-index: 10; display: none; }
        .silhouette { position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); width: 220px; height: 450px; border: 2px dashed rgba(255,255,255,0.3); border-radius: 110px 110px 40px 40px; pointer-events: none; z-index: 5; display: ${isPreview ? 'none' : 'block'}; }
    </style>
</head>
<body>
    <div class="silhouette"></div>
    <div id="loading">
        <div class="spinner"></div>
        <div id="loading-text">Loading 3D model...</div>
        <div id="progress-bar"><div id="progress-fill"></div></div>
    </div>
    <div id="mode-badge">${badgeText}</div>
    <canvas id="output_canvas"></canvas>

    <script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>
    <script src="https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/loaders/GLTFLoader.js"></script>
    <script src="https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/controls/OrbitControls.js"></script>

    <script>
        function log(msg) {
            try { window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'log', message: msg })); } catch(e) {}
        }

        (async function() {
            try {
                if (typeof THREE === 'undefined') {
                    document.getElementById('loading-text').innerText = 'Failed to load 3D engine. Check internet connection.';
                    log('THREE undefined - CDN load failed');
                    return;
                }

                log('Three.js loaded, starting initialization...');

                var canvas = document.getElementById('output_canvas');
                if (!canvas) { throw new Error('Canvas element not found'); }
                log('Canvas found');

                var scene = new THREE.Scene();
                log('Scene created');
                
                var camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100);
                camera.position.set(0, 1.2, 3.5);
                log('Camera created');

                // Important: alpha: true for transparency
                var renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
                renderer.setSize(window.innerWidth, window.innerHeight);
                renderer.setClearColor(0x000000, 0); // Transparent background
                // Cap pixel ratio to 1.5 for performance on high-DPI devices
                renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
                log('Renderer created');

                scene.add(new THREE.AmbientLight(0xffffff, 2.5));
                var sun = new THREE.DirectionalLight(0xffffff, 4);
                sun.position.set(5, 10, 7);
                scene.add(sun);
                log('Lights added');

                var controls = new THREE.OrbitControls(camera, renderer.domElement);
                controls.target.set(0, 1.1, 0);
                controls.autoRotate = true;
                controls.enableDamping = true;
                log('Controls added');

                function animate() {
                    requestAnimationFrame(animate);
                    controls.update();
                    renderer.render(scene, camera);
                }
                animate();
                log('Animation loop started');

                // Load model using RELATIVE PATH!
                var modelUrl = './${modelFilename}';
                log('Attempting to load model from: ' + modelUrl);

                var loader = new THREE.GLTFLoader();
                loader.load(modelUrl, function(gltf) {
                    log('Model loaded successfully!');
                    var model = gltf.scene;
                    var box = new THREE.Box3().setFromObject(model);
                    var size = box.getSize(new THREE.Vector3());
                    var center = box.getCenter(new THREE.Vector3());
                    var scale = 1.8 / (size.y || 1);
                    model.scale.setScalar(scale);
                    model.position.set(-center.x * scale, -center.y * scale + 1.2, -center.z * scale);
                    scene.add(model);
                    document.getElementById('loading').style.display = 'none';
                    document.getElementById('mode-badge').style.display = 'block';
                }, function(xhr) {
                    if (xhr.total > 0) {
                        var pct = Math.round(xhr.loaded / xhr.total * 100);
                        document.getElementById('progress-fill').style.width = pct + '%';
                        document.getElementById('loading-text').innerText = 'Loading... ' + pct + '%';
                    } else {
                        log('Progress: ' + xhr.loaded + ' bytes');
                    }
                }, function(error) {
                    log('GLTFLoader error: ' + (error.message || JSON.stringify(error)));
                    document.getElementById('loading-text').innerText = 'Failed to load 3D model';
                    try { window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'error', message: 'GLTFLoader error: ' + (error.message || JSON.stringify(error)) })); } catch(e) {}
                });
            } catch (e) {
                log('CRITICAL ERROR: ' + e.message);
                document.getElementById('loading-text').innerText = 'Viewer Error: ' + e.message;
            }

            window.addEventListener('resize', function() {
                camera.aspect = window.innerWidth / window.innerHeight;
                camera.updateProjectionMatrix();
                renderer.setSize(window.innerWidth, window.innerHeight);
            });
        })();
    </script>
</body>
</html>`;

                // Write the HTML file to the SAME directory as the model
                // This is crucial for relative path loading to work
                const htmlPath = modelDir + 'viewer.html';
                console.log('[ARTryOn] Writing viewer HTML to:', htmlPath);

                await FileSystem.writeAsStringAsync(htmlPath, html);
                console.log('[ARTryOn] Viewer HTML written');

                if (!cancelled) {
                    setHtmlSource({ type: 'file', uri: htmlPath });
                    setPreparing(false);
                }

            } catch (e) {
                console.error('[ARTryOn] Prepare error:', e);
                if (!cancelled) {
                    setWebviewError('Failed to prepare: ' + e.message);
                    setPreparing(false);
                }
            }
        };

        prepare();
        return () => { cancelled = true; };
    }, [rawModelUrl, previewMode]);

    // For HTTP URLs, send via postMessage when ready
    const sendHttpUrl = () => {
        if (webviewRef.current && rawModelUrl && rawModelUrl.startsWith('http')) {
            const message = JSON.stringify({
                type: 'setModel',
                url: rawModelUrl,
                previewMode: !!previewMode,
            });
            console.log('[ARTryOn] Sending HTTP URL via postMessage');
            webviewRef.current.postMessage(message);
        }
    };

    const handleWebViewMessage = (event) => {
        try {
            const data = JSON.parse(event.nativeEvent.data);
            if (data.type === 'log') {
                console.log("[WV]", data.message);
            } else if (data.type === 'ready') {
                console.log("[ARTryOn] WebView ready");
                sendHttpUrl();
            } else if (data.type === 'error') {
                console.error("[WV Error]", data.message);
            }
        } catch (e) {
            console.log("WV:", event.nativeEvent.data);
        }
    };

    const webViewSource = htmlSource?.type === 'file'
        ? { uri: htmlSource.uri }
        : require('../../../assets/ar/tryon.html');

    if (!previewMode && !permission?.granted) {
        return (
            <View style={styles.center}>
                <Ionicons name="camera-reverse-outline" size={60} color={COLORS.error} />
                <Text style={[styles.text, { marginTop: 16 }]}>Camera access needed</Text>
                <Text style={styles.subtext}>AR mode requires camera permission.</Text>
                <TouchableOpacity onPress={requestPermission} style={[styles.goBackButton, { backgroundColor: COLORS.primary }]}>
                    <Text style={styles.goBackText}>Grant Permission</Text>
                </TouchableOpacity>
            </View>
        );
    }

    if (!rawModelUrl) {
        return (
            <View style={styles.center}>
                <Ionicons name="shirt-outline" size={70} color={COLORS.primary} />
                <Text style={[styles.text, { marginTop: 24, fontSize: 22 }]}>Ready to Try On?</Text>
                <Text style={[styles.subtext, { textAlign: 'center', marginTop: 12 }]}>
                    Go to your Wardrobe and select an item to see it in AR!
                </Text>
                <TouchableOpacity
                    onPress={() => navigation.navigate('Wardrobe')}
                    style={[styles.goBackButton, { backgroundColor: COLORS.primary }]}
                >
                    <Text style={styles.goBackText}>Open Wardrobe</Text>
                </TouchableOpacity>
            </View>
        );
    }

    if (preparing) {
        return (
            <View style={styles.center}>
                <ActivityIndicator size="large" color={COLORS.primary} />
                <Text style={[styles.text, { marginTop: 16 }]}>
                    {previewMode ? 'Preparing 3D Preview...' : 'Preparing AR view...'}
                </Text>
            </View>
        );
    }

    if (webviewError) {
        return (
            <View style={styles.center}>
                <Ionicons name="alert-circle-outline" size={60} color={COLORS.error} />
                <Text style={[styles.text, { marginTop: 16 }]}>Failed to Load</Text>
                <Text style={[styles.subtext, { textAlign: 'center', marginTop: 8 }]}>{webviewError}</Text>
                <TouchableOpacity
                    onPress={() => navigation.goBack()}
                    style={[styles.goBackButton, { backgroundColor: COLORS.error, marginTop: 24 }]}
                >
                    <Text style={styles.goBackText}>Go Back</Text>
                </TouchableOpacity>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            {/* Native Camera Background for AR Mode */}
            {!previewMode && (
                <CameraView
                    style={StyleSheet.absoluteFill}
                    facing={facing}
                    onMountError={(e) => console.error("Camera mount error:", e)}
                />
            )}

            <WebView
                ref={webviewRef}
                style={[styles.webview, !previewMode && { backgroundColor: 'transparent', opacity: 0.99 }]}
                source={webViewSource}
                originWhitelist={['*']}
                allowsInlineMediaPlayback
                javaScriptEnabled
                mediaPlaybackRequiresUserAction={false}
                allowFileAccess={true}
                allowUniversalAccessFromFileURLs={true}
                domStorageEnabled={true}
                mixedContentMode="always"
                onMessage={handleWebViewMessage}
                onLoadEnd={() => {
                    console.log('[ARTryOn] WebView loaded');
                    setWebviewLoaded(true);
                    if (htmlSource?.type === 'asset') {
                        sendHttpUrl();
                    }
                }}
                onError={(syntheticEvent) => {
                    const { nativeEvent } = syntheticEvent;
                    console.error('[ARTryOn] WebView error:', nativeEvent);
                    setWebviewError(nativeEvent.description || 'WebView failed to load');
                }}
            />

            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <Ionicons name="close-circle" size={40} color="white" />
                </TouchableOpacity>
                {previewMode && (
                    <Text style={styles.previewLabel}>3D Preview</Text>
                )}
                {!previewMode && (
                    <TouchableOpacity onPress={toggleCamera} style={styles.switchButton}>
                        <Ionicons name="camera-reverse" size={30} color="white" />
                    </TouchableOpacity>
                )}
            </View>
            {previewMode && (
                <View style={styles.previewHint}>
                    <Ionicons name="finger-print-outline" size={18} color="rgba(255,255,255,0.7)" />
                    <Text style={styles.previewHintText}>Drag to rotate • Pinch to zoom</Text>
                </View>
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
        padding: 20,
    },
    text: {
        color: COLORS.text,
        fontSize: 18,
        fontWeight: '600',
    },
    subtext: {
        color: COLORS.textLight,
        fontSize: 14,
    },
    goBackButton: {
        marginTop: 24,
        paddingHorizontal: 24,
        paddingVertical: 12,
        borderRadius: 12,
    },
    goBackText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '600',
    },
    header: {
        position: 'absolute',
        top: 50,
        left: 20,
        right: 20,
        zIndex: 10,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    backButton: {
        opacity: 0.8,
    },
    previewLabel: {
        color: 'rgba(255,255,255,0.8)',
        fontSize: 16,
        fontWeight: '600',
        backgroundColor: 'rgba(0,0,0,0.3)',
        paddingHorizontal: 14,
        paddingVertical: 6,
        borderRadius: 20,
    },
    previewHint: {
        position: 'absolute',
        bottom: 40,
        left: 0,
        right: 0,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 8,
        zIndex: 10,
    },
    previewHintText: {
        color: 'rgba(255,255,255,0.6)',
        fontSize: 13,
    },
    switchButton: {
        backgroundColor: 'rgba(0,0,0,0.3)',
        padding: 8,
        borderRadius: 20,
    },
});
