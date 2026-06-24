importScripts(
  "https://www.gstatic.com/firebasejs/11.0.0/firebase-app-compat.js"
);
importScripts(
  "https://www.gstatic.com/firebasejs/11.0.0/firebase-messaging-compat.js"
);

firebase.initializeApp({
  apiKey: "AIzaSyB2nLVFWO3u6SaOd4BioHPdxvckUXdqd7Y",
  authDomain: "talabatek-4bea7.firebaseapp.com",
  projectId: "talabatek-4bea7",
  storageBucket: "talabatek-4bea7.firebasestorage.app",
  messagingSenderId: "119008136494",
  appId: "1:119008136494:web:ec83935ba695c71095bebf",
  measurementId: "G-7YZRYF3M21",
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  console.log("Received background message:", payload);
  const notificationTitle = payload.notification?.title || "Background Message";
  const notificationOptions = {
    body: payload.notification?.body || "",
    icon: "/logo.png",
    tag: Date.now().toString(), // ✅ ensures unique
  };
  return self.registration.showNotification(
    notificationTitle,
    notificationOptions
  );
});

self.addEventListener("push", (event) => {
  if (!event.data) return;
  const data = event.data.json();
  console.log("Push event received:", data);

  const title = data.notification?.title || "Message";
  const options = {
    body: data.notification?.body || "",
    icon: "/logo.png",
    tag: Date.now().toString(),
    renotify: true,
  };

  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(clients.openWindow("https://talabatk.top"));
});
