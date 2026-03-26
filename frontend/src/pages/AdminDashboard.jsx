import { useEffect, useState } from 'react'
import { api } from '../services/api.js'

export default function AdminDashboard () {
  const [users, setUsers] = useState([])
  const [jobApplications, setJobApplications] = useState([])
  const [events, setEvents] = useState([])
  const [jobs, setJobs] = useState([])

  const load = async () => {
    const u = await api.get('/users')
    const j = await api.get('/jobs')
    const apps = await api.get('/jobs/applications')
    const ev = await api.get('/events')
    setUsers(u.data)
    setJobs(j.data)
    setJobApplications(apps.data)
    setEvents(ev.data)
  }
  useEffect(() => { load() }, [])

  const approve = async (id) => {
    await api.put(`/users/${id}/approve`)
    await load()
  }

  const remove = async (id) => {
    await api.delete(`/users/${id}`)
    await load()
  }

  return (
    <>
      <h2>Admin Dashboard</h2>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <div className='card' style={{ padding: 16 }}>
          <h3>Manage Users</h3>
          <div style={{ marginBottom: 8, color: '#6b7280', fontSize: 14 }}>
            Students grouped by academic year.
          </div>
          {Object.entries(
            users
              .filter(u => u.role === 'Student')
              .reduce((groups, u) => {
                const year = u.yearOfPassing || 'Unknown Year'
                if (!groups[year]) groups[year] = []
                groups[year].push(u)
                return groups
              }, {})
          )
            .sort((a, b) => b[0].localeCompare(a[0], undefined, { numeric: true }))
            .map(([year, students]) => (
              <div key={year} style={{ marginBottom: 16 }}>
                <h4 style={{ 
                  margin: '0 0 8px', 
                  padding: '4px 8px', 
                  background: '#f3f4f6', 
                  borderRadius: 4,
                  color: '#374151',
                  borderLeft: '4px solid #2563eb'
                }}>
                  Year {year}
                </h4>
                {students.map(u => (
                  <div key={u._id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8, paddingLeft: 8 }}>
                    <div>
                      {u.firstName} {u.lastName} — {u.email}
                      <span style={{ marginLeft: 8, fontSize: 13, padding: '2px 6px', borderRadius: 4, background: u.approved ? '#dcfce7' : '#fef9c3', color: u.approved ? '#166534' : '#854d0e' }}>
                        {u.approved ? 'Approved' : 'Pending Approval'}
                      </span>
                    </div>
                    <div style={{ display: 'flex', gap: 8 }}>
                      {!u.approved && (
                        <button className='btn btn-primary' style={{ fontSize: 12, padding: '4px 8px' }} onClick={() => approve(u._id)}>Approve</button>
                      )}
                      <button className='btn btn-outline' style={{ fontSize: 12, padding: '4px 8px' }} onClick={() => remove(u._id)}>{!u.approved ? 'Reject' : 'Delete'}</button>
                    </div>
                  </div>
                ))}
              </div>
            ))}
          
          <h4 style={{ marginTop: 24, marginBottom: 8, color: '#374151' }}>Other Users (Alumni/Admin)</h4>
          {users
            .filter(u => u.role !== 'Student')
            .map(u => (
              <div key={u._id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                <div>
                  {u.firstName} {u.lastName} — {u.email} — {u.role}
                  {u.role === 'Student' && (
                    <span style={{ marginLeft: 8, color: '#374151' }}>
                      YOP: {u.yearOfPassing || '-'}
                    </span>
                  )}
                  <span style={{ marginLeft: 8, color: '#6b7280' }}>
                    {u.approved ? '(Approved)' : '(Pending approval)'}
                  </span>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  {!u.approved && (
                    <button className='btn btn-primary' onClick={() => approve(u._id)}>Approve</button>
                  )}
                  <button className='btn btn-outline' onClick={() => remove(u._id)}>Delete</button>
                </div>
              </div>
            ))}
        </div>
        <div className='card' style={{ padding: 16, gridColumn: '1 / span 2' }}>
          <h3>Jobs and advertisements</h3>
          {jobs.length === 0 && <div style={{ color: '#6b7280' }}>No ads created yet.</div>}
          {jobs.map(job => (
            <div key={job._id} style={{ borderTop: '1px solid #e5e7eb', paddingTop: 8, marginTop: 8 }}>
              <div style={{ fontWeight: 600 }}>
                {job.title} {job.company ? `(${job.company})` : ''}
              </div>
              <div style={{ color: '#6b7280' }}>{job.location || ''}</div>
            </div>
          ))}
          {jobApplications.length === 0 && <div style={{ color: '#6b7280' }}>No applications yet.</div>}
          {[...jobApplications.reduce((map, a) => {
            const key = a.job ? a.job._id || `${a.job.title}-${a.job.company}` : 'removed'
            const arr = map.get(key) || []
            arr.push(a)
            map.set(key, arr)
            return map
          }, new Map()).entries()].map(([key, apps]) => {
            const job = apps[0].job
            return (
              <div key={key} style={{ borderTop: '1px solid #e5e7eb', paddingTop: 8, marginTop: 8 }}>
                <div style={{ fontWeight: 600 }}>
                  {job ? `${job.title} (${job.company || ''})` : 'Job removed'}
                </div>
                {apps.map(a => (
                  <div key={a._id} style={{ marginTop: 6, paddingLeft: 8 }}>
                    <div style={{ color: '#111827' }}>
                      {a.name} — {a.email} — {a.contactNumber}
                    </div>
                    <div style={{ color: '#6b7280', fontSize: 13 }}>
                      Gender: {a.gender || '-'} | Year of passing: {a.yearOfPassing || '-'}
                    </div>
                    {a.message && <div style={{ marginTop: 2 }}>{a.message}</div>}
                  </div>
                ))}
              </div>
            )
          })}
        </div>
        <div className='card' style={{ padding: 16, gridColumn: '1 / span 2' }}>
          <h3>Events and registered users</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div>
              <h4 style={{ margin: '0 0 8px', color: '#374151' }}>Upcoming Events</h4>
              {events.filter(e => new Date(e.date) >= new Date()).length === 0 && (
                <div style={{ color: '#6b7280' }}>No upcoming events.</div>
              )}
              {events
                .filter(e => new Date(e.date) >= new Date())
                .sort((a, b) => new Date(a.date) - new Date(b.date))
                .map(e => (
                  <div key={e._id} style={{ borderTop: '1px solid #e5e7eb', paddingTop: 8, marginTop: 8 }}>
                    <div style={{ fontWeight: 600 }}>{e.title}</div>
                    <div style={{ color: '#6b7280' }}>{new Date(e.date).toLocaleDateString()}</div>
                    <div style={{ marginTop: 4 }}>
                      <span style={{ fontWeight: 500 }}>Interests ({e.interests?.length || 0}):</span>
                      {(e.interests || []).length === 0 && <span style={{ color: '#6b7280', marginLeft: 4 }}>None</span>}
                      {(e.interests || []).map(i => (
                        <div key={i._id} style={{ paddingLeft: 8, fontSize: 13, color: '#374151' }}>
                          {i.user ? `${i.user.firstName} ${i.user.lastName}` : i.name} ({i.yearOfPassing || '-'})
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
            </div>
            <div>
              <h4 style={{ margin: '0 0 8px', color: '#374151' }}>Past Events</h4>
              {events.filter(e => new Date(e.date) < new Date()).length === 0 && (
                <div style={{ color: '#6b7280' }}>No past events.</div>
              )}
              {events
                .filter(e => new Date(e.date) < new Date())
                .sort((a, b) => new Date(b.date) - new Date(a.date))
                .map(e => (
                  <div key={e._id} style={{ borderTop: '1px solid #e5e7eb', paddingTop: 8, marginTop: 8 }}>
                    <div style={{ fontWeight: 600 }}>{e.title}</div>
                    <div style={{ color: '#6b7280' }}>{new Date(e.date).toLocaleDateString()}</div>
                    {e.report ? (
                      <div style={{ color: '#10b981', fontSize: 13, marginTop: 2 }}>Report available</div>
                    ) : (
                      <div style={{ color: '#b45309', fontSize: 13, marginTop: 2 }}>No report added</div>
                    )}
                  </div>
                ))}
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
