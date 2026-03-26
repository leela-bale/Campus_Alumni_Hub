import { useState } from 'react'
import { Routes, Route } from 'react-router-dom'
import { useAuth } from './state/AuthContext.jsx'
import { Menu } from 'lucide-react'
import Navbar from './components/Navbar.jsx'
import Sidebar from './components/Sidebar.jsx'
import ChatWidget from './components/ChatWidget.jsx'
import Landing from './pages/Landing.jsx'
import StudentLogin from './pages/Login.jsx'
import StudentRegister from './pages/Register.jsx'
import StudentDashboard from './pages/Dashboard.jsx'
import AlumniDirectory from './pages/AlumniDirectory.jsx'
import Jobs from './pages/Jobs.jsx'
import Events from './pages/Events.jsx'
import Profile from './pages/Profile.jsx'
import AdminDashboard from './pages/AdminDashboard.jsx'
import Analysis from './pages/Analysis.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'

function AppRoutes() {
  return (
    <Routes>
      <Route path='/' element={<Landing />} />
      <Route path='/login' element={<StudentLogin />} />
      <Route path='/register' element={<StudentRegister />} />

      <Route path='/dashboard' element={<ProtectedRoute><StudentDashboard /></ProtectedRoute>} />
      <Route path='/alumni' element={<ProtectedRoute><AlumniDirectory /></ProtectedRoute>} />
      <Route path='/jobs' element={<ProtectedRoute><Jobs /></ProtectedRoute>} />
      <Route path='/events' element={<ProtectedRoute><Events /></ProtectedRoute>} />
      <Route path='/profile' element={<ProtectedRoute><Profile /></ProtectedRoute>} />
      <Route path='/admin' element={<ProtectedRoute roles={['Admin']}><AdminDashboard /></ProtectedRoute>} />
      <Route path='/analysis' element={<ProtectedRoute roles={['Admin']}><Analysis /></ProtectedRoute>} />
    </Routes>
  )
}

export default function App () {
  const { user } = useAuth()
  const [isMobileOpen, setIsMobileOpen] = useState(false)

  return (
    <>
      {user ? (
        <div className="app-layout">
          <Sidebar isMobileOpen={isMobileOpen} setIsMobileOpen={setIsMobileOpen} />
          
          <div className="main-content">
            <header className="mobile-header">
                <button className="menu-btn" onClick={() => setIsMobileOpen(true)}>
                    <Menu size={24} />
                </button>
                <span className="logo-text">Alumni Portal</span>
            </header>

            <div className="page-content">
              <AppRoutes />
            </div>
          </div>
        </div>
      ) : (
        <>
          <Navbar />
          <div className='container'>
            <AppRoutes />
          </div>
        </>
      )}
      <ChatWidget />
    </>
  )
}
