import React, { useEffect, useState, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import defaultWorkerAvatar from "../../../assets/worker_default_avatar.png";

/** Parse "April 30, 2026 at 04:00 PM" → Date object */
const parseFormattedDate = (formattedDate) => {
  if (!formattedDate) return null;
  try {
    // "April 30, 2026 at 04:00 PM" → "April 30, 2026 04:00 PM"
    const cleaned = formattedDate.replace(" at ", " ");
    return new Date(cleaned);
  } catch {
    return null;
  }
};

/** Format date to iCal UTC format: YYYYMMDDTHHMMSSZ */
const toICalDate = (date) =>
  date.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";

/** Generate Google Calendar URL */
const buildGoogleCalendarUrl = ({ title, start, end, location, description }) => {
  const fmt = (d) => d.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: title,
    dates: `${fmt(start)}/${fmt(end)}`,
    location,
    details: description,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
};

/** Generate .ics file content */
const buildICSContent = ({ title, start, end, location, description, uid }) =>
  [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//QuickStaff//QuickStaff Booking//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${uid}`,
    `DTSTAMP:${toICalDate(new Date())}`,
    `DTSTART:${toICalDate(start)}`,
    `DTEND:${toICalDate(end)}`,
    `SUMMARY:${title}`,
    `DESCRIPTION:${description}`,
    `LOCATION:${location}`,
    "STATUS:CONFIRMED",
    "SEQUENCE:0",
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");

/** Trigger .ics file download */
const downloadICS = (content, filename) => {
  const blob = new Blob([content], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

const BookConfirm = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const {
    worker,
    serviceLocation,
    total,
    formattedDate,
    bookingReference,
  } = location.state || {};

  const [showCalendarMenu, setShowCalendarMenu] = useState(false);
  const calendarMenuRef = useRef(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (
        calendarMenuRef.current &&
        !calendarMenuRef.current.contains(e.target)
      ) {
        setShowCalendarMenu(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Ensure we have data, otherwise redirect
  useEffect(() => {
    if (!worker || !total) {
      navigate("/client/browse-staff");
    }
  }, [worker, total, navigate]);

  if (!worker) return null;

  // Build calendar event data
  const startDate = parseFormattedDate(formattedDate) || new Date();
  const endDate = new Date(startDate.getTime() + 2 * 60 * 60 * 1000); // +2 hours
  const eventTitle = `QuickStaff: ${worker.name} (${worker.role})`;
  const eventDescription = `Booking ID: ${bookingReference}\\nWorker: ${worker.name}\\nRole: ${worker.role}\\nTotal: $${total}`;
  const uid = `quickstaff-booking-${bookingReference}@quickstaff.app`;

  const handleGoogleCalendar = () => {
    const url = buildGoogleCalendarUrl({
      title: eventTitle,
      start: startDate,
      end: endDate,
      location: serviceLocation || "",
      description: eventDescription.replace(/\\n/g, "\n"),
    });
    window.open(url, "_blank", "noopener,noreferrer");
    setShowCalendarMenu(false);
  };

  const handleDownloadICS = () => {
    const content = buildICSContent({
      title: eventTitle,
      start: startDate,
      end: endDate,
      location: serviceLocation || "",
      description: eventDescription,
      uid,
    });
    downloadICS(content, `quickstaff-booking-${bookingReference}.ics`);
    setShowCalendarMenu(false);
  };

  return (
    <main className="flex-1 overflow-y-auto p-6 md:p-8">
      <div className="max-w-3xl mx-auto">
        <div className="bg-white dark:bg-gray-900/50 p-8 rounded-xl border border-gray-200 dark:border-gray-800 text-center">
          {/* Success Icon */}
          <div className="flex justify-center mb-4">
            <div className="flex items-center justify-center size-20 bg-green-100 dark:bg-green-900/50 rounded-full">
              <span className="material-symbols-outlined text-5xl text-green-500 dark:text-green-400">
                task_alt
              </span>
            </div>
          </div>

          <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Booking Confirmed!
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            Your service has been successfully booked. The worker has been notified.
          </p>

          <div className="inline-flex items-center gap-2 bg-gray-100 dark:bg-gray-800/50 px-3 py-1.5 rounded-full text-sm mb-8">
            <span className="font-medium text-gray-700 dark:text-gray-300">
              Booking ID:
            </span>
            <span className="font-mono text-gray-900 dark:text-white">
              {bookingReference}
            </span>
          </div>

          {/* Booking Details Card */}
          <div className="bg-gray-50 dark:bg-gray-800/50 p-6 rounded-lg text-left space-y-6">
            <div className="flex items-center gap-4">
              <img
                alt={worker.name}
                className="size-16 rounded-full object-cover border-2 border-white dark:border-gray-800"
                src={worker.image_url || defaultWorkerAvatar}
                onError={(e) => {
                  e.target.src = defaultWorkerAvatar;
                }}
              />
              <div className="flex-grow">
                <h4 className="font-bold text-lg text-gray-900 dark:text-white">
                  {worker.name}
                </h4>
                <p className="text-primary font-medium">{worker.role}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4 border-t border-gray-200 dark:border-gray-700">
              <div>
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
                  Date &amp; Time
                </p>
                <p className="font-semibold text-gray-800 dark:text-gray-200">
                  {formattedDate}
                </p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
                  Location
                </p>
                <p className="font-semibold text-gray-800 dark:text-gray-200">
                  {serviceLocation}
                </p>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* View My Bookings */}
            <button
              onClick={() => navigate("/client/bookings")}
              className="flex items-center justify-center gap-2 px-4 py-3 bg-primary text-white font-bold rounded-lg hover:bg-primary/90 transition-colors w-full"
            >
              <span className="material-symbols-outlined">list_alt</span>
              <span>View My Bookings</span>
            </button>

            {/* Add to Calendar — dropdown */}
            <div className="relative" ref={calendarMenuRef}>
              <button
                onClick={() => setShowCalendarMenu((v) => !v)}
                className="flex items-center justify-center gap-2 px-4 py-3 bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 font-bold rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors w-full"
              >
                <span className="material-symbols-outlined">event</span>
                <span>Add to Calendar</span>
                <span className="material-symbols-outlined text-base ml-auto">
                  {showCalendarMenu ? "expand_less" : "expand_more"}
                </span>
              </button>

              {showCalendarMenu && (
                <div className="absolute bottom-full mb-2 left-0 right-0 bg-white dark:bg-gray-800 rounded-xl shadow-xl border border-gray-200 dark:border-gray-700 overflow-hidden z-50 text-left">
                  {/* Google Calendar */}
                  <button
                    onClick={handleGoogleCalendar}
                    className="flex items-center gap-3 w-full px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                  >
                    <svg
                      className="w-5 h-5 flex-shrink-0"
                      viewBox="0 0 48 48"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path fill="#4285F4" d="M45.5 24.5c0-1.4-.1-2.8-.4-4H24v7.6h12.1c-.5 2.8-2.2 5.1-4.6 6.7v5.5h7.5c4.3-4 6.5-9.8 6.5-15.8z"/>
                      <path fill="#34A853" d="M24 46c6.5 0 12-2.2 16-5.8l-7.5-5.5c-2.2 1.5-5 2.4-8.5 2.4-6.5 0-12-4.4-14-10.3H2.1v5.7C6.1 41.3 14.5 46 24 46z"/>
                      <path fill="#FBBC05" d="M10 26.8c-.5-1.5-.8-3-.8-4.8s.3-3.3.8-4.8v-5.7H2.1C.8 14.5 0 19.1 0 24s.8 9.5 2.1 12.5L10 26.8z"/>
                      <path fill="#EA4335" d="M24 9.6c3.6 0 6.8 1.2 9.3 3.6l7-7C36 2.2 30.5 0 24 0 14.5 0 6.1 4.7 2.1 11.5l7.9 5.7C12 11 17.5 9.6 24 9.6z"/>
                    </svg>
                    <div>
                      <p className="text-sm font-semibold text-gray-900 dark:text-white">
                        Google Calendar
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        Opens in your browser
                      </p>
                    </div>
                    <span className="material-symbols-outlined text-gray-400 ml-auto text-base">
                      open_in_new
                    </span>
                  </button>

                  <div className="border-t border-gray-100 dark:border-gray-700" />

                  {/* Outlook Calendar */}
                  <button
                    onClick={handleDownloadICS}
                    className="flex items-center gap-3 w-full px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                  >
                    <svg
                      className="w-5 h-5 flex-shrink-0"
                      viewBox="0 0 48 48"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path fill="#0078D4" d="M6 6h36v36H6z"/>
                      <path fill="#fff" d="M18 16h12v4H18zm0 6h12v4H18zm0 6h12v4H18z"/>
                    </svg>
                    <div>
                      <p className="text-sm font-semibold text-gray-900 dark:text-white">
                        Outlook Calendar
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        Download .ics file
                      </p>
                    </div>
                    <span className="material-symbols-outlined text-gray-400 ml-auto text-base">
                      download
                    </span>
                  </button>

                  <div className="border-t border-gray-100 dark:border-gray-700" />

                  {/* Apple Calendar */}
                  <button
                    onClick={handleDownloadICS}
                    className="flex items-center gap-3 w-full px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                  >
                    <svg
                      className="w-5 h-5 flex-shrink-0"
                      viewBox="0 0 24 24"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.8-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z"
                        fill="#555"
                      />
                    </svg>
                    <div>
                      <p className="text-sm font-semibold text-gray-900 dark:text-white">
                        Apple Calendar
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        Download .ics file
                      </p>
                    </div>
                    <span className="material-symbols-outlined text-gray-400 ml-auto text-base">
                      download
                    </span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
};

export default BookConfirm;
