
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyAkdbA1QXhwoKolLCE31Jk1N1r1kT2oCGQ",
  authDomain: "arena-2-f86c1.firebaseapp.com",
  projectId: "arena-2-f86c1",
  storageBucket: "arena-2-f86c1.firebasestorage.app",
  messagingSenderId: "438822183268",
  appId: "1:438822183268:web:048554297ee6a1938c1a71",
  measurementId: "G-R6TEVJHWE2"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const firebaseReady = true;
