import { describe, expect, it } from "vitest";
import { safeNextPath } from "./redirect";

describe("safeNextPath", () => {
  it("acepta rutas internas", () => {
    expect(safeNextPath("/dashboard/perfil")).toBe("/dashboard/perfil");
  });

  it("usa el fallback cuando no hay ruta", () => {
    expect(safeNextPath(null)).toBe("/dashboard");
    expect(safeNextPath(undefined)).toBe("/dashboard");
    expect(safeNextPath("")).toBe("/dashboard");
  });

  it("bloquea URLs absolutas y protocol-relative", () => {
    expect(safeNextPath("https://evil.example")).toBe("/dashboard");
    expect(safeNextPath("//evil.example")).toBe("/dashboard");
    expect(safeNextPath("/\\evil.example")).toBe("/dashboard");
  });

  it("permite definir un fallback alternativo", () => {
    expect(safeNextPath("https://evil.example", "/login")).toBe("/login");
  });
});
