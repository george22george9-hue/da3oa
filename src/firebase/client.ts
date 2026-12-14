import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: 'AIzaSyANJFyKQs_IYPQUUnI8-Yx8bK1aAKAuiQ8',
  authDomain: 'ahmed-menna-2026.firebaseapp.com',
  projectId: 'ahmed-menna-2026',
  storageBucket: 'ahmed-menna-2026.firebasestorage.app',
  messagingSenderId: '863761118140',
  appId: '1:863761118140:web:ce167284c5acf13029f1b9',
};

export const ADMIN_EMAIL = 'george22george9@gmail.com';

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
export const db = getFirestore(app);
