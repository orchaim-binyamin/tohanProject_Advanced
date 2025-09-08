// **תפקיד הקובץ:** הגדרת נתיבי האימות - מעבירים בקשות התחברות ורישום לבקרים המתאימים
// זהו הקובץ שמגדיר איך הבקשות לאימות מתנתבות במערכת

import { Router } from "express"; // מייבא את הראוטר מאקספרס - מאפשר ליצור קבוצת נתיבים מסודרת
import { registerUser, loginUser } from "../controllers/auth.controller"; // מייבא את הפונקציות של רישום והתחברות מהבקר

const router = Router(); // יוצר מופע של ראוטר - מנהל קבוצת נתיבים קשורים

// נתיב לרישום משתמש חדש למערכת
router.post("/register", registerUser); // כשמגיעה בקשת פוסט לכתובת register, מפעיל את הפונקציה registerUser

// נתיב להתחברות משתמש קיים למערכת
router.post("/login", loginUser); // כשמגיעה בקשת פוסט לכתובת login, מפעיל את הפונקציה loginUser

export default router; // מייצא את הראוטר לשימוש בקובץ הראשי של השרת
