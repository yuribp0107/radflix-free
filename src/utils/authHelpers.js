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
  const code = String(err?.code || "");
  const rawMessage = String(err?.message || "");
  if (
    code === "auth/popup-closed-by-user" ||
    code === "auth/cancelled-popup-request"
  ) {
    return null;
  }
  if (
    code.includes("requests-from-referer") ||
    rawMessage.includes("requests-from-referer")
  ) {
    return "La clave API de Firebase bloqueó este dominio por restricción de referentes HTTP (Google Cloud Console → APIs y servicios → Credenciales). Agrega https://yuribp0107.github.io/* a la clave o usa un proyecto Firebase propio para RadFlix Free.";
  }
  if (
    code === "auth/firebase-app-check-token-is-invalid" ||
    code === "auth/invalid-app-credential"
  ) {
    return `Firebase App Check bloqueó el acceso desde este dominio (${code}). Usa un proyecto Firebase separado para RadFlix Free o registra este dominio en App Check.`;
  }
  if (code === "auth/operation-not-allowed") {
    return "Falta activar el proveedor Google en Firebase Console → Authentication → Método de acceso.";
  }
  if (code === "auth/unauthorized-domain") {
    return "Este dominio no está autorizado en Firebase. Agrégalo en Firebase Console → Authentication → Configuración → Dominios autorizados (yuribp0107.github.io).";
  }
  if (code === "auth/internal-error") {
    return "Error interno al conectar con Google (auth/internal-error). Verifica las restricciones de la clave API en Google Cloud Console o desactiva el bloqueo de rastreo/popups para este sitio e intenta nuevamente.";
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
  return code
    ? `No se pudo iniciar sesión con Google (${code}). Si abriste el enlace desde WhatsApp, Instagram u otra app, ábrelo en Chrome o Safari e intenta nuevamente.`
    : "No se pudo iniciar sesión con Google. Si abriste el enlace desde WhatsApp, Instagram u otra app, ábrelo en Chrome o Safari e intenta nuevamente.";
}
