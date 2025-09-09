import type { Request, Response } from "express";
import { PrismaClient } from "../generated/prisma/client";
import { EVENT_VISIBILITY, isValidEventVisibility } from "../constants/enums";
import { successResponse, errorResponse } from "../utils/response";

const prisma = new PrismaClient();

// ========== פונקציות עזר לולידציה ==========

// ולידציה של מזהה אירוע
function validateEventId(id: string): number | null {
  const eventId = parseInt(id);
  return isNaN(eventId) ? null : eventId;
}

// ולידציה של תאריך אירוע
function validateEventDate(startAt: string): Date | null {
  const eventDate = new Date(startAt);
  return isNaN(eventDate.getTime()) || eventDate < new Date()
    ? null
    : eventDate;
}

// ולידציה של מספר מקומות
function validateMaxSeats(maxSeats: any): number {
  const maxSeatsNum = maxSeats ? parseInt(maxSeats) : 50;
  return isNaN(maxSeatsNum) || maxSeatsNum < 1 ? 50 : maxSeatsNum;
}

// בדיקת הרשאות עריכה
function canModifyEvent(event: any, userId: number, userRole: string): boolean {
  return event.manager.id === userId || userRole === "ADMIN";
}

// ========== פונקציות אירועים ==========

// GET /api/events - קבלת רשימת אירועים
export async function getAllEvents(req: Request, res: Response) {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const search = req.query.search as string;

    const skip = (page - 1) * limit;
    const whereCondition: any = {};

    if (search) {
      whereCondition.OR = [
        { title: { contains: search } },
        { description: { contains: search } },
        { location: { contains: search } },
      ];
    }

    const [events, total] = await Promise.all([
      prisma.event.findMany({
        where: whereCondition,
        include: {
          manager: { select: { id: true, name: true, email: true } },
          _count: { select: { registrations: true } },
        },
        orderBy: { startAt: "asc" },
        skip,
        take: limit,
      }),
      prisma.event.count({ where: whereCondition }),
    ]);

    return successResponse(res, {
      events,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalEvents: total,
        limit,
      },
    });
  } catch (error) {
    console.error("Get events error:", error);
    return errorResponse(res, "SERVER_ERROR", "שגיאה בקבלת האירועים", 500);
  }
}

export async function getEventById(req: Request, res: Response) {
  try {
    const eventId = validateEventId(req.params.id);
    if (!eventId) {
      return errorResponse(res, "VALIDATION_ERROR", "מזהה אירוע לא תקין", 400);
    }

    const event = await prisma.event.findUnique({
      where: { id: eventId },
      include: {
        manager: { select: { id: true, name: true, email: true } },
        registrations: {
          include: {
            user: { select: { id: true, name: true, email: true } },
          },
        },
        _count: { select: { registrations: true } },
      },
    });

    if (!event) {
      return errorResponse(res, "NOT_FOUND", "אירוע לא נמצא", 404);
    }

    return successResponse(res, { event });
  } catch (error) {
    console.error("Get event by ID error:", error);
    return errorResponse(res, "SERVER_ERROR", "שגיאה בקבלת פרטי האירוע", 500);
  }
}

export async function createEvent(req: Request, res: Response) {
  try {
    const { title, description, startAt, location, maxSeats, visibility } =
      req.body;
    const managerId = (req as any).user?.id;

    // ולידציה בסיסית
    if (!title || !description || !startAt || !location) {
      return errorResponse(
        res,
        "VALIDATION_ERROR",
        "חסרים פרטים חובה ליצירת האירוע",
        400
      );
    }

    // ולידציה של תאריך
    const eventDate = validateEventDate(startAt);
    if (!eventDate) {
      return errorResponse(
        res,
        "VALIDATION_ERROR",
        "תאריך האירוע חייב להיות תקין ובעתיד",
        400
      );
    }

    // ולידציה של רמת נראות
    const eventVisibility = visibility || EVENT_VISIBILITY.PUBLIC;
    if (!isValidEventVisibility(eventVisibility)) {
      return errorResponse(res, "VALIDATION_ERROR", "רמת נראות לא תקינה", 400);
    }

    // ולידציה של מספר מקומות
    const maxSeatsNum = validateMaxSeats(maxSeats);

    // יצירת האירוע
    const newEvent = await prisma.event.create({
      data: {
        title,
        description,
        startAt: eventDate,
        location,
        maxSeats: maxSeatsNum,
        visibility: eventVisibility,
        managerId,
      },
      include: {
        manager: { select: { id: true, name: true, email: true } },
        _count: { select: { registrations: true } },
      },
    });

    return successResponse(res, { event: newEvent }, 201);
  } catch (error) {
    console.error("Create event error:", error);
    return errorResponse(res, "SERVER_ERROR", "שגיאה ביצירת האירוע", 500);
  }
}

export async function updateEvent(req: Request, res: Response) {
  try {
    const eventId = validateEventId(req.params.id);
    if (!eventId) {
      return errorResponse(res, "VALIDATION_ERROR", "מזהה אירוע לא תקין", 400);
    }

    const { title, description, startAt, location, maxSeats, visibility } =
      req.body;
    const userId = (req as any).user?.id;
    const userRole = (req as any).user?.role;

    // חיפוש האירוע הקיים
    const existingEvent = await prisma.event.findUnique({
      where: { id: eventId },
      include: { manager: { select: { id: true } } },
    });

    if (!existingEvent) {
      return errorResponse(res, "NOT_FOUND", "אירוע לא נמצא", 404);
    }

    // בדיקת הרשאות
    if (!canModifyEvent(existingEvent, userId, userRole)) {
      return errorResponse(
        res,
        "FORBIDDEN",
        "אין לך הרשאה לערוך אירוע זה",
        403
      );
    }

    // הכנת נתונים לעדכון
    const updateData: any = {};
    if (title) updateData.title = title;
    if (description) updateData.description = description;
    if (location) updateData.location = location;

    // ולידציה ועדכון תאריך
    if (startAt) {
      const eventDate = validateEventDate(startAt);
      if (!eventDate) {
        return errorResponse(
          res,
          "VALIDATION_ERROR",
          "תאריך האירוע חייב להיות תקין ובעתיד",
          400
        );
      }
      updateData.startAt = eventDate;
    }

    // עדכון מספר מקומות
    if (maxSeats !== undefined) {
      updateData.maxSeats = validateMaxSeats(maxSeats);
    }

    // עדכון רמת נראות
    if (visibility) {
      if (!isValidEventVisibility(visibility)) {
        return errorResponse(
          res,
          "VALIDATION_ERROR",
          "רמת נראות לא תקינה",
          400
        );
      }
      updateData.visibility = visibility;
    }

    // עדכון האירוע
    const updatedEvent = await prisma.event.update({
      where: { id: eventId },
      data: updateData,
      include: {
        manager: { select: { id: true, name: true, email: true } },
        _count: { select: { registrations: true } },
      },
    });

    return successResponse(res, { event: updatedEvent });
  } catch (error) {
    console.error("Update event error:", error);
    return errorResponse(res, "SERVER_ERROR", "שגיאה בעדכון האירוע", 500);
  }
}

export async function deleteEvent(req: Request, res: Response) {
  try {
    const eventId = validateEventId(req.params.id);
    if (!eventId) {
      return errorResponse(res, "VALIDATION_ERROR", "מזהה אירוע לא תקין", 400);
    }

    const userId = (req as any).user?.id;
    const userRole = (req as any).user?.role;

    // חיפוש האירוע הקיים
    const existingEvent = await prisma.event.findUnique({
      where: { id: eventId },
      include: {
        manager: { select: { id: true } },
        _count: { select: { registrations: true } },
      },
    });

    if (!existingEvent) {
      return errorResponse(res, "NOT_FOUND", "אירוע לא נמצא", 404);
    }

    // בדיקת הרשאות
    if (!canModifyEvent(existingEvent, userId, userRole)) {
      return errorResponse(
        res,
        "FORBIDDEN",
        "אין לך הרשאה למחוק אירוע זה",
        403
      );
    }

    // בדיקה אם יש הרשמות לאירוע
    if (existingEvent._count.registrations > 0) {
      return errorResponse(
        res,
        "CONFLICT",
        "לא ניתן למחוק אירוע שיש לו הרשמות פעילות",
        409
      );
    }

    // מחיקת האירוע
    await prisma.event.delete({ where: { id: eventId } });

    return successResponse(res, { message: "האירוע נמחק בהצלחה!" });
  } catch (error) {
    console.error("Delete event error:", error);
    return errorResponse(res, "SERVER_ERROR", "שגיאה במחיקת האירוע", 500);
  }
}

export async function registerToEvent(req: Request, res: Response) {
  try {
    const eventId = validateEventId(req.params.id);
    if (!eventId) {
      return errorResponse(res, "VALIDATION_ERROR", "מזהה אירוע לא תקין", 400);
    }

    const userId = (req as any).user?.id;

    // בדיקה שהאירוע קיים
    const event = await prisma.event.findUnique({
      where: { id: eventId },
      include: { _count: { select: { registrations: true } } },
    });

    if (!event) {
      return errorResponse(res, "NOT_FOUND", "אירוע לא נמצא", 404);
    }

    // בדיקה שהמשתמש לא רשום כבר
    const existingRegistration = await prisma.registration.findUnique({
      where: { userId_eventId: { userId, eventId } },
    });

    if (existingRegistration) {
      return errorResponse(res, "CONFLICT", "אתה כבר רשום לאירוע זה", 409);
    }

    // בדיקה שיש מקום באירוע
    if (event.maxSeats && event._count.registrations >= event.maxSeats) {
      return errorResponse(
        res,
        "CONFLICT",
        "האירוע מלא - אין יותר מקומות פנויים",
        409
      );
    }

    // יצירת הרשמה חדשה
    const registration = await prisma.registration.create({
      data: { userId, eventId },
      include: {
        event: {
          select: { id: true, title: true, startAt: true, location: true },
        },
      },
    });

    return successResponse(res, { registration }, 201);
  } catch (error) {
    console.error("Register to event error:", error);
    return errorResponse(res, "SERVER_ERROR", "שגיאה בהרשמה לאירוע", 500);
  }
}

export async function unregisterFromEvent(req: Request, res: Response) {
  try {
    const eventId = validateEventId(req.params.id);
    if (!eventId) {
      return errorResponse(res, "VALIDATION_ERROR", "מזהה אירוע לא תקין", 400);
    }

    const userId = (req as any).user?.id;

    // בדיקה שההרשמה קיימת
    const existingRegistration = await prisma.registration.findUnique({
      where: { userId_eventId: { userId, eventId } },
    });

    if (!existingRegistration) {
      return errorResponse(res, "NOT_FOUND", "אתה לא רשום לאירוע זה", 404);
    }

    // מחיקת ההרשמה
    await prisma.registration.delete({
      where: { userId_eventId: { userId, eventId } },
    });

    return successResponse(res, { message: "ההרשמה לאירוע בוטלה בהצלחה!" });
  } catch (error) {
    console.error("Unregister from event error:", error);
    return errorResponse(
      res,
      "SERVER_ERROR",
      "שגיאה בביטול ההרשמה לאירוע",
      500
    );
  }
}

export async function getEventParticipants(req: Request, res: Response) {
  try {
    const eventId = validateEventId(req.params.id);
    if (!eventId) {
      return errorResponse(res, "VALIDATION_ERROR", "מזהה אירוע לא תקין", 400);
    }

    // בדיקה שהאירוע קיים
    const event = await prisma.event.findUnique({ where: { id: eventId } });
    if (!event) {
      return errorResponse(res, "NOT_FOUND", "אירוע לא נמצא", 404);
    }

    // קבלת רשימת המשתתפים
    const participants = await prisma.registration.findMany({
      where: { eventId },
      include: {
        user: { select: { id: true, name: true, email: true } },
      },
      orderBy: { createdAt: "asc" },
    });

    return successResponse(res, { participants });
  } catch (error) {
    console.error("Get event participants error:", error);
    return errorResponse(
      res,
      "SERVER_ERROR",
      "שגיאה בקבלת רשימת המשתתפים",
      500
    );
  }
}
