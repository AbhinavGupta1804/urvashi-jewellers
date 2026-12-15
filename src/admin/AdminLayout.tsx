import { Link, Navigate, Outlet, useNavigate } from 'react-router-dom'
import { api, clearAdminSession, getAdminToken, setAdminToken } from '../lib/api'
import './admin.css'

export function RequireAdmin({ children }: { children: React.ReactNode }) {
  const token = getAdminToken()
  if (!token) {
    clearAdminSession()
    return <Navigate to="/admin/login" replace />
  }
  return children
}

export default function AdminLayout() {
  const navigate = useNavigate()

  async function logout() {
    try {
      await api.logout()
    } catch {
      // ignore network logout errors
    }
    setAdminToken(null)
    navigate('/admin/login')
  }

  return (
    <div className="admin-shell">
      <header className="admin-topbar">
        <div>
          <p className="admin-kicker">Urvashi Jewellers</p>
          <h1>Admin Panel</h1>
        </div>
        <div className="admin-topbar-actions">
          <Link to="/" target="_blank" rel="noreferrer">
            View website
          </Link>
          <Link to="/admin">All products</Link>
          <Link to="/admin/products/new" className="admin-btn">
            Add product
          </Link>
          <button type="button" className="admin-btn ghost" onClick={() => void logout()}>
            Log out
          </button>
        </div>
      </header>
      <div className="admin-content">
        <Outlet />
      </div>
    </div>
  )
}
