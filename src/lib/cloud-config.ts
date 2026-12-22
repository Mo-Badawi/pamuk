/**
 * Firebase connection (accounts + progress database).
 *
 * These values are PUBLIC by design: a Firebase web config only identifies the
 * project. What anyone can read or write is decided by the Firestore security
 * rules in firebase/firestore.rules (each signed-in user can read and write
 * only their own progress document, nothing else).
 *
 * To run fully offline with accounts stored on the device, build with
 * NEXT_PUBLIC_FIREBASE_API_KEY="" (the automated tests do this).
 * NEXT_PUBLIC_FIREBASE_EMULATOR="127.0.0.1" points the app at the local
 * Firebase emulators instead of the real project (used by the cloud tests).
 */
export const FIREBASE_CONFIG = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY ?? "AIzaSyA9V0MB88lZ87rAEaz6_YQ_p2vA5_pAgLg",
  authDomain: "turkish-academy.firebaseapp.com",
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ?? "turkish-academy",
  storageBucket: "turkish-academy.firebasestorage.app",
  messagingSenderId: "945341552565",
  appId: "1:945341552565:web:11360081408e709794abfc",
};

export const FIREBASE_EMULATOR: string = process.env.NEXT_PUBLIC_FIREBASE_EMULATOR ?? "";
