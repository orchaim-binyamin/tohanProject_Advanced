import { useState, useEffect } from "react";

interface User {
  id: number;
  name: string;
  email: string;
  role: "admin" | "manager" | "user";
  createdAt: string;
}

interface Event {
  id: number;
  title: string;
  description: string;
  startAt: string;
  location: string;
  maxSeats: number;
  _count: {
    registrations: number;
  };
  manager: {
    name: string;
  };
}

interface SystemStats {
  totalUsers: number;
  totalEvents: number;
  totalRegistrations: number;
  eventsThisMonth: number;
}

function AdminDashboard() {
  const [user, setUser] = useState<any>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [events, setEvents] = useState<Event[]>([]);
  const [stats, setStats] = useState<SystemStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<
    "overview" | "users" | "events" | "reports"
  >("overview");
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [editingEvent, setEditingEvent] = useState<Event | null>(null);
  const [isCreatingEvent, setIsCreatingEvent] = useState(false);
  const [isCreatingUser, setIsCreatingUser] = useState(false);
  const [newUser, setNewUser] = useState({
    name: "",
    email: "",
    password: "",
    role: "user" as "admin" | "manager" | "user",
  });
  const [userValidation, setUserValidation] = useState({
    nameValid: true,
    emailValid: true,
    passwordValid: true,
    nameError: "",
    emailError: "",
    passwordError: "",
  });
  const [newEvent, setNewEvent] = useState({
    title: "",
    description: "",
    location: "",
    maxSeats: 50,
    startAt: "",
    visibility: "PUBLIC" as "PUBLIC" | "PRIVATE",
  });

  useEffect(() => {
    // טעינת נתוני המשתמש
    const userStr = localStorage.getItem("user");
    if (userStr) {
      try {
        const userData = JSON.parse(userStr);
        setUser(userData);
      } catch (error) {
        console.error("שגיאה בפענוח נתוני המשתמש:", error);
      }
    }

    loadData();
  }, []);

  const loadData = async () => {
    try {
      await Promise.all([loadUsers(), loadEvents(), loadStats()]);
    } catch (error) {
      console.error("שגיאה בטעינת נתונים:", error);
    } finally {
      setLoading(false);
    }
  };

  const loadUsers = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch("http://localhost:3030/api/users", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await response.json();
      if (data.success) {
        setUsers(data.data.users || []);
      }
    } catch (error) {
      console.error("שגיאה בטעינת משתמשים:", error);
    }
  };

  const loadEvents = async () => {
    try {
      const response = await fetch("http://localhost:3030/api/events");
      const data = await response.json();
      if (data.success) {
        setEvents(data.data.events || []);
      }
    } catch (error) {
      console.error("שגיאה בטעינת אירועים:", error);
    }
  };

  const loadStats = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        "http://localhost:3030/api/reports/system-stats",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      const data = await response.json();
      if (data.success) {
        setStats(data.data || null);
      }
    } catch (error) {
      console.error("שגיאה בטעינת סטטיסטיקות:", error);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
  };

  const deleteUser = async (userId: number) => {
    if (!confirm("האם אתה בטוח שברצונך למחוק את המשתמש הזה?")) {
      return;
    }

    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        `http://localhost:3030/api/users/${userId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();
      if (data.success) {
        setUsers(users.filter((u) => u.id !== userId));
        alert("המשתמש נמחק בהצלחה");
      } else {
        alert("שגיאה במחיקת המשתמש: " + data.error);
      }
    } catch (error) {
      console.error("שגיאה במחיקת משתמש:", error);
      alert("שגיאה במחיקת המשתמש");
    }
  };

  const editUser = (user: User) => {
    setEditingUser(user);
  };

  const updateUser = async (
    userId: number,
    updates: {
      name?: string;
      role?: "admin" | "manager" | "user";
      status?: string;
    }
  ) => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        `http://localhost:3030/api/users/${userId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(updates),
        }
      );

      const data = await response.json();
      if (data.success) {
        // עדכון הרשימה המקומית
        setUsers(
          users.map((u) =>
            u.id === userId ? ({ ...u, ...updates } as User) : u
          )
        );
        setEditingUser(null);
        alert("המשתמש עודכן בהצלחה");
      } else {
        alert("שגיאה בעדכון המשתמש: " + data.error);
      }
    } catch (error) {
      console.error("שגיאה בעדכון משתמש:", error);
      alert("שגיאה בעדכון המשתמש");
    }
  };

  const deleteEvent = async (eventId: number) => {
    if (!confirm("האם אתה בטוח שברצונך למחוק את האירוע הזה?")) {
      return;
    }

    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        `http://localhost:3030/api/events/${eventId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();
      if (data.success) {
        setEvents(events.filter((e) => e.id !== eventId));
        alert("האירוע נמחק בהצלחה");
      } else {
        alert("שגיאה במחיקת האירוע: " + data.error);
      }
    } catch (error) {
      console.error("שגיאה במחיקת אירוע:", error);
      alert("שגיאה במחיקת האירוע");
    }
  };

  const editEvent = (event: Event) => {
    setEditingEvent(event);
  };

  const updateEvent = async (
    eventId: number,
    updates: {
      title?: string;
      description?: string;
      location?: string;
      maxSeats?: number;
    }
  ) => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        `http://localhost:3030/api/events/${eventId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(updates),
        }
      );

      if (response.ok) {
        // עדכון הרשימה המקומית
        setEvents(
          events.map((e) =>
            e.id === eventId ? ({ ...e, ...updates } as Event) : e
          )
        );
        setEditingEvent(null);
        alert("האירוע עודכן בהצלחה");
      } else {
        const errorData = await response.json();
        alert(
          "שגיאה בעדכון האירוע: " +
            (errorData.error?.message || errorData.error || "שגיאה לא ידועה")
        );
      }
    } catch (error) {
      console.error("שגיאה בעדכון אירוע:", error);
      alert("שגיאה בעדכון האירוע");
    }
  };

  const createEvent = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch("http://localhost:3030/api/events", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(newEvent),
      });

      const data = await response.json();
      if (data.success) {
        // הוספת האירוע החדש לרשימה
        loadEvents(); // רענון הרשימה
        setIsCreatingEvent(false);
        setNewEvent({
          title: "",
          description: "",
          location: "",
          maxSeats: 50,
          startAt: "",
          visibility: "PUBLIC",
        });
        alert("האירוע נוצר בהצלחה");
      } else {
        alert("שגיאה ביצירת האירוע: " + data.error);
      }
    } catch (error) {
      console.error("שגיאה ביצירת אירוע:", error);
      alert("שגיאה ביצירת האירוע");
    }
  };

  // פונקציות ולידציה
  const validateName = (name: string) => {
    if (name.trim().length < 2) {
      setUserValidation((prev) => ({
        ...prev,
        nameValid: false,
        nameError: "השם חייב להכיל לפחות 2 תווים",
      }));
      return false;
    }
    setUserValidation((prev) => ({
      ...prev,
      nameValid: true,
      nameError: "",
    }));
    return true;
  };

  const validateEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setUserValidation((prev) => ({
        ...prev,
        emailValid: false,
        emailError: "כתובת האימייל אינה תקינה",
      }));
      return false;
    }
    setUserValidation((prev) => ({
      ...prev,
      emailValid: true,
      emailError: "",
    }));
    return true;
  };

  const validatePassword = (password: string) => {
    if (password.length < 6) {
      setUserValidation((prev) => ({
        ...prev,
        passwordValid: false,
        passwordError: "הסיסמה חייבת להכיל לפחות 6 תווים",
      }));
      return false;
    }

    const hasLetter = /[a-zA-Zא-ת]/.test(password);
    const hasNumber = /[0-9]/.test(password);
    if (!hasLetter || !hasNumber) {
      setUserValidation((prev) => ({
        ...prev,
        passwordValid: false,
        passwordError: "הסיסמה חייבת להכיל לפחות אות אחת ומספר אחד",
      }));
      return false;
    }

    setUserValidation((prev) => ({
      ...prev,
      passwordValid: true,
      passwordError: "",
    }));
    return true;
  };

  const createUser = async () => {
    // ולידציה בסיסית
    if (!newUser.name || !newUser.email || !newUser.password || !newUser.role) {
      alert("אנא מלא את כל השדות");
      return;
    }

    // הרצת כל הולידציות
    const isNameValid = validateName(newUser.name);
    const isEmailValid = validateEmail(newUser.email);
    const isPasswordValid = validatePassword(newUser.password);

    if (!isNameValid || !isEmailValid || !isPasswordValid) {
      return;
    }

    try {
      const token = localStorage.getItem("token");
      const response = await fetch("http://localhost:3030/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: newUser.name.trim(),
          email: newUser.email.toLowerCase().trim(),
          password: newUser.password,
          role: newUser.role,
        }),
      });

      if (response.ok) {
        alert("המשתמש נוצר בהצלחה!");
        setIsCreatingUser(false);
        setNewUser({ name: "", email: "", password: "", role: "user" });
        setUserValidation({
          nameValid: true,
          emailValid: true,
          passwordValid: true,
          nameError: "",
          emailError: "",
          passwordError: "",
        });
        await loadUsers(); // טען מחדש את רשימת המשתמשים
      } else {
        const error = await response.json();
        alert(`שגיאה ביצירת המשתמש: ${error.error || "שגיאה לא ידועה"}`);
      }
    } catch (error) {
      console.error("שגיאה ביצירת משתמש:", error);
      alert("שגיאה ביצירת המשתמש");
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("he-IL", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getRoleLabel = (role: string) => {
    switch (role) {
      case "admin":
        return "מנהל מערכת";
      case "manager":
        return "מנהל";
      case "user":
        return "משתמש";
      default:
        return role;
    }
  };

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case "admin":
        return "bg-red-100 text-red-800";
      case "manager":
        return "bg-blue-100 text-blue-800";
      case "user":
        return "bg-green-100 text-green-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
          <p className="text-gray-600">טוען...</p>
        </div>
      </div>
    );
  }

  return (
    <div
      dir="rtl"
      className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100"
    >
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <h1 className="text-xl font-bold text-gray-900">
                🛠️ פאנל ניהול מערכת
              </h1>
            </div>
            {user && (
              <div className="flex items-center gap-4">
                <span className="text-gray-700">שלום, {user.name}</span>
                <span className="bg-red-100 text-red-800 text-xs px-2 py-1 rounded-full">
                  מנהל מערכת
                </span>
                <button
                  onClick={handleLogout}
                  className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition"
                >
                  התנתק
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Navigation Tabs */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex space-x-8">
            {[
              { key: "overview", label: "📊 סקירה כללית", icon: "📊" },
              { key: "users", label: "👥 ניהול משתמשים", icon: "👥" },
              { key: "events", label: "📅 ניהול אירועים", icon: "📅" },
              { key: "reports", label: "📈 דוחות", icon: "📈" },
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key as any)}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === tab.key
                    ? "border-indigo-500 text-indigo-600"
                    : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Overview Tab */}
        {activeTab === "overview" && (
          <div className="space-y-8">
            {/* Welcome Section */}
            <div className="bg-white rounded-xl shadow-lg p-8">
              <div className="text-center">
                <h2 className="text-3xl font-bold text-gray-900 mb-4">
                  🎯 פאנל ניהול המערכת
                </h2>
                <p className="text-lg text-gray-600">
                  כאן תוכל לנהל את כל המשתמשים, האירועים ולצפות בדוחות מפורטים
                </p>
              </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-white rounded-xl shadow-lg p-6">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="w-8 h-8 bg-blue-500 rounded-md flex items-center justify-center">
                      <span className="text-white text-sm">👥</span>
                    </div>
                  </div>
                  <div className="mr-4">
                    <div className="text-2xl font-bold text-gray-900">
                      {stats?.totalUsers || users.length}
                    </div>
                    <div className="text-sm text-gray-500">סה״כ משתמשים</div>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-lg p-6">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="w-8 h-8 bg-green-500 rounded-md flex items-center justify-center">
                      <span className="text-white text-sm">📅</span>
                    </div>
                  </div>
                  <div className="mr-4">
                    <div className="text-2xl font-bold text-gray-900">
                      {stats?.totalEvents || events.length}
                    </div>
                    <div className="text-sm text-gray-500">סה״כ אירועים</div>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-lg p-6">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="w-8 h-8 bg-purple-500 rounded-md flex items-center justify-center">
                      <span className="text-white text-sm">📝</span>
                    </div>
                  </div>
                  <div className="mr-4">
                    <div className="text-2xl font-bold text-gray-900">
                      {stats?.totalRegistrations || 0}
                    </div>
                    <div className="text-sm text-gray-500">סה״כ הרשמות</div>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-lg p-6">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="w-8 h-8 bg-orange-500 rounded-md flex items-center justify-center">
                      <span className="text-white text-sm">📊</span>
                    </div>
                  </div>
                  <div className="mr-4">
                    <div className="text-2xl font-bold text-gray-900">
                      {stats?.eventsThisMonth || 0}
                    </div>
                    <div className="text-sm text-gray-500">אירועים החודש</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Users Tab */}
        {activeTab === "users" && (
          <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-lg p-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-2xl font-bold text-gray-900">
                  👥 ניהול משתמשים
                </h3>
                <button
                  onClick={() => setIsCreatingUser(true)}
                  className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition"
                >
                  ➕ הוסף משתמש
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                        משתמש
                      </th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                        תפקיד
                      </th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                        תאריך הצטרפות
                      </th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                        פעולות
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {users.map((user) => (
                      <tr key={user.id}>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="flex-shrink-0 h-10 w-10">
                              <div className="h-10 w-10 rounded-full bg-indigo-500 flex items-center justify-center">
                                <span className="text-white font-medium">
                                  {user.name.charAt(0)}
                                </span>
                              </div>
                            </div>
                            <div className="mr-4">
                              <div className="text-sm font-medium text-gray-900">
                                {user.name}
                              </div>
                              <div className="text-sm text-gray-500">
                                {user.email}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span
                            className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getRoleBadgeColor(
                              user.role
                            )}`}
                          >
                            {getRoleLabel(user.role)}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {formatDate(user.createdAt)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <div className="flex gap-2">
                            <button
                              onClick={() => editUser(user)}
                              className="text-indigo-600 hover:text-indigo-900"
                            >
                              ✏️ עריכה
                            </button>
                            <button
                              onClick={() => deleteUser(user.id)}
                              className="text-red-600 hover:text-red-900"
                            >
                              🗑️ מחיקה
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Events Tab */}
        {activeTab === "events" && (
          <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-lg p-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-2xl font-bold text-gray-900">
                  📅 ניהול אירועים
                </h3>
                <button
                  onClick={() => setIsCreatingEvent(true)}
                  className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition"
                >
                  ➕ צור אירוע חדש
                </button>
              </div>

              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {events.map((event) => (
                  <div
                    key={event.id}
                    className="bg-gradient-to-br from-indigo-50 to-blue-50 rounded-lg p-6 border border-indigo-100"
                  >
                    <div className="flex justify-between items-start mb-4">
                      <h4 className="text-lg font-semibold text-gray-900 flex-1">
                        {event.title}
                      </h4>
                      <span className="bg-indigo-100 text-indigo-800 text-xs px-2 py-1 rounded-full">
                        {event._count.registrations}/{event.maxSeats}
                      </span>
                    </div>

                    <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                      {event.description}
                    </p>

                    <div className="space-y-2 text-sm text-gray-600 mb-4">
                      <div className="flex items-center gap-2">
                        <span>📅</span>
                        <span>{formatDate(event.startAt)}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span>📍</span>
                        <span>{event.location}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span>👨‍💼</span>
                        <span>{event.manager.name}</span>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <button
                        onClick={() => editEvent(event)}
                        className="flex-1 bg-indigo-600 text-white py-2 px-4 rounded-lg hover:bg-indigo-700 transition text-sm"
                      >
                        ✏️ עריכה
                      </button>
                      <button
                        onClick={() => deleteEvent(event.id)}
                        className="bg-red-600 text-white py-2 px-4 rounded-lg hover:bg-red-700 transition text-sm"
                      >
                        🗑️
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Reports Tab */}
        {activeTab === "reports" && (
          <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-2xl font-bold text-gray-900 mb-6">
                📈 דוחות ואנליטיקה
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg p-6">
                  <h4 className="text-lg font-semibold text-gray-900 mb-4">
                    📊 פילוח משתמשים לפי תפקידים
                  </h4>
                  <div className="space-y-3">
                    {["admin", "manager", "user"].map((role) => {
                      const count = users.filter((u) => u.role === role).length;
                      const percentage =
                        users.length > 0
                          ? Math.round((count / users.length) * 100)
                          : 0;
                      return (
                        <div
                          key={role}
                          className="flex items-center justify-between"
                        >
                          <span className="text-sm text-gray-600">
                            {getRoleLabel(role)}
                          </span>
                          <div className="flex items-center gap-2">
                            <div className="w-20 bg-gray-200 rounded-full h-2">
                              <div
                                className="bg-indigo-600 h-2 rounded-full"
                                style={{ width: `${percentage}%` }}
                              ></div>
                            </div>
                            <span className="text-sm font-medium">{count}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-lg p-6">
                  <h4 className="text-lg font-semibold text-gray-900 mb-4">
                    📅 סטטיסטיקות אירועים
                  </h4>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">
                        אירועים פעילים
                      </span>
                      <span className="text-sm font-medium">
                        {events.length}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">
                        ממוצע משתתפים
                      </span>
                      <span className="text-sm font-medium">
                        {events.length > 0
                          ? Math.round(
                              events.reduce(
                                (sum, e) => sum + e._count.registrations,
                                0
                              ) / events.length
                            )
                          : 0}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">
                        תפוסה ממוצעת
                      </span>
                      <span className="text-sm font-medium">
                        {events.length > 0
                          ? Math.round(
                              (events.reduce(
                                (sum, e) =>
                                  sum + e._count.registrations / e.maxSeats,
                                0
                              ) /
                                events.length) *
                                100
                            )
                          : 0}
                        %
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Edit User Modal */}
      {editingUser && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-96">
            <h3 className="text-lg font-semibold mb-4">עריכת משתמש</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">שם:</label>
                <input
                  type="text"
                  value={editingUser.name}
                  onChange={(e) =>
                    setEditingUser({ ...editingUser, name: e.target.value })
                  }
                  className="w-full border rounded px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">תפקיד:</label>
                <select
                  value={editingUser.role}
                  onChange={(e) =>
                    setEditingUser({
                      ...editingUser,
                      role: e.target.value as "admin" | "manager" | "user",
                    })
                  }
                  className="w-full border rounded px-3 py-2"
                >
                  <option value="user">משתמש רגיל</option>
                  <option value="manager">מנהל</option>
                  <option value="admin">מנהל מערכת</option>
                </select>
              </div>
            </div>
            <div className="flex gap-2 mt-6">
              <button
                onClick={() =>
                  updateUser(editingUser.id, {
                    name: editingUser.name,
                    role: editingUser.role,
                  })
                }
                className="bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700"
              >
                שמור
              </button>
              <button
                onClick={() => setEditingUser(null)}
                className="bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600"
              >
                ביטול
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create Event Modal */}
      {isCreatingEvent && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-96 max-h-96 overflow-y-auto">
            <h3 className="text-lg font-semibold mb-4">יצירת אירוע חדש</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">כותרת:</label>
                <input
                  type="text"
                  value={newEvent.title}
                  onChange={(e) =>
                    setNewEvent({ ...newEvent, title: e.target.value })
                  }
                  className="w-full border rounded px-3 py-2"
                  placeholder="שם האירוע"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">תיאור:</label>
                <textarea
                  value={newEvent.description}
                  onChange={(e) =>
                    setNewEvent({ ...newEvent, description: e.target.value })
                  }
                  className="w-full border rounded px-3 py-2 h-20"
                  placeholder="תיאור האירוע"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">מיקום:</label>
                <input
                  type="text"
                  value={newEvent.location}
                  onChange={(e) =>
                    setNewEvent({ ...newEvent, location: e.target.value })
                  }
                  className="w-full border rounded px-3 py-2"
                  placeholder="מיקום האירוע"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">
                  תאריך ושעה:
                </label>
                <input
                  type="datetime-local"
                  value={newEvent.startAt}
                  onChange={(e) =>
                    setNewEvent({ ...newEvent, startAt: e.target.value })
                  }
                  className="w-full border rounded px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">
                  מספר מקומות מקסימלי:
                </label>
                <input
                  type="number"
                  value={newEvent.maxSeats}
                  onChange={(e) =>
                    setNewEvent({
                      ...newEvent,
                      maxSeats: parseInt(e.target.value),
                    })
                  }
                  className="w-full border rounded px-3 py-2"
                  min="1"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">
                  רמת נראות:
                </label>
                <select
                  value={newEvent.visibility}
                  onChange={(e) =>
                    setNewEvent({
                      ...newEvent,
                      visibility: e.target.value as "PUBLIC" | "PRIVATE",
                    })
                  }
                  className="w-full border rounded px-3 py-2"
                >
                  <option value="PUBLIC">ציבורי</option>
                  <option value="PRIVATE">פרטי</option>
                </select>
              </div>
            </div>
            <div className="flex gap-2 mt-6">
              <button
                onClick={createEvent}
                className="bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700"
              >
                צור אירוע
              </button>
              <button
                onClick={() => {
                  setIsCreatingEvent(false);
                  setNewEvent({
                    title: "",
                    description: "",
                    location: "",
                    maxSeats: 50,
                    startAt: "",
                    visibility: "PUBLIC",
                  });
                }}
                className="bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600"
              >
                ביטול
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create User Modal */}
      {isCreatingUser && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-96 max-h-96 overflow-y-auto">
            <h3 className="text-lg font-semibold mb-4">יצירת משתמש חדש</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">שם:</label>
                <input
                  type="text"
                  value={newUser.name}
                  onChange={(e) => {
                    setNewUser({ ...newUser, name: e.target.value });
                    if (e.target.value) validateName(e.target.value);
                  }}
                  className={`w-full border rounded px-3 py-2 ${
                    !userValidation.nameValid
                      ? "border-red-500"
                      : "border-gray-300"
                  }`}
                  placeholder="שם המשתמש"
                />
                {!userValidation.nameValid && (
                  <p className="text-red-500 text-sm mt-1">
                    {userValidation.nameError}
                  </p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">
                  אימייל:
                </label>
                <input
                  type="email"
                  value={newUser.email}
                  onChange={(e) => {
                    setNewUser({ ...newUser, email: e.target.value });
                    if (e.target.value) validateEmail(e.target.value);
                  }}
                  className={`w-full border rounded px-3 py-2 ${
                    !userValidation.emailValid
                      ? "border-red-500"
                      : "border-gray-300"
                  }`}
                  placeholder="example@email.com"
                />
                {!userValidation.emailValid && (
                  <p className="text-red-500 text-sm mt-1">
                    {userValidation.emailError}
                  </p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">סיסמא:</label>
                <input
                  type="password"
                  value={newUser.password}
                  onChange={(e) => {
                    setNewUser({ ...newUser, password: e.target.value });
                    if (e.target.value) validatePassword(e.target.value);
                  }}
                  className={`w-full border rounded px-3 py-2 ${
                    !userValidation.passwordValid
                      ? "border-red-500"
                      : "border-gray-300"
                  }`}
                  placeholder="לפחות 6 תווים עם אות ומספר"
                />
                {!userValidation.passwordValid && (
                  <p className="text-red-500 text-sm mt-1">
                    {userValidation.passwordError}
                  </p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">תפקיד:</label>
                <select
                  value={newUser.role}
                  onChange={(e) =>
                    setNewUser({
                      ...newUser,
                      role: e.target.value as "admin" | "manager" | "user",
                    })
                  }
                  className="w-full border rounded px-3 py-2"
                >
                  <option value="user">משתמש רגיל</option>
                  <option value="manager">מנהל</option>
                  <option value="admin">מנהל ראשי</option>
                </select>
              </div>
            </div>
            <div className="flex gap-2 mt-6">
              <button
                onClick={createUser}
                className="bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700"
              >
                צור משתמש
              </button>
              <button
                onClick={() => {
                  setIsCreatingUser(false);
                  setNewUser({
                    name: "",
                    email: "",
                    password: "",
                    role: "user",
                  });
                  setUserValidation({
                    nameValid: true,
                    emailValid: true,
                    passwordValid: true,
                    nameError: "",
                    emailError: "",
                    passwordError: "",
                  });
                }}
                className="bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600"
              >
                ביטול
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Event Modal */}
      {editingEvent && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-96">
            <h3 className="text-lg font-semibold mb-4">עריכת אירוע</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">כותרת:</label>
                <input
                  type="text"
                  value={editingEvent.title}
                  onChange={(e) =>
                    setEditingEvent({ ...editingEvent, title: e.target.value })
                  }
                  className="w-full border rounded px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">תיאור:</label>
                <textarea
                  value={editingEvent.description}
                  onChange={(e) =>
                    setEditingEvent({
                      ...editingEvent,
                      description: e.target.value,
                    })
                  }
                  className="w-full border rounded px-3 py-2 h-20"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">מיקום:</label>
                <input
                  type="text"
                  value={editingEvent.location}
                  onChange={(e) =>
                    setEditingEvent({
                      ...editingEvent,
                      location: e.target.value,
                    })
                  }
                  className="w-full border rounded px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">
                  מספר מקומות מקסימלי:
                </label>
                <input
                  type="number"
                  value={editingEvent.maxSeats}
                  onChange={(e) =>
                    setEditingEvent({
                      ...editingEvent,
                      maxSeats: parseInt(e.target.value),
                    })
                  }
                  className="w-full border rounded px-3 py-2"
                />
              </div>
            </div>
            <div className="flex gap-2 mt-6">
              <button
                onClick={() =>
                  updateEvent(editingEvent.id, {
                    title: editingEvent.title,
                    description: editingEvent.description,
                    location: editingEvent.location,
                    maxSeats: editingEvent.maxSeats,
                  })
                }
                className="bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700"
              >
                שמור
              </button>
              <button
                onClick={() => setEditingEvent(null)}
                className="bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600"
              >
                ביטול
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminDashboard;
