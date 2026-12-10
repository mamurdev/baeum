import mongoose, { Schema } from "mongoose";
import { EnrollmentStatus } from "../libs/enums/enrollment.enum";

const enrollmentSchema = new Schema(
  {
    enrollmentTotal: {
      type: Number,
      required: true,
    },

    enrollmentStatus: {
      type: String,
      enum: EnrollmentStatus,
      default: EnrollmentStatus.PAUSE,
    },

    memberId: {
      type: Schema.Types.ObjectId,
      required: true,
      ref: "Member",
    },
  },
  { timestamps: true },
);

export default mongoose.model("Enrollment", enrollmentSchema);
