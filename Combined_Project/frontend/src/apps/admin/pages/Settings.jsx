import { useState, useEffect } from 'react'
import ProfessionalAvatar from '../../../components/ProfessionalAvatar'
import './Settings.css'

const Settings = () => {
  const [showPasswordModal, setShowPasswordModal] = useState(false)
  const [passForm, setPassForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  })

  // Admin Profile Data state
  const [adminProfile, setAdminProfile] = useState({
    name: 'Admin User',
    email: 'admin@quickstaff.com',
    role: 'Administrator',
    userId: '1',
    joinedDate: '2024-01-15'
  })

  useEffect(() => {
    // Fetch live system admin profile
    const fetchAdminProfile = async () => {
      try {
        const res = await fetch(`${apiBase}/admin/profile`)
        if (res.ok) {
          const parsed = await res.json()
          setAdminProfile({
            name: parsed.name,
            email: parsed.email,
            role: 'Administrator',
            userId: String(parsed.id),
            joinedDate: parsed.created_at
          })
        }
      } catch (err) {
        console.warn("Failed fetching admin profile:", err)
      }
    }
    fetchAdminProfile()
  }, [])

  const apiBase = import.meta.env.VITE_API_URL || 'http://localhost:4000'

  const handleChangePassword = async (e) => {
    e.preventDefault()

    if (passForm.newPassword !== passForm.confirmPassword) {
      alert("New passwords don't match!")
      return
    }

    if (!passForm.currentPassword || !passForm.newPassword) {
      return alert("Please fill all fields")
    }

    try {
      // API password put route
      const res = await fetch(`${apiBase}/users/${adminProfile.userId}/password`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: passForm.newPassword })
      })

      if (res.ok) {
        alert("Password updated successfully!")
        setShowPasswordModal(false)
        setPassForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
      } else {
        const err = await res.json()
        alert("Failed: " + err.error)
      }
    } catch (err) {
      console.error(err)
      alert("Error changing password")
    }
  }

  return (
    <div className="settings-page">
      <div className="page-header">
        <h2>Settings</h2>
        <p>Manage your admin profile and security settings</p>
      </div>

      <div className="settings-grid">
        {/* Admin Profile Section */}
        <div className="settings-section">
          <h3>👤 Admin Profile</h3>
          <div className="settings-card profile-card">
            <div className="profile-avatar shrink-0 pt-2">
              <ProfessionalAvatar 
                name={adminProfile.name} 
                role="" 
                size="lg" 
                showBadge={true} 
              />
            </div>
            <div className="profile-details">
              <div className="profile-item">
                <label>Name</label>
                <p className="font-semibold text-slate-800 text-lg">{adminProfile.name}</p>
              </div>
              <div className="profile-item">
                <label>Email</label>
                <p className="text-slate-600">{adminProfile.email}</p>
              </div>
              <div className="profile-item">
                <label>Role</label>
                <p><span className="role-badge">{adminProfile.role}</span></p>
              </div>
              <div className="profile-item">
                <label>User ID</label>
                <p>#{adminProfile.userId}</p>
              </div>
              <div className="profile-item">
                <label>Member Since</label>
                <p>{new Date(adminProfile.joinedDate).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Security Section - Change Password Only */}
        <div className="settings-section">
          <h3>🔒 Security</h3>
          <div className="settings-card">
            <div className="setting-item">
              <div className="setting-info">
                <h4>Change Password</h4>
                <p>Update your admin account password for better security</p>
              </div>
              <button
                className="action-button"
                onClick={() => setShowPasswordModal(true)}
              >
                Change Password
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Password Change Modal - Upgraded to modal-enhanced design */}
      {showPasswordModal && (
        <div className="modal-overlay modal-enhanced" onClick={() => setShowPasswordModal(false)}>
          <div className="modal-content modal-request-enhanced" onClick={e => e.stopPropagation()}>
            <div className="modal-header-enhanced">
              <div className="modal-icon">
                <span className="material-symbols-outlined text-white">lock_reset</span>
              </div>
              <h3>Change Password</h3>
              <button className="modal-close-btn" onClick={() => setShowPasswordModal(false)}>×</button>
            </div>
            <form className="modal-form-enhanced" onSubmit={handleChangePassword}>
              <div className="form-group mb-5">
                <label className="text-sm font-semibold text-slate-600 block mb-2">Current Password</label>
                <input
                  className="input-enhanced"
                  type="password"
                  placeholder="••••••••"
                  value={passForm.currentPassword}
                  onChange={e => setPassForm({ ...passForm, currentPassword: e.target.value })}
                  required
                />
              </div>
              <div className="form-group mb-5">
                <label className="text-sm font-semibold text-slate-600 block mb-2">New Password <span className="text-xs font-normal text-amber-500 ml-2">(Min 6 chars)</span></label>
                <input
                  className="input-enhanced"
                  type="password"
                  placeholder="••••••••"
                  value={passForm.newPassword}
                  onChange={e => setPassForm({ ...passForm, newPassword: e.target.value })}
                  required
                  minLength="6"
                />
              </div>
              <div className="form-group mb-6">
                <label className="text-sm font-semibold text-slate-600 block mb-2">Confirm New Password</label>
                <input
                  className="input-enhanced"
                  type="password"
                  placeholder="••••••••"
                  value={passForm.confirmPassword}
                  onChange={e => setPassForm({ ...passForm, confirmPassword: e.target.value })}
                  required
                  minLength="6"
                />
              </div>
              
              <div className="modal-actions-enhanced">
                <button type="button" className="btn-cancel-enhanced" onClick={() => setShowPasswordModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-submit-enhanced">
                  <span className="material-symbols-outlined text-sm">security_update_good</span> Update Password
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default Settings
