import { shapeIntoMongooseObjectId } from "../libs/config";
import { CourseStatus } from "../libs/enums/course.enum";
import Errors, { HttpCode, Message } from "../libs/errors";
import { T } from "../libs/types/common";
import {
  Course,
  CourseInput,
  CourseInquiry,
  CourseUpdateInput,
} from "../libs/types/course";
import CourseModel from "../schema/Course.model";
import { ObjectId } from "mongoose";
import ViewService from "./View.service";
import { ViewInput } from "../libs/types/view";
import { ViewGroup } from "../libs/enums/view.enum";

class CourseService {
  private readonly courseModel;
  public viewService;

  constructor() {
    this.courseModel = CourseModel;
    this.viewService = new ViewService();
  }

  // SPA
  public async getCourses(inquiry: CourseInquiry): Promise<Course[]> {
    const match: T = { courseStatus: CourseStatus.PROCESS };

    if (inquiry.courseCategory)
      match.courseCategory = inquiry.courseCategory;
    if (inquiry.search)
      match.courseName = {
        $regex: new RegExp(
          inquiry.search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
          "i",
        ),
      };

    const sort: T =
      inquiry.order === "coursePrice"
        ? { [inquiry.order]: 1 }
        : { [inquiry.order]: -1 };

    const result = await this.courseModel
      .aggregate([
        { $match: match },
        { $sort: sort },
        { $skip: (inquiry.page * 1 - 1) * inquiry.limit },
        { $limit: inquiry.limit * 1 },
      ])
      .exec();

    if (!result) throw new Errors(HttpCode.NOT_FOUND, Message.NO_DATA_FOUND);
    return result;
  }

  public async getCourse(
    memberId: ObjectId | null,
    id: string,
  ): Promise<Course> {
    const courseId = shapeIntoMongooseObjectId(id);

    let result = await this.courseModel
      .findOne({
        _id: courseId,
        courseStatus: CourseStatus.PROCESS,
      })
      .exec();
    if (!result) throw new Errors(HttpCode.NOT_FOUND, Message.NO_DATA_FOUND);

    if (memberId) {
      // Check Existence
      const input: ViewInput = {
        memberId: memberId,
        viewRefId: courseId,
        viewGroup: ViewGroup.PRODUCT,
      };
      const existView = await this.viewService.checkViewExistence(input);

      console.log("exist:", !existView);
      if (!existView) {
        // Insert View
        await this.viewService.insertMemberView(input);

        // Increase Counts
        result = await this.courseModel
          .findByIdAndUpdate(
            courseId,
            { $inc: { courseViews: +1 } },
            { new: true },
          )
          .exec();
      }
    }

    return result;
  }

  // SSR
  public async getAllCourses(): Promise<Course[]> {
    const result = await this.courseModel.find().exec();

    if (!result) throw new Errors(HttpCode.NOT_FOUND, Message.NO_DATA_FOUND);
    return result;
  }

  public async createNewCourse(input: CourseInput): Promise<Course> {
    try {
      return await this.courseModel.create(input);
    } catch (err) {
      console.error("Error, model:createNewCourse:", err);
      throw new Errors(HttpCode.BAD_REQUEST, Message.CREATE_FAILED);
    }
  }

  public async updateChosenCourse(
    id: string,
    input: CourseUpdateInput,
  ): Promise<Course> {
    id = shapeIntoMongooseObjectId(id);
    const result = await this.courseModel.findOneAndUpdate(
      { _id: id },
      input,
      { new: true },
    );
    if (!result) throw new Errors(HttpCode.NOT_MODIFIED, Message.UPDATE_FAILED);
    return result;
  }
}

export default CourseService;
