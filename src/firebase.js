import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

const apiKey = (import.meta.env.VITE_FIREBASE_API_KEY || "").trim();
const authDomain = (import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "").trim();
const projectId = (import.meta.env.VITE_FIREBASE_PROJECT_ID || "").trim();
const appId = (import.meta.env.VITE_FIREBASE_APP_ID || "").trim();

export const isFirebaseAuthConfigured = Boolean(
  apiKey && authDomain && projectId
);

export const requireAuth = import.meta.env.VITE_REQUIRE_AUTH !== "false";

let auth = null;
let googleProvider = null;

if (isFirebaseAuthConfigured) {
  const firebaseConfig = {
    apiKey,
    authDomain,
    projectId,
    ...(appId ? { appId } : {}),
  };

  const app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  googleProvider = new GoogleAuthProvider();
  googleProvider.setCustomParameters({ prompt: "select_account" });
}

export { auth, googleProvider };
