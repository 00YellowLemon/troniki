import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyAfkhpVXUi2uaT8inicMI644K6aiLoGqDQ",
  authDomain: "shopy-6065e.firebaseapp.com",
  projectId: "shopy-6065e",
  storageBucket: "shopy-6065e.firebasestorage.app",
  messagingSenderId: "596279535344",
  appId: "1:596279535344:web:fa1d5c8f3d3fcf6b988435",
  measurementId: "G-N3XDD1CYB8"
};

// Initialize Firebase
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);
const googleProvider = new GoogleAuthProvider();

// Initialize Analytics conditionally to avoid Node.js SSR error
let analytics = null;
if (typeof window !== "undefined") {
  // Dynamically import analytics only on client-side
  import("firebase/analytics")
    .then(({ getAnalytics }) => {
      analytics = getAnalytics(app);
    })
    .catch((err) => {
      console.warn("Firebase Analytics failed to initialize", err);
    });
}

export { app, auth, googleProvider, analytics, db, storage };
