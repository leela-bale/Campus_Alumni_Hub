import React from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../state/AuthContext'
import { 
  Home, 
  GraduationCap, 
  Calendar, 
  Briefcase, 
  Shield, 
  BarChart, 
  LogOut, 
  User,
  X
} from 'lucide-react'

export default function Sidebar({ isMobileOpen, setIsMobileOpen }) {
  const { user, logout } = useAuth()
  const { pathname } = useLocation()

  if (!user) return null

  const isActive = (path) => pathname === path

  const navItems = [
    { path: '/dashboard', label: 'Home', icon: Home },
    { path: '/alumni', label: 'Alumni', icon: GraduationCap },
    { path: '/events', label: 'Events', icon: Calendar },
    { path: '/jobs', label: 'Jobs', icon: Briefcase },
  ]

  if (user.role === 'Admin') {
    navItems.push({ path: '/admin', label: 'Admin', icon: Shield })
    navItems.push({ path: '/analysis', label: 'Analysis', icon: BarChart })
  }

  const SidebarContent = () => (
    <div className="sidebar-content">
      <div className="sidebar-header">
        <h1 className="logo">Alumni Portal</h1>
        {setIsMobileOpen && isMobileOpen && (
            <button className="close-btn" onClick={() => setIsMobileOpen(false)}>
                <X size={24} />
            </button>
        )}
      </div>

      <div className="user-info">
         <div className="avatar-circle" style={{ overflow: 'hidden' }}>
            {user.avatarUrl ? (
              <img src={`${(import.meta.env.VITE_API_URL || 'http://localhost:5000')}${user.avatarUrl}`} alt="avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : (
              <span>{user.firstName?.[0]}{user.lastName?.[0]}</span>
            )}
         </div>
         <div className="user-details">
            <span className="user-name">{user.firstName} {user.lastName}</span>
            <span className="user-role">{user.role}</span>
         </div>
      </div>

      <nav className="sidebar-nav">
        {navItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className={`nav-item ${isActive(item.path) ? 'active' : ''}`}
            onClick={() => setIsMobileOpen && setIsMobileOpen(false)}
          >
            <item.icon size={20} />
            <span>{item.label}</span>
          </Link>
        ))}
      </nav>

      <div className="sidebar-footer">
        <Link to="/profile" className={`nav-item ${isActive('/profile') ? 'active' : ''}`} onClick={() => setIsMobileOpen && setIsMobileOpen(false)}>
            <User size={20} />
            <span>Profile</span>
        </Link>
        <button className="nav-item logout-btn" onClick={logout}>
          <LogOut size={20} />
          <span>Logout</span>
        </button>
      </div>
    </div>
  )

  return (
    <>
       {/* Desktop Sidebar */}
       <div className="sidebar desktop-sidebar">
          <SidebarContent />
       </div>

       {/* Mobile Sidebar Overlay */}
       {isMobileOpen && (
           <div className="sidebar-overlay" onClick={() => setIsMobileOpen(false)}>
               <div className="sidebar mobile-sidebar" onClick={e => e.stopPropagation()}>
                   <SidebarContent />
               </div>
           </div>
       )}
    </>
  )
}
