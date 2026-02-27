import { Router } from "express";
import { getDashboard } from "../controllers/manager.controller.js";
import { authorize, protect } from "../middleware/auth.js";

const router = Router();

router.get("/dashboard", protect, authorize("manager"), getDashboard);

export default router;