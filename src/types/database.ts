/**
 * Tipos de la base de datos de DOCENTIA.
 *
 * Escrito a mano para reflejar exactamente `supabase/migrations`.
 * Cuando el proyecto Supabase esté vinculado, puede regenerarse con:
 *   npx supabase gen types typescript --project-id <id> > src/types/database.ts
 */

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type OpportunityType =
  | "cargo_docente"
  | "horas_catedra"
  | "suplencia"
  | "convocatoria"
  | "institucion_privada"
  | "clases_particulares"
  | "taller_proyecto";

export type OpportunityStatus =
  | "pendiente_revision"
  | "publicada"
  | "actualizada"
  | "vencida"
  | "cerrada"
  | "rechazada";

export type OpportunitySourceType =
  | "oficial"
  | "institucion_privada"
  | "particular"
  | "comunidad";

export type TrackingStatus =
  | "me_interesa"
  | "preparando_documentacion"
  | "postulacion_realizada"
  | "en_proceso"
  | "finalizada";

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          first_name: string;
          last_name: string;
          email: string;
          phone: string | null;
          province: string;
          department: string;
          locality: string;
          education_level: string;
          specialty: string;
          professional_status: string;
          bio: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          first_name?: string;
          last_name?: string;
          email: string;
          phone?: string | null;
          province?: string;
          department?: string;
          locality?: string;
          education_level?: string;
          specialty?: string;
          professional_status?: string;
          bio?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          first_name?: string;
          last_name?: string;
          email?: string;
          phone?: string | null;
          province?: string;
          department?: string;
          locality?: string;
          education_level?: string;
          specialty?: string;
          professional_status?: string;
          bio?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      teacher_titles: {
        Row: {
          id: string;
          profile_id: string;
          name: string;
          institution: string;
          education_level: string | null;
          year_obtained: number | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          profile_id: string;
          name: string;
          institution: string;
          education_level?: string | null;
          year_obtained?: number | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          name?: string;
          institution?: string;
          education_level?: string | null;
          year_obtained?: number | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "teacher_titles_profile_id_fkey";
            columns: ["profile_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      teacher_experience: {
        Row: {
          id: string;
          profile_id: string;
          institution: string;
          role: string;
          education_level: string | null;
          start_date: string;
          end_date: string | null;
          is_current: boolean;
          description: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          profile_id: string;
          institution: string;
          role: string;
          education_level?: string | null;
          start_date: string;
          end_date?: string | null;
          is_current?: boolean;
          description?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          institution?: string;
          role?: string;
          education_level?: string | null;
          start_date?: string;
          end_date?: string | null;
          is_current?: boolean;
          description?: string | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "teacher_experience_profile_id_fkey";
            columns: ["profile_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      opportunity_sources: {
        Row: {
          id: string;
          name: string;
          slug: string;
          url: string;
          source_type: OpportunitySourceType;
          jurisdiction: string;
          department: string | null;
          consultation_method: string | null;
          review_frequency: string | null;
          is_active: boolean;
          last_checked_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          slug: string;
          url: string;
          source_type: OpportunitySourceType;
          jurisdiction?: string;
          department?: string | null;
          consultation_method?: string | null;
          review_frequency?: string | null;
          is_active?: boolean;
          last_checked_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          name?: string;
          slug?: string;
          url?: string;
          source_type?: OpportunitySourceType;
          jurisdiction?: string;
          department?: string | null;
          consultation_method?: string | null;
          review_frequency?: string | null;
          is_active?: boolean;
          last_checked_at?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      opportunities: {
        Row: {
          id: string;
          slug: string;
          title: string;
          description: string;
          requirements: string | null;
          documentation: string | null;
          contract_type: string | null;
          opportunity_type: OpportunityType;
          institution_name: string | null;
          education_level: string | null;
          specialty: string | null;
          province: string;
          department: string | null;
          locality: string | null;
          published_at: string;
          closes_at: string | null;
          source_id: string | null;
          source_type: OpportunitySourceType;
          source_name: string;
          source_url: string;
          status: OpportunityStatus;
          is_verified: boolean;
          last_verified_at: string | null;
          verified_by: string | null;
          created_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          slug: string;
          title: string;
          description: string;
          requirements?: string | null;
          documentation?: string | null;
          contract_type?: string | null;
          opportunity_type: OpportunityType;
          institution_name?: string | null;
          education_level?: string | null;
          specialty?: string | null;
          province?: string;
          department?: string | null;
          locality?: string | null;
          published_at: string;
          closes_at?: string | null;
          source_id?: string | null;
          source_type: OpportunitySourceType;
          source_name: string;
          source_url: string;
          status?: OpportunityStatus;
          is_verified?: boolean;
          last_verified_at?: string | null;
          verified_by?: string | null;
          created_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          slug?: string;
          title?: string;
          description?: string;
          requirements?: string | null;
          documentation?: string | null;
          contract_type?: string | null;
          opportunity_type?: OpportunityType;
          institution_name?: string | null;
          education_level?: string | null;
          specialty?: string | null;
          province?: string;
          department?: string | null;
          locality?: string | null;
          published_at?: string;
          closes_at?: string | null;
          source_id?: string | null;
          source_type?: OpportunitySourceType;
          source_name?: string;
          source_url?: string;
          status?: OpportunityStatus;
          is_verified?: boolean;
          last_verified_at?: string | null;
          verified_by?: string | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "opportunities_source_id_fkey";
            columns: ["source_id"];
            isOneToOne: false;
            referencedRelation: "opportunity_sources";
            referencedColumns: ["id"];
          },
        ];
      };
      saved_opportunities: {
        Row: {
          id: string;
          user_id: string;
          opportunity_id: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          opportunity_id: string;
          created_at?: string;
        };
        Update: {
          user_id?: string;
          opportunity_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "saved_opportunities_opportunity_id_fkey";
            columns: ["opportunity_id"];
            isOneToOne: false;
            referencedRelation: "opportunities";
            referencedColumns: ["id"];
          },
        ];
      };
      opportunity_tracking: {
        Row: {
          id: string;
          user_id: string;
          opportunity_id: string;
          status: TrackingStatus;
          note: string | null;
          applied_at: string | null;
          next_step_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          opportunity_id: string;
          status?: TrackingStatus;
          note?: string | null;
          applied_at?: string | null;
          next_step_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          status?: TrackingStatus;
          note?: string | null;
          applied_at?: string | null;
          next_step_at?: string | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "opportunity_tracking_opportunity_id_fkey";
            columns: ["opportunity_id"];
            isOneToOne: false;
            referencedRelation: "opportunities";
            referencedColumns: ["id"];
          },
        ];
      };
      user_roles: {
        Row: {
          user_id: string;
          role: string;
          granted_by: string | null;
          granted_at: string;
        };
        Insert: {
          user_id: string;
          role: string;
          granted_by?: string | null;
          granted_at?: string;
        };
        Update: {
          role?: string;
          granted_by?: string | null;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}

export type ProfileRow = Database["public"]["Tables"]["profiles"]["Row"];
export type ProfileUpdate = Database["public"]["Tables"]["profiles"]["Update"];
export type OpportunityRow = Database["public"]["Tables"]["opportunities"]["Row"];
export type OpportunitySourceRow = Database["public"]["Tables"]["opportunity_sources"]["Row"];
export type SavedOpportunityRow = Database["public"]["Tables"]["saved_opportunities"]["Row"];
export type OpportunityTrackingRow = Database["public"]["Tables"]["opportunity_tracking"]["Row"];
export type UserRoleRow = Database["public"]["Tables"]["user_roles"]["Row"];
export type TeacherTitleRow = Database["public"]["Tables"]["teacher_titles"]["Row"];
export type TeacherExperienceRow = Database["public"]["Tables"]["teacher_experience"]["Row"];
