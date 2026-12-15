import { describe, expect, it } from "vitest";
import {
  adminOpportunityFormSchema,
  buildCatalogQuery,
  catalogSearchParamsSchema,
  hasActiveCatalogFilters,
  parseCatalogSearchParams,
  saveToggleSchema,
  trackingFormSchema,
} from "./opportunity";

const validForm = {
  title: "Suplencia de Matemática para tercer año",
  description: "Cobertura de una suplencia de Matemática en una escuela secundaria de San Miguel de Tucumán.",
  requirements: "",
  documentation: "",
  contractType: "Suplencia",
  opportunityType: "suplencia" as const,
  institutionName: "Escuela Secundaria N.º 1",
  educationLevel: "Secundario",
  specialty: "Matemática",
  province: "Tucumán",
  department: "Capital",
  locality: "San Miguel de Tucumán",
  publishedAt: "2026-03-01",
  closesAt: "2026-03-20",
  sourceId: "",
  sourceType: "oficial" as const,
  sourceName: "Comunicado oficial",
  sourceUrl: "https://example.gob.ar/comunicado/123",
};

describe("catálogo: búsqueda y filtros", () => {
  it("aplica valores por defecto seguros", () => {
    const params = parseCatalogSearchParams(undefined);
    expect(params).toMatchObject({ q: "", tipo: "", nivel: "", orden: "recientes", page: 1 });
    expect(hasActiveCatalogFilters(params)).toBe(false);
  });

  it("normaliza parámetros válidos y descarta parámetros inválidos", () => {
    const params = parseCatalogSearchParams({
      q: "  matemática ",
      tipo: "suplencia",
      page: "2",
      orden: "cierre",
    });
    expect(params).toMatchObject({ q: "matemática", tipo: "suplencia", page: 2, orden: "cierre" });
    expect(hasActiveCatalogFilters(params)).toBe(true);
  });

  it("vuelve a los valores por defecto ante parámetros inválidos", () => {
    const parsed = catalogSearchParamsSchema.safeParse({ tipo: "tipo_inventado", page: "0" });
    expect(parsed.success).toBe(false);
    expect(parseCatalogSearchParams({ tipo: "tipo_inventado", page: "0" }).page).toBe(1);
  });

  it("construye URLs compartibles sin arrastrar valores por defecto", () => {
    expect(buildCatalogQuery({})).toBe("/oportunidades");
    expect(buildCatalogQuery({ page: 1, orden: "recientes" })).toBe("/oportunidades");
    expect(buildCatalogQuery({ q: "matematica", page: 2 })).toBe("/oportunidades?q=matematica&page=2");
    expect(buildCatalogQuery({ tipo: "suplencia", orden: "verificacion" })).toBe(
      "/oportunidades?tipo=suplencia&orden=verificacion",
    );
  });
});

describe("formulario administrativo", () => {
  it("acepta una oportunidad completa con fuente oficial", () => {
    expect(adminOpportunityFormSchema.safeParse(validForm).success).toBe(true);
  });

  it("acepta una fecha de cierre vacía", () => {
    expect(adminOpportunityFormSchema.safeParse({ ...validForm, closesAt: "" }).success).toBe(true);
  });

  it("rechaza un cierre anterior a la publicación", () => {
    const parsed = adminOpportunityFormSchema.safeParse({ ...validForm, closesAt: "2026-02-01" });
    expect(parsed.success).toBe(false);
    if (!parsed.success) {
      expect(parsed.error.issues.some((issue) => issue.path.includes("closesAt"))).toBe(true);
    }
  });

  it("rechaza enlaces que no sean http o https", () => {
    expect(adminOpportunityFormSchema.safeParse({ ...validForm, sourceUrl: "ftp://example.gob.ar/a" }).success).toBe(
      false,
    );
    expect(adminOpportunityFormSchema.safeParse({ ...validForm, sourceUrl: "javascript:alert(1)" }).success).toBe(
      false,
    );
  });

  it("rechaza títulos y descripciones demasiado cortos", () => {
    expect(
      adminOpportunityFormSchema.safeParse({ ...validForm, title: "Corto", description: "Muy corta" }).success,
    ).toBe(false);
  });
});

describe("identificadores y guardado", () => {
  it("exige un UUID válido para operar sobre una oportunidad", () => {
    const valid = saveToggleSchema.safeParse({
      opportunityId: "0f6f8a0e-4b4e-4f6b-9d1a-1b2c3d4e5f60",
      slug: "suplencia-matematica",
      intent: "save",
    });
    expect(valid.success).toBe(true);

    expect(
      saveToggleSchema.safeParse({ opportunityId: "123", slug: "x", intent: "unsave" }).success,
    ).toBe(false);
  });

  it("solo acepta las intenciones de guardado previstas", () => {
    expect(
      saveToggleSchema.safeParse({
        opportunityId: "0f6f8a0e-4b4e-4f6b-9d1a-1b2c3d4e5f60",
        intent: "borrar_todo",
      }).success,
    ).toBe(false);
  });

  it("permite quitar un guardado desde una tarjeta sin slug", () => {
    expect(
      saveToggleSchema.safeParse({
        opportunityId: "0f6f8a0e-4b4e-4f6b-9d1a-1b2c3d4e5f60",
        slug: "",
        intent: "unsave",
      }).success,
    ).toBe(true);
  });
});

describe("seguimiento personal", () => {
  it("acepta un seguimiento con estados permitidos", () => {
    expect(
      trackingFormSchema.safeParse({ status: "preparando_documentacion", note: "", appliedAt: "", nextStepAt: "" })
        .success,
    ).toBe(true);
  });

  it("rechaza estados desconocidos", () => {
    expect(trackingFormSchema.safeParse({ status: "enviada_por_docencia" }).success).toBe(false);
  });

  it("rechaza un próximo paso anterior a la postulación", () => {
    const parsed = trackingFormSchema.safeParse({
      status: "postulacion_realizada",
      appliedAt: "2026-03-10",
      nextStepAt: "2026-03-01",
    });
    expect(parsed.success).toBe(false);
  });
});
