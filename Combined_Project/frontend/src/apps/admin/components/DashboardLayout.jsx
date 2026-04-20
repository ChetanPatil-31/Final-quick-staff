import { useState } from 'react'
import { Link, useLocation, Outlet, useNavigate } from 'react-router-dom'
import './DashboardLayout.css'

const DashboardLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const location = useLocation()

  const menuItems = [
    { path: '/admin', label: 'Dashboard', icon: '📊' },
    { path: '/admin/workers', label: 'Workers', icon: '🧑‍🔧' },
    { path: '/admin/clients', label: 'Clients', icon: '👥' },
    { path: '/admin/bookings', label: 'Bookings', icon: '📅' },
    { path: '/admin/ratings-reviews', label: 'Ratings & Reviews', icon: '⭐' },
    { path: '/admin/analytics', label: 'Analytics', icon: '📈' },
    { path: '/admin/settings', label: 'Settings', icon: '⚙️' },
  ]

  const isActive = (path) => {
    if (path === '/admin') {
      return location.pathname === '/admin' || location.pathname === '/admin/'
    }
    return location.pathname.startsWith(path)
  }

  return (
    <div className={`dashboard-container ${sidebarOpen ? '' : 'sidebar-closed'}`}>
      <aside className={`sidebar ${sidebarOpen ? 'open' : 'closed'}`}>
        <div className="sidebar-header">
          <h2>Admin Panel</h2>
          <button
            className="toggle-btn"
            onClick={() => setSidebarOpen(!sidebarOpen)}
          >
            {sidebarOpen ? '◀' : '▶'}
          </button>
        </div>
        <nav className="sidebar-nav">
          {(menuItems || []).map((item) => (
            <Link
              key={item.path}
              to={item.path || '/'}
              className={`nav-item ${isActive(item.path) ? 'active' : ''}`}
            >
              <span className="nav-icon">{item.icon || '📄'}</span>
              {sidebarOpen && <span className="nav-label">{item.label || 'Menu'}</span>}
            </Link>
          ))}

        </nav>
      </aside>

      <main className="main-content">
        <header className="top-header">
          <h1>Admin Dashboard</h1>
          <div className="header-actions">
            <div className="relative group cursor-pointer inline-block">
              <span className="user-info flex items-center gap-2 px-4 py-2 bg-slate-100 rounded-full hover:bg-slate-200 transition-colors text-slate-700 font-medium text-sm">
                <span className="material-symbols-outlined text-lg">admin_panel_settings</span>
                System Admin
                <span className="material-symbols-outlined text-sm">arrow_drop_down</span>
              </span>
              <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-xl border border-slate-100 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
                <div className="py-2">
                  <a href="/" className="flex items-center gap-2 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 hover:text-primary transition-colors">
                    <span className="material-symbols-outlined text-base">exit_to_app</span>
                    Logout
                  </a>
                </div>
              </div>
            </div>
          </div>
        </header>
        <div className="content-area">
          <Outlet />
        </div>
      </main>
    </div>
  )
}

export default DashboardLayout

