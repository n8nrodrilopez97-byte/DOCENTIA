import { describe, expect, it } from "vitest";
import {
  isOfficialSource,
  isOpportunityOpen,
  opportunityFiltersSchema,
  opportunitySchema,
} from "./opportunities";

const baseOpportunity = {
  title: "Suplencia de Matemática en escuela secundaria",
  description:
    "Se solicita docente de Matemática para cubrir una suplencia de tercer año en una escuela pública de San Miguel de Tucumán.",
  opportunityType: "suplencia" as const,
  institutionName: "Escuela Secundaria N.º 1",
  educationLevel: "Secundario",
  specialty: "Matemática",
  province: "Tucumán",
  department: "Capital",
  locality: "San Miguel de Tucumán",
  publishedAt: "2026-03-01",
  closesAt: "2026-03-15",
  sourceType: "oficial" as const,
  sourceName: "Comunicado oficial",
  sourceUrl: "https://example.gob.ar/comunicado/123",
  status: "publicada" as const,
  isVerified: true,
  lastVerifiedAt: "2026-03-02T10:00:00.000Z",
};

describe("opportunitySchema", () => {
  it("acepta una oportunidad oficial verificada", () => {
    expect(opportunitySchema.safeParse(baseOpportunity).success).toBe(true);
  });

  it("exige fecha de verificación cuando la publicación está verificada", () => {
    const result = opportunitySchema.safeParse({ ...baseOpportunity, lastVerifiedAt: null });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.some((issue) => issue.path.includes("lastVerifiedAt"))).toBe(true);
    }
  });

  it("rechaza un cierre anterior a la publicación", () => {
    const result = opportunitySchema.safeParse({ ...baseOpportunity, closesAt: "2026-02-01" });
    expect(result.success).toBe(false);
  });

  it("exige una URL válida para la fuente original", () => {
    const result = opportunitySchema.safeParse({ ...baseOpportunity, sourceUrl: "no-es-una-url" });
    expect(result.success).toBe(false);
  });

  it("exige un título y una descripción con longitud mínima", () => {
    const result = opportunitySchema.safeParse({ ...baseOpportunity, title: "Hola", description: "Corta" });
    expect(result.success).toBe(false);
  });
});

describe("isOpportunityOpen", () => {
  const now = new Date("2026-03-10T12:00:00.000Z");

  it("está abierta si está publicada y no cerró", () => {
    expect(isOpportunityOpen({ status: "publicada", closes_at: "2026-03-15" }, now)).toBe(true);
  });

  it("no está abierta si la fecha de cierre pasó", () => {
    expect(isOpportunityOpen({ status: "publicada", closes_at: "2026-03-01" }, now)).toBe(false);
  });

  it("no está abierta si está pendiente de revisión", () => {
    expect(isOpportunityOpen({ status: "pendiente_revision", closes_at: null }, now)).toBe(false);
  });

  it("no está abierta si está rechazada", () => {
    expect(isOpportunityOpen({ status: "rechazada", closes_at: null }, now)).toBe(false);
  });

  it("está abierta sin fecha de cierre si está actualizada", () => {
    expect(isOpportunityOpen({ status: "actualizada", closes_at: null }, now)).toBe(true);
  });
});

describe("isOfficialSource", () => {
  it("solo considera oficial al origen oficial", () => {
    expect(isOfficialSource("oficial")).toBe(true);
    expect(isOfficialSource("comunidad")).toBe(false);
    expect(isOfficialSource("particular")).toBe(false);
    expect(isOfficialSource("institucion_privada")).toBe(false);
  });
});

describe("opportunityFiltersSchema", () => {
  it("aplica valores por defecto", () => {
    const result = opportunityFiltersSchema.safeParse({});
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.page).toBe(1);
      expect(result.data.pageSize).toBe(12);
      expect(result.data.types).toEqual([]);
      expect(result.data.onlyOpen).toBe(true);
    }
  });

  it("rechaza tipos desconocidos", () => {
    const result = opportunityFiltersSchema.safeParse({ types: ["tipo_inventado"] });
    expect(result.success).toBe(false);
  });

  it("convierte page y pageSize desde strings", () => {
    const result = opportunityFiltersSchema.safeParse({ page: "2", pageSize: "24" });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.page).toBe(2);
      expect(result.data.pageSize).toBe(24);
    }
  });
});
