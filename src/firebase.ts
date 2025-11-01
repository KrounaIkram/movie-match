// Import Firebase SDK
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// ⚠️ Remplace par tes informations Firebase
const firebaseConfig = {
  apiKey: "AIzaSyAuYVEHxo3C5ZIw1f0Co2b0jJFQNMcgSjg",
  authDomain: "movie-match-64f63.firebaseapp.com",
  projectId: "movie-match-64f63",
  storageBucket: "movie-match-64f63.firebasestorage.app",
  messagingSenderId: "886800798439",
  appId: "1:886800798439:web:737f186f379f5a79cac842",
};

// Initialise Firebase
const app = initializeApp(firebaseConfig);

// Exporte auth et db
export const auth = getAuth(app);
export const db = getFirestore(app);
