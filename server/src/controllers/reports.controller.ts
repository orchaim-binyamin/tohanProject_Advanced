import type { Request, Response } from "express";
import { PrismaClient } from "../generated/prisma/client";
import { successResponse, errorResponse } from "../utils/response";

const prisma = new PrismaClient();

// פונקציה לדוח סיכום (לפי המפרט)
export async function getSummaryReport(req: Request, res: Response) {
  try {
    const { startDate, endDate } = req.query;
    const userRole = (req as any).user?.role;
    const userId = (req as any).user?.id;

    // תנאי תאריכים אם סופקו
    const dateFilter: any = {};
    if (startDate) {
      dateFilter.gte = new Date(startDate as string);
    }
    if (endDate) {
      dateFilter.lte = new Date(endDate as string);
    }

    // תנאי לפי תפקיד - Manager רואה רק אירועים שלו
    const eventFilter: any = {};
    if (Object.keys(dateFilter).length > 0) {
      eventFilter.startAt = dateFilter;
    }
    if (userRole === "MANAGER") {
      eventFilter.managerId = userId;
    }

    // קבלת נתונים
    const [totalEvents, totalUsers, totalRegistrations, activeEvents] =
      await Promise.all([
        prisma.event.count({ where: eventFilter }),
        userRole === "ADMIN" ? prisma.user.count() : null,
        prisma.registration.count({
          where: {
            event: eventFilter,
          },
        }),
        prisma.event.count({
          where: {
            ...eventFilter,
            startAt: { gte: new Date() },
          },
        }),
      ]);

    const reportData: any = {
      totalEvents,
      totalRegistrations,
      activeEvents,
      reportDate: new Date().toISOString(),
    };

    // רק Admin רואה מספר משתמשים
    if (userRole === "ADMIN" && totalUsers !== null) {
      reportData.totalUsers = totalUsers;
    }

    return successResponse(res, reportData);
  } catch (error) {
    console.error("Summary report error:", error);
    return errorResponse(res, "SERVER_ERROR", "שגיאה ביצירת הדוח", 500);
  }
}

// פונקציה לסטטיסטיקות מערכת (Admin only)
export async function getSystemStats(_req: Request, res: Response) {
  try {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    // קבלת נתונים סטטיסטיים
    const [totalUsers, totalEvents, totalRegistrations, eventsThisMonth] =
      await Promise.all([
        prisma.user.count(),
        prisma.event.count(),
        prisma.registration.count(),
        prisma.event.count({
          where: {
            createdAt: {
              gte: startOfMonth,
            },
          },
        }),
      ]);

    const statsData = {
      totalUsers,
      totalEvents,
      totalRegistrations,
      eventsThisMonth,
    };

    return successResponse(res, statsData);
  } catch (error) {
    console.error("System stats error:", error);
    return errorResponse(
      res,
      "SERVER_ERROR",
      "שגיאה בקבלת סטטיסטיקות מערכת",
      500
    );
  }
}
