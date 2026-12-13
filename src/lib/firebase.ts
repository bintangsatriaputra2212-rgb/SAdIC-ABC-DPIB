import { getApp, getApps, initializeApp, type FirebaseOptions } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// TEMPEL KODE const firebaseConfig = { ... } MILIKMU DI BAWAH INI
// (Salin langsung dari Firebase Console -> Project Settings -> Your apps)
const firebaseConfig: FirebaseOptions = {
  apiKey: "AIzaSyD-b_HJEwBsFUSdmvhJbv1VGa4LgzwFc3M",
  authDomain: "sadic-extrakurikuler-abc.firebaseapp.com",
  projectId: "sadic-extrakurikuler-abc",
  storageBucket: "sadic-extrakurikuler-abc.firebasestorage.app",
  messagingSenderId: "81205170025",
  appId: "1:81205170025:web:0784c338eb21a04277f7f8",
  measurementId: "G-MB1SDEK5X5"
};

export const isFirebaseConfigured =
  Boolean(firebaseConfig.apiKey) &&
  !String(firebaseConfig.apiKey).startsWith("TEMPEL_") &&
  Boolean(firebaseConfig.projectId) &&
  !String(firebaseConfig.projectId).startsWith("TEMPEL_");

// Hindari inisialisasi ganda saat Next.js melakukan Hot Reload
const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

export const db = getFirestore(app);
export const auth = getAuth(app);
export default app;
