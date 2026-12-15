import { describe, expect, it } from "vitest";
import { formatDate, normalizeText, slugify } from "./utils";

describe("normalizeText", () => {
  it("quita acentos y normaliza a minúsculas", () => {
    expect(normalizeText("  Árbol ÑANDÚ  ")).toBe("arbol nandu");
  });
});

describe("slugify", () => {
  it("genera identificadores estables para URLs", () => {
    expect(slugify("Suplencia de Matemática — 3.º año")).toBe("suplencia-de-matematica-3-ano");
    expect(slugify("  Horas cátedra / Lengua  ")).toBe("horas-catedra-lengua");
  });

  it("recorta sin dejar guiones colgando", () => {
    expect(slugify("hola mundo", 5)).toBe("hola");
    expect(slugify("hola mundo", 4)).toBe("hola");
  });

  it("devuelve una cadena vacía si no hay caracteres utilizables", () => {
    expect(slugify("¡¡¡!!!")).toBe("");
  });
});

describe("formatDate", () => {
  it("formatea fechas en español argentino y zona de Tucumán", () => {
    expect(formatDate("2026-03-10")).toBe("10 de marzo de 2026");
    expect(formatDate("fecha-invalida")).toBe("—");
  });
});
