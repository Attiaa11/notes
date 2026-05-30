import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore"; 

const firebaseConfig = {
  apiKey: "AIzaSyDfgGmrTRpKKar1Hcm4EcfuyaTCZy9cOmw",
  authDomain: "notes-app-fa779.firebaseapp.com",
  projectId: "notes-app-fa779",
  storageBucket: "notes-app-fa779.firebasestorage.app",
  messagingSenderId: "643991901283",
  appId: "1:643991901283:web:22e3ffcffb8662860b9456"
};

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app); 