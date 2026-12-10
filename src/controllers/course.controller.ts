import { Request, Response } from "express";
import Errors, { HttpCode, Message } from "../libs/errors";
import { T } from "../libs/types/common";
import CourseService from "../models/Course.service";
import { CourseInput, CourseInquiry } from "../libs/types/course";
import { AdminRequest, ExtendedRequest } from "../libs/types/member";
import { CourseCategory } from "../libs/enums/course.enum";

const courseService = new CourseService();
const courseController: T = {};

// SPA
courseController.getCourses = async (req: Request, res: Response) => {
  try {
    console.log("getCourses");
    const { page, limit, order, courseCategory, search } = req.query;
    const inquiry: CourseInquiry = {
      order: String(order),
      page: Number(page),
      limit: Number(limit),
    };
    if (courseCategory) {
      inquiry.courseCategory = courseCategory as CourseCategory;
    }
    if (search) inquiry.search = String(search);

    const result = await courseService.getCourses(inquiry);

    res.status(HttpCode.OK).json(result);
  } catch (err) {
    console.log("Error, getCourses:", err);
    if (err instanceof Errors) res.status(err.code).json(err);
    else res.status(Errors.standard.code).json(Errors.standard);
  }
};

courseController.getCourse = async (req: ExtendedRequest, res: Response) => {
  try {
    console.log("getCourse");
    const { id } = req.params;

    const memberId = req.member?._id ?? null,
      result = await courseService.getCourse(memberId, id as string);

    res.status(HttpCode.OK).json(result);
  } catch (err) {
    console.log("Error, getCourse:", err);
    if (err instanceof Errors) res.status(err.code).json(err);
    else res.status(Errors.standard.code).json(Errors.standard);
  }
};

// SSR
courseController.getAllCourses = async (req: Request, res: Response) => {
  try {
    console.log("getAllCourses");
    const data = await courseService.getAllCourses();

    res.render("courses", { courses: data });
  } catch (err) {
    console.log("Error, getAllCourses:", err);
    if (err instanceof Errors) res.status(err.code).json(err);
    else res.status(Errors.standard.code).json(Errors.standard);
  }
};

courseController.createNewCourse = async (
  req: AdminRequest,
  res: Response,
) => {
  try {
    console.log("createNewCourse");

    if (!req.files?.length)
      throw new Errors(HttpCode.INTERNAL_SERVER_ERROR, Message.CREATE_FAILED);

    const data: CourseInput = req.body;
    data.courseImages = req.files?.map((ele) => {
      return ele.path.replace(/\\/g, "/");
    });

    await courseService.createNewCourse(data);

    res.send(
      `<script> alert("Successfully Created"); window.location.replace('/admin/course/all') </script>`,
    );
  } catch (err) {
    console.log("Error, createNewCourse:", err);
    const message =
      err instanceof Errors ? err.message : Message.SOMETHING_WENT_WRONG;
    res.send(
      `<script> alert("${message}"); window.location.replace('/admin/course/all') </script>`,
    );
  }
};

courseController.updateChosenCourse = async (req: Request, res: Response) => {
  try {
    console.log("updateChosenCourse");
    const id = req.params.id as string;

    const result = await courseService.updateChosenCourse(id, req.body);

    res.status(HttpCode.OK).json({ data: result });
  } catch (err) {
    console.log("Error, updateChosenCourse:", err);
    if (err instanceof Errors) res.status(err.code).json(err);
    else res.status(Errors.standard.code).json(Errors.standard);
  }
};

export default courseController;
