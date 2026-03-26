import { useState } from 'react'
import { useAuth } from '../state/AuthContext.jsx'
import { useNavigate, Link } from 'react-router-dom'

export default function StudentLogin () {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState(null)
  const { login } = useAuth()
  const navigate = useNavigate()

  const onSubmit = async (e) => {
    e.preventDefault()
    setError(null)
    const trimmedEmail = email.trim()
    const trimmedPassword = password.trim()

    if (!trimmedEmail || !trimmedPassword) {
      setError('Please enter both email and password.')
      return
    }

    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(trimmedEmail)) {
      setError('Please enter a valid email address.')
      return
    }

    try {
      const user = await login(trimmedEmail, trimmedPassword)
      navigate(user.role === 'Admin' ? '/admin' : '/dashboard')
    } catch (err) {
      if (err.response?.data?.message) {
        setError(err.response.data.message)
      } else if (err.code === 'ECONNABORTED' || err.message === 'Network Error') {
        setError('Cannot reach server. Please check that the backend is running.')
      } else {
        setError('Invalid credentials')
      }
    }
  }

  return (
    /* FULL SCREEN WRAPPER */
    <div
    >
      {/* LOGIN TILE */}
      <div
        style={{
          width: '90%',
          maxWidth: '1000px',
          height: '80vh',
          background: '#ffffff',
          borderRadius: '24px',
          boxShadow: '0 20px 40px rgba(0,0,0,0.15)',
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          overflow: 'hidden'
        }}
      >
        {/* LEFT IMAGE */}
        <div
          style={{
            backgroundImage:
              "url('https://png.pngtree.com/png-clipart/20230504/original/pngtree-free-vector-login-concept-illustration-png-image_9140539.png')",
            backgroundSize: 'cover',
            backgroundPosition: 'center'
          }}
        />

        {/* RIGHT FORM */}
        <div
          style={{
            padding: '32px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          <div style={{ width: '100%', maxWidth: '360px' }}>
            <div className='form-title'>Alumni Login</div>

            {error && <div className='error'>{error}</div>}

            <form onSubmit={onSubmit} className='form'>
              <div className='field'>
                <div className='label required'>Email</div>
                <input
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                />
              </div>

              <div className='field'>
                <div className='label required'>Password</div>
                <input
                  type='password'
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                />
              </div>

              <button className='btn btn-primary' type='submit'>
                Log in
              </button>
            </form>

            <p style={{ marginTop: '12px' }}>
              Don't have an account?{' '}
              <Link to='/register' style={{ textDecoration: 'none', color: '#2563eb', fontWeight: 600 }}>
                Student Register
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
