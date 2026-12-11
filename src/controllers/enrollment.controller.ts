import { ExtendedRequest } from "../libs/types/member";
import { T } from "../libs/types/common";
import { Request, Response } from "express";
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

// SSR
const PAGE_SIZE = 10;

enrollmentController.getAllEnrollments = async (
  req: Request,
  res: Response,
) => {
  try {
    console.log("getAllEnrollments");
    const requested = String(req.query.status).toUpperCase();
    const status = Object.values(EnrollmentStatus).find((s) => s === requested);

    const counts = await enrollmentService.countByStatus();
    const allCount = Object.values(counts).reduce((sum, n) => sum + n, 0);
    const total = status ? (counts[status] ?? 0) : allCount;

    const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
    const page = Math.min(
      totalPages,
      Math.max(1, Math.floor(Number(req.query.page)) || 1),
    );

    const enrollments = await enrollmentService.getAllEnrollments(
      page,
      PAGE_SIZE,
      status,
    );

    res.render("enrollments", {
      enrollments,
      counts,
      allCount,
      activeStatus: status ?? "ALL",
      page,
      totalPages,
      pageSize: PAGE_SIZE,
    });
  } catch (err) {
    console.log("Error, getAllEnrollments:", err);
    res.redirect("/admin");
  }
};

enrollmentController.updateChosenEnrollment = async (
  req: Request,
  res: Response,
) => {
  try {
    console.log("updateChosenEnrollment");
    const result = await enrollmentService.updateEnrollmentByAdmin(
      req.params.id as string,
      req.body.enrollmentStatus,
    );

    res.status(HttpCode.OK).json({ data: result });
  } catch (err) {
    console.log("Error, updateChosenEnrollment:", err);
    if (err instanceof Errors) res.status(err.code).json(err);
    else res.status(Errors.standard.code).json(Errors.standard);
  }
};

export default enrollmentController;
