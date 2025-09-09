import { Router } from "express";
import { verifyJWT, requireRole } from "../middleware/auth";
import {
  getSummaryReport,
  getSystemStats,
} from "../controllers/reports.controller";

const router = Router();

// כל נתיבי Reports דורשים אותנטיקציה
router.use(verifyJWT);

// GET /api/reports/summary - Admin/Manager (לפי המפרט)
router.get("/summary", requireRole("ADMIN", "MANAGER"), getSummaryReport);

// GET /api/reports/system-stats - Admin only (לפאנל ניהול)
router.get("/system-stats", requireRole("ADMIN"), getSystemStats);

export default router;
