// **תפקיד הקובץ:** הגדרת נתיבי האימות - מעבירים בקשות התחברות ורישום לבקרים המתאימים
// זהו הקובץ שמגדיר איך הבקשות לאימות מתנתבות במערכת

import { Router } from "express";
import {
  registerUser,
  loginUser,
  logoutUser,
} from "../controllers/auth.controller";

const router = Router();

// נתיב לרישום משתמש חדש
router.post("/register", registerUser);

// נתיב להתחברות משתמש קיים
router.post("/login", loginUser);

// נתיב להתנתקות (לפי המפרט)
router.post("/logout", logoutUser);

export default router;
