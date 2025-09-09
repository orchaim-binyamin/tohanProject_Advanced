import { useState, useEffect } from "react";
import EventCard from "./EventCard";

const API_BASE = "http://localhost:3030/api";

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

function EventsList() {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>("");
  const [searchTerm, setSearchTerm] = useState<string>("");

  useEffect(() => {
    fetchEvents();
  }, []);

  async function fetchEvents() {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE}/events`);

      if (!response.ok) {
        throw new Error("שגיאה בטעינת האירועים");
      }

      const data = await response.json();
      setEvents(data.data?.events || []);
    } catch (err: any) {
      setError(err.message || "שגיאה בטעינת האירועים");
    } finally {
      setLoading(false);
    }
  }

  const filteredEvents = events.filter((event) => {
    const matchesSearch =
      event.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      event.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      event.location.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSearch;
  });

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-indigo-500"></div>
      </div>
    );
  }

  return (
    <div dir="rtl" className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">אירועים</h1>
            <p className="mt-2 text-gray-600">כל האירועים הזמינים במערכת</p>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border p-6 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                חיפוש
              </label>
              <input
                type="text"
                placeholder="חפש אירועים..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>

            <div className="flex items-end">
              <button
                onClick={() => setSearchTerm("")}
                className="w-full bg-gray-500 hover:bg-gray-600 text-white font-medium py-2 px-4 rounded-lg transition"
              >
                נקה חיפוש
              </button>
            </div>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
            {error}
          </div>
        )}

        {filteredEvents.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-gray-500 text-lg">
              {events.length === 0
                ? "אין אירועים כרגע"
                : "לא נמצאו אירועים התואמים לחיפוש"}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredEvents.map((event) => (
              <EventCard
                key={event.id}
                event={event}
                onRegister={fetchEvents}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default EventsList;
