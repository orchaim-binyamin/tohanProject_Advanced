import { useState } from "react";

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

interface EventCardProps {
  event: Event;
  onRegister?: () => void;
}

function EventCard({ event, onRegister }: EventCardProps) {
  const [isRegistering, setIsRegistering] = useState<boolean>(false);
  const [message, setMessage] = useState<string>("");

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat("he-IL", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(date);
  };

  async function handleRegister() {
    if (isRegistering) return;

    try {
      setIsRegistering(true);
      setMessage("");

      const token = localStorage.getItem("token");
      if (!token) {
        setMessage("נדרש להתחבר כדי להירשם לאירוע");
        return;
      }

      const response = await fetch(`${API_BASE}/events/${event.id}/register`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      const data = await response.json();

      if (response.ok) {
        setMessage("נרשמת לאירוע בהצלחה!");
        if (onRegister) onRegister();
      } else {
        setMessage(`שגיאה: ${data.error?.message || "לא ניתן להירשם"}`);
      }
    } catch (err: any) {
      setMessage(`שגיאה: ${err.message}`);
    } finally {
      setIsRegistering(false);
    }
  }

  const isFull = event._count.registrations >= event.maxSeats;
  const canRegister = !isFull;

  return (
    <div className="bg-white rounded-lg shadow-md border border-gray-200 overflow-hidden hover:shadow-lg transition-shadow">
      <div className="p-6">
        <div className="flex justify-between items-start mb-3">
          <h3 className="text-xl font-bold text-gray-900">{event.title}</h3>
          <span className="px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
            {event._count.registrations}/{event.maxSeats}
          </span>
        </div>

        <p className="text-gray-600 text-sm mb-4">{event.description}</p>

        <div className="space-y-2 mb-4">
          <div className="flex items-center text-sm text-gray-500">
            <span className="ml-2">📅</span>
            {formatDate(event.startAt)}
          </div>

          <div className="flex items-center text-sm text-gray-500">
            <span className="ml-2">📍</span>
            {event.location}
          </div>

          <div className="flex items-center text-sm text-gray-500">
            <span className="ml-2">👨‍💼</span>
            מנהל האירוע: {event.manager.name}
          </div>
        </div>

        {message && (
          <div
            className={`mb-4 p-2 rounded text-sm ${
              message.includes("שגיאה")
                ? "bg-red-100 text-red-700"
                : "bg-green-100 text-green-700"
            }`}
          >
            {message}
          </div>
        )}

        <div className="mt-6">
          {canRegister ? (
            <button
              onClick={handleRegister}
              disabled={isRegistering}
              className="w-full py-2 px-4 rounded-lg font-medium transition bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              {isRegistering ? "מרשם..." : "הירשם לאירוע"}
            </button>
          ) : (
            <button
              disabled
              className="w-full py-2 px-4 rounded-lg font-medium bg-gray-300 text-gray-500 cursor-not-allowed"
            >
              האירוע מלא
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default EventCard;
