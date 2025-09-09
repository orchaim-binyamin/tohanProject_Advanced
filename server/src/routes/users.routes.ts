import { Router } from "express";
import { verifyJWT, requireRole } from "../middleware/auth";
import {
  getUsers,
  getUserById,
  updateUser,
  deleteUser,
} from "../controllers/users.controller";

const router = Router();

// כל נתיבי Users דורשים אותנטיקציה
router.use(verifyJWT);

// GET /api/users - רק Admin (לפי המפרט)
router.get("/", requireRole("ADMIN"), getUsers);

// GET /api/users/:id - רק Admin (לפי המפרט)
router.get("/:id", requireRole("ADMIN"), getUserById);

// PUT /api/users/:id - רק Admin (לפי המפרט)
router.put("/:id", requireRole("ADMIN"), updateUser);

// DELETE /api/users/:id - רק Admin (לפי המפרט)
router.delete("/:id", requireRole("ADMIN"), deleteUser);

export default router;
