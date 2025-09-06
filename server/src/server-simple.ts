// ייבוא כל הספריות שאנחנו צריכים
import express from "express";    // ספריית Express לבניית שרת
import cors from "cors";          // ספרייה לטיפול בCORS (חיבור בין פורטים שונים)
import authRoutes from "./routes/auth-simple";  // הנתיבים שלנו לאימות

// יצירת האפליקציה
const app = express();

// הגדרת הפורט - אם יש משתנה PORT בסביבה, נשתמש בו, אחרת 3030
const PORT = process.env.PORT || 3030;

console.log('🚀 מתחיל להגדיר את השרת...');

// ===== הגדרת Middleware =====

// 1. middleware לקריאת JSON מהבקשות
app.use(express.json());
console.log('✅ JSON parser מוכן');

// 2. middleware לCORS - מאפשר לclient להתחבר לשרת
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:3000'], // הפורטים של הclient
  credentials: true  // מאפשר שליחת cookies
}));
console.log('✅ CORS מוגדר');

// ===== נתיבים =====

// נתיב בית - כדי לבדוק שהשרת עובד
app.get("/", (req, res) => {
  console.log('👋 מישהו ביקר בדף הבית');
  res.json({ 
    message: "🎉 השרת רץ בהצלחה!",
    time: new Date().toISOString(),
    endpoints: {
      register: "POST /api/auth/register",
      login: "POST /api/auth/login", 
      me: "GET /api/auth/me",
      users: "GET /api/auth/users"
    }
  });
});

// הוספת הנתיבים שלנו לאימות תחת /api/auth
app.use("/api/auth", authRoutes);
console.log('✅ נתיבי אימות מוכנים');

// נתיב לבדיקה שדורש אימות
app.get("/api/protected", (req, res) => {
  console.log('🔒 מישהו מנסה לגשת לנתיב מוגן');
  
  // בדיקה פשוטה של טוקן
  const token = req.headers.authorization?.replace('Bearer ', '');
  
  if (!token) {
    return res.status(401).json({ 
      message: 'נדרש טוקן אימות' 
    });
  }
  
  res.json({
    message: 'ברוך הבא לאזור המוגן!',
    secret: 'זהו מידע סודי שרק משתמשים מחוברים יכולים לראות'
  });
});

// התחלת השרת
app.listen(PORT, () => {
  console.log('=================================');
  console.log(`🚀 השרת רץ על פורט ${PORT}`);
  console.log(`🌐 כתובת: http://localhost:${PORT}`);
  console.log(`📱 הclient יוכל להתחבר מ: http://localhost:5173`);
  console.log('=================================');
});
