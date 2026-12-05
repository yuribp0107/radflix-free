import { describe, it, expect, afterEach, vi } from "vitest";
import {
  isValidMeasurementId,
  initAnalytics,
  trackEvent,
  trackVideoPlay,
  trackSearch,
} from "./analytics";

describe("analytics utils", () => {
  afterEach(() => {
    delete globalThis.window;
    delete globalThis.document;
    vi.restoreAllMocks();
  });

  describe("isValidMeasurementId", () => {
    it("validates GA4 G-XXXXXXXXXX measurement IDs", () => {
      expect(isValidMeasurementId("G-ABC1234567")).toBe(true);
      expect(isValidMeasurementId("  g-12345xyz ")).toBe(true);
      expect(isValidMeasurementId("")).toBe(false);
      expect(isValidMeasurementId("UA-12345-1")).toBe(false);
      expect(isValidMeasurementId("G-12")).toBe(false);
    });
  });

  describe("initAnalytics & trackEvent", () => {
    it("is a safe no-op in Node or when Measurement ID is missing/invalid", () => {
      expect(initAnalytics("G-VALID12345")).toBe(false);
      expect(initAnalytics("")).toBe(false);
      expect(trackEvent("video_play", { video_id: "123" })).toBe(false);
    });

    it("injects gtag script idempotently and strips PII from events", () => {
      const appendedScripts = [];
      const createdScript = {
        async: false,
        src: "",
        attrs: {},
        setAttribute(k, v) {
          this.attrs[k] = v;
        },
      };

      globalThis.window = {};
      globalThis.document = {
        querySelector: (selector) =>
          appendedScripts.find(
            (s) => selector === `script[data-ga-id="${s.attrs["data-ga-id"]}"]`
          ) || null,
        createElement: () => createdScript,
        head: {
          appendChild: (el) => appendedScripts.push(el),
        },
      };

      expect(initAnalytics("G-TEST998877")).toBe(true);
      expect(initAnalytics("G-TEST998877")).toBe(true);
      expect(appendedScripts).toHaveLength(1);
      expect(createdScript.src).toContain("G-TEST998877");

      const calls = [];
      globalThis.window.gtag = (...args) => calls.push(args);

      trackEvent("custom_event", {
        video_id: "abc",
        email: "secret@gmail.com",
        uid: "uid-1",
      });
      expect(calls[0]).toEqual([
        "event",
        "custom_event",
        { video_id: "abc" },
      ]);

      trackVideoPlay({
        id: "aircAruvnKk",
        youtubeId: "aircAruvnKk",
        title: "Redes Neuronales",
        category: "IA",
      });
      expect(calls[1]).toEqual([
        "event",
        "video_play",
        {
          video_id: "aircAruvnKk",
          youtube_id: "aircAruvnKk",
          video_title: "Redes Neuronales",
          video_category: "IA",
        },
      ]);

      expect(trackSearch("   ")).toBe(false);
      expect(trackSearch("radiología")).toBe(true);
      expect(calls[2]).toEqual([
        "event",
        "search",
        { search_term: "radiología" },
      ]);
    });
  });
});
