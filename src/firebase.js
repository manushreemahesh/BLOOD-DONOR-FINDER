// src/firebase.js
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBXXjCc_n0QKjd5aDxf-mVhoVpYC9LDqwY",
  authDomain: "bloodfinder-69af1.firebaseapp.com",
  projectId: "bloodfinder-69af1",
  storageBucket: "bloodfinder-69af1.appspot.com",
  messagingSenderId: "195180268369",
  appId: "1:195180268369:web:992046b082902068b1e170",
};

// ✅ Initialize Firebase
const app = initializeApp(firebaseConfig);

// ✅ Initialize Firestore
const db = getFirestore(app);

// ✅ Export Firestore
export { db };
