// **תפקיד הקובץ:** נקודת הכניסה הראשית של השרת - מגדיר ומפעיל את כל המערכת
// זהו הקובץ הראשי שמפעיל את השרת, מחבר ביניים, מגדיר נתיבים ומאזין לבקשות

import express from "express"; // מייבא את אקספרס - ספריית שרת רשת לבניית ממשקי תכנות יישומים
import cors from "cors"; // מייבא את קורס - מאפשר קריאות מהדפדפן ממקורות שונים (פתרון בעיית מקור משותף)
import helmet from "helmet"; // מייבא את הלמט - מוסיף הגנות אבטחה בסיסיות לשרת
import dotenv from "dotenv"; // מייבא את דוט-אנב לטעינת משתני סביבה מקובץ חיצוני
import authRoutes from "./routes/auth.routes";
import eventsRoutes from "./routes/events.routes";
import usersRoutes from "./routes/users.routes";
import reportsRoutes from "./routes/reports.routes";

dotenv.config({ path: "./server.env" }); // טוען את משתני הסביבה מקובץ server.env - מידע רגיש וכתובות

const app = express(); // יוצר מופע של שרת אקספרס - זהו הלב של היישום
const PORT = process.env.PORT || 3030; // קובע את הפורט שעליו השרת ירוץ - מתוך משתני סביבה או ברירת מחדל 3030

app.use(express.json()); // מאפשר לשרת לקבל ולעבד בקשות עם גוף בפורמט ג'ייסון
app.use(cors()); // מאפשר קריאות ממקורות שונים - חיוני לחיבור עם ממשק משתמש
app.use(helmet()); // מוסיף הגנות אבטחה לשרת - כותרות בטיחות וחסימת התקפות נפוצות

// נתיב בדיקה פשוט
app.get("/", (_req, res) => {
  // מגדיר נתיב ראשי שמחזיר הודעת בריאות השרת
  res.json({
    message: "🚀 השרת רץ בהצלחה!",
    time: new Date().toISOString(),
    status: "OK",
  }); // מחזיר תשובה בפורמט JSON לבדיקת תקינות השרת
});

// נתיב לבדיקת API
app.get("/api", (_req, res) => {
  res.json({
    message: "API פועל תקין",
    version: "1.0.0",
    endpoints: {
      health: "GET /",
      api: "GET /api",
      register: "POST /api/auth/register",
      login: "POST /api/auth/login",
      events: "GET /api/events",
    },
  });
});

// שימוש בנתיבים לפי המפרט
app.use("/api/auth", authRoutes);
app.use("/api/events", eventsRoutes);
app.use("/api/users", usersRoutes);
app.use("/api/reports", reportsRoutes);

app.listen(PORT, () => {
  // מפעיל את השרת ומאזין לפורט שנבחר
  console.log(`🚀 השרת רץ על פורט ${PORT}`); // מדפיס ללוג שהשרת החל לפעול ועל איזה פורט
  console.log(`🌐 כתובת: http://localhost:${PORT}`);
});
