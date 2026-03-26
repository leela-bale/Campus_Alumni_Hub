import { useEffect, useState } from 'react'
import { api } from '../services/api.js'

export default function Analysis () {
  const [metadata, setMetadata] = useState(null)
  const [selectedType, setSelectedType] = useState('event') // 'event' | 'job'
  const [selectedId, setSelectedId] = useState('')
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    api.get('/analytics/metadata')
      .then(res => setMetadata(res.data))
      .catch(err => console.error(err))
  }, [])

  useEffect(() => {
    if (selectedId && selectedType) {
      setLoading(true)
      api.get(`/analytics/report?type=${selectedType}&id=${selectedId}`)
        .then(res => {
          setStats(res.data)
          setLoading(false)
        })
        .catch(err => {
          console.error(err)
          setLoading(false)
        })
    } else {
      setStats(null)
    }
  }, [selectedId, selectedType])

  if (!metadata) return <div style={{ padding: 20 }}>Loading...</div>

  const options = selectedType === 'event' ? metadata.events : metadata.jobs

  return (
    <div style={{ maxWidth: 800, margin: '0 auto', padding: 20 }}>
      <h2>📊 Analysis & Statistics</h2>

      <div className='card' style={{ padding: 20, marginBottom: 20 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          <div>
            <label style={{ display: 'block', marginBottom: 8, fontWeight: 600 }}>Select Type</label>
            <select
              value={selectedType}
              onChange={e => {
                setSelectedType(e.target.value)
                setSelectedId('')
              }}
              style={{ width: '100%', padding: 10, borderRadius: 6, border: '1px solid #ccc' }}
            >
              <option value='event'>Events</option>
              <option value='job'>Jobs</option>
            </select>
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: 8, fontWeight: 600 }}>Select {selectedType === 'event' ? 'Event' : 'Job'}</label>
            <select
              value={selectedId}
              onChange={e => setSelectedId(e.target.value)}
              style={{ width: '100%', padding: 10, borderRadius: 6, border: '1px solid #ccc' }}
            >
              <option value=''>-- Select --</option>
              {options.map(opt => (
                <option key={opt._id} value={opt._id}>{opt.title}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {loading && <div style={{ textAlign: 'center', padding: 20 }}>Loading stats...</div>}

      {stats && (
        <div className='card' style={{ padding: 20 }}>
          <h3 style={{ marginTop: 0 }}>{stats.title}</h3>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 24 }}>
            <div style={{ background: '#f3f4f6', padding: 16, borderRadius: 8, textAlign: 'center' }}>
              <div style={{ fontSize: 14, color: '#6b7280' }}>Total Students in System</div>
              <div style={{ fontSize: 24, fontWeight: 700, color: '#1f2937' }}>{stats.totalUsers}</div>
            </div>
            <div style={{ background: '#e0e7ff', padding: 16, borderRadius: 8, textAlign: 'center' }}>
              <div style={{ fontSize: 14, color: '#4338ca' }}>{selectedType === 'event' ? 'Registered' : 'Applied'}</div>
              <div style={{ fontSize: 24, fontWeight: 700, color: '#3730a3' }}>{stats.registered}</div>
            </div>
            <div style={{ background: '#d1fae5', padding: 16, borderRadius: 8, textAlign: 'center' }}>
              <div style={{ fontSize: 14, color: '#065f46' }}>Participation Rate</div>
              <div style={{ fontSize: 24, fontWeight: 700, color: '#064e3b' }}>{stats.percentage}%</div>
            </div>
          </div>

          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
              <span style={{ fontWeight: 600 }}>Participation Progress</span>
              <span style={{ fontWeight: 600 }}>{stats.percentage}%</span>
            </div>
            <div style={{ width: '100%', height: 24, background: '#e5e7eb', borderRadius: 12, overflow: 'hidden' }}>
              <div
                style={{
                  width: `${stats.percentage}%`,
                  height: '100%',
                  background: 'linear-gradient(90deg, #4f46e5 0%, #06b6d4 100%)',
                  transition: 'width 0.5s ease'
                }}
              />
            </div>
            <div style={{ marginTop: 8, fontSize: 13, color: '#6b7280', textAlign: 'center', marginBottom: 24 }}>
              {stats.registered} out of {stats.totalUsers} students have {selectedType === 'event' ? 'registered' : 'applied'}.
            </div>
          </div>

          <div style={{ borderTop: '1px solid #e5e7eb', paddingTop: 24 }}>
            <h4 style={{ marginBottom: 16 }}>Student List (Year-wise)</h4>
            {stats.studentsByYear && Object.keys(stats.studentsByYear).length > 0 ? (
              Object.keys(stats.studentsByYear).sort((a, b) => b - a).map(year => (
                <div key={year} style={{ marginBottom: 20 }}>
                  <div style={{ 
                    background: '#f8fafc', 
                    padding: '8px 16px', 
                    borderRadius: '6px', 
                    fontWeight: 700, 
                    color: '#475569',
                    fontSize: 14,
                    marginBottom: 10,
                    borderLeft: '4px solid #4f46e5'
                  }}>
                    Academic Year: {year} ({stats.studentsByYear[year].length} students)
                  </div>
                  <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
                      <thead>
                        <tr style={{ textAlign: 'left', borderBottom: '2px solid #e2e8f0' }}>
                          <th style={{ padding: '10px 8px' }}>Name</th>
                          <th style={{ padding: '10px 8px' }}>Email</th>
                          <th style={{ padding: '10px 8px' }}>Contact</th>
                        </tr>
                      </thead>
                      <tbody>
                        {stats.studentsByYear[year].map((student, idx) => (
                          <tr key={idx} style={{ borderBottom: '1px solid #f1f5f9' }}>
                            <td style={{ padding: '10px 8px' }}>{student.name}</td>
                            <td style={{ padding: '10px 8px' }}>{student.email}</td>
                            <td style={{ padding: '10px 8px' }}>{student.contactNumber}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ))
            ) : (
              <div style={{ textAlign: 'center', color: '#9ca3af', padding: 20 }}>
                No students have {selectedType === 'event' ? 'registered' : 'applied'} yet.
              </div>
            )}
          </div>
        </div>
      )}

      {!selectedId && (
        <div style={{ textAlign: 'center', color: '#9ca3af', padding: 40 }}>
          Please select an event or job to view statistics.
        </div>
      )}
    </div>
  )
}
