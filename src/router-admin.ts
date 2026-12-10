import express from "express";
const routerAdmin = express.Router();
import restaurantController from "./controllers/restaurant.controller";
import courseController from "./controllers/course.controller";
import makeUploader from "./libs/utils/uploader";

/** Restaurant */
routerAdmin.get("/", restaurantController.goHome);

routerAdmin
  .get("/login", restaurantController.getLogin)
  .post("/login", restaurantController.processLogin);

routerAdmin
  .get("/signup", restaurantController.getSignup)
  .post(
    "/signup",
    makeUploader("members").single("memberImage"),
    restaurantController.processSignup,
  );

routerAdmin.get("/logout", restaurantController.logout);
    
routerAdmin.get("/check-me", restaurantController.checkAuthSession);

/** Course */
routerAdmin.get(
  "/course/all",
  restaurantController.verifyRestaurant,
  courseController.getAllCourses,
);
routerAdmin.post(
  "/course/create",
  restaurantController.verifyRestaurant,
  makeUploader("courses").array("courseImages", 5),
  courseController.createNewCourse,
);
routerAdmin.post(
  "/course/:id",
  restaurantController.verifyRestaurant,
  courseController.updateChosenCourse,
); 

/** User */
routerAdmin.get(
  "/user/all",
  restaurantController.verifyRestaurant,
  restaurantController.getUsers,
);
routerAdmin.post(
  "/user/edit",
  restaurantController.verifyRestaurant,
  restaurantController.updateChosenUser,
);

export default routerAdmin;
