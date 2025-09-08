// **תפקיד הקובץ:** נתיבי אירועים - מנהל את כל הפעולות הקשורות לאירועים
// כולל יצירה, עריכה, צפיה והרשמה לאירועים

import { Router } from "express"; // מייבא את רואטר לניהול נתיבים
import type { Request, Response } from "express"; // מייבא את הטיפוסים לבקשה ותשובה

const router = Router(); // יוצר מופע של רואטר לניהול נתיבי האירועים

// נתיב לקבלת כל האירועים - GET /api/events/
router.get("/", (_req: Request, res: Response) => {
  // בשלב זה מחזירים נתונים דמה - בעתיד זה יקרא ממסד הנתונים
  const events = [
    {
      id: 1,
      title: "אירוע דוגמה 1",
      description: "תיאור האירוע הראשון",
      date: "2025-09-15",
      location: "תל אביב",
    },
    {
      id: 2,
      title: "אירוע דוגמה 2",
      description: "תיאור האירוע השני",
      date: "2025-09-20",
      location: "ירושלים",
    },
  ];

  res.json({
    message: "רשימת אירועים התקבלה בהצלחה",
    events: events,
    count: events.length,
  });
});

// נתיב לקבלת אירוע ספציפי לפי מזהה - GET /api/events/:id
router.get("/:id", (req: Request, res: Response) => {
  const eventId = req.params.id; // מקבל את המזהה מהנתיב

  // בשלב זה מחזיר נתונים דמה - בעתיד יחפש במסד הנתונים
  const event = {
    id: eventId,
    title: `אירוע מספר ${eventId}`,
    description: "תיאור מפורט של האירוע",
    date: "2025-09-15",
    location: "מיקום האירוע",
    organizer: "מארגן האירוע",
  };

  res.json({
    message: "פרטי האירוע התקבלו בהצלחה",
    event: event,
  });
});

// נתיב ליצירת אירוע חדש - POST /api/events/
router.post("/", (req: Request, res: Response) => {
  const { title, description, date, location } = req.body; // מקבל את הנתונים מגוף הבקשה

  // בדיקות בסיסיות על הנתונים
  if (!title || !description || !date || !location) {
    return res.status(400).json({
      message: "חסרים פרטים חובה ליצירת האירוע",
      required: ["title", "description", "date", "location"],
    });
  }

  // בעתיד כאן ישמר האירוע במסד הנתונים
  const newEvent = {
    id: Date.now(), // מזהה זמני - בעתיד יבוא ממסד הנתונים
    title,
    description,
    date,
    location,
    createdAt: new Date().toISOString(),
  };

  res.status(201).json({
    message: "האירוע נוצר בהצלחה!",
    event: newEvent,
  });
});

// נתיב לעדכון אירוע קיים - PUT /api/events/:id
router.put("/:id", (req: Request, res: Response) => {
  const eventId = req.params.id;
  const { title, description, date, location } = req.body;

  // בעתיד כאן יתבצע עדכון במסד הנתונים
  const updatedEvent = {
    id: eventId,
    title,
    description,
    date,
    location,
    updatedAt: new Date().toISOString(),
  };

  res.json({
    message: "האירוע עודכן בהצלחה!",
    event: updatedEvent,
  });
});

// נתיב למחיקת אירוע - DELETE /api/events/:id
router.delete("/:id", (req: Request, res: Response) => {
  const eventId = req.params.id;

  // בעתיד כאן יתבצע מחיקה ממסד הנתונים

  res.json({
    message: `אירוע מספר ${eventId} נמחק בהצלחה!`,
  });
});

export default router; // מייצא את הרואטר לשימוש בקובץ הראשי
