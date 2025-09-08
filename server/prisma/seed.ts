// **תפקיד הקובץ:** זירוע מסד הנתונים - יוצר נתונים ראשוניים למערכת (משתמשי ברירת מחדל ואירועים לדוגמה)
// זהו הקובץ שמאכלס את מסד הנתונים בנתונים בסיסיים לפיתוח ובדיקות

import { PrismaClient } from "../src/generated/prisma/client"; // מייבא לקוח פריזמה לעבודה עם מסד הנתונים
import bcrypt from "bcryptjs"; // מייבא ביקריפט להצפנת סיסמאות המשתמשים

const prisma = new PrismaClient(); // יוצר מופע של לקוח פריזמה

async function main() {
  console.log("מתחיל זירוע מסד הנתונים..."); // הודעה לתחילת התהליך

  // מחיקת נתונים קיימים (לניקוי מסד הנתונים)
  await prisma.registration.deleteMany({}); // מוחק את כל ההרשמות
  await prisma.event.deleteMany({}); // מוחק את כל האירועים
  await prisma.user.deleteMany({}); // מוחק את כל המשתמשים

  // יצירת משתמש מנהל כללי
  const adminUser = await prisma.user.create({
    data: {
      email: "admin@example.com", // כתובת מייל של המנהל
      password: await bcrypt.hash("admin123", 10), // סיסמה מוצפנת: admin123
      name: "מנהל המערכת", // שם המנהל
      role: "ADMIN", // תפקיד מנהל כללי
      status: "ACTIVE", // סטטוס פעיל
    },
  });
  console.log("נוצר מנהל כללי:", adminUser.email); // אישור יצירת המנהל

  // יצירת משתמש מנהל אירועים
  const managerUser = await prisma.user.create({
    data: {
      email: "manager@example.com", // כתובת מייל של מנהל האירועים
      password: await bcrypt.hash("manager123", 10), // סיסמה מוצפנת: manager123
      name: "מנהל אירועים", // שם מנהל האירועים
      role: "MANAGER", // תפקיד מנהל אירועים
      status: "ACTIVE", // סטטוס פעיל
    },
  });
  console.log("נוצר מנהל אירועים:", managerUser.email); // אישור יצירת המנהל

  // יצירת משתמש רגיל ראשון
  const user1 = await prisma.user.create({
    data: {
      email: "user1@example.com", // כתובת מייל של המשתמש
      password: await bcrypt.hash("user123", 10), // סיסמה מוצפנת: user123
      name: "יוסי כהן", // שם המשתמש
      role: "USER", // תפקיד משתמש רגיל
      status: "ACTIVE", // סטטוס פעיל
    },
  });
  console.log("נוצר משתמש:", user1.email); // אישור יצירת המשתמש

  // יצירת משתמש רגיל שני
  const user2 = await prisma.user.create({
    data: {
      email: "user2@example.com", // כתובת מייל של המשתמש השני
      password: await bcrypt.hash("user123", 10), // סיסמה מוצפנת: user123
      name: "שרה לוי", // שם המשתמש השני
      role: "USER", // תפקיד משתמש רגיל
      status: "ACTIVE", // סטטוס פעיל
    },
  });
  console.log("נוצר משתמש:", user2.email); // אישור יצירת המשתמש השני

  // יצירת אירוע ציבורי ראשון
  const event1 = await prisma.event.create({
    data: {
      title: "כנס טכנולוגיה 2024", // כותרת האירוע
      description: "כנס שנתי בנושא טכנולוגיות מתקדמות ובינה מלאכותית", // תיאור האירוע
      startAt: new Date("2024-12-15T10:00:00"), // תאריך ושעת התחלה
      location: "מרכז הכנסים תל אביב", // מיקום האירוע
      maxSeats: 100, // מספר מקומות מקסימלי
      visibility: "PUBLIC", // אירוע ציבורי
      managerId: managerUser.id, // המנהל האחראי על האירוע
    },
  });
  console.log("נוצר אירוע:", event1.title); // אישור יצירת האירוע

  // יצירת אירוע ציבורי שני
  const event2 = await prisma.event.create({
    data: {
      title: "סדנת פיתוח אתרים", // כותרת האירוע השני
      description: "סדנה מעשית לפיתוח אתרים עם טכנולוגיות מודרניות", // תיאור האירוע השני
      startAt: new Date("2024-11-20T14:00:00"), // תאריך ושעת התחלה
      location: "בית ספר למקצועות הטכנולוגיה", // מיקום האירוע השני
      maxSeats: 25, // מספר מקומות מקסימלי קטן יותר (סדנה)
      visibility: "PUBLIC", // אירוע ציבורי
      managerId: managerUser.id, // המנהל האחראי על האירוע
    },
  });
  console.log("נוצר אירוע:", event2.title); // אישור יצירת האירוע השני

  // יצירת אירוע פרטי
  const privateEvent = await prisma.event.create({
    data: {
      title: "פגישת צוות פיתוח", // כותרת האירוע הפרטי
      description: "פגישה חודשית של צוות הפיתוח לסקירת התקדמות", // תיאור האירוע הפרטי
      startAt: new Date("2024-10-30T09:00:00"), // תאריך ושעת התחלה
      location: "חדר ישיבות 4", // מיקום האירוע הפרטי
      maxSeats: 10, // מספר מקומות קטן (פגישת צוות)
      visibility: "PRIVATE", // אירוע פרטי
      managerId: managerUser.id, // המנהל האחראי על האירוע
    },
  });
  console.log("נוצר אירוע פרטי:", privateEvent.title); // אישור יצירת האירוע הפרטי

  // יצירת הרשמות לדוגמה
  const registration1 = await prisma.registration.create({
    data: {
      userId: user1.id, // המשתמש הראשון נרשם
      eventId: event1.id, // לאירוע הטכנולוגיה
    },
  });
  console.log("נוצרה הרשמה:", `${user1.name} נרשם ל${event1.title}`); // אישור יצירת ההרשמה

  const registration2 = await prisma.registration.create({
    data: {
      userId: user2.id, // המשתמש השני נרשם
      eventId: event1.id, // לאירוע הטכנולוגיה
    },
  });
  console.log("נוצרה הרשמה:", `${user2.name} נרשמה ל${event1.title}`); // אישור יצירת ההרשמה השנייה

  const registration3 = await prisma.registration.create({
    data: {
      userId: user1.id, // המשתמש הראשון נרשם
      eventId: event2.id, // גם לסדנת הפיתוח
    },
  });
  console.log("נוצרה הרשמה:", `${user1.name} נרשם ל${event2.title}`); // אישור יצירת ההרשמה השלישית

  console.log("זירוע מסד הנתונים הושלם בהצלחה!"); // הודעת סיום מוצלח
}

// הפעלת הזירוע עם טיפול בשגיאות
main()
  .catch((e) => {
    console.error("שגיאה בזירוע:", e); // הדפסת שגיאה אם התהליך נכשל
    process.exit(1); // יציאה עם קוד שגיאה
  })
  .finally(async () => {
    await prisma.$disconnect(); // ניתוק מחיבור מסד הנתונים
  });
