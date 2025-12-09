// lib/firebase.ts
import { initializeApp, getApps } from 'firebase/app';
import { getMessaging, getToken, onMessage } from 'firebase/messaging';

const firebaseConfig = {
  apiKey: "AIzaSyBKjeKDNCcCRS2Ng3ve1JXu4JJ1Jft6cqA",
  authDomain: "projects-3b9a6.firebaseapp.com",
  projectId: "projects-3b9a6",
  storageBucket: "projects-3b9a6.firebasestorage.app",
  messagingSenderId: "502088476294",
  appId: "1:502088476294:web:8c01116e1076dc4f2ad307",
  measurementId: "G-75MH04RWT6"
};

if (!getApps().length) {
  initializeApp(firebaseConfig);
}

export function initMessaging() {
  try {
    return getMessaging();
  } catch (err) {
    console.error('initMessaging error', err);
    return null;
  }
}


export function onForegroundMessage(cb: (payload: any) => void) {
  const messaging = initMessaging();
  if (!messaging) return;
  onMessage(messaging, (payload) => {
    cb(payload);
  });
}
