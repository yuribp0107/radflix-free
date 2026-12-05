export const IN_APP_BROWSER_MESSAGE =
  "Estás abriendo RadFlix Free desde un navegador interno (WhatsApp, Instagram u otra app), donde Google bloquea el inicio de sesión. Toca el menú (⋮ o compartir) y elige «Abrir en Chrome» o «Abrir en Safari».";

const IN_APP_UA_REGEX =
  /FBAN|FBAV|FB_IAB|Instagram|WhatsApp|Line\/|TikTok|BytedanceWebview|LinkedInApp|Snapchat|Twitter/i;
const ANDROID_WEBVIEW_REGEX = /;\s*wv\)/i;

/**
 * Detects embedded in-app browsers (WhatsApp, Instagram, Facebook, LinkedIn, Android WebView)
 * where Google OAuth sign-in is blocked by Google's disallowed_useragent policy.
 */
export function isEmbeddedInAppBrowser(
  userAgent = typeof navigator !== "undefined" ? navigator.userAgent : ""
) {
  if (!userAgent || typeof userAgent !== "string") return false;
  return IN_APP_UA_REGEX.test(userAgent) || ANDROID_WEBVIEW_REGEX.test(userAgent);
}

/**
 * Returns true when signInWithPopup failed due to popup blocking or unsupported environment
 * and should fall back to signInWithRedirect.
 */
export function shouldUseAuthRedirectFallback(err) {
  return (
    err?.code === "auth/popup-blocked" ||
    err?.code === "auth/operation-not-supported-in-this-environment"
  );
}

/**
 * Maps Firebase Auth Google sign-in errors into user-friendly Spanish guidance.
 * Returns null when the user intentionally closed or cancelled the popup.
 */
export function formatAuthSignInError(err) {
  const code = err?.code;
  if (
    code === "auth/popup-closed-by-user" ||
    code === "auth/cancelled-popup-request"
  ) {
    return null;
  }
  if (code === "auth/operation-not-allowed") {
    return "Falta activar el proveedor Google Sign-In en Firebase Console -> Authentication -> Sign-in method.";
  }
  if (code === "auth/unauthorized-domain") {
    return "Este dominio no está autorizado en Firebase Authentication. Agrégalo en Firebase Console -> Authentication -> Settings -> Authorized domains.";
  }
  if (code === "auth/network-request-failed") {
    return "Error de conexión al intentar iniciar sesión. Verifica tu internet e intenta nuevamente.";
  }
  if (code === "auth/popup-blocked") {
    return "Tu navegador bloqueó la ventana emergente de Google. Permite ventanas emergentes o abre RadFlix Free en Chrome o Safari e intenta nuevamente.";
  }
  if (code === "auth/web-storage-unsupported") {
    return "Tu navegador tiene bloqueado el almacenamiento necesario para iniciar sesión. Prueba abriendo RadFlix Free en Chrome o Safari fuera de modo privado estricto.";
  }
  return "No se pudo iniciar sesión con Google. Si abriste el enlace desde WhatsApp, Instagram u otra app, ábrelo en Chrome o Safari e intenta nuevamente.";
}
