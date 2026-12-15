import { describe, expect, it } from "vitest";
import {
  getAllowedAdminActions,
  getOpportunityVigency,
  getTodayInTucuman,
  getVerificationInfo,
  isPublicOpportunity,
  statusForAdminAction,
} from "./opportunities";

const now = new Date("2026-03-10T15:00:00.000Z");

describe("getTodayInTucuman", () => {
  it("calcula la fecha en la zona horaria de Tucumán", () => {
    expect(getTodayInTucuman(now)).toBe("2026-03-10");
    expect(getTodayInTucuman(new Date("2026-03-11T02:30:00.000Z"))).toBe("2026-03-10");
    expect(getTodayInTucuman(new Date("2026-03-11T03:30:00.000Z"))).toBe("2026-03-11");
  });
});

describe("getOpportunityVigency", () => {
  it("considera vigente una publicación sin fecha de cierre", () => {
    const result = getOpportunityVigency({ status: "publicada", closes_at: null }, now);
    expect(result).toMatchObject({ state: "sin_fecha", label: "Vigente", isOpen: true, tone: "success" });
  });

  it("avisa cuando el cierre está dentro de los próximos siete días", () => {
    const result = getOpportunityVigency({ status: "publicada", closes_at: "2026-03-15" }, now);
    expect(result).toMatchObject({ state: "por_cerrar", label: "Vence pronto", isOpen: true, tone: "warning" });
  });

  it("marca vigencia abierta cuando falta más de una semana", () => {
    const result = getOpportunityVigency({ status: "actualizada", closes_at: "2026-04-10" }, now);
    expect(result).toMatchObject({ state: "abierta", label: "Vigente", isOpen: true });
  });

  it("nunca presenta como vigente una publicación cuya fecha de cierre pasó", () => {
    const result = getOpportunityVigency({ status: "publicada", closes_at: "2026-03-09" }, now);
    expect(result).toMatchObject({ state: "vencida", label: "Vencida", isOpen: false });
  });

  it("respeta los estados editoriales cerrada y vencida", () => {
    expect(getOpportunityVigency({ status: "cerrada", closes_at: null }, now).isOpen).toBe(false);
    expect(getOpportunityVigency({ status: "vencida", closes_at: null }, now).isOpen).toBe(false);
  });

  it("no expone publicaciones pendientes como vigentes", () => {
    const result = getOpportunityVigency({ status: "pendiente_revision", closes_at: null }, now);
    expect(result.isOpen).toBe(false);
    expect(result.label).toBe("Pendiente de revisión");
  });
});

describe("getVerificationInfo", () => {
  it("exige fecha de verificación para reportar una publicación como verificada", () => {
    expect(getVerificationInfo({ is_verified: true, last_verified_at: "2026-03-02T12:00:00.000Z" })).toMatchObject({
      label: "Verificada",
      tone: "success",
      isVerified: true,
    });
  });

  it("no reporta verificada si falta la fecha de revisión", () => {
    expect(getVerificationInfo({ is_verified: true, last_verified_at: null })).toMatchObject({
      label: "Sin verificar",
      isVerified: false,
    });
  });
});

describe("isPublicOpportunity", () => {
  it("solo considera públicas las publicadas o actualizadas", () => {
    expect(isPublicOpportunity({ status: "publicada" })).toBe(true);
    expect(isPublicOpportunity({ status: "actualizada" })).toBe(true);
    expect(isPublicOpportunity({ status: "pendiente_revision" })).toBe(false);
    expect(isPublicOpportunity({ status: "rechazada" })).toBe(false);
    expect(isPublicOpportunity({ status: "cerrada" })).toBe(false);
    expect(isPublicOpportunity({ status: "vencida" })).toBe(false);
  });
});

describe("acciones administrativas", () => {
  it("mapea cada acción a su estado resultante", () => {
    expect(statusForAdminAction("publicar")).toBe("publicada");
    expect(statusForAdminAction("actualizar")).toBe("actualizada");
    expect(statusForAdminAction("rechazar")).toBe("rechazada");
    expect(statusForAdminAction("cerrar")).toBe("cerrada");
    expect(statusForAdminAction("vencer")).toBe("vencida");
  });

  it("solo permite transiciones editoriales coherentes", () => {
    expect(getAllowedAdminActions("pendiente_revision")).toEqual(["publicar", "rechazar"]);
    expect(getAllowedAdminActions("publicada")).toEqual(["actualizar", "cerrar", "vencer"]);
    expect(getAllowedAdminActions("actualizada")).toEqual(["actualizar", "cerrar", "vencer"]);
    expect(getAllowedAdminActions("cerrada")).toEqual(["publicar"]);
    expect(getAllowedAdminActions("vencida")).toEqual(["publicar"]);
    expect(getAllowedAdminActions("rechazada")).toEqual(["publicar"]);
  });
});
