// **תפקיד הקובץ:** בקר ניהול המשתמשים - מטפל בכל הפעולות על משתמשים (צפייה, יצירה, עדכון, מחיקה)
// זהו הקובץ שמכיל את כל הפונקציות לניהול משתמשים במערכת לפי הרשאות

import type { Request, Response } from "express"; // מייבא טיפוסי בקשה ותשובה מאקספרס לבטיחות טיפוסים
import bcrypt from "bcryptjs"; // מייבא ביקריפט להצפנת סיסמאות חדשות
import { PrismaClient } from "../generated/prisma/client"; // מייבא לקוח פריזמה לעבודה עם מסד הנתונים

const prisma = new PrismaClient(); // יוצר מופע של לקוח פריזמה לשאילתות

// קבלת רשימת משתמשים עם חיפוש וסינון (אדמין בלבד)
export async function getUsers(req: Request, res: Response) {
  try {
    const { search = "", role, status, page = "1", limit = "10" } = req.query;

    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);
    const skip = (pageNum - 1) * limitNum;

    // בניית תנאי החיפוש
    const where: any = {};

    if (search) {
      where.OR = [
        { name: { contains: search as string } },
        { email: { contains: search as string } },
      ];
    }

    if (role) where.role = role;
    if (status) where.status = status;

    // ספירת סך הכל משתמשים
    const total = await prisma.user.count({ where });

    // קבלת המשתמשים
    const users = await prisma.user.findMany({
      where,
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        status: true,
        createdAt: true,
        _count: {
          select: {
            managedEvents: true,
            registrations: true,
          },
        },
      },
      skip,
      take: limitNum,
      orderBy: { createdAt: "desc" },
    });

    res.json({
      success: true,
      data: {
        users,
        pagination: {
          total,
          page: pageNum,
          limit: limitNum,
          totalPages: Math.ceil(total / limitNum),
        },
      },
    });
  } catch (error) {
    console.error("Get users error:", error);
    res.status(500).json({
      success: false,
      error: { code: "SERVER_ERROR", message: "שגיאה בשרת" },
    });
  }
}

// קבלת פרטי משתמש בודד
export async function getUserById(req: Request, res: Response) {
  try {
    const { id } = req.params;

    const user = await prisma.user.findUnique({
      where: { id: parseInt(id) },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        status: true,
        createdAt: true,
        updatedAt: true,
        managedEvents: {
          select: {
            id: true,
            title: true,
            startAt: true,
            _count: {
              select: { registrations: true },
            },
          },
        },
        registrations: {
          select: {
            id: true,
            createdAt: true,
            event: {
              select: {
                id: true,
                title: true,
                startAt: true,
                location: true,
              },
            },
          },
        },
      },
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        error: { code: "USER_NOT_FOUND", message: "משתמש לא נמצא" },
      });
    }

    res.json({
      success: true,
      data: { user },
    });
  } catch (error) {
    console.error("Get user error:", error);
    res.status(500).json({
      success: false,
      error: { code: "SERVER_ERROR", message: "שגיאה בשרת" },
    });
  }
}

// יצירת משתמש חדש (Admin בלבד)
export async function createUser(req: Request, res: Response) {
  try {
    const { email, password, name, role = "USER" } = req.body;

    // וולידציה
    if (!email || !password || !name) {
      return res.status(400).json({
        success: false,
        error: { code: "VALIDATION_ERROR", message: "כל השדות נדרשים" },
      });
    }

    // בדיקת קיום המשתמש
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        error: { code: "USER_EXISTS", message: "משתמש עם מייל זה כבר קיים" },
      });
    }

    // הצפנת סיסמה
    const hashedPassword = await bcrypt.hash(password, 10);

    // יצירת המשתמש
    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        name,
        role,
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

    res.status(201).json({
      success: true,
      data: { message: "משתמש נוצר בהצלחה", user },
    });
  } catch (error) {
    console.error("Create user error:", error);
    res.status(500).json({
      success: false,
      error: { code: "SERVER_ERROR", message: "שגיאה בשרת" },
    });
  }
}

// עדכון פרטי משתמש
export async function updateUser(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const { name, role, status, password } = req.body;

    // בדיקת קיום המשתמש
    const existingUser = await prisma.user.findUnique({
      where: { id: parseInt(id) },
    });

    if (!existingUser) {
      return res.status(404).json({
        success: false,
        error: { code: "USER_NOT_FOUND", message: "משתמש לא נמצא" },
      });
    }

    // הכנת נתוני העדכון
    const updateData: any = {};
    if (name) updateData.name = name;
    if (role) updateData.role = role;
    if (status) updateData.status = status;
    if (password) {
      updateData.password = await bcrypt.hash(password, 10);
    }

    // עדכון המשתמש
    const user = await prisma.user.update({
      where: { id: parseInt(id) },
      data: updateData,
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        status: true,
        updatedAt: true,
      },
    });

    res.json({
      success: true,
      data: { message: "משתמש עודכן בהצלחה", user },
    });
  } catch (error) {
    console.error("Update user error:", error);
    res.status(500).json({
      success: false,
      error: { code: "SERVER_ERROR", message: "שגיאה בשרת" },
    });
  }
}

// מחיקת משתמש (Admin בלבד)
export async function deleteUser(req: Request, res: Response) {
  try {
    const { id } = req.params;

    // בדיקה שלא מוחקים את עצמנו
    if (req.user?.id === parseInt(id)) {
      return res.status(400).json({
        success: false,
        error: { code: "CANNOT_DELETE_SELF", message: "לא ניתן למחוק את עצמך" },
      });
    }

    // בדיקת קיום המשתמש
    const user = await prisma.user.findUnique({
      where: { id: parseInt(id) },
      select: {
        id: true,
        managedEvents: true,
        registrations: true,
      },
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        error: { code: "USER_NOT_FOUND", message: "משתמש לא נמצא" },
      });
    }

    // בדיקה אם יש אירועים שהמשתמש מנהל
    if (user.managedEvents.length > 0) {
      return res.status(400).json({
        success: false,
        error: {
          code: "USER_HAS_EVENTS",
          message:
            "לא ניתן למחוק משתמש שמנהל אירועים. העבר תחילה את הניהול לאחר",
        },
      });
    }

    // מחיקת המשתמש (הרשמות יימחקו אוטומטית)
    await prisma.user.delete({
      where: { id: parseInt(id) },
    });

    res.json({
      success: true,
      data: { message: "משתמש נמחק בהצלחה" },
    });
  } catch (error) {
    console.error("Delete user error:", error);
    res.status(500).json({
      success: false,
      error: { code: "SERVER_ERROR", message: "שגיאה בשרת" },
    });
  }
}
