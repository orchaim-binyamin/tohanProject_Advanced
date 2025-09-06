// ייבוא הספריות שאנחנו צריכים
import express from 'express';  // ספריית Express לבניית שרת
import bcrypt from 'bcryptjs';  // ספרייה להצפנת סיסמאות
import jwt from 'jsonwebtoken'; // ספרייה ליצירת טוקנים

// יצירת router - זה מאפשר לנו ליצור נתיבים נפרדים
const router = express.Router();

// משתנה לשמירת המשתמשים (במקום מסד נתונים כרגע)
// בפרויקט אמיתי זה יהיה במסד נתונים
let users: any[] = [];

// מפתח סודי ליצירת טוקנים - בפרויקט אמיתי זה יהיה במשתנה סביבה
const JWT_SECRET = 'my-secret-key';

// 📝 נתיב הרשמה - POST /register
router.post('/register', async (req, res) => {
  console.log('התקבלה בקשת הרשמה');
  
  // שלב 1: קבלת הנתונים מהבקשה
  const { name, email, password } = req.body;
  console.log(`משתמש מנסה להרשם: ${email}`);
  
  // שלב 2: בדיקה אם המשתמש כבר קיים
  const existingUser = users.find(user => user.email === email);
  if (existingUser) {
    console.log('משתמש כבר קיים');
    return res.status(400).json({ 
      message: 'משתמש עם אימייל זה כבר קיים' 
    });
  }
  
  // שלב 3: הצפנת הסיסמה
  console.log('מצפין את הסיסמה...');
  const hashedPassword = await bcrypt.hash(password, 10);
  console.log('סיסמה הוצפנה בהצלחה');
  
  // שלב 4: יצירת משתמש חדש
  const newUser = {
    id: users.length + 1,  // מזהה פשוט
    name,
    email,
    password: hashedPassword  // שומרים את הסיסמה המוצפנת!
  };
  
  // שלב 5: שמירת המשתמש ברשימה
  users.push(newUser);
  console.log(`משתמש נוצר בהצלחה עם ID: ${newUser.id}`);
  
  // שלב 6: החזרת תשובה ללקוח (בלי הסיסמה!)
  res.status(201).json({
    message: 'נרשמת בהצלחה!',
    user: {
      id: newUser.id,
      name: newUser.name,
      email: newUser.email
    }
  });
});

// 🔑 נתיב התחברות - POST /login  
router.post('/login', async (req, res) => {
  console.log('התקבלה בקשת התחברות');
  
  // שלב 1: קבלת הנתונים
  const { email, password } = req.body;
  console.log(`ניסיון התחברות עבור: ${email}`);
  
  // שלב 2: חיפוש המשתמש ברשימה
  const user = users.find(u => u.email === email);
  if (!user) {
    console.log('משתמש לא נמצא');
    return res.status(401).json({ 
      message: 'אימייל או סיסמה שגויים' 
    });
  }
  
  // שלב 3: בדיקת הסיסמה
  console.log('בודק את הסיסמה...');
  const isPasswordCorrect = await bcrypt.compare(password, user.password);
  
  if (!isPasswordCorrect) {
    console.log('סיסמה שגויה');
    return res.status(401).json({ 
      message: 'אימייל או סיסמה שגויים' 
    });
  }
  
  // שלב 4: יצירת טוקן JWT
  console.log('יוצר טוקן...');
  const token = jwt.sign(
    { 
      userId: user.id,      // מזהה המשתמש
      email: user.email     // אימייל המשתמש
    },
    JWT_SECRET,            // המפתח הסודי
    { expiresIn: '24h' }   // הטוקן תקף ל-24 שעות
  );
  
  console.log('התחברות הצליחה!');
  
  // שלב 5: החזרת הטוקן ופרטי המשתמש
  res.json({
    message: 'התחברת בהצלחה!',
    token: token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email
    }
  });
});

// 👤 נתיב לקבלת פרטי המשתמש המחובר - GET /me
router.get('/me', (req, res) => {
  console.log('בקשה לקבלת פרטי משתמש');
  
  // שלב 1: קבלת הטוקן מהכותרת
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.startsWith('Bearer ') 
    ? authHeader.substring(7)  // מוציאים את "Bearer " 
    : null;
  
  if (!token) {
    console.log('לא נמצא טוקן');
    return res.status(401).json({ 
      message: 'לא נמצא טוקן אימות' 
    });
  }
  
  try {
    // שלב 2: בדיקת תקינות הטוקן
    console.log('בודק את הטוקן...');
    const decoded: any = jwt.verify(token, JWT_SECRET);
    console.log('טוקן תקין');
    
    // שלב 3: חיפוש המשתמש
    const user = users.find(u => u.id === decoded.userId);
    
    if (!user) {
      console.log('משתמש לא נמצא');
      return res.status(401).json({ 
        message: 'משתמש לא נמצא' 
      });
    }
    
    // שלב 4: החזרת פרטי המשתמש
    res.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email
      }
    });
    
  } catch (error) {
    console.log('טוקן לא תקין:', error);
    res.status(401).json({ 
      message: 'טוקן לא תקין' 
    });
  }
});

// 📊 נתיב לראות את כל המשתמשים (לבדיקה בלבד)
router.get('/users', (req, res) => {
  console.log('בקשה לראות את כל המשתמשים');
  
  // מחזירים את כל המשתמשים בלי הסיסמאות
  const usersWithoutPasswords = users.map(user => ({
    id: user.id,
    name: user.name,
    email: user.email
  }));
  
  res.json({
    message: 'רשימת כל המשתמשים',
    users: usersWithoutPasswords,
    count: users.length
  });
});

// ייצוא הrouter כדי שנוכל להשתמש בו בקובץ הראשי
export default router;
