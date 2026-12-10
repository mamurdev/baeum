import { ObjectId } from "mongoose";
import { EnrollmentStatus } from "../enums/enrollment.enum";
import { Course } from "./course";

export interface EnrollmentItem {
  _id: ObjectId;
  coursePrice: number;
  enrollmentId: ObjectId;
  courseId: ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

export interface Enrollment {
  _id: ObjectId;
  enrollmentTotal: number;
  enrollmentStatus: EnrollmentStatus;
  memberId: ObjectId;
  createdAt: Date;
  updatedAt: Date;
  // aggregations:
  enrollmentItems: EnrollmentItem[];
  courseData: Course[];
}

export interface EnrollmentItemInput {
  coursePrice: number;
  courseId: ObjectId;
  enrollmentId?: ObjectId;
}

export interface EnrollmentInquiry {
  page: number;
  limit: number;
  enrollmentStatus: EnrollmentStatus;
}

export interface EnrollmentUpdateInput {
  enrollmentId: string;
  enrollmentStatus: EnrollmentStatus;
}
