// **תפקיד הקובץ:** נתיבי אירועים - מנהל את כל הפעולות הקשורות לאירועים
// כולל יצירה, עריכה, צפיה והרשמה לאירועים

import { Router } from "express"; // מייבא את רואטר לניהול נתיבים
import { verifyJWT } from "../middleware/auth"; // מייבא את middleware האותנטיקציה
import {
  getAllEvents,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent,
  registerToEvent,
  unregisterFromEvent,
} from "../controllers/events.controller"; // מייבא את פונקציות הקונטרולר

const router = Router(); // יוצר מופע של רואטר לניהול נתיבי האירועים

// נתיב לקבלת כל האירועים - GET /api/events/
router.get("/", getAllEvents);

// נתיב לקבלת אירוע ספציפי לפי מזהה - GET /api/events/:id
router.get("/:id", getEventById);

// נתיב ליצירת אירוע חדש - POST /api/events/ (דורש אותנטיקציה)
router.post("/", verifyJWT, createEvent);

// נתיב לעדכון אירוע קיים - PUT /api/events/:id (דורש אותנטיקציה)
router.put("/:id", verifyJWT, updateEvent);

// נתיב למחיקת אירוע - DELETE /api/events/:id (דורש אותנטיקציה)
router.delete("/:id", verifyJWT, deleteEvent);

// נתיב להרשמה לאירוע - POST /api/events/:id/register (דורש אותנטיקציה)
router.post("/:id/register", verifyJWT, registerToEvent);

// נתיב לביטול הרשמה לאירוע - DELETE /api/events/:id/register (דורש אותנטיקציה)
router.delete("/:id/register", verifyJWT, unregisterFromEvent);

export default router; // מייצא את הרואטר לשימוש בקובץ הראשי
