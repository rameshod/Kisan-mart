importScripts("https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js");

firebase.initializeApp({
  apiKey: "AIzaSyB1nKBko4XsikdBzW5UbI3h0VCh1HB9Y5M",
  authDomain: "kisan-mart-ac869.firebaseapp.com",
  databaseURL: "https://kisan-mart-ac869-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "kisan-mart-ac869",
  storageBucket: "kisan-mart-ac869.firebasestorage.app",
  messagingSenderId: "48069243064",
  appId: "1:48069243064:web:e6f50156618d4d5359444d",
  measurementId: "G-NHTPNS2QG7"
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  const title = payload.notification?.title || "Kisan Mart";
  const options = {
    body: payload.notification?.body || "નવી અપડેટ આવી છે!",
    icon: "icon-512.png",
    badge: "icon-512.png"
  };
  self.registration.showNotification(title, options);
});
