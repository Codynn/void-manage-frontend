export type DateRangePreset =
  | "today"
  | "yesterday"
  | "this_week"
  | "last_7_days"
  | "this_month"
  | "last_30_days"
  | "last_3_months"
  | "custom";

export interface AnalyticsQuery {
  range?: DateRangePreset;
  from?: string;
  to?: string;
  college?: string;
  batch?: string;
  department?: string;
}

export interface AttendanceAnalytics {
  totalCheckIns: number;
  uniqueInternsPresent: number;
  totalInternsExpected: number;
  attendanceRate: number;
  avgHoursPerDay: number;
  totalHoursWorked: number;
  lateCheckIns: number;
  flaggedSessions: number;
  dailyBreakdown: { date: string; presentCount: number; totalHours: number; avgHours: number }[];
  topAttendees: { _id: string; username: string; email: string; totalHours: number; sessions: number }[];
  absentees: { _id: string; username: string; email: string }[];
}

export interface LeaveAnalytics {
  totalRequests: number;
  byStatus: { pending: number; approved: number; rejected: number };
  byType: { type: string; count: number }[];
  totalDaysTaken: number;
  avgLeaveDaysPerIntern: number;
  topLeaveUsers: { _id: string; username: string; email: string; totalDays: number }[];
  monthlyTrend: { month: string; requests: number; approvedDays: number }[];
  pendingCount: number;
}

export interface ProjectAnalytics {
  totalProjects: number;
  byStatus: { ASSIGNED: number; IN_PROGRESS: number; COMPLETED: number };
  byType: { dummy: number; major: number };
  avgProgress: number;
  totalTasks: number;
  tasksByStatus: { pending: number; completed: number };
  taskCompletionRate: number;
  avgTasksPerIntern: number;
  overdueProjects: { _id: string; name: string; status: string; endDate: string; progress: number }[];
  topContributors: { _id: string; username: string; email: string; completedTasks: number }[];
}

export interface MilestoneAnalytics {
  totalPhases: number;
  byStatus: { pending: number; approved: number; rejected: number };
  completedPhases: number;
  phaseCompletionRate: number;
  totalCheckpoints: number;
  checkpointsByStatus: { pending: number; "in progress": number; approved: number };
  checkpointCompletionRate: number;
  avgProgressPerIntern: number;
  internsWithNoProgress: number;
  dailyChecklistCompletion: { total: number; completed: number; rate: number };
}

export interface SpaceAnalytics {
  totalSpaces: number;
  totalAllocations: number;
  occupancyRate: number;
  byStatus: Record<string, number>;
  mostUsedSpaces: { _id: string; name: string; location?: string; count: number }[];
  peakHours: { hour: number; count: number }[];
}

export interface MarksAnalytics {
  totalMarkedInterns: number;
  avgScoreByCategory: { category: string; avgScore: number; count: number }[];
  overallAvgScore: number;
  topPerformers: { _id: string; username: string; email: string; avgScore: number }[];
  lowPerformers: { _id: string; username: string; email: string; avgScore: number }[];
  scoreDistribution: Record<string, number>;
}

export interface OverviewAnalytics {
  totalInterns: number;
  totalMentors: number;
  internsByCollege: { _id: string; name: string; shortName?: string; count: number }[];
  internsByBatch: { _id: string; name: string; count: number }[];
  internsByDepartment: { _id: string; name: string; count: number }[];
  todayAttendance: { present: number; absent: number; rate: number };
  pendingLeaves: number;
  activeProjects: number;
  avgMilestoneProgress: number;
  avgMarksScore: number;
  recentActivity: { type: string; user: string; time: string; detail: string }[];
}

export interface InternAnalytics {
  summary: {
    _id: string;
    username: string;
    email: string;
    college?: { _id: string; name: string; shortName?: string } | null;
    batch?: { _id: string; name: string } | null;
    department?: { _id: string; name: string } | null;
    startDate: string;
    duration: number;
    daysCompleted: number;
    overallProgress: number;
  };
  attendance: {
    totalCheckIns: number;
    totalHoursWorked: number;
    avgHoursPerDay: number;
    attendanceRate: number;
    lateCount: number;
    currentStreak: number;
    maxStreak: number;
    daysPresent: number;
    workingDays: number;
  };
  leaves: {
    totalTaken: number;
    inPeriod: number;
    byType: { type: string; days: number }[];
    remainingBalance: { leaveType: string; total: number; taken: number; remaining: number }[];
  };
  projects: {
    projects: { _id: string; name: string; status: string; progress: number; type: string }[];
    totalTasks: number;
    tasksCompleted: number;
    taskCompletionRate: number;
  };
  milestones: {
    currentPhase: any;
    totalPhases: number;
    completedPhases: number;
    overallProgress: number;
    totalCheckpoints: number;
    checkpointsByStatus: Record<string, number>;
    dailyChecklistCompletion: { total: number; completed: number; rate: number };
  };
  marks: {
    scores: { category: string; score: number }[];
    overallAverage: number;
    rank: number | null;
    totalPeers: number;
  };
  timeline: { type: string; time: string; detail: string }[];
}
