import { getAnalytics } from 'firebase/analytics';
import { initializeApp } from 'firebase/app';

// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyCU3hFyHC93QjSSz-cTnsFYEd-bv8uGJdQ",
  authDomain: "kalakaar-73e71.firebaseapp.com",
  projectId: "kalakaar-73e71",
  storageBucket: "kalakaar-73e71.firebasestorage.app",
  messagingSenderId: "672141168115",
  appId: "1:672141168115:web:5fd8eeea6d80dd3e2d1686",
  measurementId: "G-345RNWW6LD"
};

const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);

export { app, analytics };
