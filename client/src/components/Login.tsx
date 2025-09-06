// ======================= Frontend: Login.tsx =======================
import React, { useState, type JSX } from "react";

const API_BASE = "http://localhost:3030/api/auth";

function Login(): JSX.Element {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [confirmPassword, setConfirmPassword] = useState<string>("");
  const [message, setMessage] = useState<string>("");

  const isSuccess = message.startsWith("✅");

  async function handleLogin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    try {
      const response = await fetch(`${API_BASE}/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      type LoginResponse = { token?: string; message?: string };
      const data: LoginResponse = await response.json();

      if (response.ok && data.token) {
        localStorage.setItem("token", data.token);
        setMessage("✅ התחברת בהצלחה!");
      } else {
        setMessage("❌ " + (data.message || "שגיאת התחברות"));
      }
    } catch (err: any) {
      setMessage("⚠️ שגיאת רשת: " + err.message);
    }
  }

  async function handleRegister(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (password.length < 6) {
      setMessage("❌ סיסמה חייבת להיות באורך 6 תווים לפחות");
      return;
    }
    if (password !== confirmPassword) {
      setMessage("❌ הסיסמאות אינן תואמות");
      return;
    }

    try {
      const response = await fetch(`${API_BASE}/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });

      type RegisterResponse = { message?: string };
      const data: RegisterResponse = await response.json();

      if (response.ok) {
        setMessage("✅ נרשמת בהצלחה! אפשר להתחבר כעת");
        // אופציונלי: להשאיר את האימייל שמולא כדי להקל על ההתחברות
        setMode("login");
      } else {
        setMessage("❌ " + (data.message || "שגיאת הרשמה"));
      }
    } catch (err: any) {
      setMessage("⚠️ שגיאת רשת: " + err.message);
    }
  }

  return (
    <div dir="rtl" className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-200 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="bg-white/80 backdrop-blur rounded-2xl shadow-xl border border-slate-200 p-8">
          <h2 className="text-2xl font-bold text-slate-900 text-center">
            {mode === "login" ? "התחברות" : "הרשמה"}
          </h2>
          <p className="mt-2 text-center text-slate-500 text-sm">
            {mode === "login" ? "ברוך הבא! התחבר כדי להמשיך" : "צור חשבון חדש כדי להתחיל"}
          </p>

          <form onSubmit={mode === "login" ? handleLogin : handleRegister} className="mt-6 space-y-4">
            {mode === "register" && (
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">שם מלא</label>
                <input
                  type="text"
                  placeholder="שם פרטי ומשפחה"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 placeholder:text-slate-400 outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 transition"
                />
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">אימייל</label>
              <input
                type="email"
                placeholder="name@example.com"
                dir="ltr"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 placeholder:text-slate-400 outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 transition"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">סיסמה</label>
              <input
                type="password"
                placeholder={mode === "login" ? "••••••••" : "לפחות 6 תווים"}
                dir="ltr"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={mode === "register" ? 6 : undefined}
                autoComplete={mode === "login" ? "current-password" : "new-password"}
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 placeholder:text-slate-400 outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 transition"
              />
            </div>

            {mode === "register" && (
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">אישור סיסמה</label>
                <input
                  type="password"
                  placeholder="הקלד/י שוב את הסיסמה"
                  dir="ltr"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  autoComplete="new-password"
                  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 placeholder:text-slate-400 outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 transition"
                />
              </div>
            )}

            <button
              type="submit"
              className="w-full rounded-xl bg-indigo-600 text-white font-medium py-3 shadow hover:bg-indigo-700 active:bg-indigo-800 transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-300"
            >
              {mode === "login" ? "התחבר" : "הרשמה"}
            </button>
          </form>

          {message && (
            <div
              className={`mt-5 rounded-xl border p-3 text-sm ${
                isSuccess ? "bg-green-50 border-green-200 text-green-700" : "bg-rose-50 border-rose-200 text-rose-700"
              }`}
            >
              {message}
            </div>
          )}

          <div className="mt-6 text-center space-y-2">
            {mode === "login" ? (
              <>
                <button
                  type="button"
                  onClick={() => { setMode("register"); setMessage(""); }}
                  className="text-sm text-indigo-600 hover:text-indigo-700 transition"
                >
                  אין לך חשבון? הרשם כעת
                </button>
                <div>
                  <a href="#" className="text-xs text-slate-500 hover:text-slate-700 transition">שכחת סיסמה?</a>
                </div>
              </>
            ) : (
              <button
                type="button"
                onClick={() => { setMode("login"); setMessage(""); }}
                className="text-sm text-indigo-600 hover:text-indigo-700 transition"
              >
                כבר יש לך חשבון? התחבר
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;


// ======================= Backend (דוגמה): auth.routes.ts =======================
// דוגמה קצרה ל־Express + MySQL2. נניח שיש לכם app.use("/api/auth", router).
// התקנות: npm i express mysql2 bcryptjs jsonwebtoken cors
// טיפ: ודא שיש CORS פתוח ל־http://localhost:5173 (או הפורט של ה־Vite שלך).
                                                                                                                                                                                                                                                                                                                                                                                                                                