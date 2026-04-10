import { initializeApp } from 'firebase/app';
import { getAuth, initializeAuth, type Auth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Firebase configuration - Your actual config from Firebase Console
const firebaseConfig = {
  apiKey: "AIzaSyAadlQ83Fny-8h1bFX1b7iRANMWlknqX1s",
  authDomain: "deep-detect-app.firebaseapp.com",
  projectId: "deep-detect-app",
  storageBucket: "deep-detect-app.firebasestorage.app",
  messagingSenderId: "386029047947",
  appId: "1:386029047947:web:cf3507ae3a9efd76fd048e",
  measurementId: "G-XHKZ22VWXT"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Web uses default browser persistence; native uses AsyncStorage via Firebase RN helper
let auth: Auth;
if (Platform.OS === 'web') {
  auth = getAuth(app);
} else {
  try {
    const { getReactNativePersistence } = require('firebase/auth');
    auth = initializeAuth(app, {
      persistence: getReactNativePersistence(AsyncStorage),
    });
  } catch (error) {
    console.warn('initializeAuth failed, falling back to getAuth:', error);
    auth = getAuth(app);
  }
}

// Initialize Firestore
const db = getFirestore(app);

export { auth, db };
export default app;
