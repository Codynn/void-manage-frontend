import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import API from "../axiosInstance";
import type { IBatch, IBatchFormData } from "@/types/batch.type";

export const useGetBatches = (params?: { college?: string; status?: string; search?: string }) => {
  return useQuery({
    queryKey: ["batches", params],
    queryFn: async () => {
      const response = await API.get("/batches", { params });
      return (response?.data?.data || []) as IBatch[];
    },
    staleTime: 1000 * 60 * 5,
  });
};

export const useGetBatchById = (id?: string) => {
  return useQuery({
    queryKey: ["batch", id],
    queryFn: async () => {
      const response = await API.get(`/batches/${id}`);
      return response?.data?.data as IBatch & { interns: any[] };
    },
    enabled: !!id,
  });
};

export const useCreateBatch = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: IBatchFormData) => {
      const response = await API.post("/batches", data);
      return response.data;
    },
    onSuccess: () => {
      toast.success("Batch created successfully");
      queryClient.invalidateQueries({ queryKey: ["batches"] });
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || "Failed to create batch");
    },
  });
};

export const useUpdateBatch = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...data }: { id: string } & Partial<IBatchFormData>) => {
      const response = await API.put(`/batches/${id}`, data);
      return response.data;
    },
    onSuccess: (_, variables) => {
      toast.success("Batch updated successfully");
      queryClient.invalidateQueries({ queryKey: ["batches"] });
      queryClient.invalidateQueries({ queryKey: ["batch", variables.id] });
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || "Failed to update batch");
    },
  });
};

export const useDeleteBatch = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const response = await API.delete(`/batches/${id}`);
      return response.data;
    },
    onSuccess: () => {
      toast.success("Batch deleted");
      queryClient.invalidateQueries({ queryKey: ["batches"] });
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || "Failed to delete batch");
    },
  });
};
