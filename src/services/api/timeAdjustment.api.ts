import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import API from "../axiosInstance";
import toast from "react-hot-toast";
import type { TTimeAdjustmentForm } from "@/types/timeAdjustment.type";

export const useCreateTimeAdjustment = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: TTimeAdjustmentForm) => {
      const response = await API.post("/time-adjustments", data);
      return response.data;
    },
    onSuccess: () => {
      toast.success("Request submitted successfully!");
      queryClient.invalidateQueries({ queryKey: ["myTimeAdjustments"] });
      queryClient.invalidateQueries({ queryKey: ["myTimeAdjustmentsPaginated"] });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || "Failed to submit request!");
    },
  });
};

export const useReviewTimeAdjustment = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      requestId,
      status,
      reviewComment,
    }: {
      requestId: string;
      status: "APPROVED" | "REJECTED";
      reviewComment?: string;
    }) => {
      const response = await API.put(`/time-adjustments/review/${requestId}`, {
        status,
        reviewComment,
      });
      return response.data;
    },
    onSuccess: () => {
      toast.success("Request reviewed successfully!");
      queryClient.invalidateQueries({ queryKey: ["timeAdjustments"] });
      queryClient.invalidateQueries({ queryKey: ["timeAdjustmentStats"] });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || "Failed to review request!");
    },
  });
};

export const useCancelTimeAdjustment = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (requestId: string) => {
      const response = await API.post(`/time-adjustments/${requestId}/cancel`);
      return response.data;
    },
    onSuccess: () => {
      toast.success("Request cancelled");
      queryClient.invalidateQueries({ queryKey: ["myTimeAdjustments"] });
      queryClient.invalidateQueries({ queryKey: ["myTimeAdjustmentsPaginated"] });
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || "Failed to cancel request");
    },
  });
};

export const useDeleteTimeAdjustment = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (requestId: string) => {
      const response = await API.delete(`/time-adjustments/${requestId}`);
      return response.data;
    },
    onSuccess: () => {
      toast.success("Request deleted");
      queryClient.invalidateQueries({ queryKey: ["timeAdjustments"] });
      queryClient.invalidateQueries({ queryKey: ["timeAdjustmentStats"] });
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || "Failed to delete request");
    },
  });
};

export const useGetTimeAdjustments = (filters: any) => {
  return useQuery({
    queryKey: ["timeAdjustments", filters],
    queryFn: async () => {
      const response = await API.get("/time-adjustments", { params: filters });
      return response?.data?.data || [];
    },
    staleTime: 1000 * 60 * 5,
  });
};

export const useGetTimeAdjustmentStats = () => {
  return useQuery({
    queryKey: ["timeAdjustmentStats"],
    queryFn: async () => {
      const response = await API.get("/time-adjustments/stats");
      return response?.data?.data || { total: 0, PENDING: 0, APPROVED: 0, REJECTED: 0 };
    },
    staleTime: 1000 * 60 * 2,
  });
};

export const useGetMyTimeAdjustments = () => {
  return useQuery({
    queryKey: ["myTimeAdjustments"],
    queryFn: async () => {
      const response = await API.get("/time-adjustments/mine");
      return response?.data?.data || [];
    },
    staleTime: 1000 * 60 * 5,
  });
};

export const useGetMyTimeAdjustmentsPaginated = (pagination: {
  page: number;
  pageSize: number;
}) => {
  return useQuery({
    queryKey: ["myTimeAdjustmentsPaginated", pagination],
    queryFn: async () => {
      const response = await API.get("/time-adjustments/mine", {
        params: pagination,
      });
      return (
        response?.data?.data || {
          items: [],
          totalItems: 0,
          totalPages: 0,
          currentPage: 1,
          pageSize: 10,
        }
      );
    },
    staleTime: 1000 * 60 * 5,
  });
};
