import { Router } from "express";
import { authMiddleware } from "../../common/middleware/auth.middleware";
import {
  sendFollowRequestController,
  getIncomingRequestsController,
  getOutgoingRequestsController,
  acceptFollowRequestController,
  rejectFollowRequestController,
  cancelFollowRequestController,
  unfollowUserController,
  getFollowersController,
  getFollowingController,
} from "./follow.controller";

const router = Router();
router.use(authMiddleware);

router.post("/:userId", sendFollowRequestController);
router.get("/requests/received", getIncomingRequestsController);
router.get("/requests/sent", getOutgoingRequestsController);
router.patch("/requests/:requestId/accept", acceptFollowRequestController);
router.patch("/requests/:requestId/reject", rejectFollowRequestController);
router.delete("/requests/:requestId", cancelFollowRequestController);
router.delete("/following/:userId", unfollowUserController);
router.get("/followers/:userId", getFollowersController);
router.get("/following/:userId", getFollowingController);

export default router;
