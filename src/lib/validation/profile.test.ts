import { describe, expect, it } from "vitest";
import { profileSchema } from "./profile";

const validProfile = {
  firstName: "María",
  lastName: "Pérez",
  phone: "381 555 1234",
  province: "Tucumán",
  department: "Capital",
  locality: "San Miguel de Tucumán",
  educationLevel: "Secundario",
  specialty: "Matemática",
  professionalStatus: "Docente suplente",
  bio: "Docente de matemática con experiencia en escuelas públicas.",
};

describe("profileSchema", () => {
  it("acepta un perfil completo válido", () => {
    const result = profileSchema.safeParse(validProfile);
    expect(result.success).toBe(true);
  });

  it("acepta teléfono y biografía vacíos", () => {
    const result = profileSchema.safeParse({ ...validProfile, phone: "", bio: "" });
    expect(result.success).toBe(true);
  });

  it("normaliza espacios en los campos de texto", () => {
    const result = profileSchema.safeParse({ ...validProfile, firstName: "  María  " });
    expect(result.success).toBe(true);
    if (result.success) expect(result.data.firstName).toBe("María");
  });

  it("rechaza un nombre demasiado corto", () => {
    const result = profileSchema.safeParse({ ...validProfile, firstName: "M" });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.some((issue) => issue.path.includes("firstName"))).toBe(true);
    }
  });

  it("rechaza un departamento inexistente", () => {
    const result = profileSchema.safeParse({ ...validProfile, department: "Departamento inventado" });
    expect(result.success).toBe(false);
  });

  it("rechaza un nivel educativo fuera del catálogo", () => {
    const result = profileSchema.safeParse({ ...validProfile, educationLevel: "Universitario" });
    expect(result.success).toBe(false);
  });

  it("rechaza un teléfono con letras", () => {
    const result = profileSchema.safeParse({ ...validProfile, phone: "abc123" });
    expect(result.success).toBe(false);
  });

  it("rechaza una biografía que supera el límite", () => {
    const result = profileSchema.safeParse({ ...validProfile, bio: "a".repeat(1201) });
    expect(result.success).toBe(false);
  });

  it("rechaza una localidad vacía", () => {
    const result = profileSchema.safeParse({ ...validProfile, locality: "  " });
    expect(result.success).toBe(false);
  });

  it("descarta campos desconocidos por defecto (strict no habilitado, sin efectos)", () => {
    const result = profileSchema.safeParse({ ...validProfile, isAdmin: true });
    expect(result.success).toBe(true);
    if (result.success) expect("isAdmin" in result.data).toBe(false);
  });
});
