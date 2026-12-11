import { Course } from "./course";
import { AdminEnrollment } from "./enrollment";

export type StatusCounts = Record<string, number>;

export interface DashboardData {
  courseCounts: StatusCounts;
  studentCounts: StatusCounts;
  enrollmentCounts: StatusCounts;
  revenue: number;
  topCourses: (Course & { enrolledCount: number })[];
  recentEnrollments: AdminEnrollment[];
}
