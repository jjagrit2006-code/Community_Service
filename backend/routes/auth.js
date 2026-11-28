import { Router } from "express";
import { currentAdmin, login, logout } from "../controllers/authController.js";
import { asyncHandler } from "../middleware/asyncHandler.js";
import { requireAdmin } from "../middleware/auth.js";

const router = Router();
router.post("/login", asyncHandler(login));
router.post("/logout", logout);
router.get("/me", requireAdmin, currentAdmin);

export default router;
