import { describe, expect, it } from "vitest";
import { passwordSchema, signInSchema, signUpSchema } from "./auth";

describe("passwordSchema", () => {
  it("acepta una contraseña robusta", () => {
    expect(passwordSchema.safeParse("docente2026").success).toBe(true);
  });

  it("rechaza contraseñas cortas", () => {
    expect(passwordSchema.safeParse("ab1").success).toBe(false);
  });

  it("rechaza contraseñas sin números", () => {
    expect(passwordSchema.safeParse("sololetras").success).toBe(false);
  });

  it("rechaza contraseñas sin letras", () => {
    expect(passwordSchema.safeParse("12345678").success).toBe(false);
  });

  it("rechaza contraseñas de más de 72 caracteres", () => {
    expect(passwordSchema.safeParse(`a1${"b".repeat(72)}`).success).toBe(false);
  });
});

describe("signUpSchema", () => {
  it("acepta un registro válido y normaliza el correo", () => {
    const result = signUpSchema.safeParse({
      firstName: "María",
      lastName: "Pérez",
      email: "  Maria@Correo.com ",
      password: "docente2026",
      confirmPassword: "docente2026",
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.email).toBe("maria@correo.com");
    }
  });

  it("rechaza contraseñas distintas", () => {
    const result = signUpSchema.safeParse({
      firstName: "María",
      lastName: "Pérez",
      email: "maria@correo.com",
      password: "docente2026",
      confirmPassword: "docente2027",
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.some((issue) => issue.path.includes("confirmPassword"))).toBe(true);
    }
  });

  it("rechaza un correo inválido", () => {
    const result = signUpSchema.safeParse({
      firstName: "María",
      lastName: "Pérez",
      email: "maria-correo",
      password: "docente2026",
      confirmPassword: "docente2026",
    });
    expect(result.success).toBe(false);
  });

  it("rechaza nombres con números", () => {
    const result = signUpSchema.safeParse({
      firstName: "María2",
      lastName: "Pérez",
      email: "maria@correo.com",
      password: "docente2026",
      confirmPassword: "docente2026",
    });
    expect(result.success).toBe(false);
  });
});

describe("signInSchema", () => {
  it("exige contraseña", () => {
    expect(signInSchema.safeParse({ email: "maria@correo.com", password: "" }).success).toBe(false);
  });

  it("acepta credenciales básicas", () => {
    expect(signInSchema.safeParse({ email: "maria@correo.com", password: "x" }).success).toBe(true);
  });
});
