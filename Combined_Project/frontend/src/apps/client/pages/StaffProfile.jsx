import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import defaultClientAvatar from "../../../assets/client_default_avatar.png";
import defaultWorkerAvatar from "../../../assets/worker_default_avatar.png";

import { getProfessionalAvatar } from "../../../utils/avatarHelper";
import ProfessionalAvatar from "../../../components/ProfessionalAvatar";

const StaffProfile = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [worker, setWorker] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [saving, setSaving] = useState(false);

  // Add Toast helper (assuming it's available or we use alert for now, sticking to alert as per existing code but improved)
  // Actually, I should use the toast context if available, but I'll stick to alert for simplicity unless context is easy.
  // The user requested toasts earlier for MyBookings. I'll stick to window.alert/confirm for now as per previous pattern here, but fix the auth.

  useEffect(() => {
    const fetchWorkerDetails = async () => {
      try {
        const token = localStorage.getItem('token') || localStorage.getItem('qs_token');
        const response = await fetch(`/api/workers/${id}`, {
          headers: {
            "Content-Type": "application/json",
            ...(token && { "Authorization": `Bearer ${token}` })
          }
        });

        if (!response.ok) throw new Error("Worker not found");
        const data = await response.json();
        setWorker(data);
      } catch (err) {
        console.error("Error fetching worker details:", err);
        setError("Failed to load worker details.");
      } finally {
        setLoading(false);
      }
    };

    fetchWorkerDetails();
  }, [id]);

  const handleAddToSaved = async () => {
    if (!worker) return;
    const token = localStorage.getItem('token') || localStorage.getItem('qs_token');

    if (!token) {
      alert("Please login to save workers.");
      return;
    }

    if (!confirm("Save this worker to your list?")) return;

    setSaving(true);
    try {
      const response = await fetch(`/api/saved-workers`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ worker_id: worker.id })
      });

      if (response.ok) {
        alert("Worker saved successfully!");
      } else if (response.status === 409) {
        alert("Worker is already in your saved list.");
      } else {
        throw new Error("Failed to save");
      }
    } catch (e) {
      console.error(e);
      alert("Failed to save worker. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const nextMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1));
  };

  const prevMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1));
  };

  // Day-name lookup matching the backend's availability object keys
  const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  const toLocalDateStr = (d) => {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  };

  const isDateBooked = (date) => {
    if (!worker.booked_dates || !worker.booked_dates.length) return false;
    const localStr = toLocalDateStr(date);
    return worker.booked_dates.some(d => {
      // d may be a full ISO string or a date string
      const normalized = typeof d === 'string' ? d.slice(0, 10) : toLocalDateStr(new Date(d));
      return normalized === localStr;
    });
  };

  const isDateAvailable = (date) => {
    if (!worker.availability || typeof worker.availability !== 'object') return false;
    const dayName = DAY_NAMES[date.getDay()];
    const entry = worker.availability[dayName];
    // entry can be { start, end } (truthy = available) or undefined/null
    return !!(entry && (entry.start || entry.end));
  };

  const isPastDate = (date) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return date < today;
  };

  const isToday = (date) => {
    const today = new Date();
    return toLocalDateStr(date) === toLocalDateStr(today);
  };

  if (loading) {
    return (
      <main className="flex-1 overflow-y-auto p-6 md:p-8 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
          <p className="text-gray-500 font-medium">Loading profile...</p>
        </div>
      </main>
    );
  }

  if (error || !worker) {
    return (
      <main className="flex-1 overflow-y-auto p-6 md:p-8 flex items-center justify-center">
        <div className="text-center space-y-4 max-w-md">
          <div className="flex justify-center">
            <span className="material-symbols-outlined text-6xl text-gray-300">person_off</span>
          </div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">Profile Not Found</h2>
          <p className="text-gray-500">{error || "We couldn't find the staff profile you're looking for."}</p>
          <button
            onClick={() => navigate("/client/browse-staff")}
            className="px-6 py-2 bg-primary text-white font-bold rounded-lg hover:bg-primary/90 transition-colors"
          >
            Browse Staff
          </button>
        </div>
      </main>
    );
  }

  // Calendar Logic
  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();
  const firstDayOfMonth = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const days = [];

  // Empty slots before 1st of month
  for (let i = 0; i < firstDayOfMonth; i++) {
    days.push(null);
  }
  // Days of month
  for (let i = 1; i <= daysInMonth; i++) {
    days.push(new Date(year, month, i));
  }

  return (
    <main className="flex-1 overflow-y-auto p-6 md:p-8">
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-white dark:bg-gray-900/50 p-6 rounded-xl border border-gray-200 dark:border-gray-800">
            <div className="flex flex-col sm:flex-row items-start gap-6">
              <ProfessionalAvatar 
                name={worker.name}
                role={worker.role}
                imageUrl={worker.image_url}
                size="lg"
                className="flex-shrink-0"
              />
              <div className="flex-grow space-y-3">
                <div className="flex flex-col sm:flex-row justify-between sm:items-center">
                  <div>
                    <h2 className="text-3xl font-bold text-gray-900 dark:text-white">{worker.name}</h2>
                    <p className="text-lg text-primary font-medium">{worker.role}</p>
                  </div>
                  <div className="flex items-center gap-1 text-yellow-500 mt-2 sm:mt-0">
                    <span className="material-symbols-outlined !text-xl" style={{ fontVariationSettings: "'FILL' 1" }}>
                      star
                    </span>
                    <span className="text-lg font-bold text-gray-700 dark:text-gray-200">{parseFloat(worker.rating || 0).toFixed(1)}</span>
                    <span className="text-sm text-gray-500 dark:text-gray-400">({worker.rating_count || 0} reviews)</span>
                  </div>
                </div>
                <p className="text-gray-600 dark:text-gray-300">
                  {worker.description || "No description available for this worker."}
                </p>
                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => navigate(`/client/book/step-1?workerId=${worker.id}`)}
                    className="flex items-center justify-center gap-2 px-6 py-3 bg-primary text-white font-bold rounded-lg hover:bg-primary/90 transition-colors"
                  >
                    <span className="material-symbols-outlined">calendar_add_on</span>
                    <span>Book Now</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleAddToSaved}
                    disabled={saving}
                    className="flex items-center justify-center gap-2 px-6 py-3 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-200 font-bold rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors disabled:opacity-50"
                  >
                    <span className="material-symbols-outlined">bookmark_add</span>
                    <span>{saving ? "Saving..." : "Add to Saved"}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          <Section title="About Me">
            {worker.about || worker.description || "No detailed information available."}
          </Section>

          <Section title="Experience & Skills">
            <div className="flex flex-wrap gap-3">
              {worker.skills && Array.isArray(worker.skills) && worker.skills.length > 0 ? (
                worker.skills.map((skill, index) => (
                  <span key={index} className="bg-primary/10 text-primary text-sm font-medium px-3 py-1.5 rounded-full">
                    {skill.skill_name || skill}
                  </span>
                ))
              ) : (
                <span className="text-gray-500">No specific skills listed.</span>
              )}
            </div>
          </Section>



          <Section title={`Client Reviews (${worker.reviews?.length || 0})`}>
            <div className="space-y-6">
              {worker.reviews && Array.isArray(worker.reviews) && worker.reviews.length > 0 ? (
                worker.reviews.map((r, index) => (
                  <div key={index}>
                    <div className="flex items-start gap-4">
                      <img alt={r.client_name || "Client"} className="size-10 rounded-full object-cover" src={r.client_image || defaultClientAvatar} />
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-semibold text-gray-800 dark:text-gray-100">{r.client_name || "Anonymous"}</p>
                            <p className="text-sm text-gray-500 dark:text-gray-400">{r.created_at ? new Date(r.created_at).toLocaleDateString() : "Recent"}</p>
                          </div>
                          <div className="flex items-center gap-1 text-yellow-500">
                            {Array.from({ length: 5 }).map((_, i) => (
                              <span
                                key={i}
                                className={`material-symbols-outlined !text-base ${i < r.rating ? "" : "text-gray-300"}`}
                                style={{ fontVariationSettings: "'FILL' 1" }}
                              >
                                star
                              </span>
                            ))}
                          </div>
                        </div>
                        <p className="mt-2 text-gray-600 dark:text-gray-300">{r.comment}</p>
                      </div>
                    </div>
                    {index < worker.reviews.length - 1 && <div className="border-t border-gray-200 dark:border-gray-700 mt-6"></div>}
                  </div>
                ))
              ) : (
                <p className="text-gray-500">No reviews yet.</p>
              )}
            </div>
            {worker.reviews && worker.reviews.length > 0 && (
              <div className="mt-6 text-center">
                <button className="font-semibold text-primary hover:underline">Show More Reviews</button>
              </div>
            )}
          </Section>
        </div>

        <div className="space-y-8">

          <Section title="Availability Calendar">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <button onClick={prevMonth} className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800">
                  <span className="material-symbols-outlined">chevron_left</span>
                </button>
                <p className="font-semibold">{currentMonth.toLocaleString('default', { month: 'long', year: 'numeric' })}</p>
                <button onClick={nextMonth} className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800">
                  <span className="material-symbols-outlined">chevron_right</span>
                </button>
              </div>
              <div className="grid grid-cols-7 text-center text-sm text-gray-500 dark:text-gray-400">
                <div className="font-medium">Su</div>
                <div className="font-medium">Mo</div>
                <div className="font-medium">Tu</div>
                <div className="font-medium">We</div>
                <div className="font-medium">Th</div>
                <div className="font-medium">Fr</div>
                <div className="font-medium">Sa</div>
              </div>
              <div className="grid grid-cols-7 gap-1 text-center text-sm">
                {days.map((date, i) => {
                  if (!date) return <div key={i}></div>;

                  const booked   = isDateBooked(date);
                  const past     = isPastDate(date);
                  const today    = isToday(date);
                  const avail    = !booked && !past && isDateAvailable(date);

                  let cls = "py-1 flex items-center justify-center rounded-full size-8 mx-auto relative select-none";
                  let title = "Not Available";
                  let onClick;

                  if (booked) {
                    cls += " bg-red-100 text-red-600 font-semibold cursor-not-allowed";
                    title = "Already Booked";
                  } else if (avail) {
                    cls += " bg-primary/10 text-primary font-bold cursor-pointer hover:bg-primary hover:text-white transition-colors";
                    title = "Available — click to book";
                    onClick = () => {
                      const iso = toLocalDateStr(date);
                      navigate(`/client/book/step-1?workerId=${worker.id}&date=${iso}`);
                    };
                  } else if (past) {
                    cls += " text-gray-300 dark:text-gray-700";
                    title = "Past Date";
                  } else {
                    cls += " text-gray-400 dark:text-gray-500";
                    title = "Not Available";
                  }

                  if (today) cls += " ring-2 ring-primary ring-offset-1";

                  return (
                    <div
                      key={i}
                      className={cls}
                      title={title}
                      onClick={onClick}
                    >
                      {date.getDate()}
                      {booked && (
                        <div className="absolute bottom-0.5 left-1/2 -translate-x-1/2 size-1 bg-red-500 rounded-full" />
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Legend */}
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mt-4">
                <div className="flex items-center gap-1.5">
                  <div className="size-3 rounded-full bg-primary/20"></div>
                  <span className="text-xs text-gray-600 dark:text-gray-400">Available</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="size-3 rounded-full bg-red-100 border border-red-300"></div>
                  <span className="text-xs text-gray-600 dark:text-gray-400">Booked</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="size-3 rounded-full ring-2 ring-primary bg-white"></div>
                  <span className="text-xs text-gray-600 dark:text-gray-400">Today</span>
                </div>
              </div>

              {/* Helper text */}
              <p className="text-xs text-gray-400 dark:text-gray-500 mt-2 text-center">
                Click an available date to start booking
              </p>
            </div>
          </Section>
        </div>
      </div>
    </main>
  );
};

const Section = ({ title, children }) => (
  <div className="bg-white dark:bg-gray-900/50 p-6 rounded-xl border border-gray-200 dark:border-gray-800">
    <h3 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">{title}</h3>
    {children}
  </div>
);

export default StaffProfile;