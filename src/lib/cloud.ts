/**
 * Firebase backend: accounts (Firebase Authentication) and progress sync
 * (Firestore document `learners/{uid}`, one JSON document per user — see
 * firebase/firestore.rules).
 *
 * Everything here is optional: when no project is configured (cloud-config.ts)
 * `cloudEnabled` is false and the app keeps its device-only accounts.
 * The app always works from its local copy; the cloud copy is a synced backup,
 * so lessons keep working offline and are uploaded when the connection returns.
 */
import { type FirebaseApp, initializeApp } from "firebase/app";
import {
  type Auth,
  connectAuthEmulator,
  createUserWithEmailAndPassword,
  deleteUser,
  EmailAuthProvider,
  getAuth,
  GoogleAuthProvider,
  reauthenticateWithCredential,
  reauthenticateWithPopup,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  getRedirectResult,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  updateProfile,
  type User as FirebaseUser,
} from "firebase/auth";
import { connectFirestoreEmulator, deleteDoc, doc, type Firestore, getDoc, getFirestore, setDoc, setLogLevel } from "firebase/firestore/lite";
import { FIREBASE_CONFIG, FIREBASE_EMULATOR } from "./cloud-config";
import type { UserData } from "./model";

export const cloudEnabled = Boolean(FIREBASE_CONFIG.apiKey && FIREBASE_CONFIG.projectId);
export const SCHEMA_VERSION = 1;
const COLLECTION = "learners";

/** The signed-in person, as the rest of the app sees them. */
export interface CloudUser {
  id: string;
  email: string;
  name: string;
}

let fb: { app: FirebaseApp; auth: Auth; db: Firestore } | null = null;

function client() {
  if (!cloudEnabled || typeof window === "undefined") return null;
  if (!fb) {
    const app = initializeApp(FIREBASE_CONFIG);
    const auth = getAuth(app);
    const db = getFirestore(app);
    // Being offline is normal here (the sync status shows it), so no console noise for failed requests.
    setLogLevel("silent");
    if (FIREBASE_EMULATOR) {
      connectAuthEmulator(auth, `http://${FIREBASE_EMULATOR}:9099`, { disableWarnings: true });
      connectFirestoreEmulator(db, FIREBASE_EMULATOR, 8080);
    }
    fb = { app, auth, db };
  }
  return fb;
}

const toUser = (u: FirebaseUser): CloudUser => ({ id: u.uid, email: (u.email ?? "").toLowerCase(), name: u.displayName ?? "" });
const code = (e: unknown) => String((e as { code?: string })?.code ?? "");
const isNetwork = (e: unknown) => code(e) === "auth/network-request-failed" || code(e) === "unavailable" || e instanceof TypeError;
/** Where links in Firebase's emails (verify, reset) bring the user back to. */
const continueUrl = () => ({ url: `${window.location.origin}${window.location.pathname}` });

export type SignUpResult = { kind: "session"; user: CloudUser } | { kind: "exists" } | { kind: "error"; network: boolean };
export type SignInResult = { kind: "session"; user: CloudUser } | { kind: "wrong" } | { kind: "cancelled" } | { kind: "redirecting" } | { kind: "error"; network: boolean };

/** Opened from the phone's home screen (installed app), not in a browser tab. */
export function isInstalledApp() {
  if (typeof window === "undefined") return false;
  return window.matchMedia?.("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
}
const isIOS = () => typeof navigator !== "undefined" && (/iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.userAgent.includes("Macintosh") && navigator.maxTouchPoints > 1));

/**
 * How "Continue with Google" can work here:
 * - popup: normal browsers (laptop, phone browser tab);
 * - redirect: Android home-screen app — a popup opens in a separate window
 *   that can't report back, a full-page redirect can;
 * - unavailable: iPhone home-screen app — iOS keeps the app's storage apart
 *   from Safari and blocks the sign-in helper frame (it lives on another site,
 *   the Firebase auth domain), so neither way can finish. Email works.
 */
export function googleSignInMode(): "popup" | "redirect" | "unavailable" {
  if (!isInstalledApp()) return "popup";
  // With the helper on the app's own site (cloud-config.ts) iOS allows it: redirect works there too.
  const ownHelper = FIREBASE_CONFIG.authDomain === window.location.hostname;
  return isIOS() && !ownHelper ? "unavailable" : "redirect";
}

export async function cloudSignUp(name: string, email: string, password: string): Promise<SignUpResult> {
  const c = client();
  if (!c) return { kind: "error", network: false };
  try {
    const { user } = await createUserWithEmailAndPassword(c.auth, email, password);
    if (name) await updateProfile(user, { displayName: name.slice(0, 80) }).catch(() => {});
    // A courtesy check of the address; the account works right away.
    void sendEmailVerification(user, continueUrl()).catch(() => {});
    return { kind: "session", user: { ...toUser(user), name: name || user.displayName || "" } };
  } catch (e) {
    if (code(e) === "auth/email-already-in-use") return { kind: "exists" };
    return { kind: "error", network: isNetwork(e) };
  }
}

export async function cloudSignIn(email: string, password: string): Promise<SignInResult> {
  const c = client();
  if (!c) return { kind: "error", network: false };
  try {
    const { user } = await signInWithEmailAndPassword(c.auth, email, password);
    return { kind: "session", user: toUser(user) };
  } catch (e) {
    const k = code(e);
    if (k === "auth/invalid-credential" || k === "auth/wrong-password" || k === "auth/user-not-found" || k === "auth/invalid-email" || k === "auth/invalid-login-credentials") return { kind: "wrong" };
    return { kind: "error", network: isNetwork(e) };
  }
}

export async function cloudSignInWithGoogle(): Promise<SignInResult> {
  const c = client();
  if (!c) return { kind: "error", network: false };
  try {
    if (googleSignInMode() === "redirect") {
      // Leaves the page; the result is picked up by cloudGoogleRedirectResult() on return.
      await signInWithRedirect(c.auth, new GoogleAuthProvider());
      return { kind: "redirecting" };
    }
    const { user } = await signInWithPopup(c.auth, new GoogleAuthProvider());
    return { kind: "session", user: toUser(user) };
  } catch (e) {
    const k = code(e);
    if (k === "auth/popup-closed-by-user" || k === "auth/cancelled-popup-request" || k === "auth/user-cancelled") return { kind: "cancelled" };
    // A blocked popup (strict phone browsers): fall back to the full-page way.
    if (k === "auth/popup-blocked" && !isIOS()) {
      try {
        await signInWithRedirect(c.auth, new GoogleAuthProvider());
        return { kind: "redirecting" };
      } catch (e2) {
        return { kind: "error", network: isNetwork(e2) };
      }
    }
    return { kind: "error", network: isNetwork(e) };
  }
}

/** After coming back from Google's page (redirect sign-in): the signed-in person, if any. */
export async function cloudGoogleRedirectResult(): Promise<SignInResult | null> {
  const c = client();
  if (!c) return null;
  try {
    const r = await getRedirectResult(c.auth);
    return r ? { kind: "session", user: toUser(r.user) } : null;
  } catch (e) {
    const k = code(e);
    if (k === "auth/user-cancelled" || k === "auth/redirect-cancelled-by-user") return { kind: "cancelled" };
    return { kind: "error", network: isNetwork(e) };
  }
}

export async function cloudSignOut(): Promise<void> {
  const c = client();
  if (!c) return;
  try {
    await signOut(c.auth);
  } catch {
    /* offline: the local session is cleared anyway */
  }
}

export async function cloudUser(): Promise<CloudUser | null> {
  const c = client();
  if (!c) return null;
  await c.auth.authStateReady();
  return c.auth.currentUser ? toUser(c.auth.currentUser) : null;
}

export async function cloudRequestReset(email: string): Promise<"ok" | "error"> {
  const c = client();
  if (!c) return "error";
  try {
    await sendPasswordResetEmail(c.auth, email, continueUrl());
    return "ok";
  } catch (e) {
    // Do not reveal whether an address has an account.
    return code(e) === "auth/user-not-found" ? "ok" : "error";
  }
}

export interface RemoteState {
  data: UserData;
  updatedAt: number;
}

export async function loadState(userId: string): Promise<RemoteState | null | "error"> {
  const c = client();
  if (!c) return "error";
  try {
    const snap = await getDoc(doc(c.db, COLLECTION, userId));
    if (!snap.exists()) return null;
    const d = JSON.parse(String(snap.get("json"))) as UserData;
    return { data: d, updatedAt: d.updatedAt ?? 0 };
  } catch {
    return "error";
  }
}

export async function saveState(userId: string, data: UserData): Promise<boolean> {
  const c = client();
  if (!c) return false;
  try {
    // Stored as one JSON string: Firestore rejects undefined values and nested arrays.
    await setDoc(doc(c.db, COLLECTION, userId), { json: JSON.stringify(data), schemaVersion: SCHEMA_VERSION, updatedAt: Date.now() });
    return true;
  } catch {
    return false;
  }
}

/**
 * Deletes the progress document and then the account itself.
 * Firebase only deletes an account shortly after signing in, so the person
 * confirms who they are first (password, or the Google window).
 */
export async function cloudDeleteAccount(askPassword: () => string | null): Promise<"ok" | "cancelled" | "wrong" | "error"> {
  const c = client();
  const user = c?.auth.currentUser;
  if (!c || !user) return "error";
  try {
    const last = Date.parse(user.metadata.lastSignInTime ?? "") || 0;
    if (Date.now() - last > 4 * 60_000) {
      if (user.providerData.some((p) => p.providerId === "google.com")) await reauthenticateWithPopup(user, new GoogleAuthProvider());
      else {
        const pw = askPassword();
        if (!pw) return "cancelled";
        await reauthenticateWithCredential(user, EmailAuthProvider.credential(user.email ?? "", pw));
      }
    }
    await deleteDoc(doc(c.db, COLLECTION, user.uid));
    await deleteUser(user);
    return "ok";
  } catch (e) {
    const k = code(e);
    if (k === "auth/invalid-credential" || k === "auth/wrong-password" || k === "auth/invalid-login-credentials") return "wrong";
    if (k === "auth/popup-closed-by-user" || k === "auth/cancelled-popup-request") return "cancelled";
    return "error";
  }
}
