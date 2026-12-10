import { ObjectId } from "mongoose";
import {
  CourseCategory,
  CourseDuration,
  CourseStatus,
} from "../enums/course.enum";

export interface Course {
  _id: ObjectId;
  courseStatus?: CourseStatus;
  courseCategory: CourseCategory;
  courseName: string;
  coursePrice: number;
  courseDuration: CourseDuration;
  courseDescription?: string;
  courseImages: string[];
  courseViews: number;
}

export interface CourseInquiry {
  order: string;
  page: number;
  limit: number;
  courseCategory?: CourseCategory;
  search?: string;
}

export interface CourseInput {
  courseStatus?: CourseStatus;
  courseCategory: CourseCategory;
  courseName: string;
  coursePrice: number;
  courseDuration?: CourseDuration;
  courseDescription?: string;
  courseImages?: string[];
  courseViews?: number;
}

export interface CourseUpdateInput {
  _id: ObjectId;
  courseStatus?: CourseStatus;
  courseCategory?: CourseCategory;
  courseName?: string;
  coursePrice?: number;
  courseDuration?: CourseDuration;
  courseDescription?: string;
  courseImages?: string[];
  courseViews?: number;
}
