// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getFirestore } from "firebase/firestore";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBcG55TcriOsTy4s74cUCxNauKomwLD1pI",
  authDomain: "alwadi-resort-mangement-system.firebaseapp.com",
  projectId: "alwadi-resort-mangement-system",
  storageBucket: "alwadi-resort-mangement-system.firebasestorage.app",
  messagingSenderId: "284423938360",
  appId: "1:284423938360:web:2778807edcda866ddaa1cd",
  measurementId: "G-CQVNP731FR",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const analytics = getAnalytics(app);
export const db = getFirestore(app);
