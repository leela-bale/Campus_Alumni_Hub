import { useEffect, useState } from 'react'
import { api } from '../services/api.js'

export default function AlumniDirectory () {
  const [items, setItems] = useState([])
  const [q, setQ] = useState('')
  const avatarImages = [
    'https://images.unsplash.com/photo-1544723795-3fb6469f5b39?q=80&w=400&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?q=80&w=400&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1544723795-3fb0b90ccb1b?q=80&w=400&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?q=80&w=400&auto=format&fit=crop'
  ]

  const load = async () => {
    const res = await api.get(`/profiles/alumni?q=${encodeURIComponent(q)}`)
    setItems(res.data)
  }
  useEffect(() => { load() }, [q])

  return (
    <div style={{ padding: '0 16px' }}>
      <div className='breadcrumb'>Home › Directory</div>
      <h2 style={{ fontSize: 'calc(1.2rem + 0.6vw)' }}>
        <span className='nav-icon-circle' style={{ marginRight: 8 }}>🎓</span>
        Community Directory
      </h2>
      <div className='search' style={{ 
        display: 'flex', 
        gap: 8, 
        marginBottom: 24,
        flexWrap: 'wrap'
      }}>
        <input 
          placeholder='Search by name, company, or skills' 
          value={q} 
          onChange={e => setQ(e.target.value)} 
          style={{
            flex: '1 1 300px',
            padding: '12px 16px',
            borderRadius: 8,
            border: '1px solid #e2e8f0',
            fontSize: 15
          }}
        />
        <button 
          className='btn btn-primary' 
          onClick={load}
          style={{
            padding: '12px 24px',
            borderRadius: 8,
            whiteSpace: 'nowrap'
          }}
        >
          🔎 Search
        </button>
      </div>
      <div className='grid-tiles' style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
        gap: 16
      }}>
        {items.map((p, index) => (
          <div className='card tile' key={p._id} style={{ 
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between'
          }}>
            <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
              <div
                className='avatar'
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: 999,
                  overflow: 'hidden',
                  background: '#e5e7eb',
                  flexShrink: 0
                }}
              >
                {p.user?.avatarUrl ? (
                  <img src={`${(import.meta.env.VITE_API_URL || 'http://localhost:5000')}${p.user.avatarUrl}`} alt='avatar' style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : (
                  <img src={avatarImages[index % avatarImages.length]} alt='avatar' style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                )}
              </div>
              <div style={{ overflow: 'hidden' }}>
                <div className='title' style={{ 
                  fontWeight: 600, 
                  fontSize: 16,
                  display: 'flex',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: 4
                }}>
                  <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {p.user?.firstName} {p.user?.lastName}
                  </span>
                  <span style={{ 
                    fontSize: '10px', 
                    padding: '2px 6px', 
                    borderRadius: 4, 
                    background: p.type === 'Alumni' ? '#dbeafe' : '#fce7f3',
                    color: p.type === 'Alumni' ? '#1e40af' : '#9d174d',
                    textTransform: 'uppercase',
                    fontWeight: 700
                  }}>
                    {p.type}
                  </span>
                </div>
                <div className='subtitle' style={{ fontSize: 13, color: '#64748b' }}>
                  {p.location || p.user?.hometown || 'Location N/A'}
                </div>
              </div>
            </div>
            <div style={{ marginTop: 12, borderTop: '1px solid #f1f5f9', paddingTop: 12 }}>
              <div style={{ fontSize: 14, fontWeight: 500 }}>
                {p.company || 'Student'} {p.designation ? `— ${p.designation}` : ''}
              </div>
              <div className='subtitle' style={{ 
                marginTop: 6, 
                fontSize: 12, 
                color: '#64748b',
                display: 'flex',
                flexWrap: 'wrap',
                gap: 4
              }}>
                {(p.skills || []).map((skill, sIdx) => (
                  <span key={sIdx} style={{ 
                    background: '#f1f5f9', 
                    padding: '2px 8px', 
                    borderRadius: 4 
                  }}>
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
      {items.length === 0 && (
        <div style={{ textAlign: 'center', padding: 48, color: '#94a3b8' }}>
          No community members found matching your search.
        </div>
      )}
    </div>
  )
}
