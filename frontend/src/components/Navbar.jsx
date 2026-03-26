import React, { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../state/AuthContext.jsx'

export default function Navbar () {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false)
  const apiBase = (import.meta.env.VITE_API_URL || 'http://localhost:5000')
  const initials = (`${user?.firstName?.[0] || ''}${user?.lastName?.[0] || ''}`).trim().toUpperCase() || 'U'
  return (
    <nav>
      <div className='nav-inner'>
        <Link to='/' style={{ fontWeight: 700 }}>Alumni Portal</Link>
        {user && (
          <div className='nav-icons' style={{ display: 'flex', gap: 8 }}>
            <Link className={pathname === '/dashboard' ? 'active' : ''} to='/dashboard'>
              <span className='nav-icon-circle'>🏡</span>
              <span>Home</span>
            </Link>
            <Link className={pathname === '/alumni' ? 'active' : ''} to='/alumni'>
              <span className='nav-icon-circle'>🎓</span>
              <span>Alumni</span>
            </Link>
            <Link className={pathname === '/events' ? 'active' : ''} to='/events'>
              <span className='nav-icon-circle'>📅</span>
              <span>Events</span>
            </Link>
            <Link className={pathname === '/jobs' ? 'active' : ''} to='/jobs'>
              <span className='nav-icon-circle'>💼</span>
              <span>Jobs</span>
            </Link>
            {user.role === 'Admin' && (
              <>
                <Link className={pathname === '/admin' ? 'active' : ''} to='/admin'>
                  <span className='nav-icon-circle'>🛡</span>
                  <span>Admin</span>
                </Link>
                <Link className={pathname === '/analysis' ? 'active' : ''} to='/analysis'>
                  <span className='nav-icon-circle'>📊</span>
                  <span>Analysis</span>
                </Link>
              </>
            )}
          </div>
        )}
        <div className='spacer' />
        {!user && (
          <>
            <Link to='/login'>Student Login</Link>
            <Link to='/register'>Student Register</Link>
          </>
        )}
        {user && (
          <div className='menu'>
            <button className='btn btn-outline' onClick={() => setOpen(o => !o)} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '4px 12px' }}>
              <div
                className='avatar nav-avatar'
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 999,
                  overflow: 'hidden',
                  background: '#e5e7eb',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 12,
                  fontWeight: 700
                }}
              >
                {user.avatarUrl ? (
                  <img src={`${apiBase}${user.avatarUrl}`} alt='avatar' style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : (
                  initials
                )}
              </div>
              <span>{user.firstName}</span>
            </button>
            {open && (
              <div className='menu-panel'>
                <Link to='/profile?mode=view' onClick={() => setOpen(false)}>Your profile</Link>
                <Link to='/profile?mode=edit' onClick={() => setOpen(false)}>Update profile</Link>
                <button onClick={() => { setOpen(false); logout(); navigate('/'); }}>Log out</button>
              </div>
            )}
          </div>
        )}
      </div>
    </nav>
  )
}
