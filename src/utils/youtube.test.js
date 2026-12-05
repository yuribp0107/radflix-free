import { describe, it, expect } from "vitest";
import { extractYouTubeId, parseYouTubeUrl } from "./youtube";

describe("youtube utils", () => {
  describe("extractYouTubeId", () => {
    it("extracts IDs from standard YouTube HTTPS URLs and bare 11-char IDs", () => {
      expect(
        extractYouTubeId("https://www.youtube.com/watch?v=aircAruvnKk")
      ).toBe("aircAruvnKk");
      expect(extractYouTubeId("https://youtu.be/IHZwWFHWa-w?t=42")).toBe(
        "IHZwWFHWa-w"
      );
      expect(
        extractYouTubeId("https://www.youtube.com/shorts/Ilg3gGewQ5U")
      ).toBe("Ilg3gGewQ5U");
      expect(
        extractYouTubeId("https://www.youtube.com/live/tIeHLnjs5U8")
      ).toBe("tIeHLnjs5U8");
      expect(
        extractYouTubeId("https://www.youtube-nocookie.com/embed/wjZofJX0v4M")
      ).toBe("wjZofJX0v4M");
      expect(extractYouTubeId("https://m.youtube.com/watch?v=eMlx5fFNoYc")).toBe(
        "eMlx5fFNoYc"
      );
      expect(extractYouTubeId("aircAruvnKk")).toBe("aircAruvnKk");
    });

    it("rejects non-HTTPS URLs and non-YouTube video hosts", () => {
      expect(
        extractYouTubeId("http://www.youtube.com/watch?v=aircAruvnKk")
      ).toBeNull();
      expect(extractYouTubeId("https://vimeo.com/123456789")).toBeNull();
      expect(
        extractYouTubeId("https://drive.google.com/file/d/1234567890abcdef/view")
      ).toBeNull();
      expect(
        extractYouTubeId("https://iframe.mediadelivery.net/embed/123/abc")
      ).toBeNull();
      expect(extractYouTubeId("https://example.com/video.mp4")).toBeNull();
      expect(extractYouTubeId("")).toBeNull();
    });
  });

  describe("parseYouTubeUrl", () => {
    it("builds privacy-enhanced embed and hqdefault thumbnail URLs", () => {
      const result = parseYouTubeUrl(
        "https://www.youtube.com/watch?v=aircAruvnKk"
      );
      expect(result).toEqual({
        valid: true,
        youtubeId: "aircAruvnKk",
        watchUrl: "https://www.youtube.com/watch?v=aircAruvnKk",
        embedUrl:
          "https://www.youtube-nocookie.com/embed/aircAruvnKk?rel=0&modestbranding=1&autoplay=1",
        thumbnailUrl: "https://i.ytimg.com/vi/aircAruvnKk/hqdefault.jpg",
      });
    });

    it("returns an error object for invalid URLs", () => {
      const result = parseYouTubeUrl("https://vimeo.com/12345");
      expect(result.valid).toBe(false);
      expect(result.error).toContain("YouTube");
    });
  });
});
