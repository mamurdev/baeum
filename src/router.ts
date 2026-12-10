import express from "express";
const router = express.Router();
import memberController from "./controllers/member.controller";
import uploader from "./libs/utils/uploader";
import courseController from "./controllers/course.controller";
import orderController from "./controllers/order.controller";

/* MEMBER */
router.get("/member/restaurant", memberController.getRestaurant)
router.post("/member/login", memberController.login);
router.post("/member/signup", memberController.signup);
router.post(
  "/member/logout",
  memberController.verifyAuth,
  memberController.logout
);
router.get(
  "/member/detail",
  memberController.verifyAuth,
  memberController.getMemberDetail
);

router.post(
  "/member/update",
  memberController.verifyAuth,
  uploader("members").single("memberImage"),
  memberController.updateMember
);

router.get("/member/top-users", memberController.getTopUsers)


/* COURSE */
router.get("/course/all", courseController.getCourses);
router.get(
  "/course/:id",
  memberController.retrieveAuth,
  courseController.getCourse,
);

/* ORDER */
router.post("/order/create", memberController.verifyAuth, orderController.createOrder)
router.get(
  "/order/all",
  memberController.verifyAuth,
  orderController.getMyOrders
);
router.post("/order/update", memberController.verifyAuth, orderController.updateOrder)
export default router;
