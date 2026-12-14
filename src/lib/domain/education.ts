/**
 * Catálogos educativos de DOCENTIA.
 *
 * El mercado inicial es Tucumán. Estas listas son datos de referencia
 * editables (no constituyen normativa oficial): provincias, departamentos,
 * localidades sugeridas, niveles y situaciones profesionales.
 */

export const PROVINCES = ["Tucumán"] as const;
export type Province = (typeof PROVINCES)[number];

export const DEFAULT_PROVINCE: Province = "Tucumán";

/** Departamentos de la provincia de Tucumán. */
export const TUCUMAN_DEPARTMENTS = [
  "Burruyacú",
  "Capital",
  "Chicligasta",
  "Cruz Alta",
  "Famaillá",
  "Graneros",
  "Juan Bautista Alberdi",
  "La Cocha",
  "Leales",
  "Lules",
  "Monteros",
  "Río Chico",
  "Simoca",
  "Tafí del Valle",
  "Tafí Viejo",
  "Trancas",
  "Yerba Buena",
] as const;

export type TucumanDepartment = (typeof TUCUMAN_DEPARTMENTS)[number];

/**
 * Localidades sugeridas por departamento. Son una ayuda para el formulario:
 * el docente puede escribir cualquier localidad de su departamento.
 */
export const LOCALITIES_BY_DEPARTMENT: Record<TucumanDepartment, readonly string[]> = {
  Burruyacú: ["Burruyacú", "Gobernador Garmendia", "La Ramada", "Piedrabuena"],
  Capital: ["San Miguel de Tucumán"],
  Chicligasta: ["Concepción", "Alpachiri", "Medinas", "Arcadia"],
  "Cruz Alta": ["Banda del Río Salí", "Alderetes", "Delfín Gallo", "Colombres", "Lastenia", "Ranchillos"],
  Famaillá: ["Famaillá", "Villa Famaillá"],
  Graneros: ["Graneros", "La Madrid", "Lamadrid"],
  "Juan Bautista Alberdi": ["Juan Bautista Alberdi", "Escaba", "Villa Belgrano"],
  "La Cocha": ["La Cocha", "Los Pizarros", "Huasa Pampa"],
  Leales: ["Bella Vista", "Leales", "Estación Aráoz", "Quilmes"],
  Lules: ["San Isidro de Lules", "Bella Vista", "El Manantial"],
  Monteros: ["Monteros", "Acheral", "Marapa", "Río Seco"],
  "Río Chico": ["Aguilares", "Santa Ana", "Lamadrid"],
  Simoca: ["Simoca", "Monteagudo", "Atahona"],
  "Tafí del Valle": ["Tafí del Valle", "Amaicha del Valle", "El Mollar"],
  "Tafí Viejo": ["Tafí Viejo", "Las Talitas", "Los Pocitos", "Villa Carmela"],
  Trancas: ["Trancas", "San Pedro de Colalao", "Tapia"],
  "Yerba Buena": ["Yerba Buena", "San Javier", "Horco Molle"],
};

export function getLocalitiesForDepartment(department: string): readonly string[] {
  if (department in LOCALITIES_BY_DEPARTMENT) {
    return LOCALITIES_BY_DEPARTMENT[department as TucumanDepartment];
  }
  return [];
}

/** Niveles educativos del sistema argentino contemplados en el perfil. */
export const EDUCATION_LEVELS = [
  "Inicial",
  "Primario",
  "Secundario",
  "Superior",
  "Especial",
] as const;

export type EducationLevel = (typeof EDUCATION_LEVELS)[number];

/** Situación profesional declarada por el docente. */
export const PROFESSIONAL_STATUSES = [
  "Estudiante avanzado/a de profesorado",
  "Docente recibido/a sin cargo",
  "Docente suplente",
  "Docente titular",
  "Docente de institución privada",
  "Docente particular",
  "Otro",
] as const;

export type ProfessionalStatus = (typeof PROFESSIONAL_STATUSES)[number];

/** Especialidades sugeridas (el campo admite texto libre). */
export const SPECIALTY_SUGGESTIONS = [
  "Educación Inicial",
  "Lengua y Literatura",
  "Matemática",
  "Ciencias Naturales",
  "Ciencias Sociales",
  "Inglés",
  "Educación Física",
  "Educación Artística",
  "Música",
  "Tecnología",
  "Informática",
  "Psicología",
  "Psicopedagogía",
  "Gestión educativa",
] as const;
