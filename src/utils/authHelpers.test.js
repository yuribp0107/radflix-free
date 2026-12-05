import { describe, it, expect } from "vitest";
import {
  IN_APP_BROWSER_MESSAGE,
  isEmbeddedInAppBrowser,
  shouldUseAuthRedirectFallback,
  formatAuthSignInError,
} from "./authHelpers";

describe("authHelpers", () => {
  describe("isEmbeddedInAppBrowser", () => {
    it("detects WhatsApp, Instagram, Facebook, LinkedIn, and Android WebView user agents", () => {
      expect(
        isEmbeddedInAppBrowser(
          "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) Mobile/21A329 WhatsApp/2.23.20"
        )
      ).toBe(true);
      expect(
        isEmbeddedInAppBrowser(
          "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) Instagram 302.0.0.23.109"
        )
      ).toBe(true);
      expect(
        isEmbeddedInAppBrowser(
          "Mozilla/5.0 (Linux; Android 13) [FBAN/EMA;FBLC/es_LA;FBAV/370.0.0.15.109;]"
        )
      ).toBe(true);
      expect(
        isEmbeddedInAppBrowser(
          "Mozilla/5.0 (Linux; Android 13; Pixel 7; wv) AppleWebKit/537.36"
        )
      ).toBe(true);
    });

    it("returns false for standard browsers and empty strings", () => {
      expect(
        isEmbeddedInAppBrowser(
          "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/120.0.0.0 Safari/537.36"
        )
      ).toBe(false);
      expect(isEmbeddedInAppBrowser("")).toBe(false);
    });
  });

  describe("shouldUseAuthRedirectFallback", () => {
    it("returns true for popup-blocked and unsupported environment", () => {
      expect(shouldUseAuthRedirectFallback({ code: "auth/popup-blocked" })).toBe(
        true
      );
      expect(
        shouldUseAuthRedirectFallback({
          code: "auth/operation-not-supported-in-this-environment",
        })
      ).toBe(true);
    });

    it("returns false for user dismissal or network errors", () => {
      expect(
        shouldUseAuthRedirectFallback({ code: "auth/popup-closed-by-user" })
      ).toBe(false);
      expect(
        shouldUseAuthRedirectFallback({ code: "auth/network-request-failed" })
      ).toBe(false);
    });
  });

  describe("formatAuthSignInError", () => {
    it("returns null when the user cancels or closes the popup", () => {
      expect(
        formatAuthSignInError({ code: "auth/popup-closed-by-user" })
      ).toBeNull();
      expect(
        formatAuthSignInError({ code: "auth/cancelled-popup-request" })
      ).toBeNull();
    });

    it("returns actionable Spanish messages for known codes, referrer/app-check blocks, and fallback code", () => {
      expect(
        formatAuthSignInError({
          code: "auth/requests-from-referer-https://yuribp0107.github.io-are-blocked.",
        })
      ).toContain("referentes HTTP");
      expect(
        formatAuthSignInError({
          message: "Firebase: Error (auth/requests-from-referer-blocked).",
        })
      ).toContain("yuribp0107.github.io");
      expect(
        formatAuthSignInError({ code: "auth/firebase-app-check-token-is-invalid" })
      ).toContain("App Check");
      expect(
        formatAuthSignInError({ code: "auth/operation-not-allowed" })
      ).toContain("Método de acceso");
      expect(
        formatAuthSignInError({ code: "auth/unauthorized-domain" })
      ).toContain("Dominios autorizados");
      expect(
        formatAuthSignInError({ code: "auth/internal-error" })
      ).toContain("auth/internal-error");
      expect(
        formatAuthSignInError({ code: "auth/network-request-failed" })
      ).toContain("Error de conexión");
      expect(formatAuthSignInError({ code: "auth/popup-blocked" })).toContain(
        "ventana emergente"
      );
      expect(
        formatAuthSignInError({ code: "auth/some-custom-code" })
      ).toContain("(auth/some-custom-code)");
      expect(IN_APP_BROWSER_MESSAGE).toContain("Abrir en Chrome");
    });
  });
});
