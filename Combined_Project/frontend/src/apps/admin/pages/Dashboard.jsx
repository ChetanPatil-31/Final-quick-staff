import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './Dashboard.css'

const Dashboard = () => {
  const navigate = useNavigate()
  const [stats, setStats] = useState([
    { label: 'Total Users', value: '0', change: '+0%', icon: '👥', color: '#3b82f6' },
    { label: 'Total Workers', value: '0', change: '+0%', icon: '🧑‍🔧', color: '#10b981' },
    { label: 'Total Clients', value: '0', change: '+0%', icon: '🛒', color: '#f59e0b' },
    { label: 'Total Bookings', value: '0', change: '+0%', icon: '📈', color: '#8b5cf6' },
  ])
  const [recentActivities, setRecentActivities] = useState([])

  // Modal States
  const [showAddUser, setShowAddUser] = useState(false)
  const [showNotification, setShowNotification] = useState(false)
  const [formParams, setFormParams] = useState({ name: '', email: '', phone: '', role: 'client' })
  const [notifyParams, setNotifyParams] = useState({ title: '', message: '', role: 'all' })
  const [isSubmitting, setIsSubmitting] = useState(false)
  useEffect(() => {
    // Fetch admin summary
    fetch('http://localhost:4000/admin/summary')
      .then(res => res.json())
      .then(data => {
        setStats([
          { label: 'Total Users', value: data.total_users, change: '+0%', icon: '👥', color: '#3b82f6' },
          { label: 'Total Workers', value: data.total_workers, change: '+0%', icon: '🧑‍🔧', color: '#10b981' },
          { label: 'Total Clients', value: data.total_clients, change: '+0%', icon: '🛒', color: '#f59e0b' },
          { label: 'Total Bookings', value: data.total_bookings, change: '+0%', icon: '📈', color: '#8b5cf6' },
        ])
      })
      .catch(err => console.error('Error fetching admin summary:', err))

    // Fetch recent activities (latest bookings + reviews)
    fetch('http://localhost:4000/bookings')
      .then(res => res.json())
      .then(bookings => {
        // Take latest 5 bookings as "recent activity"
        const activities = bookings.slice(-5).map(b => ({
          user: b.client_name || `Client #${b.client_id}`,
          action: `Booked ${b.service_name || b.worker_name || 'a custom service'}`,
          time: new Date(b.booking_date).toLocaleString('en-US', {
            month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
          }),
          initial: (b.client_name || 'C').charAt(0).toUpperCase()
        }))
        setRecentActivities(activities)
      })
      .catch(err => console.error('Error fetching bookings:', err))
  }, [])

  const handleAddUser = () => setShowAddUser(true)
  const handleViewReports = () => navigate('/admin/analytics')
  const handleManageSettings = () => navigate('/admin/settings')
  const handleSendNotification = () => setShowNotification(true)

  const submitAddUser = async (e) => {
    e.preventDefault()

    // Validation
    const phoneRegex = /^[0-9]{10}$/;
    if (formParams.phone && !phoneRegex.test(formParams.phone)) {
      alert("Phone number must be exactly 10 digits");
      return;
    }

    setIsSubmitting(true)
    try {
      const res = await fetch('http://localhost:4000/admin/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formParams)
      })
      if (!res.ok) {
        const error = await res.json()
        throw new Error(error.error || 'Failed to add user')
      }
      
      const newStat = { ...stats.find(s => s.label === 'Total Users') };
      if(newStat.value) newStat.value = parseInt(newStat.value) + 1;
      
      alert('User successfully added!')
      setShowAddUser(false)
      setFormParams({ name: '', email: '', phone: '', role: 'client' })
      // Optionally trigger re-fetch of stats
    } catch (err) {
      alert(err.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  const submitNotification = async (e) => {
    e.preventDefault()
    setIsSubmitting(true)
    try {
      // Simulate API call delay
      await new Promise(r => setTimeout(r, 800));
      alert(`Notification sent successfully to ${notifyParams.role} users!`)
      setShowNotification(false)
      setNotifyParams({ title: '', message: '', role: 'all' })
    } catch (err) {
      alert('Failed to send notification')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="dashboard-page">
      <div className="page-header">
        <h2>Dashboard Overview</h2>
        <p>Welcome back! Here's what's happening today.</p>
      </div>

      <div className="stats-grid">
        {stats.map((stat, index) => {
          const links = {
            'Total Workers': '/admin/workers',
            'Total Clients': '/admin/clients',
            'Total Bookings': '/admin/bookings'
          };
          const dest = links[stat.label];
          return (
            <div 
              key={index} 
              className={`stat-card ${dest ? 'clickable' : ''}`}
              onClick={() => dest && navigate(dest)}
              style={dest ? { cursor: 'pointer' } : {}}
            >
              <div className="stat-icon" style={{ background: `${stat.color}20`, color: stat.color }}>
                {stat.icon}
              </div>
              <div className="stat-content">
                <p className="stat-label">{stat.label}</p>
                <h3 className="stat-value">{stat.value}</h3>
              </div>
            </div>
          )
        })}
      </div>

      <div className="dashboard-grid">
        <div className="dashboard-card">
          <h3>Recent Activity</h3>
          <div className="activity-list">
            {recentActivities.length > 0 ? recentActivities.map((activity, index) => (
              <div key={index} className="activity-item">
                <div className="activity-avatar">
                  {activity.initial}
                </div>
                <div className="activity-content">
                  <p className="activity-text">
                    <strong>{activity.user}</strong> {activity.action}
                  </p>
                  <span className="activity-time">{activity.time}</span>
                </div>
              </div>
            )) : <p>No recent activity</p>}
          </div>
        </div>

        <div className="dashboard-card">
          <h3>Quick Actions</h3>
          <div className="quick-actions">
            <button className="action-btn add-user" onClick={handleAddUser}>
              <div className="icon-container"><span className="material-symbols-outlined">person_add</span></div>
              <span>Add User</span>
            </button>
            <button className="action-btn reports" onClick={handleViewReports}>
              <div className="icon-container"><span className="material-symbols-outlined">analytics</span></div>
              <span>View Reports</span>
            </button>
            <button className="action-btn settings" onClick={handleManageSettings}>
              <div className="icon-container"><span className="material-symbols-outlined">settings</span></div>
              <span>Manage Settings</span>
            </button>
            <button className="action-btn notify" onClick={handleSendNotification}>
              <div className="icon-container"><span className="material-symbols-outlined">notifications_active</span></div>
              <span>Send Notification</span>
            </button>
          </div>
        </div>
      </div>
      {/* ADD USER MODAL */}
      {showAddUser && (
        <div className="dashboard-modal-overlay" onClick={() => setShowAddUser(false)}>
          <div className="dashboard-modal" onClick={e => e.stopPropagation()}>
            <form onSubmit={submitAddUser}>
              <div className="dashboard-modal-header">
                <h3>Instantly Spawn User</h3>
                <button type="button" className="dashboard-modal-close" onClick={() => setShowAddUser(false)}>
                  <span className="material-symbols-outlined">close</span>
                </button>
              </div>
              <div className="dashboard-modal-body">
                <div className="form-group">
                  <label>Full Name</label>
                  <input type="text" required value={formParams.name} onChange={e => setFormParams({...formParams, name: e.target.value})} placeholder="John Doe" />
                </div>
                <div className="form-group">
                  <label>Email Address</label>
                  <input type="email" required value={formParams.email} onChange={e => setFormParams({...formParams, email: e.target.value})} placeholder="john@example.com" />
                </div>
                <div className="form-group">
                  <label>Phone Number (Optional)</label>
                  <input type="tel" value={formParams.phone} onChange={e => setFormParams({...formParams, phone: e.target.value})} placeholder="+1 234 567 8900" />
                </div>
                <div className="form-group">
                  <label>Assign Role</label>
                  <select value={formParams.role} onChange={e => setFormParams({...formParams, role: e.target.value})}>
                    <option value="client">Client (Customer seeking services)</option>
                    <option value="worker">Worker (Staff offering services)</option>
                  </select>
                </div>
              </div>
              <div className="dashboard-modal-footer">
                <button type="button" className="btn-cancel" onClick={() => setShowAddUser(false)} disabled={isSubmitting}>Cancel</button>
                <button type="submit" className="btn-primary" disabled={isSubmitting}>
                  {isSubmitting ? 'Creating...' : 'Create Account'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* SEND NOTIFICATION MODAL */}
      {showNotification && (
        <div className="dashboard-modal-overlay" onClick={() => setShowNotification(false)}>
          <div className="dashboard-modal" onClick={e => e.stopPropagation()}>
            <form onSubmit={submitNotification}>
              <div className="dashboard-modal-header">
                <h3>Broadcast Notification</h3>
                <button type="button" className="dashboard-modal-close" onClick={() => setShowNotification(false)}>
                  <span className="material-symbols-outlined">close</span>
                </button>
              </div>
              <div className="dashboard-modal-body">
                <div className="form-group">
                  <label>Recipient Group</label>
                  <select value={notifyParams.role} onChange={e => setNotifyParams({...notifyParams, role: e.target.value})}>
                    <option value="all">All Users (Global Push)</option>
                    <option value="workers">All Workers Only</option>
                    <option value="clients">All Clients Only</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Push Title</label>
                  <input type="text" required value={notifyParams.title} onChange={e => setNotifyParams({...notifyParams, title: e.target.value})} placeholder="e.g. System Maintenance Update" />
                </div>
                <div className="form-group">
                  <label>Announcement Body</label>
                  <textarea rows="4" required value={notifyParams.message} onChange={e => setNotifyParams({...notifyParams, message: e.target.value})} placeholder="Type your broadcast message..."></textarea>
                </div>
              </div>
              <div className="dashboard-modal-footer">
                <button type="button" className="btn-cancel" onClick={() => setShowNotification(false)} disabled={isSubmitting}>Cancel</button>
                <button type="submit" className="btn-primary" disabled={isSubmitting}>
                  {isSubmitting ? 'Transmitting...' : 'Transmit Alert'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default Dashboard
