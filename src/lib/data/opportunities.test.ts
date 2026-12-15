import { describe, expect, it } from "vitest";
import { sanitizeSearchTerm } from "./opportunities";

describe("sanitizeSearchTerm", () => {
  it("elimina caracteres con significado en la gramática de PostgREST", () => {
    expect(sanitizeSearchTerm('  lengua, "castellana" (secundario)% ')).toBe("lengua castellana secundario");
    expect(sanitizeSearchTerm("a,b(c)d\"e%f\\g*h")).toBe("a b c d e f g h");
    expect(sanitizeSearchTerm("Área: Lengua y Literatura")).toBe("Área Lengua y Literatura");
  });

  it("limita la longitud del término", () => {
    expect(sanitizeSearchTerm("x".repeat(120)).length).toBe(80);
  });
});
