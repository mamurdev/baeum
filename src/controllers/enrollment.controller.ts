import { ExtendedRequest } from "../libs/types/member";
import { T } from "../libs/types/common";
import { Response } from "express";
import EnrollmentService from "../models/Enrollment.service";
import Errors, { HttpCode } from "../libs/errors";
import {
  EnrollmentInquiry,
  EnrollmentUpdateInput,
} from "../libs/types/enrollment";
import { EnrollmentStatus } from "../libs/enums/enrollment.enum";

const enrollmentService = new EnrollmentService();

const enrollmentController: T = {};

enrollmentController.createEnrollment = async (
  req: ExtendedRequest,
  res: Response,
) => {
  try {
    console.log("createEnrollment");
    const result = await enrollmentService.createEnrollment(
      req.member,
      req.body,
    );

    res.status(HttpCode.CREATED).json(result);
  } catch (err) {
    console.log("Error, createEnrollment:", err);
    if (err instanceof Errors) res.status(err.code).json(err);
    else res.status(Errors.standard.code).json(Errors.standard);
  }
};

enrollmentController.getMyEnrollments = async (
  req: ExtendedRequest,
  res: Response,
) => {
  try {
    console.log("getMyEnrollments");
    const { page, limit, enrollmentStatus } = req.query;
    const inquiry: EnrollmentInquiry = {
      page: Number(page),
      limit: Number(limit),
      enrollmentStatus: enrollmentStatus as EnrollmentStatus,
    };
    console.log("inquiry:", inquiry);
    const result = await enrollmentService.getMyEnrollments(
      req.member,
      inquiry,
    );

    res.status(HttpCode.CREATED).json(result);
  } catch (err) {
    console.log("Error, getMyEnrollments:", err);
    if (err instanceof Errors) res.status(err.code).json(err);
    else res.status(Errors.standard.code).json(Errors.standard);
  }
};

enrollmentController.updateEnrollment = async (
  req: ExtendedRequest,
  res: Response,
) => {
  try {
    console.log("updateEnrollment");
    const input: EnrollmentUpdateInput = req.body;
    const result = await enrollmentService.updateEnrollment(req.member, input);

    res.status(HttpCode.CREATED).json(result);
  } catch (err) {
    console.log("Error, updateEnrollment:", err);
    if (err instanceof Errors) res.status(err.code).json(err);
    else res.status(Errors.standard.code).json(Errors.standard);
  }
};

export default enrollmentController;
