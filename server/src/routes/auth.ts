import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { PrismaClient } from '../generated/prisma';
import { z } from 'zod';

const router = express.Router();
const prisma = new PrismaClient();

// JWT Secret - בפרודקשן זה יהיה במשתנה סביבה
const JWT_SECRET = process.env.JWT_SECRET || 'your-super-secret-key-change-in-production';

// סכמות ולידציה עם Zod
const registerSchema = z.object({
  name: z.string().min(2, 'שם חייב להיות לפחות 2 תווים'),
  email: z.string().email('אימייל לא תקין'),
  password: z.string().min(6, 'סיסמה חייבת להיות לפחות 6 תווים')
});

const loginSchema = z.object({
  email: z.string().email('אימייל לא תקין'),
  password: z.string().min(1, 'סיסמה נדרשת')
});

// 🔐 הרשמה
router.post('/register', async (req, res) => {
  try {
    // ולידציה של הנתונים
    const { name, email, password } = registerSchema.parse(req.body);

    // בדיקה אם המשתמש כבר קיים
    const existingUser = await prisma.user.findUnique({
      where: { email }
    });

    if (existingUser) {
      return res.status(400).json({ 
        message: 'משתמש עם אימייל זה כבר קיים' 
      });
    }

    // הצפנת הסיסמה
    const saltRounds = 12;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // יצירת משתמש חדש במסד הנתונים
    const newUser = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        status: true,
        createdAt: true
      }
    });

    res.status(201).json({
      message: 'נרשמת בהצלחה!',
      user: newUser
    });

  } catch (error) {
    console.error('שגיאה בהרשמה:', error);
    
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        message: 'נתונים לא תקינים',
        errors: error.errors.map(e => e.message)
      });
    }
    
    res.status(500).json({ 
      message: 'שגיאה פנימית בשרת' 
    });
  }
});

// 🔑 התחברות
router.post('/login', async (req, res) => {
  try {
    // ולידציה של הנתונים
    const { email, password } = loginSchema.parse(req.body);

    // חיפוש המשתמש במסד הנתונים
    const user = await prisma.user.findUnique({
      where: { email }
    });

    if (!user) {
      return res.status(401).json({ 
        message: 'אימייל או סיסמה שגויים' 
      });
    }

    // בדיקת סטטוס המשתמש
    if (user.status !== 'ACTIVE') {
      return res.status(401).json({ 
        message: 'חשבון המשתמש חסום או לא פעיל' 
      });
    }

    // בדיקת הסיסמה
    const isPasswordValid = await bcrypt.compare(password, user.password);
    
    if (!isPasswordValid) {
      return res.status(401).json({ 
        message: 'אימייל או סיסמה שגויים' 
      });
    }

    // יצירת JWT Token
    const token = jwt.sign(
      { 
        userId: user.id,
        email: user.email,
        role: user.role 
      },
      JWT_SECRET,
      { expiresIn: '7d' } // הטוקן תקף לשבוע
    );

    res.json({
      message: 'התחברת בהצלחה!',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });

  } catch (error) {
    console.error('שגיאה בהתחברות:', error);
    
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        message: 'נתונים לא תקינים',
        errors: error.errors.map(e => e.message)
      });
    }
    
    res.status(500).json({ 
      message: 'שגיאה פנימית בשרת' 
    });
  }
});

// 👤 קבלת פרטי המשתמש המחובר
router.get('/me', async (req, res) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ 
        message: 'לא נמצא טוקן אימות' 
      });
    }

    const decoded = jwt.verify(token, JWT_SECRET) as any;
    
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        status: true,
        createdAt: true
      }
    });

    if (!user) {
      return res.status(401).json({ 
        message: 'משתמש לא נמצא' 
      });
    }

    res.json({ user });

  } catch (error) {
    console.error('שגיאה באימות:', error);
    res.status(401).json({ 
      message: 'טוקן לא תקין' 
    });
  }
});

export default router;
