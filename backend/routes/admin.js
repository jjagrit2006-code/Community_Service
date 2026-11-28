import { Router } from "express";
import { registerRoutes } from "../controllers/adminController.js";
import { requireAdmin } from "../middleware/auth.js";

const router = Router();
router.use(requireAdmin);
registerRoutes(router);

export default router;
