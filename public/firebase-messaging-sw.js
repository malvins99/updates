// public/firebase-messaging-sw.js
importScripts('https://www.gstatic.com/firebasejs/9.22.2/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/9.22.2/firebase-messaging-compat.js');

// --- GANTI dengan firebase config kamu (hanya bagian public config) ---
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyBKjeKDNCcCRS2Ng3ve1JXu4JJ1Jft6cqA",
  authDomain: "projects-3b9a6.firebaseapp.com",
  projectId: "projects-3b9a6",
  storageBucket: "projects-3b9a6.firebasestorage.app",
  messagingSenderId: "502088476294",
  appId: "1:502088476294:web:8c01116e1076dc4f2ad307",
  measurementId: "G-75MH04RWT6"
};
// ---------------------------------------------------------------------

firebase.initializeApp(firebaseConfig);
const messaging = firebase.messaging();

messaging.onBackgroundMessage(function(payload) {
  // payload.notification.title, payload.notification.body
  const notificationTitle = payload?.notification?.title || 'Notifikasi';
  const notificationOptions = {
    body: payload?.notification?.body || '',
    data: payload?.data || {},
    // icon: '/icons/icon-192x192.png' // opsional
  };
  self.registration.showNotification(notificationTitle, notificationOptions);
});

// Optional: click handler
self.addEventListener('notificationclick', function(event) {
  event.notification.close();
  const urlToOpen = (event.notification.data && event.notification.data.url) || '/';
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then(windowClients => {
      for (let i = 0; i < windowClients.length; i++) {
        const client = windowClients[i];
        if (client.url === urlToOpen && 'focus' in client) return client.focus();
      }
      if (clients.openWindow) return clients.openWindow(urlToOpen);
    })
  );
});
