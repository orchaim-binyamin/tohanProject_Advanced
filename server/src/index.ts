import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import authRoutes from "./routes/auth";
import { authenticateToken } from "./middleware/auth";

const app = express();
const PORT = process.env.PORT || 3030; // שינוי לפורט 3030 כמו בקומפוננטה

app.use(express.json());
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:3000'], // הפורטים של הclient
  credentials: true
}));
app.use(helmet());
app.use(morgan("dev"));

// נתיבים פומביים
app.get("/", (req, res) => {
  res.json({ 
    message: "🚀 Server is running!",
    version: "1.0.0",
    endpoints: {
      auth: "/api/auth",
      protected: "/api/protected"
    }
  });
});

// נתיבי אימות
app.use("/api/auth", authRoutes);

// דוגמה לנתיב מוגן
app.get("/api/protected", authenticateToken, (req, res) => {
  res.json({
    message: "זהו נתיב מוגן!",
    user: req.user
  });
});

// דוגמה לנתיב מוגן רק למנהלים
app.get("/api/admin", authenticateToken, (req, res) => {
  if (req.user?.role !== 'ADMIN') {
    return res.status(403).json({ message: 'רק מנהלים יכולים לגשת כאן' });
  }
  
  res.json({
    message: "ברוך הבא לפאנל הניהול!",
    user: req.user
  });
});

app.listen(PORT, () => {
  console.log(`🚀 Server listening on port ${PORT}`);
  console.log(`📱 Frontend should connect to: http://localhost:${PORT}`);
});
