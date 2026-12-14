export interface ProfileFormState {
  status: "idle" | "error" | "success";
  message: string;
  fieldErrors: Record<string, string>;
}

export const initialProfileState: ProfileFormState = {
  status: "idle",
  message: "",
  fieldErrors: {},
};

function read(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

/** Extrae del FormData únicamente los campos del perfil (nunca el email ni el id). */
export function readProfileFormData(formData: FormData) {
  return {
    firstName: read(formData, "firstName"),
    lastName: read(formData, "lastName"),
    phone: read(formData, "phone"),
    province: read(formData, "province"),
    department: read(formData, "department"),
    locality: read(formData, "locality"),
    educationLevel: read(formData, "educationLevel"),
    specialty: read(formData, "specialty"),
    professionalStatus: read(formData, "professionalStatus"),
    bio: read(formData, "bio"),
  };
}
