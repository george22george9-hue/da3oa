import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import { initializeAppCheck, ReCaptchaV3Provider } from 'firebase/app-check';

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
export const storage = getStorage(app);

// App Check is env-guarded: without VITE_RECAPTCHA_V3_SITE_KEY the app runs
// exactly as before. Set the key in Vercel/Firebase after registering the app
// in Firebase Console > App Check, then enforce it there.
const appCheckKey = import.meta.env.VITE_RECAPTCHA_V3_SITE_KEY as string | undefined;
if (appCheckKey) {
  try {
    initializeAppCheck(app, {
      provider: new ReCaptchaV3Provider(appCheckKey),
      isTokenAutoRefreshEnabled: true,
    });
  } catch { /* never block guests because App Check failed to init */ }
}
