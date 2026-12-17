import { useQuery } from "@tanstack/react-query";
import API from "../axiosInstance";

export const useGetCollegeOverview = () =>
  useQuery({
    queryKey: ["college-rep", "overview"],
    queryFn: async () => {
      const res = await API.get("/college-rep/overview");
      return res.data.data;
    },
  });

export const useGetMyStudents = (page = 1, limit = 50, username?: string) =>
  useQuery({
    queryKey: ["college-rep", "students", page, limit, username],
    queryFn: async () => {
      const params: Record<string, string | number> = { page, limit };
      if (username) params.username = username;
      const res = await API.get("/college-rep/students", { params });
      return res.data.data;
    },
  });

export const useGetStudentDetail = (id?: string) =>
  useQuery({
    queryKey: ["college-rep", "student", id],
    queryFn: async () => {
      const res = await API.get(`/college-rep/students/${id}`);
      return res.data.data;
    },
    enabled: !!id,
  });

export const useGetStudentProjects = (id?: string) =>
  useQuery({
    queryKey: ["college-rep", "student-projects", id],
    queryFn: async () => {
      const res = await API.get(`/college-rep/students/${id}/projects`);
      return res.data.data;
    },
    enabled: !!id,
  });

export const useGetStudentTasks = (id?: string) =>
  useQuery({
    queryKey: ["college-rep", "student-tasks", id],
    queryFn: async () => {
      const res = await API.get(`/college-rep/students/${id}/tasks`);
      return res.data.data;
    },
    enabled: !!id,
  });
