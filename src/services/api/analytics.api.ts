import { useQuery } from "@tanstack/react-query";
import API from "../axiosInstance";
import type {
  AnalyticsQuery,
  AttendanceAnalytics,
  LeaveAnalytics,
  ProjectAnalytics,
  MilestoneAnalytics,
  SpaceAnalytics,
  MarksAnalytics,
  OverviewAnalytics,
  InternAnalytics,
} from "@/types/analytics.type";

const buildParams = (query: AnalyticsQuery) => {
  const params: Record<string, string> = {};
  if (query.range && query.range !== "custom") params.range = query.range;
  if (query.from) params.from = query.from;
  if (query.to) params.to = query.to;
  if (query.college) params.college = query.college;
  if (query.batch) params.batch = query.batch;
  if (query.department) params.department = query.department;
  return params;
};

export const useOverviewAnalytics = (query: AnalyticsQuery) =>
  useQuery({
    queryKey: ["analytics", "overview", query],
    queryFn: async () => {
      const res = await API.get("/analytics/overview", { params: buildParams(query) });
      return res.data.data as OverviewAnalytics;
    },
  });

export const useAttendanceAnalytics = (query: AnalyticsQuery) =>
  useQuery({
    queryKey: ["analytics", "attendance", query],
    queryFn: async () => {
      const res = await API.get("/analytics/attendance", { params: buildParams(query) });
      return res.data.data as AttendanceAnalytics;
    },
  });

export const useLeaveAnalytics = (query: AnalyticsQuery) =>
  useQuery({
    queryKey: ["analytics", "leaves", query],
    queryFn: async () => {
      const res = await API.get("/analytics/leaves", { params: buildParams(query) });
      return res.data.data as LeaveAnalytics;
    },
  });

export const useProjectAnalytics = (query: AnalyticsQuery) =>
  useQuery({
    queryKey: ["analytics", "projects", query],
    queryFn: async () => {
      const res = await API.get("/analytics/projects", { params: buildParams(query) });
      return res.data.data as ProjectAnalytics;
    },
  });

export const useMilestoneAnalytics = (query: AnalyticsQuery) =>
  useQuery({
    queryKey: ["analytics", "milestones", query],
    queryFn: async () => {
      const res = await API.get("/analytics/milestones", { params: buildParams(query) });
      return res.data.data as MilestoneAnalytics;
    },
  });

export const useSpaceAnalytics = (query: AnalyticsQuery) =>
  useQuery({
    queryKey: ["analytics", "spaces", query],
    queryFn: async () => {
      const res = await API.get("/analytics/spaces", { params: buildParams(query) });
      return res.data.data as SpaceAnalytics;
    },
  });

export const useMarksAnalytics = (query: AnalyticsQuery) =>
  useQuery({
    queryKey: ["analytics", "marks", query],
    queryFn: async () => {
      const res = await API.get("/analytics/marks", { params: buildParams(query) });
      return res.data.data as MarksAnalytics;
    },
  });

export const useInternAnalytics = (internId: string, query: AnalyticsQuery) =>
  useQuery({
    queryKey: ["analytics", "intern", internId, query],
    queryFn: async () => {
      const res = await API.get(`/analytics/intern/${internId}`, { params: buildParams(query) });
      return res.data.data as InternAnalytics;
    },
    enabled: !!internId,
  });
