import { useState, useEffect } from "react";
import HomePage from "./pages/HomePage.tsx";
import AdminDashboard from "./pages/AdminDashboard.tsx";
import Login from "./components/Login.tsx";

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [userRole, setUserRole] = useState<string | null>(null);

  useEffect(() => {
    // בדיקה אם יש טוקן ונתוני משתמש שמורים
    const token = localStorage.getItem("token");
    const userStr = localStorage.getItem("user");

    if (token && userStr) {
      try {
        const user = JSON.parse(userStr);
        console.log("User data:", user); // הוספת לוג לבדיקה
        setIsLoggedIn(true);
        setUserRole(user.role || "user");
      } catch (error) {
        console.error("שגיאה בפענוח נתוני המשתמש:", error);
        localStorage.removeItem("token");
        localStorage.removeItem("user");
      }
    }
    setIsLoading(false);
  }, []);

  // האזנה לשינויים ב-localStorage (כשמתחברים או מתנתקים)
  useEffect(() => {
    const handleStorageChange = () => {
      const token = localStorage.getItem("token");
      const userStr = localStorage.getItem("user");

      if (token && userStr) {
        try {
          const user = JSON.parse(userStr);
          setIsLoggedIn(true);
          setUserRole(user.role || "user");
        } catch (error) {
          setIsLoggedIn(false);
          setUserRole(null);
        }
      } else {
        setIsLoggedIn(false);
        setUserRole(null);
      }
    };

    // בדיקה כל שנייה (פתרון פשוט)
    const interval = setInterval(handleStorageChange, 1000);

    return () => clearInterval(interval);
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
          <p className="text-gray-600">טוען...</p>
        </div>
      </div>
    );
  }

  // אם לא מחובר - הצג דף התחברות
  if (!isLoggedIn) {
    return <Login />;
  }

  // ניתוב לפי תפקיד המשתמש
  switch (userRole?.toUpperCase()) {
    case "ADMIN":
      return <AdminDashboard />;
    case "MANAGER":
      // בעתיד נוסיף ManagerDashboard
      return <HomePage />;
    case "USER":
    default:
      return <HomePage />;
  }
}

export default App;
