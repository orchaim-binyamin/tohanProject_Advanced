// ======================= Frontend: EventCard.tsx =======================
// ????????? ?????? ????? ????? ???? ?? ?????? ?????
import React, { useState, type JSX } from "react";

const API_BASE = "http://localhost:3030/api";

// ????? ?????? ?? ?????
interface Event {
  id: number;
  title: string;
  description: string;
  date: string;
  location: string;
  maxParticipants: number;
  currentParticipants: number;
  status: "ACTIVE" | "CANCELLED" | "COMPLETED";
  category: string;
  imageUrl?: string;
  organizerId: number;
  organizer: {
    name: string;
    email: string;
  };
}

interface EventCardProps {
  event: Event;
  onRegister: () => void; // ??????? ?????? ?????? ???? ?????
}

function EventCard({ event, onRegister }: EventCardProps): JSX.Element {
  const [isRegistering, setIsRegistering] = useState<boolean>(false);
  const [message, setMessage] = useState<string>("");

  // ????? ?????? ?????? ???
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

  // ????? ??? ??????
  const getStatusColor = (status: string) => {
    switch (status) {
      case "ACTIVE":
        return "bg-green-100 text-green-800";
      case "COMPLETED":
        return "bg-gray-100 text-gray-800";
      case "CANCELLED":
        return "bg-red-100 text-red-800";
      default:
        return "bg-blue-100 text-blue-800";
    }
  };

  // ????? ?????? ??????
  const translateStatus = (status: string) => {
    switch (status) {
      case "ACTIVE":
        return "????";
      case "COMPLETED":
        return "?????";
      case "CANCELLED":
        return "????";
      default:
        return status;
    }
  };

  // ??????? ??????? ??????
  async function handleRegister() {
    if (isRegistering) return;

    try {
      setIsRegistering(true);
      setMessage("");
      
      const token = localStorage.getItem("token");
      if (!token) {
        setMessage(" ?? ?????? ??? ?????? ??????");
        return;
      }

      const response = await fetch(${API_BASE}/events//register, {
        method: "POST",
        headers: {
          Authorization: Bearer ,
          "Content-Type": "application/json",
        },
      });

      const data = await response.json();

      if (response.ok) {
        setMessage(" ????? ?????? ??????!");
        onRegister(); // ????? ??????
      } else {
        setMessage( );
      }
    } catch (err: any) {
      setMessage( ????? ???: );
    } finally {
      setIsRegistering(false);
    }
  }

  // ????? ?? ?????? ???
  const isFull = event.currentParticipants >= event.maxParticipants;
  const canRegister = event.status === "ACTIVE" && !isFull;

  return (
    <div className="bg-white rounded-lg shadow-md border border-gray-200 overflow-hidden hover:shadow-lg transition-shadow">
      {/* ????? (?? ?????) */}
      {event.imageUrl && (
        <img
          src={event.imageUrl}
          alt={event.title}
          className="w-full h-48 object-cover"
        />
      )}

      <div className="p-6">
        {/* ????? ????? ????? */}
        <div className="flex justify-between items-start mb-3">
          <h3 className="text-xl font-bold text-gray-900 line-clamp-2">
            {event.title}
          </h3>
          <span className={px-2 py-1 rounded-full text-xs font-medium }>
            {translateStatus(event.status)}
          </span>
        </div>

        {/* ????? */}
        <p className="text-gray-600 text-sm mb-4 line-clamp-3">
          {event.description}
        </p>

        {/* ???? ?????? */}
        <div className="space-y-2 mb-4">
          <div className="flex items-center text-sm text-gray-500">
            <svg className="w-4 h-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            {formatDate(event.date)}
          </div>

          <div className="flex items-center text-sm text-gray-500">
            <svg className="w-4 h-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            {event.location}
          </div>

          <div className="flex items-center text-sm text-gray-500">
            <svg className="w-4 h-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
            {event.currentParticipants} / {event.maxParticipants} ????f??
          </div>

          <div className="flex items-center text-sm text-gray-500">
            <svg className="w-4 h-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
            </svg>
            {event.category}
          </div>

          <div className="flex items-center text-sm text-gray-500">
            <svg className="w-4 h-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
            ?????? ?? ???: {event.organizer.name}
          </div>
        </div>

        {/* ?????? */}
        {message && (
          <div className={mb-4 p-2 rounded text-sm }>
            {message}
          </div>
        )}

        {/* ????? ????? */}
        <div className="mt-6">
          {canRegister ? (
            <button
              onClick={handleRegister}
              disabled={isRegistering}
              className={w-full py-2 px-4 rounded-lg font-medium transition }
            >
              {isRegistering ? "?????..." : "????? ??????"}
            </button>
          ) : isFull ? (
            <button
              disabled
              className="w-full py-2 px-4 rounded-lg font-medium bg-gray-300 text-gray-500 cursor-not-allowed"
            >
              ?????? ???
            </button>
          ) : event.status === "COMPLETED" ? (
            <button
              disabled
              className="w-full py-2 px-4 rounded-lg font-medium bg-gray-300 text-gray-500 cursor-not-allowed"
            >
              ?????? ??????
            </button>
          ) : (
            <button
              disabled
              className="w-full py-2 px-4 rounded-lg font-medium bg-red-300 text-red-700 cursor-not-allowed"
            >
              ?????? ????
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default EventCard;
