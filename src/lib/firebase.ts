import { getApps, initializeApp, type FirebaseApp, type FirebaseOptions } from "firebase/app";
import { getAuth, type Auth } from "firebase/auth";
import { getFirestore, type Firestore } from "firebase/firestore";

function parseFirebaseConfig(): FirebaseOptions | null {
  const raw = process.env.NEXT_PUBLIC_FIREBASE_CONFIG;
  if (!raw || raw.trim() === "" || raw.trim() === "{}") {
    return null;
  }

  try {
    const parsed = JSON.parse(raw) as Partial<FirebaseOptions>;
    if (parsed && typeof parsed.apiKey === "string" && parsed.apiKey.length > 0 && typeof parsed.projectId === "string" && parsed.projectId.length > 0) {
      return parsed as FirebaseOptions;
    }
    return null;
  } catch {
    return null;
  }
}

const firebaseConfig = parseFirebaseConfig();

let app: FirebaseApp | null = null;
let authInstance: Auth | null = null;
let dbInstance: Firestore | null = null;

if (firebaseConfig) {
  app = getApps().length > 0 ? getApps()[0] : initializeApp(firebaseConfig);
  authInstance = getAuth(app);
  dbInstance = getFirestore(app);
}

export const isFirebaseConfigured = Boolean(app && authInstance && dbInstance);
export const auth = authInstance;
export const db = dbInstance;

export function getFirebaseErrorMessage(error: unknown): string {
  if (typeof error === "object" && error !== null && "code" in error) {
    const code = String((error as { code: unknown }).code);
    switch (code) {
      case "auth/invalid-credential":
      case "auth/wrong-password":
      case "auth/user-not-found":
        return "Incorrect email or password. Please check your details and try again.";
      case "auth/email-already-in-use":
        return "An account with this email already exists. Try signing in instead.";
      case "auth/weak-password":
        return "Password should be at least 6 characters long.";
      case "auth/invalid-email":
        return "Please enter a valid email address.";
      case "auth/popup-closed-by-user":
        return "Sign-in window was closed before completing.";
      case "auth/popup-blocked":
        return "Pop-up was blocked by your browser. Please allow pop-ups for this site.";
      case "auth/too-many-requests":
        return "Too many attempts. Please wait a moment and try again.";
      case "auth/operation-not-allowed":
        return "This sign-in method is not enabled for this project.";
      case "auth/network-request-failed":
        return "Network error. Check your connection and try again.";
      default:
        break;
    }
  }

  if (error instanceof Error && error.message) {
    return error.message;
  }
  return "Something went wrong. Please try again.";
}
