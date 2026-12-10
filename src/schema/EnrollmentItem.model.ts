import mongoose, { Schema } from "mongoose";

const enrollmentItemSchema = new Schema(
  {
    coursePrice: {
      type: Number,
      required: true,
    },

    enrollmentId: {
      type: Schema.Types.ObjectId,
      ref: "Enrollment",
    },

    courseId: {
      type: Schema.Types.ObjectId,
      ref: "Course",
    },
  },
  { timestamps: true, collection: "enrollmentItems" },
);

export default mongoose.model("EnrollmentItem", enrollmentItemSchema);
