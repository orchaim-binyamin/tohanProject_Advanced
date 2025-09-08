// **תפקיד הקובץ:** תוכנת ביניים לאימות והרשאות - מגנה על נתיבים ובודקת הרשאות משתמשים
// זהו הקובץ שמכיל את כל הפונקציות שבודקות זהות המשתמש ורמת הגישה שלו

import type { Request, Response, NextFunction } from "express"; // מייבא טיפוסי בקשה, תשובה ופונקציה הבאה מאקספרס
import jwt from "jsonwebtoken"; // מייבא ג'ייסון-ווב-טוקן לפענוח טוקני גישה
import { PrismaClient } from "../generated/prisma/client"; // מייבא לקוח פריזמה לגישה למסד הנתונים

const prisma = new PrismaClient(); // יוצר מופע של לקוח פריזמה לשאילתות מסד נתונים

// הרחבת interface של Request להוספת user
declare global {
  namespace Express {
    interface Request {
      user?: {
        id: number;
        email: string;
        role: string;
        status: string;
      };
    }
  }
}

// Middleware לאימות JWT
export async function verifyJWT(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const token = req.header("Authorization")?.replace("Bearer ", "");

    if (!token) {
      return res.status(401).json({
        message: "אין טוקן גישה",
      });
    }

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || "secret"
    ) as any;

    // בדיקת המשתמש במסד הנתונים
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: { id: true, email: true, role: true, status: true },
    });

    if (!user) {
      return res.status(401).json({
        message: "משתמש לא נמצא",
      });
    }

    if (user.status === "BLOCKED") {
      return res.status(403).json({
        message: "המשתמש חסום",
      });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      error: { code: "INVALID_TOKEN", message: "טוקן לא תקין" },
    });
  }
}

// Middleware לבדיקת הרשאות לפי תפקיד
export function requireRole(...roles: string[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: { code: "UNAUTHORIZED", message: "נדרש אימות" },
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        error: {
          code: "INSUFFICIENT_PERMISSIONS",
          message: "אין הרשאות מספיקות",
        },
      });
    }

    next();
  };
}

// Middleware לבדיקה אם המשתמש הוא בעלים של המשאב או אדמין
export function requireOwnershipOrAdmin(
  getOwnerId: (req: Request) => Promise<number | null>
) {
  return async (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: { code: "UNAUTHORIZED", message: "נדרש אימות" },
      });
    }

    // אדמין יכול הכל
    if (req.user.role === "ADMIN") {
      return next();
    }

    try {
      const ownerId = await getOwnerId(req);

      if (ownerId === null) {
        return res.status(404).json({
          success: false,
          error: { code: "RESOURCE_NOT_FOUND", message: "המשאב לא נמצא" },
        });
      }

      if (req.user.id !== ownerId) {
        return res.status(403).json({
          success: false,
          error: { code: "ACCESS_DENIED", message: "אין הרשאה לגשת למשאב זה" },
        });
      }

      next();
    } catch (error) {
      return res.status(500).json({
        success: false,
        error: { code: "SERVER_ERROR", message: "שגיאה בשרת" },
      });
    }
  };
}
