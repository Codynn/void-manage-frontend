export interface IBatch {
  _id: string;
  name: string;
  college?: { _id: string; name: string; shortName?: string } | string | null;
  startDate?: string | null;
  endDate?: string | null;
  status: "active" | "completed" | "upcoming";
  activeInterns?: number;
  createdAt: string;
  updatedAt: string;
}

export interface IBatchFormData {
  name: string;
  college?: string;
  startDate?: string;
  endDate?: string;
  status?: "active" | "completed" | "upcoming";
}
