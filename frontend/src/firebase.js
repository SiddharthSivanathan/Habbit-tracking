import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCh5NDxyihEY3hP_vP_XMx7uzFDzQ1PGLQ",
  authDomain: "trackzen-67338.firebaseapp.com",
  projectId: "trackzen-67338",
  storageBucket: "trackzen-67338.firebasestorage.app",
  messagingSenderId: "61579212973",
  appId: "1:61579212973:web:fbaed26ff05768e3c62e24",
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app); 