import { describe, expect, it } from "vitest";
import { calculateProfileCompleteness } from "./profile-completeness";

const completeProfile = {
  first_name: "María",
  last_name: "Pérez",
  phone: "3815551234",
  province: "Tucumán",
  department: "Capital",
  locality: "San Miguel de Tucumán",
  education_level: "Secundario",
  specialty: "Matemática",
  professional_status: "Docente suplente",
  bio: "Docente de matemática.",
};

describe("calculateProfileCompleteness", () => {
  it("devuelve 100% con todos los campos completos", () => {
    const result = calculateProfileCompleteness(completeProfile);
    expect(result.percent).toBe(100);
    expect(result.missing).toHaveLength(0);
    expect(result.isComplete).toBe(true);
  });

  it("considera incompleto un perfil sin datos obligatorios", () => {
    const result = calculateProfileCompleteness({
      ...completeProfile,
      department: "",
      locality: "   ",
      specialty: "",
    });
    expect(result.isComplete).toBe(false);
    expect(result.missing.map((item) => item.key)).toEqual(
      expect.arrayContaining(["department", "locality", "specialty"]),
    );
    expect(result.percent).toBeLessThan(100);
  });

  it("marca el perfil como completo si solo faltan campos opcionales", () => {
    const result = calculateProfileCompleteness({ ...completeProfile, phone: null, bio: null });
    expect(result.isComplete).toBe(true);
    expect(result.percent).toBe(80);
    expect(result.missing.every((item) => !item.required)).toBe(true);
  });

  it("devuelve 0% para un perfil vacío", () => {
    const result = calculateProfileCompleteness({
      first_name: "",
      last_name: "",
      phone: null,
      province: "",
      department: "",
      locality: "",
      education_level: "",
      specialty: "",
      professional_status: "",
      bio: null,
    });
    expect(result.percent).toBe(0);
    expect(result.completed).toBe(0);
    expect(result.isComplete).toBe(false);
  });
});
