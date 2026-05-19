import { getApp, getApps, initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore, setLogLevel } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyAoiG-6jzkdis9kQDK44W2AyRtAqm6W52o",
  authDomain: "dnyansagar-classes-31462.firebaseapp.com",
  projectId: "dnyansagar-classes-31462",
  messagingSenderId: "980292426663",
  appId: "1:980292426663:web:f1c78fb0c10d1d2873f482",
  measurementId: "G-V2BRHJNZEF",
};

// Keep a single Firebase app instance across hot reloads in development.
export const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
export const auth = getAuth(app);
setLogLevel("silent");
export const db = getFirestore(app);
