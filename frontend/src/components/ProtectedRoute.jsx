import { useAuth } from '../state/AuthContext.jsx'
import { Navigate } from 'react-router-dom'

export default function ProtectedRoute ({ children, roles }) {
  const { user } = useAuth()
  if (!user) return <Navigate to='/login' replace />
  if (roles && !roles.includes(user.role)) return <Navigate to='/dashboard' replace />
  return children
}
