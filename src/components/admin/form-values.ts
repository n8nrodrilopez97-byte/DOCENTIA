import type { OpportunityRow } from "@/types/database";

export interface AdminOpportunityFormValues {
  title: string;
  description: string;
  requirements: string;
  documentation: string;
  contractType: string;
  opportunityType: string;
  institutionName: string;
  educationLevel: string;
  specialty: string;
  province: string;
  department: string;
  locality: string;
  publishedAt: string;
  closesAt: string;
  sourceId: string;
  sourceType: string;
  sourceName: string;
  sourceUrl: string;
}

export const EMPTY_ADMIN_OPPORTUNITY_FORM: AdminOpportunityFormValues = {
  title: "",
  description: "",
  requirements: "",
  documentation: "",
  contractType: "",
  opportunityType: "suplencia",
  institutionName: "",
  educationLevel: "",
  specialty: "",
  province: "Tucumán",
  department: "",
  locality: "",
  publishedAt: "",
  closesAt: "",
  sourceId: "",
  sourceType: "oficial",
  sourceName: "",
  sourceUrl: "",
};

/** Convierte una fila de la base en los valores iniciales del formulario. */
export function toAdminFormValues(row: OpportunityRow): AdminOpportunityFormValues {
  return {
    title: row.title,
    description: row.description,
    requirements: row.requirements ?? "",
    documentation: row.documentation ?? "",
    contractType: row.contract_type ?? "",
    opportunityType: row.opportunity_type,
    institutionName: row.institution_name ?? "",
    educationLevel: row.education_level ?? "",
    specialty: row.specialty ?? "",
    province: row.province,
    department: row.department ?? "",
    locality: row.locality ?? "",
    publishedAt: row.published_at,
    closesAt: row.closes_at ?? "",
    sourceId: row.source_id ?? "",
    sourceType: row.source_type,
    sourceName: row.source_name,
    sourceUrl: row.source_url,
  };
}
