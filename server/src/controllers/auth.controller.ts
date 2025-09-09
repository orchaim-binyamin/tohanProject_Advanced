// **תפקיד הקובץ:** בקר האימות - מטפל בלוגיקה העסקית של רישום והתחברות משתמשים
// זהו הקובץ שמכיל את כל הפונקציות הקשורות לאימות, הצפנה ויצירת טוכנים

import type { Request, Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { PrismaClient } from "../generated/prisma/client";
import { successResponse, errorResponse } from "../utils/response";

const prisma = new PrismaClient();

// פונקציה לרישום משתמש חדש
export async function registerUser(req: Request, res: Response) {
  try {
    const { email, password, name, role } = req.body; // מקבל את המייל, סיסמה, שם ותפקיד מהבקשה

    // וולידציה בסיסית
    if (!email || !password || !name) {
      return errorResponse(res, "VALIDATION_ERROR", "כל השדות נדרשים", 400);
    }

    // וולידציה לשם - לפחות 2 תווים
    if (name.trim().length < 2) {
      return errorResponse(
        res,
        "VALIDATION_ERROR",
        "השם חייב להכיל לפחות 2 תווים",
        400
      );
    }

    // וולידציה לאימייל
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return errorResponse(
        res,
        "VALIDATION_ERROR",
        "כתובת האימייל אינה תקינה",
        400
      );
    }

    // וולידציה לסיסמה - לפחות 6 תווים
    if (password.length < 6) {
      return errorResponse(
        res,
        "VALIDATION_ERROR",
        "הסיסמה חייבת להכיל לפחות 6 תווים",
        400
      );
    }

    // בדיקה שהסיסמה מכילה לפחות אות ומספר
    const hasLetter = /[a-zA-Zא-ת]/.test(password);
    const hasNumber = /[0-9]/.test(password);
    if (!hasLetter || !hasNumber) {
      return errorResponse(
        res,
        "VALIDATION_ERROR",
        "הסיסמה חייבת להכיל לפחות אות אחת ומספר אחד",
        400
      );
    }

    // וולידציה של תפקיד
    const allowedRoles = ["admin", "manager", "user"];
    const userRole = role || "user"; // ברירת מחדל: user
    if (!allowedRoles.includes(userRole)) {
      return errorResponse(res, "VALIDATION_ERROR", "תפקיד לא חוקי", 400);
    }

    // בדיקה אם המשתמש כבר קיים בדאטהבייס
    const existingUser = await prisma.user.findUnique({
      where: { email: email.toLowerCase().trim() },
    });
    if (existingUser) {
      return errorResponse(
        res,
        "USER_EXISTS",
        "משתמש עם מייל זה כבר קיים",
        409
      );
    }

    // הצפנת הסיסמה לפני שמירה
    const hashedPassword = await bcrypt.hash(password, 10); // מצפין את הסיסמה

    // יצירת משתמש חדש בדאטהבייס
    const user = await prisma.user.create({
      data: {
        email: email.toLowerCase().trim(),
        password: hashedPassword,
        name: name.trim(),
        role: userRole.toUpperCase(), // המרה לאותיות גדולות כמו שמוגדר בסכמה
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        status: true,
        createdAt: true,
      },
    });

    return successResponse(res, { user }, 201);
  } catch (error) {
    console.error("Registration error:", error);
    return errorResponse(res, "SERVER_ERROR", "שגיאה פנימית בשרת", 500);
  }
}

// פונקציה להתחברות משתמש קיים
export async function loginUser(req: Request, res: Response) {
  try {
    const { email, password } = req.body; // מקבל את המייל והסיסמה מהבקשה

    // וולידציה בסיסית
    if (!email || !password) {
      return errorResponse(res, "VALIDATION_ERROR", "מייל וסיסמה נדרשים", 400);
    }

    // חיפוש המשתמש בדאטהבייס לפי מייל
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return errorResponse(
        res,
        "INVALID_CREDENTIALS",
        "מייל או סיסמה לא נכונים",
        401
      );
    }

    // בדיקה אם המשתמש חסום
    if (user.status === "BLOCKED") {
      return errorResponse(res, "USER_BLOCKED", "המשתמש חסום", 403);
    }

    // בדיקת התאמת הסיסמה
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return errorResponse(
        res,
        "INVALID_CREDENTIALS",
        "מייל או סיסמה לא נכונים",
        401
      );
    }

    // יצירת טוקן JWT
    const token = jwt.sign(
      { userId: user.id },
      process.env.JWT_SECRET || "secret",
      {
        expiresIn: "1d",
      }
    );

    return successResponse(res, {
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Login error:", error);
    return errorResponse(res, "SERVER_ERROR", "שגיאה פנימית בשרת", 500);
  }
}

// פונקציה להתנתקות (לפי המפרט)
export async function logoutUser(_req: Request, res: Response) {
  try {
    // בגרסה פשוטה - רק מחזירים הודעת הצלחה
    // הטוקן יוסר ב-client side
    return successResponse(res, { message: "התנתקת בהצלחה" });
  } catch (error) {
    console.error("Logout error:", error);
    return errorResponse(res, "SERVER_ERROR", "שגיאה פנימית בשרת", 500);
  }
}
