import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyC6N1In0pAaFJnyizSJjqoGsAqLKiycqXs",
  authDomain: "banck-api.firebaseapp.com",
  projectId: "banck-api",
  storageBucket: "banck-api.firebasestorage.app",
  messagingSenderId: "223594911102",
  appId: "1:223594911102:web:dd3f490560e94b36694f2f",
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
