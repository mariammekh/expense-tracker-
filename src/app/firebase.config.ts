import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyAhlZ2mtUQKCTfHLzQoBPDmuIwMaQccUx0",
  authDomain: "expensetracker-df27c.firebaseapp.com",
  projectId: "expensetracker-df27c",
  storageBucket: "expensetracker-df27c.firebasestorage.app",
  messagingSenderId: "131241957448",
  appId: "1:131241957448:web:527f3823964b9f469ea07d",
  measurementId: "G-3KJ6F2SLZP"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);