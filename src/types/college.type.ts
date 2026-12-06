export interface ICollege {
  _id: string;
  name: string;
  shortName?: string;
  address?: string;
  contactPerson?: string;
  contactEmail?: string;
  contactPhone?: string;
  mouSignedDate?: string | null;
  mouExpiryDate?: string | null;
  status: "active" | "inactive" | "expired";
  notes?: string;
  activeInterns?: number;
  createdAt: string;
  updatedAt: string;
}

export interface ICollegeFormData {
  name: string;
  shortName?: string;
  address?: string;
  contactPerson?: string;
  contactEmail?: string;
  contactPhone?: string;
  mouSignedDate?: string;
  mouExpiryDate?: string;
  status?: "active" | "inactive" | "expired";
  notes?: string;
}
