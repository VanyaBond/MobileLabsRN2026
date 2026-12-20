import AsyncStorage from '@react-native-async-storage/async-storage';
import { getApp, getApps, initializeApp } from 'firebase/app';
import { getAuth, getReactNativePersistence, initializeAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { Platform } from 'react-native';
const firebaseConfig = {
  apiKey: 'AIzaSyB4G2IOEAFIus7uX184X5p2f8g-nC_YvAA',
  authDomain: 'mobile-labs-lab6.firebaseapp.com',
  projectId: 'mobile-labs-lab6',
  storageBucket: 'mobile-labs-lab6.firebasestorage.app',
  messagingSenderId: '128746242730',
  appId: '1:128746242730:web:221e5ecd11b82172d1c6d3',
};

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

let auth;
if (Platform.OS === 'web') {
  auth = getAuth(app);
} else {
  try {
    auth = initializeAuth(app, {
      persistence: getReactNativePersistence(AsyncStorage),
    });
  } catch (error) {
    auth = getAuth(app);
  }
}

const db = getFirestore(app);

export { app, auth, db };
