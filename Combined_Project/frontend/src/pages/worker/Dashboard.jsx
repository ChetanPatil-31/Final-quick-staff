import React, { useEffect, useState } from 'react';
import { fetchWorkerStats, fetchWorkerMe, fetchWorkerJobs, fetchMyReviews } from '../../api/client';
import { Link, useLocation } from 'react-router-dom';
import staffDefaultAvatar from '../../assets/staff_default_avatar.png';

const WorkerDashboard = () => {
  const [stats, setStats] = useState({ total_earnings: 0, completed_jobs: 0, rating: 0 });
  const [user, setUser] = useState(null);
  const [schedule, setSchedule] = useState([]);
  const [history, setHistory] = useState([]);
  const [activeTab, setActiveTab] = useState('scheduled');
  const [error, setError] = useState(null);
  const location = useLocation();

  // Reviews Modal State
  const [isReviewsModalOpen, setIsReviewsModalOpen] = useState(false);
  const [reviews, setReviews] = useState([]);
  const [loadingReviews, setLoadingReviews] = useState(false);

  const handleOpenReviews = async () => {
    setIsReviewsModalOpen(true);
    setLoadingReviews(true);
    try {
      const data = await fetchMyReviews();
      setReviews(data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingReviews(false);
    }
  };

  useEffect(() => {
    const loadData = async () => {
      try {

        const token = localStorage.getItem('token');
        if (!token) {
          setError("No authentication token found. Please log in first.");
          return;
        }



        const [statsData, userData] = await Promise.all([
          fetchWorkerStats(),
          fetchWorkerMe(),
        ]);



        const activeJobs = await fetchWorkerJobs('active');
        const historyJobs = await fetchWorkerJobs('history');

        setStats(statsData);
        setUser(userData);
        setSchedule(activeJobs);
        setHistory(historyJobs);
      } catch (err) {
        console.error("Failed to load dashboard data", err);
        setError(`Failed to load dashboard data: ${err.message || 'Unknown error'}. Please make sure you are logged in and the server is running.`);
      }
    };
    loadData();
  }, []);

  if (error) return <div className="p-8 text-red-500">{error}</div>;
  if (!user) return <div className="p-8">Loading...</div>;

  const isActive = (path) => location.pathname === path;

  return (
    <div className="relative flex h-auto min-h-screen w-full group/design-root overflow-x-hidden font-display bg-background-light dark:bg-background-dark text-[#111618] dark:text-gray-200">
      <div className="flex min-h-screen w-full">
        <aside className="w-64 flex-col bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-700 hidden md:flex">
          <div className="flex items-center gap-3 p-6 border-b border-gray-200 dark:border-gray-700">
            <div className="size-8 text-primary">
              <svg fill="none" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
                <path clipRule="evenodd" d="M24 4H42V17.3333V30.6667H24V44H6V30.6667V17.3333H24V4Z" fill="currentColor" fillRule="evenodd"></path>
              </svg>
            </div>
            <h2 className="text-[#111618] dark:text-gray-100 text-lg font-bold leading-tight tracking-[-0.015em] whitespace-nowrap">Quick Staff</h2>
          </div>
          <nav className="flex-1 p-4 space-y-2">
            <Link
              className={`flex items-center gap-3 px-4 py-2.5 rounded-lg ${isActive('/worker/dashboard') ? 'bg-primary/10 text-primary dark:bg-primary/20' : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'}`}
              to="/worker/dashboard"
            >
              <span className="material-symbols-outlined">dashboard</span>
              <span className="text-sm font-semibold">Dashboard</span>
            </Link>
            <Link
              className={`flex items-center gap-3 px-4 py-2.5 rounded-lg ${isActive('/worker/jobs') ? 'bg-primary/10 text-primary dark:bg-primary/20' : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'}`}
              to="/worker/jobs"
            >
              <span className="material-symbols-outlined">work</span>
              <span className="text-sm font-medium">My Jobs</span>
            </Link>

            <Link
              className={`flex items-center gap-3 px-4 py-2.5 rounded-lg ${isActive('/worker/saved-clients') ? 'bg-primary/10 text-primary dark:bg-primary/20' : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'}`}
              to="/worker/saved-clients"
            >
              <span className="material-symbols-outlined">bookmark</span>
              <span className="text-sm font-medium">Saved Clients</span>
            </Link>
            <Link
              className={`flex items-center gap-3 px-4 py-2.5 rounded-lg ${isActive('/worker/profile') ? 'bg-primary/10 text-primary dark:bg-primary/20' : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'}`}
              to="/worker/profile"
            >
              <span className="material-symbols-outlined">person</span>
              <span className="text-sm font-medium">Profile</span>
            </Link>
          </nav>
          <div className="p-4 border-t border-gray-200 dark:border-gray-700">
            <Link className="flex items-center gap-3 w-full p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800" to="/worker/profile">
              <div
                className="bg-center bg-no-repeat aspect-square bg-cover rounded-full size-10"
                style={{ backgroundImage: `url("${user.profile_image || staffDefaultAvatar}")` }}
              ></div>
              <div className="flex-1 text-left">
                <p className="text-sm font-semibold text-[#111618] dark:text-gray-100">{user.name}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">View Profile</p>
              </div>
            </Link>
          </div>
        </aside>

        <div className="flex-1 flex flex-col">
          <header className="md:hidden flex items-center justify-between whitespace-nowrap border-b border-solid border-gray-200 dark:border-gray-700 px-4 sm:px-6 py-3 bg-white dark:bg-background-dark sticky top-0 z-10">
            <div className="flex items-center gap-4 text-[#111618] dark:text-gray-100">
              <div className="size-6 text-primary">
                <svg fill="none" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
                  <path clipRule="evenodd" d="M24 4H42V17.3333V30.6667H24V44H6V30.6667V17.3333H24V4Z" fill="currentColor" fillRule="evenodd"></path>
                </svg>
              </div>
              <h2 className="text-[#111618] dark:text-gray-100 text-lg font-bold leading-tight tracking-[-0.015em]">Quick Staff</h2>
            </div>
            <button className="p-2">
              <span className="material-symbols-outlined">menu</span>
            </button>
          </header>

          <main className="flex-1 px-4 sm:px-6 lg:px-10 py-8 bg-background-light dark:bg-background-dark">
            <div className="mx-auto max-w-7xl">
              <div className="flex flex-wrap justify-between items-center gap-4 mb-8">
                <p className="text-[#111618] dark:text-white text-4xl font-black leading-tight tracking-[-0.033em] min-w-72">
                  Welcome back, {user.name.split(' ')[0]}!
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                <div 
                  onClick={handleOpenReviews} 
                  className="flex flex-col gap-2 rounded-xl p-6 bg-white dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700 hover:shadow-md transition-all duration-200"
                >
                  <div className="flex justify-between items-start">
                    <p className="text-[#111618] dark:text-gray-300 text-base font-medium leading-normal">Total Reviews</p>
                    <span className="material-symbols-outlined text-gray-400">chevron_right</span>
                  </div>
                  <p className="text-[#111618] dark:text-white tracking-light text-3xl font-bold leading-tight">
                    {stats.total_reviews || 0}
                  </p>
                  <p className="text-positive text-sm font-medium leading-normal flex items-center gap-1 group w-fit">
                    <span className="material-symbols-outlined text-base group-hover:scale-110 transition-transform">thumb_up</span>
                    <span className="group-hover:underline">Positive feedback</span>
                  </p>
                </div>
                <div className="flex flex-col gap-2 rounded-xl p-6 bg-white dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700">
                  <p className="text-[#111618] dark:text-gray-300 text-base font-medium leading-normal">Jobs Completed</p>
                  <p className="text-[#111618] dark:text-white tracking-light text-3xl font-bold leading-tight">{stats.completed_jobs}</p>
                </div>
                <div className="flex flex-col gap-2 rounded-xl p-6 bg-white dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700">
                  <p className="text-[#111618] dark:text-gray-300 text-base font-medium leading-normal">Average Rating</p>
                  <p className="text-[#111618] dark:text-white tracking-light text-3xl font-bold leading-tight flex items-center gap-1.5">
                    {Number(stats.rating || 0).toFixed(1)} <span className="material-symbols-outlined !text-3xl text-yellow-500" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-3 bg-white dark:bg-gray-800/50 rounded-xl border border-gray-200 dark:border-gray-700">
                  <div className="pb-3">
                    <div className="flex border-b border-gray-200 dark:border-gray-700 px-6 gap-8">
                      <button
                        onClick={() => setActiveTab('scheduled')}
                        className={`flex flex-col items-center justify-center border-b-[3px] pb-[13px] pt-4 ${activeTab === 'scheduled' ? 'border-b-primary text-primary' : 'border-b-transparent text-gray-500 dark:text-gray-400 hover:text-primary dark:hover:text-primary'}`}
                      >
                        <p className="text-sm font-bold leading-normal tracking-[0.015em]">Scheduled Jobs</p>
                      </button>
                      <button
                        onClick={() => setActiveTab('history')}
                        className={`flex flex-col items-center justify-center border-b-[3px] pb-[13px] pt-4 ${activeTab === 'history' ? 'border-b-primary text-primary' : 'border-b-transparent text-gray-500 dark:text-gray-400 hover:text-primary dark:hover:text-primary'}`}
                      >
                        <p className="text-sm font-bold leading-normal tracking-[0.015em]">Job History</p>
                      </button>
                    </div>
                  </div>
                  <div className="flex flex-col divide-y divide-gray-200 dark:divide-gray-700">
                    {(activeTab === 'scheduled' ? schedule : history).map((job) => (
                      <div key={job.id} className="flex items-center gap-4 bg-transparent px-6 min-h-[72px] py-4 justify-between hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors duration-150">
                        <div className="flex items-center gap-4">
                          <div className="text-[#111618] dark:text-gray-300 flex items-center justify-center rounded-lg bg-gray-100 dark:bg-gray-700 shrink-0 size-12">
                            <span className="material-symbols-outlined">
                              {job.service_name?.toLowerCase().includes('clean') ? 'cleaning_services' :
                                job.service_name?.toLowerCase().includes('driver') ? 'local_shipping' :
                                  job.service_name?.toLowerCase().includes('cook') ? 'restaurant' : 'calendar_month'}
                            </span>
                          </div>
                          <div className="flex flex-col justify-center">
                            <p className="text-[#111618] dark:text-white text-base font-medium leading-normal line-clamp-1">
                              {job.service_name} for {job.client_name}
                            </p>
                            <p className="text-gray-500 dark:text-gray-400 text-sm font-normal leading-normal line-clamp-2">
                              {new Date(job.booking_date).toLocaleString()}
                            </p>
                          </div>
                        </div>
                        <div className="shrink-0">
                          <Link
                            to={`/worker/jobs?status=${job.status}`}
                            className="flex min-w-[84px] max-w-[480px] cursor-pointer items-center justify-center overflow-hidden rounded-lg h-9 px-4 bg-gray-100 dark:bg-gray-700 text-[#111618] dark:text-gray-200 text-sm font-medium leading-normal w-fit hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors duration-150"
                          >
                            <span className="truncate">View Details</span>
                          </Link>
                        </div>
                      </div>
                    ))}
                    {(activeTab === 'scheduled' ? schedule : history).length === 0 && (
                      <div className="p-8 text-center text-gray-500">No jobs found.</div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </main>
        </div>
      </div>

      {/* Reviews Modal */}
      {isReviewsModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 transition-opacity">
          <div className="bg-white dark:bg-gray-900 rounded-xl shadow-2xl w-full max-w-lg max-h-[80vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-800 flex justify-between items-center bg-gray-50/50 dark:bg-gray-800/50">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <span className="material-symbols-outlined text-yellow-500">star</span>
                Your Reviews
              </h3>
              <button 
                onClick={() => setIsReviewsModalOpen(false)} 
                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 p-1"
              >
                <span className="material-symbols-outlined block">close</span>
              </button>
            </div>
            
            <div className="p-6 overflow-y-auto w-full flex-1 custom-scrollbar">
              {loadingReviews ? (
                <div className="flex flex-col items-center justify-center py-12 text-gray-500">
                  <span className="material-symbols-outlined animate-spin text-4xl mb-3 text-primary">autorenew</span>
                  <p>Loading your feedback...</p>
                </div>
              ) : reviews.length === 0 ? (
                <div className="text-center py-10 text-gray-500">
                  <div className="w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
                    <span className="material-symbols-outlined text-3xl opacity-50">reviews</span>
                  </div>
                  <h4 className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-1">No Reviews Yet</h4>
                  <p className="text-sm px-4">Complete more jobs to receive feedback from clients. Your reviews will appear here.</p>
                </div>
              ) : (
                <div className="flex flex-col gap-4">
                  {reviews.map((r, i) => (
                    <div key={i} className="p-5 rounded-xl bg-gray-50 dark:bg-gray-800/80 border border-gray-100 dark:border-gray-700 hover:border-gray-200 dark:hover:border-gray-600 transition-colors">
                      <div className="flex items-center gap-3 mb-3">
                        <div 
                           className="size-10 rounded-full bg-cover bg-center shrink-0 border border-gray-200 dark:border-gray-700"
                           style={{ backgroundImage: `url(${r.reviewer_avatar || staffDefaultAvatar})` }}
                           aria-label={r.reviewer_name}
                        />
                        <div className="flex flex-col min-w-0">
                          <span className="font-semibold text-gray-800 dark:text-gray-200 text-sm truncate">{r.reviewer_name || 'A Client'}</span>
                          <span className="text-xs text-gray-500 dark:text-gray-400">{new Date(r.created_at).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}</span>
                        </div>
                        <div className="flex text-yellow-400 ml-auto shrink-0 bg-white dark:bg-gray-900 rounded-lg px-2 py-1 shadow-sm border border-gray-100 dark:border-gray-800">
                          {Array.from({ length: 5 }).map((_, j) => (
                            <span key={j} className="material-symbols-outlined text-sm" style={{ fontVariationSettings: j < r.rating ? "'FILL' 1" : "'FILL' 0" }}>star</span>
                          ))}
                        </div>
                      </div>
                      <p className="text-gray-700 dark:text-gray-300 text-sm italic leading-relaxed">"{r.comment}"</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
            {reviews.length > 0 && !loadingReviews && (
               <div className="px-6 py-4 border-t border-gray-200 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-800/50 text-center">
                 <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">Showing {reviews.length} total review{reviews.length !== 1 ? 's' : ''}</p>
               </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default WorkerDashboard;
