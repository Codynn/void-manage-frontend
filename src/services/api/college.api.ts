import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import API from "../axiosInstance";
import type { ICollege, ICollegeFormData } from "@/types/college.type";

export const useGetColleges = (params?: { status?: string; search?: string }) => {
  return useQuery({
    queryKey: ["colleges", params],
    queryFn: async () => {
      const response = await API.get("/colleges", { params });
      return (response?.data?.data || []) as ICollege[];
    },
    staleTime: 1000 * 60 * 5,
  });
};

export const useGetCollegeById = (id?: string) => {
  return useQuery({
    queryKey: ["college", id],
    queryFn: async () => {
      const response = await API.get(`/colleges/${id}`);
      return response?.data?.data as ICollege & { interns: any[] };
    },
    enabled: !!id,
  });
};

export const useCreateCollege = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: ICollegeFormData) => {
      const response = await API.post("/colleges", data);
      return response.data;
    },
    onSuccess: () => {
      toast.success("College created successfully");
      queryClient.invalidateQueries({ queryKey: ["colleges"] });
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || "Failed to create college");
    },
  });
};

export const useUpdateCollege = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...data }: { id: string } & Partial<ICollegeFormData>) => {
      const response = await API.put(`/colleges/${id}`, data);
      return response.data;
    },
    onSuccess: (_, variables) => {
      toast.success("College updated successfully");
      queryClient.invalidateQueries({ queryKey: ["colleges"] });
      queryClient.invalidateQueries({ queryKey: ["college", variables.id] });
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || "Failed to update college");
    },
  });
};

export const useDeleteCollege = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const response = await API.delete(`/colleges/${id}`);
      return response.data;
    },
    onSuccess: () => {
      toast.success("College deleted");
      queryClient.invalidateQueries({ queryKey: ["colleges"] });
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || "Failed to delete college");
    },
  });
};

export const useGetCollegeBatches = (collegeId?: string) => {
  return useQuery({
    queryKey: ["college-batches", collegeId],
    queryFn: async () => {
      const response = await API.get(`/colleges/${collegeId}/batches`);
      return (response?.data?.data || []) as string[];
    },
    enabled: !!collegeId,
  });
};
