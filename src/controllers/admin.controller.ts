import { NextFunction, Request, Response } from "express";
import { T } from "../libs/types/common";
import MemberService from "../models/Member.service";
import DashboardService from "../models/Dashboard.service";
import { AdminRequest, LoginInput, MemberInput } from "../libs/types/member";
import { MemberType } from "../libs/enums/member.enum";
import Errors, { HttpCode, Message } from "../libs/errors";

const memberService = new MemberService();
const dashboardService = new DashboardService();
const adminController: T = {};

adminController.goHome = (req: Request, res: Response) => {
  try {
    console.log("goHome");
    res.render("home");
    // res types: send | json | redirect | end | render
  } catch (err) {
    res.redirect("/admin");
    console.log("Error, goHome:", err);
  }
};

adminController.getDashboard = async (req: Request, res: Response) => {
  try {
    console.log("getDashboard");
    const data = await dashboardService.getDashboardData();
    res.render("dashboard", data);
  } catch (err) {
    console.log("Error, getDashboard:", err);
    res.redirect("/admin");
  }
};

adminController.getLogin = (req: Request, res: Response) => {
  try {
    console.log("getLogin");
    res.render("login");
  } catch (err) {
    res.redirect("/admin");
    console.log("Error, getLogin:", err);
  }
};

adminController.getSignup = (req: Request, res: Response) => {
  try {
    console.log("getSignup");
    res.render("signup");
  } catch (err) {
    res.redirect("/admin");
    console.log("Error, getSignup:", err);
  }
};

// -------------------------------------------

adminController.processLogin = async (
  req: AdminRequest,
  res: Response,
) => {
  try {
    const input: LoginInput = req.body,
      result = await memberService.processLogin(input);
    // TODO: Session Authentication
    req.session.member = result;
    req.session.save(function () {
      res.redirect("/admin/dashboard");
    });
  } catch (err) {
    const message =
      err instanceof Errors ? err.message : Message.SOMETHING_WENT_WRONG;
    const code =
      err instanceof Errors ? err.code : HttpCode.INTERNAL_SERVER_ERROR;
    res.status(code).render("login", { error: message });
    console.log("Error, processLogin:", err);
  }
};

adminController.processSignup = async (
  req: AdminRequest,
  res: Response,
) => {
  try {
    console.log("processSignup");
    const file = req.file;
    if (!file)
      throw new Errors(HttpCode.BAD_REQUEST, Message.SOMETHING_WENT_WRONG);

    const newMember: MemberInput = req.body;
    newMember.memberImage = file?.path.replace(/\\/g, "/");
    newMember.memberType = MemberType.ADMIN;
    const result = await memberService.processSignup(newMember);
    // TODO: Session Authentication
    req.session.member = result;
    req.session.save(function () {
      res.redirect("/admin/dashboard");
    });
  } catch (err) {
    const message =
      err instanceof Errors ? err.message : Message.SOMETHING_WENT_WRONG;
    const code =
      err instanceof Errors ? err.code : HttpCode.INTERNAL_SERVER_ERROR;
    res.status(code).render("signup", { error: message });
    console.log("Error, processSignup:", err);

  }
};

adminController.checkAuthSession = async (
  req: AdminRequest,
  res: Response,
) => {
  try {
    console.log("checkAuthSession");
    if (req.session?.member)
      res.send(`<script> alert("${req.session.member.memberNick}") </script>`);
    else res.send(`<script> alert("${Message.NOT_AUTHENTICATED}") </script>`);
  } catch (err) {
    console.log("Error, checkAuthSession:", err);
    res.send(err);
  }
};

adminController.logout = async (req: AdminRequest, res: Response) => {
  try {
    req.session.destroy(function () {
      res.redirect("/admin");
    });
  } catch (err) {
    res.redirect("/admin");
    console.log("Error, logout:", err);
  }
};

adminController.getUsers = async (req: Request, res: Response) => {
  try {
    console.log("getUsers");
    const result = await memberService.getUsers();

    // Support JSON response if requested via format=json or Accept: application/json
    if (req.query.format === "json" || req.headers.accept?.includes("application/json")) {
      return res.status(HttpCode.OK).json({ data: result });
    }

    const activeStatus = ((req.query.status as string) || "ALL").toUpperCase();
    res.render("users", { 
      users: result,
      activeStatus: activeStatus 
    });
  } catch (err) {
    res.redirect("/admin/login");
    console.log("Error, getUsers:", err);
  }
};

adminController.updateChosenUser = async (req: Request, res: Response) => {
  try {
    console.log("updateChosenUser");
    const result = await memberService.updateChosenUser(req.body);
    res.status(HttpCode.OK).json({ data: result });
  } catch (err) {
    console.log("Error, updateChosenUser:", err);
    if (err instanceof Errors) res.status(err.code).json(err);
    else res.status(Errors.standard.code).json(Errors.standard);
  }
};

adminController.verifyAdmin = (
  req: AdminRequest,
  res: Response,
  next: NextFunction,
) => {
  if (req.session?.member?.memberType === MemberType.ADMIN) {
    req.member = req.session.member;
    next();
  } else {
    const message = Message.NOT_AUTHENTICATED;
    res.send(
      `<script> alert("${message}"); window.location.replace('/admin/login/') </script>`,
    );
  }
};

export default adminController;
