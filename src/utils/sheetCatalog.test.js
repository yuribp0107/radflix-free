import { describe, it, expect } from "vitest";
import {
  normalizeSheetCsvUrl,
  parseCsv,
  parseCatalogFromCsv,
} from "./sheetCatalog";

describe("sheetCatalog utils", () => {
  describe("normalizeSheetCsvUrl", () => {
    it("preserves valid published CSV URLs", () => {
      const url =
        "https://docs.google.com/spreadsheets/d/e/2PACX-1vTestSheetId/pub?output=csv";
      expect(normalizeSheetCsvUrl(url)).toBe(url);
    });

    it("converts pubhtml URLs to CSV output while preserving gid", () => {
      expect(
        normalizeSheetCsvUrl(
          "https://docs.google.com/spreadsheets/d/e/2PACX-1vTest/pubhtml?gid=123&single=true"
        )
      ).toBe(
        "https://docs.google.com/spreadsheets/d/e/2PACX-1vTest/pub?gid=123&single=true&output=csv"
      );
    });

    it("converts edit URLs with hash gid into CSV export URLs", () => {
      expect(
        normalizeSheetCsvUrl(
          "https://docs.google.com/spreadsheets/d/1AbCdEfGhIjKlMnOp/edit#gid=456"
        )
      ).toBe(
        "https://docs.google.com/spreadsheets/d/1AbCdEfGhIjKlMnOp/export?format=csv&gid=456"
      );
    });

    it("rejects empty or non-HTTPS URLs", () => {
      expect(normalizeSheetCsvUrl("")).toBe("");
      expect(
        normalizeSheetCsvUrl(
          "http://docs.google.com/spreadsheets/d/e/123/pub?output=csv"
        )
      ).toBe("");
    });
  });

  describe("parseCsv", () => {
    it("parses UTF-8 BOM, quoted commas, multiline fields, and escaped quotes", () => {
      const csv =
        '\uFEFFtitulo,descripcion,duracion\r\n"Clase 1, Intro","Texto con ""comillas""\ny salto",12:30\nClase 2,Simple,05:00\n';
      const rows = parseCsv(csv);
      expect(rows).toEqual([
        ["titulo", "descripcion", "duracion"],
        ["Clase 1, Intro", 'Texto con "comillas"\ny salto', "12:30"],
        ["Clase 2", "Simple", "05:00"],
      ]);
    });
  });

  describe("parseCatalogFromCsv", () => {
    it("parses valid YouTube rows, filters unpublished rows, skips non-YouTube rows, and deduplicates IDs", () => {
      const csv = [
        "Título,URL YouTube,Categoría,Nivel,Duración,Descripción,Destacado,Publicado,Miniatura",
        'Clase Uno,https://www.youtube.com/watch?v=aircAruvnKk,IA en Salud,Estudiante,19:13,"Descripción de prueba",si,si,',
        "Borrador,https://www.youtube.com/watch?v=IHZwWFHWa-w,IA,Estudiante,10:00,Oculto,no,no,",
        "Vimeo inválido,https://vimeo.com/123456,IA,Estudiante,10:00,No permitido,no,si,",
        "Clase Repetida,https://youtu.be/aircAruvnKk,Radiología,Especialista / IA,08:00,Repetida,no,si,https://example.com/thumb.jpg",
      ].join("\n");

      const { videos, skippedCount } = parseCatalogFromCsv(csv);

      expect(skippedCount).toBe(1);
      expect(videos).toHaveLength(2);

      expect(videos[0]).toMatchObject({
        id: "aircAruvnKk",
        youtubeId: "aircAruvnKk",
        title: "Clase Uno",
        category: "IA en Salud",
        featured: true,
        thumbnailUrl: "https://i.ytimg.com/vi/aircAruvnKk/hqdefault.jpg",
      });

      expect(videos[1]).toMatchObject({
        id: "aircAruvnKk-2",
        youtubeId: "aircAruvnKk",
        title: "Clase Repetida",
        featured: false,
        thumbnailUrl: "https://example.com/thumb.jpg",
      });
    });

    it("supports English headers cleanly", () => {
      const csv = [
        "title,youtube,category,featured,published",
        "Intro Deep Learning,https://www.youtube.com/watch?v=wjZofJX0v4M,Data Science,true,yes",
      ].join("\n");

      const { videos, skippedCount } = parseCatalogFromCsv(csv);
      expect(skippedCount).toBe(0);
      expect(videos).toHaveLength(1);
      expect(videos[0]).toMatchObject({
        id: "wjZofJX0v4M",
        title: "Intro Deep Learning",
        category: "Data Science",
        featured: true,
      });
    });
  });
});
