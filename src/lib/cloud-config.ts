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
/**
 * Google sign-in helper on the app's own site. iPhone home-screen apps block
 * the helper when it lives on another site (sarman-app.firebaseapp.com),
 * so on the live site it is served from the root of mo-badawi.github.io (the
 * "mo-badawi.github.io" repository, files under /__/auth/ and /__/firebase/).
 * Turn on only once those files are online.
 */
const OWN_AUTH_HELPER = { host: "mo-badawi.github.io", live: false };
const authDomain =
  OWN_AUTH_HELPER.live && typeof window !== "undefined" && window.location.hostname === OWN_AUTH_HELPER.host ? OWN_AUTH_HELPER.host : "sarman-app.firebaseapp.com";

export const FIREBASE_CONFIG = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY ?? "AIzaSyCzup23jLums-9DrTocNF4m0R9KrZia3ms",
  authDomain,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ?? "sarman-app",
  storageBucket: "sarman-app.firebasestorage.app",
  messagingSenderId: "272650199324",
  appId: "1:272650199324:web:915c2632a7386ffb715ad9",
};

export const FIREBASE_EMULATOR: string = process.env.NEXT_PUBLIC_FIREBASE_EMULATOR ?? "";
