import EnrollmentItemModel from "../schema/EnrollmentItem.model";
import EnrollmentModel from "../schema/Enrollment.model";
import { Member } from "../libs/types/member";
import {
  AdminEnrollment,
  Enrollment,
  EnrollmentInquiry,
  EnrollmentItemInput,
  EnrollmentUpdateInput,
} from "../libs/types/enrollment";
import { shapeIntoMongooseObjectId } from "../libs/config";
import Errors, { HttpCode, Message } from "../libs/errors";
import mongoose, { ObjectId } from "mongoose";
import MemberService from "./Member.service";
import { EnrollmentStatus } from "../libs/enums/enrollment.enum";
import CourseModel from "../schema/Course.model";
import { CourseStatus } from "../libs/enums/course.enum";

// Status changes an admin can make: new status -> statuses it can come from
const ADMIN_TRANSITIONS: Record<string, EnrollmentStatus[]> = {
  [EnrollmentStatus.PROCESS]: [EnrollmentStatus.PAUSE],
  [EnrollmentStatus.FINISH]: [EnrollmentStatus.PROCESS],
  [EnrollmentStatus.DELETE]: [EnrollmentStatus.PAUSE, EnrollmentStatus.PROCESS],
};

class EnrollmentService {
  private readonly enrollmentModel;
  private readonly enrollmentItemModel;
  private readonly courseModel;
  private readonly memberService;

  constructor() {
    this.enrollmentModel = EnrollmentModel;
    this.enrollmentItemModel = EnrollmentItemModel;
    this.courseModel = CourseModel;
    this.memberService = new MemberService();
  }

  public async createEnrollment(
    member: Member,
    input: EnrollmentItemInput[],
  ): Promise<Enrollment> {
    if (!Array.isArray(input) || input.length === 0) {
      throw new Errors(HttpCode.BAD_REQUEST, Message.CREATE_FAILED);
    }

    const idStrings = input.map((item) => {
      if (!item?.courseId || !mongoose.isValidObjectId(item.courseId)) {
        throw new Errors(HttpCode.BAD_REQUEST, Message.CREATE_FAILED);
      }
      return String(item.courseId);
    });

    if (new Set(idStrings).size !== idStrings.length) {
      throw new Errors(HttpCode.BAD_REQUEST, Message.CREATE_FAILED);
    }

    const courseObjectIds = idStrings.map((id) =>
      shapeIntoMongooseObjectId(id),
    );
    const courses = await this.courseModel
      .find({
        _id: { $in: courseObjectIds },
        courseStatus: CourseStatus.PROCESS,
      })
      .exec();

    const priceMap = new Map<string, number>();
    for (const course of courses) {
      priceMap.set(String(course._id), course.coursePrice);
    }

    const verifiedInput: EnrollmentItemInput[] = input.map((item) => {
      const serverPrice = priceMap.get(String(item.courseId));
      if (serverPrice === undefined) {
        throw new Errors(HttpCode.BAD_REQUEST, Message.CREATE_FAILED);
      }
      return {
        ...item,
        coursePrice: serverPrice,
      };
    });

    const memberId = shapeIntoMongooseObjectId(member._id);
    // Round to cents so 129.99 + 79.99 doesn't become 209.98000000000002
    const amount = Math.round(
      verifiedInput.reduce(
        (accumulator: number, item: EnrollmentItemInput) =>
          accumulator + item.coursePrice * 100,
        0,
      ),
    ) / 100;

    try {
      const newEnrollment: Enrollment = await this.enrollmentModel.create({
        enrollmentTotal: amount,
        memberId: memberId,
      });

      const enrollmentId = newEnrollment._id;
      console.log("enrollmentId:", enrollmentId);
      await this.recordEnrollmentItem(enrollmentId, verifiedInput);

      return newEnrollment;
    } catch (err) {
      console.log("Error, model:createEnrollment:", err);
      throw new Errors(HttpCode.BAD_REQUEST, Message.CREATE_FAILED);
    }
  }

  private async recordEnrollmentItem(
    enrollmentId: ObjectId,
    input: EnrollmentItemInput[],
  ): Promise<void> {
    const promisedList = input.map(async (item: EnrollmentItemInput) => {
      await this.enrollmentItemModel.create({
        coursePrice: item.coursePrice,
        courseId: shapeIntoMongooseObjectId(item.courseId),
        enrollmentId: enrollmentId,
      });
      return "INSERTED";
    });

    console.log("promisedList:", promisedList);
    const enrollmentItemsState = await Promise.all(promisedList);
    console.log("enrollmentItemsState:", enrollmentItemsState);
  }

  public async getMyEnrollments(
    member: Member,
    inquiry: EnrollmentInquiry,
  ): Promise<Enrollment[]> {
    const memberId = shapeIntoMongooseObjectId(member._id);
    const matches = {
      memberId: memberId,
      enrollmentStatus: inquiry.enrollmentStatus,
    };

    const result = await this.enrollmentModel
      .aggregate([
        { $match: matches },
        { $sort: { updatedAt: -1 } },
        { $skip: (inquiry.page - 1) * inquiry.limit },
        { $limit: inquiry.limit },
        {
          $lookup: {
            from: "enrollmentItems",
            localField: "_id",
            foreignField: "enrollmentId",
            as: "enrollmentItems",
          },
        },
        {
          $lookup: {
            from: "courses",
            localField: "enrollmentItems.courseId",
            foreignField: "_id",
            as: "courseData",
          },
        },
      ])
      .exec();

    if (!result) throw new Errors(HttpCode.NOT_FOUND, Message.NO_DATA_FOUND);

    return result;
  }

  public async updateEnrollment(
    member: Member,
    input: EnrollmentUpdateInput,
  ): Promise<Enrollment> {
    const memberId = shapeIntoMongooseObjectId(member._id),
      enrollmentId = shapeIntoMongooseObjectId(input.enrollmentId),
      enrollmentStatus = input.enrollmentStatus;

    const result = await this.enrollmentModel
      .findOneAndUpdate(
        {
          memberId: memberId,
          _id: enrollmentId,
          // Only a pending enrollment can be paid, so points are given once
          ...(enrollmentStatus === EnrollmentStatus.PROCESS && {
            enrollmentStatus: EnrollmentStatus.PAUSE,
          }),
        },
        { enrollmentStatus: enrollmentStatus },
        { new: true },
      )
      .exec();

    if (!result) throw new Errors(HttpCode.NOT_MODIFIED, Message.UPDATE_FAILED);

    if (enrollmentStatus === EnrollmentStatus.PROCESS) {
      // One point per course in the enrollment
      const courseCount = await this.enrollmentItemModel.countDocuments({
        enrollmentId: result._id,
      });
      await this.memberService.addUserPoint(member, courseCount);
    }

    return result;
  }

  /** SSR */
  public async getAllEnrollments(
    page: number,
    limit: number,
    status?: EnrollmentStatus,
  ): Promise<AdminEnrollment[]> {
    return await this.enrollmentModel
      .aggregate([
        { $match: status ? { enrollmentStatus: status } : {} },
        { $sort: { createdAt: -1 } },
        { $skip: (page - 1) * limit },
        { $limit: limit },
        {
          $lookup: {
            from: "enrollmentItems",
            localField: "_id",
            foreignField: "enrollmentId",
            as: "enrollmentItems",
          },
        },
        {
          $lookup: {
            from: "courses",
            localField: "enrollmentItems.courseId",
            foreignField: "_id",
            as: "courseData",
          },
        },
        {
          $lookup: {
            from: "members",
            localField: "memberId",
            foreignField: "_id",
            as: "memberData",
          },
        },
        { $project: { "memberData.memberPassword": 0 } },
      ])
      .exec();
  }

  public async countByStatus(): Promise<Record<string, number>> {
    const groups = await this.enrollmentModel
      .aggregate([{ $group: { _id: "$enrollmentStatus", count: { $sum: 1 } } }])
      .exec();
    return Object.fromEntries(groups.map((g) => [g._id, g.count]));
  }

  // Course id -> number of students with an active or completed enrollment
  public async countStudentsByCourse(): Promise<Record<string, number>> {
    const groups = await this.enrollmentItemModel
      .aggregate([
        {
          $lookup: {
            from: "enrollments",
            localField: "enrollmentId",
            foreignField: "_id",
            as: "enrollment",
          },
        },
        { $unwind: "$enrollment" },
        {
          $match: {
            "enrollment.enrollmentStatus": {
              $in: [EnrollmentStatus.PROCESS, EnrollmentStatus.FINISH],
            },
          },
        },
        // One row per student per course, so nobody is counted twice
        {
          $group: {
            _id: { courseId: "$courseId", memberId: "$enrollment.memberId" },
          },
        },
        { $group: { _id: "$_id.courseId", count: { $sum: 1 } } },
      ])
      .exec();
    return Object.fromEntries(groups.map((g) => [String(g._id), g.count]));
  }

  public async updateEnrollmentByAdmin(
    id: string,
    status: EnrollmentStatus,
  ): Promise<Enrollment> {
    const allowedFrom = ADMIN_TRANSITIONS[status];
    if (!allowedFrom || !mongoose.isValidObjectId(id))
      throw new Errors(HttpCode.BAD_REQUEST, Message.UPDATE_FAILED);

    // Matching on the current status makes the change happen only once
    const result = await this.enrollmentModel
      .findOneAndUpdate(
        {
          _id: shapeIntoMongooseObjectId(id),
          enrollmentStatus: { $in: allowedFrom },
        },
        { enrollmentStatus: status },
        { new: true },
      )
      .exec();
    if (!result) throw new Errors(HttpCode.BAD_REQUEST, Message.UPDATE_FAILED);

    if (status === EnrollmentStatus.PROCESS) {
      const courseCount = await this.enrollmentItemModel.countDocuments({
        enrollmentId: result._id,
      });
      await this.memberService.addUserPoint(
        { _id: result.memberId } as Member,
        courseCount,
      );
    }

    return result;
  }
}

export default EnrollmentService;
