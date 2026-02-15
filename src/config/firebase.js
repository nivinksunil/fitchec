import AsyncStorage from '@react-native-async-storage/async-storage';
import { initializeApp } from 'firebase/app';
import { getReactNativePersistence, initializeAuth } from 'firebase/auth';

const firebaseConfig = {
  apiKey: "AIzaSyDePoOkr2CdM2xCnPmmDHt_EPlMosWpoDc",
  authDomain: "fitcheck-7160a.firebaseapp.com",
  projectId: "fitcheck-7160a",
  storageBucket: "fitcheck-7160a.firebasestorage.app",
  messagingSenderId: "1066753239794",
  appId: "1:1066753239794:web:2fd271941c05ebc7373e6b",
  measurementId: "G-69MCRFW4LX"
};

const app = initializeApp(firebaseConfig);

// Initialize Auth with AsyncStorage persistence for React Native
export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage)
});
