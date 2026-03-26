import { Link } from 'react-router-dom'

export default function Landing () {
  return (
    <div
    >
      {/* TILE */}
      <div
        style={{
          width: '90%',
          maxWidth: '1100px',
          height: '80vh',
          background: '#ffffffff',
          borderRadius: '24px',
          boxShadow: '0 20px 40px rgba(0,0,0,0.15)',
          display: 'grid',
          gridTemplateColumns: '1.1fr 0.9fr',
          padding: '32px',
          gap: '28px',
          boxSizing: 'border-box'
        }}
      >
        {/* LEFT CONTENT */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            gap: '14px'
          }}
        >
          <h1 style={{ fontSize: '40px', margin: 0, color: '#1e3a8a' }}>
            Alumni Portal
          </h1>

          <p style={{ fontSize: '16px', color: '#475569', maxWidth: '460px' }}>
            Stay connected with your alma mater and friends.
            Discover opportunities and grow your professional network.
          </p>

          <div style={{ display: 'flex', gap: '14px', marginTop: '14px' }}>
            <Link
              to="/login"
              style={{
                textDecoration: 'none',
                padding: '10px 24px',
                background: 'linear-gradient(135deg, #2563eb, #1d4ed8)',
                color: '#ffffffff',
                borderRadius: '8px',
                fontWeight: '600'
              }}
            >
              Login
            </Link>

            <Link
              to="/register"
              style={{
                textDecoration: 'none',
                padding: '10px 24px',
                border: '2px solid #2563eb',
                color: '#2563eb',
                borderRadius: '8px',
                fontWeight: '600'
              }}
            >
              Register
            </Link>
          </div>
        </div>

        {/* RIGHT IMAGE */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          <div
            style={{
              width: '320px',
              aspectRatio: '1 / 1',
              borderRadius: '18px',
              overflow: 'hidden',
              boxShadow: '0 16px 32px rgba(0,0,0,0.2)'
            }}
          >
            <img
              src="https://www.slidekit.com/wp-content/uploads/2022/12/Welcome-Presentation-Template.jpg"
              alt="Alumni"
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover'
              }}
            />
          </div>
        </div>
      </div>
    </div>
  )
}
