import { useState, useEffect } from "react";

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

function HomePage() {
  const [user, setUser] = useState<any>(null);
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // בדיקה אם המשתמש מחובר וטעינת פרטיו
    const token = localStorage.getItem("token");
    const userStr = localStorage.getItem("user");

    if (token && userStr) {
      try {
        const userData = JSON.parse(userStr);
        setUser(userData);
      } catch (error) {
        console.error("שגיאה בפענוח נתוני המשתמש:", error);
        // אם יש בעיה בנתונים, נתנתק
        localStorage.removeItem("token");
        localStorage.removeItem("user");
      }
    }
    loadEvents();
  }, []);

  const loadEvents = async () => {
    try {
      const response = await fetch("http://localhost:3030/api/events");
      const data = await response.json();

      if (data.success && data.data.events) {
        setEvents(data.data.events);
      }
    } catch (error) {
      console.error("שגיאה בטעינת אירועים:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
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
                מערכת ניהול אירועים
              </h1>
            </div>
            {user && (
              <div className="flex items-center gap-4">
                <span className="text-gray-700">שלום, {user.name}</span>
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

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <div className="bg-white rounded-xl shadow-lg p-8 mb-8">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              ברוכים הבאים למערכת ניהול האירועים! 🎉
            </h2>
            <p className="text-lg text-gray-600 mb-6">
              כאן תוכלו לראות את כל האירועים הקרובים, להירשם אליהם ולנהל את
              המשתתפים
            </p>
            {user && (
              <div className="flex gap-4 justify-center">
                <button className="bg-indigo-600 text-white px-6 py-3 rounded-lg hover:bg-indigo-700 transition font-medium">
                  צור אירוע חדש
                </button>
                <button className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition font-medium">
                  האירועים שלי
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Events Section */}
        <div className="bg-white rounded-xl shadow-lg p-8">
          <h3 className="text-2xl font-bold text-gray-900 mb-6">
            אירועים קרובים
          </h3>

          {events.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-6xl mb-4">📅</div>
              <h4 className="text-xl font-semibold text-gray-900 mb-2">
                אין אירועים כרגע
              </h4>
              <p className="text-gray-600">בקרוב יתווספו אירועים מעניינים!</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {events.map((event) => (
                <div
                  key={event.id}
                  className="bg-gradient-to-br from-indigo-50 to-blue-50 rounded-lg p-6 border border-indigo-100 hover:shadow-lg transition-shadow"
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
                    <button className="flex-1 bg-indigo-600 text-white py-2 px-4 rounded-lg hover:bg-indigo-700 transition text-sm">
                      פרטים נוספים
                    </button>
                    {user && (
                      <button className="bg-green-600 text-white py-2 px-4 rounded-lg hover:bg-green-700 transition text-sm">
                        הירשם
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default HomePage;
