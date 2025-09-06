import jwt from 'jsonwebtoken';
import { Request, Response, NextFunction } from 'express';
import { PrismaClient } from '../generated/prisma';

const prisma = new PrismaClient();
const JWT_SECRET = process.env.JWT_SECRET || 'your-super-secret-key-change-in-production';

// הרחבת ה-Request type כדי לכלול את המשתמש
declare global {
  namespace Express {
    interface Request {
      user?: {
        userId: number;
        email: string;
        role: string;
      };
    }
  }
}

// Middleware לאימות טוקן
export const authenticateToken = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.startsWith('Bearer ') 
      ? authHeader.substring(7) 
      : null;

    if (!token) {
      return res.status(401).json({ 
        message: 'לא נמצא טוקן אימות' 
      });
    }

    // בדיקת תקינות הטוקן
    const decoded = jwt.verify(token, JWT_SECRET) as any;

    // בדיקה שהמשתמש עדיין קיים ופעיל
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: {
        id: true,
        email: true,
        role: true,
        status: true
      }
    });

    if (!user || user.status !== 'ACTIVE') {
      return res.status(401).json({ 
        message: 'משתמש לא פעיל או לא קיים' 
      });
    }

    // הוספת פרטי המשתמש ל-request
    req.user = {
      userId: user.id,
      email: user.email,
      role: user.role
    };

    next();

  } catch (error) {
    console.error('שגיאה באימות טוקן:', error);
    return res.status(401).json({ 
      message: 'טוקן לא תקין' 
    });
  }
};

// Middleware לבדיקת הרשאות לפי תפקיד
export const requireRole = (roles: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ 
        message: 'נדרש אימות' 
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ 
        message: 'אין הרשאה לפעולה זו' 
      });
    }

    next();
  };
};
