import { Router } from "express";
import {
  createVolunteer,
  getEvent,
  getProgram,
  listEvents,
  listImpact,
  listPrograms,
  listSocialPosts,
} from "../controllers/publicController.js";
import { asyncHandler } from "../middleware/asyncHandler.js";

const router = Router();
router.get("/events", asyncHandler(listEvents));
router.get("/events/:slug", asyncHandler(getEvent));
router.get("/programs", asyncHandler(listPrograms));
router.get("/programs/:slug", asyncHandler(getProgram));
router.get("/impact", asyncHandler(listImpact));
router.get("/social-feed", asyncHandler(listSocialPosts));
router.post("/volunteers", asyncHandler(createVolunteer));

export default router;
