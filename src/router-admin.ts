import express from "express";
const routerAdmin = express.Router();
import adminController from "./controllers/admin.controller";
import courseController from "./controllers/course.controller";
import enrollmentController from "./controllers/enrollment.controller";
import makeUploader from "./libs/utils/uploader";

/** Admin */
routerAdmin.get("/", adminController.goHome);

routerAdmin.get(
  "/dashboard",
  adminController.verifyAdmin,
  adminController.getDashboard,
);

routerAdmin
  .get("/login", adminController.getLogin)
  .post("/login", adminController.processLogin);

routerAdmin
  .get("/signup", adminController.getSignup)
  .post(
    "/signup",
    makeUploader("members").single("memberImage"),
    adminController.processSignup,
  );

routerAdmin.get("/logout", adminController.logout);
    
routerAdmin.get("/check-me", adminController.checkAuthSession);

/** Course */
routerAdmin.get(
  "/course/all",
  adminController.verifyAdmin,
  courseController.getAllCourses,
);
routerAdmin.post(
  "/course/create",
  adminController.verifyAdmin,
  makeUploader("courses").array("courseImages", 5),
  courseController.createNewCourse,
);
routerAdmin.post(
  "/course/:id",
  adminController.verifyAdmin,
  courseController.updateChosenCourse,
); 

/** User */
routerAdmin.get(
  "/user/all",
  adminController.verifyAdmin,
  adminController.getUsers,
);
routerAdmin.post(
  "/user/edit",
  adminController.verifyAdmin,
  adminController.updateChosenUser,
);

/** Enrollment */
routerAdmin.get(
  "/enrollment/all",
  adminController.verifyAdmin,
  enrollmentController.getAllEnrollments,
);
routerAdmin.post(
  "/enrollment/:id",
  adminController.verifyAdmin,
  enrollmentController.updateChosenEnrollment,
);

export default routerAdmin;
