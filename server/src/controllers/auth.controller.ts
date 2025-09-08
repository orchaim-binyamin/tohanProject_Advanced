// **תפקיד הקובץ:** בקר האימות - מטפל בלוגיקה העסקית של רישום והתחברות משתמשים
// זהו הקובץ שמכיל את כל הפונקציות הקשורות לאימות, הצפנה ויצירת טוכנים

import type { Request, Response } from "express"; // מייבא את סוגי הבקשה והתשובה מאקספרס - לבטיחות טיפוסים
import bcrypt from "bcryptjs"; // מייבא את ביקריפט - ספריה להצפנת סיסמאות בצורה בטוחה
import jwt from "jsonwebtoken"; // מייבא את ג'ייסון-ווב-טוקן - ליצירת טוקני גישה מאובטחים
import { PrismaClient } from "../generated/prisma/client"; // מייבא את לקוח פריזמה לעבודה עם מסד הנתונים
const prisma = new PrismaClient(); // יוצר מופע של לקוח פריזמה - זהו הקשר למסד הנתונים

// פונקציה לרישום משתמש חדש
export async function registerUser(req: Request, res: Response) {
  try {
    const { email, password, name } = req.body; // מקבל את המייל, סיסמה ושם מהבקשה

    // וולידציה בסיסית
    if (!email || !password || !name) {
      return res.status(400).json({
        message: "כל השדות נדרשים",
      });
    }

    // בדיקה אם המשתמש כבר קיים בדאטהבייס
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return res.status(409).json({
        message: "משתמש עם מייל זה כבר קיים",
      });
    }

    // הצפנת הסיסמה לפני שמירה
    const hashedPassword = await bcrypt.hash(password, 10); // מצפין את הסיסמה

    // יצירת משתמש חדש בדאטהבייס
    const user = await prisma.user.create({
      data: { email, password: hashedPassword, name },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        status: true,
        createdAt: true,
      },
    });

    res.status(201).json({
      message: "נרשמת בהצלחה",
      user,
    });
  } catch (error) {
    console.error("Registration error:", error);
    res.status(500).json({
      message: "שגיאה בשרת - נסה שוב מאוחר יותר",
    });
  }
}

// פונקציה להתחברות משתמש קיים
export async function loginUser(req: Request, res: Response) {
  try {
    const { email, password } = req.body; // מקבל את המייל והסיסמה מהבקשה

    // וולידציה בסיסית
    if (!email || !password) {
      return res.status(400).json({
        message: "מייל וסיסמה נדרשים",
      });
    }

    // חיפוש המשתמש בדאטהבייס לפי מייל
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return res.status(401).json({
        message: "מייל או סיסמה לא נכונים",
      });
    }

    // בדיקה אם המשתמש חסום
    if (user.status === "BLOCKED") {
      return res.status(403).json({
        message: "המשתמש חסום",
      });
    }

    // בדיקת התאמת הסיסמה
    const isMatch = await bcrypt.compare(password, user.password); // משווה בין הסיסמה שהוזנה למוצפנת
    if (!isMatch) {
      return res.status(401).json({
        message: "מייל או סיסמה לא נכונים",
      });
    }

    // יצירת טוקן (jwt) עם מזהה המשתמש
    const token = jwt.sign(
      { userId: user.id },
      process.env.JWT_SECRET || "secret",
      {
        expiresIn: "1d",
      }
    );

    res.json({
      message: "התחברת בהצלחה",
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
    res.status(500).json({
      message: "שגיאה בשרת - נסה שוב מאוחר יותר",
    });
  }
}

