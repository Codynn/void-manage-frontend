import type { IUserData } from "./user.type";

export type TimeAdjustmentType = "LATE_IN" | "EARLY_OUT";

export const TIME_ADJUSTMENT_LABELS: Record<TimeAdjustmentType, string> = {
  LATE_IN: "Late In",
  EARLY_OUT: "Early Out",
};

export interface ITimeAdjustment {
  _id: string;
  user: IUserData;
  type: TimeAdjustmentType;
  date: string;
  expectedTime: string;
  adjustedTime: string;
  reason: string;
  status: "PENDING" | "APPROVED" | "REJECTED";
  reviewedBy?: IUserData;
  reviewedAt?: string;
  reviewComment?: string;
  createdAt: string;
  updatedAt: string;
}

export type TTimeAdjustmentForm = {
  type: TimeAdjustmentType;
  date: string;
  expectedTime: string;
  adjustedTime: string;
  reason: string;
};
