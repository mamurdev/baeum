import mongoose, { Schema } from "mongoose";
import {
  CourseCategory,
  CourseDuration,
  CourseStatus,
} from "../libs/enums/course.enum";

const courseSchema = new Schema(
  {
    courseStatus: {
      type: String,
      enum: CourseStatus,
      default: CourseStatus.PAUSE,
    },

    courseCategory: {
      type: String,
      enum: CourseCategory,
      required: true,
    },

    courseName: {
      type: String,
      required: true,
    },

    coursePrice: {
      type: Number,
      required: true,
    },

    courseDuration: {
      type: String,
      enum: CourseDuration,
      required: true,
      default: CourseDuration.ONE_MONTH,
    },

    courseDescription: {
      type: String,
      required: true,
    },

    courseImages: {
      type: [String],
      default: [],
    },

    courseViews: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }, // updatedAt, createdAt
);

courseSchema.index({ courseName: 1 }, { unique: true });

export default mongoose.model("Course", courseSchema);
