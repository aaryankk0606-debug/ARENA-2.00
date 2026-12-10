// 1. Create a Firebase project at https://console.firebase.google.com/
// 2. Add a Web App and copy its Firebase configuration below.
// 3. Enable Firestore Database and Authentication (Email/Password).
// 4. Replace every placeholder value. Never put an admin password here.
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "PASTE_YOUR_FIREBASE_API_KEY",
  authDomain: "PASTE_YOUR_PROJECT_ID.firebaseapp.com",
  projectId: "PASTE_YOUR_PROJECT_ID",
  storageBucket: "PASTE_YOUR_PROJECT_ID.appspot.com",
  messagingSenderId: "PASTE_YOUR_MESSAGING_SENDER_ID",
  appId: "PASTE_YOUR_FIREBASE_APP_ID"
};

const configured = !firebaseConfig.apiKey.startsWith("PASTE_") &&
                   !firebaseConfig.projectId.startsWith("PASTE_");

let db = null;
if (configured) {
  const app = initializeApp(firebaseConfig);
  db = getFirestore(app);
}
const firebaseReady = Boolean(db);
export { db, firebaseReady };
