import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBl8jtAJleWKtqi4y-7fTppNvBrpbe5w0M",
  authDomain: "pet-nestify.firebaseapp.com",
  projectId: "pet-nestify",
  storageBucket: "pet-nestify.firebasestorage.app",
  messagingSenderId: "38614395328",
  appId: "1:38614395328:web:e932a2520dc52cfbc04025",
  measurementId: "G-RCQH8YZE39"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
