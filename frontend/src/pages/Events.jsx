import { useEffect, useState } from 'react'
import { api } from '../services/api.js'
import { useAuth } from '../state/AuthContext.jsx'

export default function Events () {
  const [events, setEvents] = useState([])
  const [q, setQ] = useState('')
  const [form, setForm] = useState({
    title: '',
    description: '',
    date: '',
    location: '',
    targetYears: [],
    report: '',
    participantsDetails: ''
  })
  const [selectedFiles, setSelectedFiles] = useState([])
  const [yearOptions, setYearOptions] = useState([])
  const [selectedEvent, setSelectedEvent] = useState(null)
  const [viewMode, setViewMode] = useState('upcoming') // 'upcoming' | 'past'
  const [createMode, setCreateMode] = useState('upcoming') // 'upcoming' | 'past'
  const [interest, setInterest] = useState({
    name: '',
    contactNumber: '',
    email: '',
    gender: 'Female',
    yearOfPassing: '',
    message: ''
  })
  const [interestError, setInterestError] = useState(null)
  const [successMessage, setSuccessMessage] = useState('')
  const [interestedEventIds, setInterestedEventIds] = useState([])
  const [activeReport, setActiveReport] = useState(null)
  const [activeImage, setActiveImage] = useState(null)
  const [zoomLevel, setZoomLevel] = useState(1)
  const { user } = useAuth()

  const load = async () => {
    try {
      const [eventsRes, mineRes, yearsRes] = await Promise.all([
        api.get('/events', { q }),
        api.get('/events/my-interests'),
        api.get('/users/years-of-passing')
      ])
      setEvents(eventsRes.data)
      setInterestedEventIds(mineRes.data || [])
      const apiYears = (yearsRes.data || []).map(Number).filter(y => Number.isInteger(y))
      const fallbackYears = Array.from({ length: 8 }, (_, i) => new Date().getFullYear() - i)
      const merged = Array.from(new Set([...apiYears, ...fallbackYears])).sort((a, b) => b - a)
      setYearOptions(merged)
    } catch {
      const fallbackYears = Array.from({ length: 8 }, (_, i) => new Date().getFullYear() - i)
      setYearOptions(fallbackYears)
    }
  }
  useEffect(() => { load() }, [])

  const save = async () => {
    const formData = new FormData()
    formData.append('title', form.title)
    formData.append('description', form.description)
    formData.append('date', new Date(form.date).toISOString())
    formData.append('location', form.location)
    
    if (form.report) formData.append('report', form.report)
    if (form.participantsDetails) formData.append('participantsDetails', form.participantsDetails)
    
    if (form.targetYears && form.targetYears.length > 0) {
      formData.append('targetYears', form.targetYears.join(','))
    }

    for (let i = 0; i < selectedFiles.length; i++) {
      formData.append('images', selectedFiles[i])
    }

    const config = { headers: { 'Content-Type': 'multipart/form-data' } }

    if (form._id) {
      await api.put(`/events/${form._id}`, formData, config)
    } else {
      await api.post('/events', formData, config)
    }
    setForm({
      title: '',
      description: '',
      date: '',
      location: '',
      targetYears: [],
      report: '',
      participantsDetails: ''
    })
    setSelectedFiles([])
    await load()
  }

  const edit = (e) => {
    setCreateMode(new Date(e.date) < new Date() ? 'past' : 'upcoming')
    setForm({
      _id: e._id,
      title: e.title,
      description: e.description,
      location: e.location,
      date: e.date ? (() => {
        const d = new Date(e.date)
        return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16)
      })() : '',
      targetYears: e.targetYears || [],
      report: e.report || '',
      participantsDetails: e.participantsDetails || ''
    })
    setSelectedFiles([])
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const openInterestForm = (event) => {
    setSelectedEvent(event)
    setInterest({
      name: `${user.firstName || ''} ${user.lastName || ''}`.trim(),
      contactNumber: '',
      email: user.email || '',
      gender: 'Female',
      yearOfPassing: '',
      message: ''
    })
    setInterestError(null)
  }

  const submitInterest = async () => {
    if (!selectedEvent) return
    setInterestError(null)
    try {
      await api.post(`/events/${selectedEvent._id}/interest`, {
        name: interest.name,
        contactNumber: interest.contactNumber,
        email: interest.email,
        gender: interest.gender,
        yearOfPassing: interest.yearOfPassing,
        message: interest.message
      })
      await load()
      setSuccessMessage(`You've successfully registered for ${selectedEvent.title}!`)
      setSelectedEvent(null)
      setInterest({
        name: '',
        contactNumber: '',
        email: '',
        gender: 'Female',
        yearOfPassing: '',
        message: ''
      })
    } catch (err) {
      if (err.response && err.response.status === 409) {
        setInterestError('You have already expressed interest for this event.')
      } else {
        setInterestError('Failed to submit interest. Please try again.')
      }
    }
  }

  const remove = async (id) => {
    if (!window.confirm('Are you sure you want to delete this event?')) return
    await api.delete(`/events/${id}`)
    await load()
  }

  return (
    <>
      <h2>
        <span className='nav-icon-circle' style={{ marginRight: 8 }}>📅</span>
        Events
      </h2>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 12, flex: 1 }}>
          <input placeholder='Search events' value={q} onChange={e => setQ(e.target.value)} />
          <button className='btn btn-primary' onClick={load}>Search</button>
        </div>
        <select
          value={viewMode}
          onChange={e => setViewMode(e.target.value)}
          style={{ marginLeft: 16, padding: '8px 12px', borderRadius: 6, border: '1px solid #d1d5db' }}
        >
          <option value='upcoming'>Upcoming Events</option>
          <option value='past'>Past Events & Reports</option>
        </select>
      </div>

      {user.role === 'Admin' && (
        <div className='card' style={{ padding: 16, marginBottom: 16 }}>
          <h3>{form._id ? 'Edit event' : 'Manage Events'}</h3>
          {!form._id && (
            <div style={{ display: 'flex', gap: 12, marginBottom: 16, borderBottom: '1px solid #e5e7eb', paddingBottom: 8 }}>
              <button
                style={{
                  background: 'none',
                  border: 'none',
                  borderBottom: createMode === 'upcoming' ? '2px solid #2563eb' : 'none',
                  color: createMode === 'upcoming' ? '#2563eb' : '#6b7280',
                  fontWeight: 600,
                  cursor: 'pointer',
                  padding: '4px 8px'
                }}
                onClick={() => { setCreateMode('upcoming'); setForm(prev => ({ ...prev, report: '', participantsDetails: '' })); setSelectedFiles([]) }}
              >
                Post Upcoming Event
              </button>
              <button
                style={{
                  background: 'none',
                  border: 'none',
                  borderBottom: createMode === 'past' ? '2px solid #2563eb' : 'none',
                  color: createMode === 'past' ? '#2563eb' : '#6b7280',
                  fontWeight: 600,
                  cursor: 'pointer',
                  padding: '4px 8px'
                }}
                onClick={() => setCreateMode('past')}
              >
                Record Past Event
              </button>
            </div>
          )}

          {/* Event Selection for Past Events */}
          {createMode === 'past' && (
            <div style={{ marginBottom: 24, padding: 16, background: '#f9fafb', borderRadius: 8, border: '1px solid #e5e7eb' }}>
              <div style={{ fontWeight: 600, marginBottom: 8, color: '#374151' }}>Select a Completed Event</div>
              <select
                style={{ width: '100%', padding: '8px 12px', borderRadius: 6, border: '1px solid #d1d5db' }}
                value={form._id || 'new'}
                onChange={(e) => {
                  if (e.target.value === 'new') {
                    setForm({
                      title: '',
                      description: '',
                      date: '',
                      location: '',
                      targetYears: [],
                      report: '',
                      participantsDetails: ''
                    })
                    setSelectedFiles([])
                  } else {
                    const ev = events.find(ev => ev._id === e.target.value)
                    if (ev) {
                      setForm({
                        _id: ev._id,
                        title: ev.title,
                        description: ev.description,
                        location: ev.location,
                        date: ev.date ? (() => {
                          const d = new Date(ev.date)
                          return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16)
                        })() : '',
                        targetYears: ev.targetYears || [],
                        report: ev.report || '',
                        participantsDetails: ev.participantsDetails || ''
                      })
                      setSelectedFiles([])
                    }
                  }
                }}
              >
                <option value='new'>-- Create New Past Event --</option>
                {events
                  .filter(e => new Date(e.date) < new Date())
                  .sort((a, b) => new Date(b.date) - new Date(a.date))
                  .map(e => (
                    <option key={e._id} value={e._id}>
                      {e.title} ({new Date(e.date).toLocaleDateString()}) {e.report ? '✓ Report' : ''}
                    </option>
                  ))}
              </select>
              <div style={{ fontSize: 13, color: '#6b7280', marginTop: 8 }}>
                Select an existing event to add a report, or keep "Create New" to record a historical event manually.
              </div>
            </div>
          )}

          {/* Event Details Section */}
          <div style={{ marginBottom: 24 }}>
            <h4 style={{ margin: '0 0 12px', borderBottom: '1px solid #eee', paddingBottom: 8, color: '#374151' }}>Event Details</h4>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <input placeholder='Title' value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} />
              <input placeholder='Location' value={form.location} onChange={e => setForm({ ...form, location: e.target.value })} />
              <input type='datetime-local' value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} />
              <textarea placeholder='Description' value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} style={{ gridColumn: 'span 2' }} />
            </div>
          </div>

          {/* Target Years Section */}
          <div style={{ marginBottom: 24 }}>
            <h4 style={{ margin: '0 0 12px', borderBottom: '1px solid #eee', paddingBottom: 8, color: '#374151' }}>Target Audience</h4>
            <div className='field'>
              <div className='label'>Target years (optional)</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {yearOptions.map(y => {
                  const checked = (form.targetYears || []).includes(y)
                  return (
                    <label key={y} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                      <input
                        type='checkbox'
                        checked={checked}
                        onChange={() => {
                          let next = form.targetYears || []
                          if (checked) {
                            next = next.filter(v => v !== y)
                          } else {
                            next = [...next, y]
                          }
                          setForm({ ...form, targetYears: next })
                        }}
                      />
                      {y}
                    </label>
                  )
                })}
              </div>
              {(form.targetYears || []).length > 0 && (
                <div style={{ marginTop: 8, fontSize: 13, color: '#374151' }}>
                  Selected years: {[...form.targetYears].sort((a, b) => b - a).join(', ')}
                </div>
              )}
            </div>
          </div>

          {/* Report Details Section (Only for Past Events) */}
          {createMode === 'past' && (
            <div style={{ marginBottom: 24 }}>
              <h4 style={{ margin: '0 0 12px', borderBottom: '1px solid #eee', paddingBottom: 8, color: '#374151' }}>Report Details</h4>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 12 }}>
                <div>
                  <label style={{ display: 'block', marginBottom: 4, fontWeight: 500, color: '#374151' }}>Upload Images</label>
                  <input 
                    type='file' 
                    multiple 
                    accept='image/*' 
                    onChange={e => setSelectedFiles(e.target.files)} 
                  />
                  {selectedFiles.length > 0 && (
                    <div style={{ marginTop: 4, fontSize: 13, color: '#374151' }}>
                      {selectedFiles.length} files selected
                    </div>
                  )}
                </div>
                <textarea placeholder='Post-event Report' value={form.report} onChange={e => setForm({ ...form, report: e.target.value })} rows={4} />
                <textarea placeholder='Participants Details' value={form.participantsDetails} onChange={e => setForm({ ...form, participantsDetails: e.target.value })} rows={4} />
              </div>
            </div>
          )}
          <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
            <button className='btn btn-primary' onClick={save}>{form._id ? 'Update' : 'Create'}</button>
            {form._id && (
            <button className='btn btn-outline' onClick={() => {
              setForm({
                title: '',
                description: '',
                date: '',
                location: '',
                targetYears: [],
                report: '',
                participantsDetails: ''
              })
              setSelectedFiles([])
            }}>Cancel Edit</button>
          )}
          </div>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12 }}>
        {events
          .filter(e => {
            const isPast = new Date(e.date) < new Date()
            return viewMode === 'past' ? isPast : !isPast
          })
          .map(e => {
            const alreadyInterested = interestedEventIds.includes(e._id)
            return (
              <div key={e._id} className='card' style={{ padding: 16 }}>
                <h3>{e.title}</h3>
                <div style={{ color: '#374151' }}>{new Date(e.date).toLocaleString()} — {e.location}</div>
                <p style={{ marginTop: 8 }}>{e.description}</p>
                {e.images && e.images.length > 0 && (
                  <div style={{ marginTop: 12, display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 4 }}>
                    {e.images.map((img, idx) => (
                      <img 
                        key={idx} 
                        src={img} 
                        alt={`Event ${idx}`} 
                        style={{ height: 60, width: 60, objectFit: 'cover', borderRadius: 4, border: '1px solid #e5e7eb' }} 
                      />
                    ))}
                  </div>
                )}
                {viewMode === 'past' && (e.report || (e.images && e.images.length > 0)) && (
                  <div style={{ marginTop: 12, padding: 12, background: '#f8fafc', borderRadius: 8, border: '1px solid #e2e8f0' }}>
                    <div style={{ fontWeight: 700, fontSize: 13, color: '#475569', marginBottom: 4, textTransform: 'uppercase' }}>Event Report & Gallery</div>
                    {e.report && (
                      <div style={{ fontSize: 14, color: '#334155', lineHeight: 1.5 }}>{e.report.substring(0, 120)}...</div>
                    )}
                    <button 
                      className='btn btn-primary' 
                      style={{ marginTop: 12, width: '100%', fontSize: 13, fontWeight: 600 }}
                      onClick={() => setActiveReport(e)}
                    >
                      📄 View Full Report & Gallery
                    </button>
                  </div>
                )}
                {user.role === 'Admin' && (
                  <div style={{ marginTop: 12, display: 'flex', gap: 8 }}>
                    <button className='btn btn-outline' onClick={() => edit(e)}>Edit</button>
                    <button className='btn btn-outline' style={{ borderColor: '#ef4444', color: '#ef4444' }} onClick={() => remove(e._id)}>Delete</button>
                  </div>
                )}
                {user.role !== 'Admin' && viewMode !== 'past' && (
                  <div style={{ display: 'flex', gap: 12, marginTop: 12 }}>
                    {alreadyInterested ? (
                      <button className='btn btn-outline' disabled>Already submitted</button>
                    ) : (
                      <button className='btn btn-primary' onClick={() => openInterestForm(e)}>I'm interested</button>
                    )}
                  </div>
                )}
              </div>
            )
          })}
      </div>

      {selectedEvent && (
        <div className='card' style={{ padding: 16, marginTop: 16 }}>
          <h3>Event interest</h3>
          <div style={{ fontWeight: 600 }}>{selectedEvent.title}</div>
          <div style={{ color: '#374151', marginBottom: 8 }}>{new Date(selectedEvent.date).toLocaleString()} — {selectedEvent.location}</div>
          <p style={{ marginBottom: 8 }}>{selectedEvent.description}</p>

          <div className='field'>
            <div className='label required'>Name</div>
            <input
              value={interest.name}
              onChange={e => setInterest({ ...interest, name: e.target.value })}
            />
          </div>
          <div className='field'>
            <div className='label required'>Contact number</div>
            <input
              value={interest.contactNumber}
              onChange={e => setInterest({ ...interest, contactNumber: e.target.value })}
            />
          </div>
          <div className='field'>
            <div className='label required'>Email</div>
            <input
              value={interest.email}
              onChange={e => setInterest({ ...interest, email: e.target.value })}
            />
          </div>
          <div className='field'>
            <div className='label required'>Gender</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <label>
                <input
                  type='radio'
                  name='event-gender'
                  value='Female'
                  checked={interest.gender === 'Female'}
                  onChange={e => setInterest({ ...interest, gender: e.target.value })}
                /> Female
              </label>
              <label>
                <input
                  type='radio'
                  name='event-gender'
                  value='Male'
                  checked={interest.gender === 'Male'}
                  onChange={e => setInterest({ ...interest, gender: e.target.value })}
                /> Male
              </label>
              <label>
                <input
                  type='radio'
                  name='event-gender'
                  value='Other'
                  checked={interest.gender === 'Other'}
                  onChange={e => setInterest({ ...interest, gender: e.target.value })}
                /> Other
              </label>
            </div>
          </div>
          <div className='field'>
            <div className='label required'>Year of passing</div>
            <input
              value={interest.yearOfPassing}
              onChange={e => setInterest({ ...interest, yearOfPassing: e.target.value })}
            />
          </div>
          <div className='field'>
            <div className='label'>Additional details</div>
            <textarea
              placeholder='Add any additional details for this event'
              value={interest.message}
              onChange={e => setInterest({ ...interest, message: e.target.value })}
            />
          </div>

          {interestError && <div className='error' style={{ marginTop: 8 }}>{interestError}</div>}
          <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
            <button
              className='btn btn-outline'
              onClick={() => {
                setSelectedEvent(null)
                setInterest({
                  name: '',
                  contactNumber: '',
                  email: '',
                  gender: 'Female',
                  yearOfPassing: '',
                  message: ''
                })
                setInterestError(null)
              }}
            >
              Cancel
            </button>
            <button className='btn btn-primary' onClick={submitInterest}>Submit interest</button>
          </div>
        </div>
      )}

      {successMessage && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.45)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 50
          }}
        >
          <div className='card' style={{ padding: 24, maxWidth: 360, textAlign: 'center' }}>
            <div style={{ fontSize: 20, fontWeight: 600, color: '#16a34a', marginBottom: 8 }}>Success!</div>
            <div style={{ marginBottom: 16 }}>{successMessage}</div>
            <button className='btn btn-primary' onClick={() => setSuccessMessage('')}>OK</button>
          </div>
        </div>
      )}

      {/* Full Event Report & Gallery Modal */}
      {activeReport && (
        <div style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(0,0,0,0.7)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 100,
          padding: 20
        }}>
          <div className='card' style={{ 
            maxWidth: 900, 
            width: '100%', 
            maxHeight: '90vh', 
            overflowY: 'auto', 
            padding: 0, 
            position: 'relative',
            background: '#fff'
          }}>
            <button 
              onClick={() => setActiveReport(null)}
              style={{
                position: 'absolute',
                top: 16,
                right: 16,
                background: '#f1f5f9',
                border: 'none',
                borderRadius: '50%',
                width: 32,
                height: 32,
                cursor: 'pointer',
                fontSize: 18,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 10
              }}
            >
              ✕
            </button>

            <div style={{ padding: '24px 32px' }}>
              <div style={{ marginBottom: 24 }}>
                <div style={{ fontSize: 13, color: '#6366f1', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 4 }}>Completed Event Report</div>
                <h2 style={{ margin: 0, fontSize: 28 }}>{activeReport.title}</h2>
                <div style={{ color: '#64748b', fontSize: 14, marginTop: 4, display: 'flex', gap: 16 }}>
                  <span>📅 {new Date(activeReport.date).toLocaleDateString(undefined, { dateStyle: 'long' })}</span>
                  <span>📍 {activeReport.location}</span>
                </div>
              </div>

              <div style={{ marginBottom: 32 }}>
                <h4 style={{ color: '#1e293b', marginBottom: 12, borderBottom: '2px solid #f1f5f9', paddingBottom: 8 }}>Overview</h4>
                <p style={{ color: '#334155', lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>{activeReport.description}</p>
              </div>

              <div style={{ marginBottom: 32 }}>
                <h4 style={{ color: '#1e293b', marginBottom: 12, borderBottom: '2px solid #f1f5f9', paddingBottom: 8 }}>Detailed Report</h4>
                <div style={{ 
                  background: '#f8fafc', 
                  padding: 20, 
                  borderRadius: 12, 
                  border: '1px solid #e2e8f0',
                  color: '#334155',
                  lineHeight: 1.7,
                  whiteSpace: 'pre-wrap'
                }}>
                  {activeReport.report}
                </div>
              </div>

              {activeReport.participantsDetails && (
                <div style={{ marginBottom: 32 }}>
                  <h4 style={{ color: '#1e293b', marginBottom: 12, borderBottom: '2px solid #f1f5f9', paddingBottom: 8 }}>Participation Summary</h4>
                  <p style={{ color: '#334155', lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>{activeReport.participantsDetails}</p>
                </div>
              )}

              {activeReport.images && activeReport.images.length > 0 && (
                <div style={{ marginBottom: 32 }}>
                  <h4 style={{ color: '#1e293b', marginBottom: 16, borderBottom: '2px solid #f1f5f9', paddingBottom: 8 }}>Event Gallery</h4>
                  <div style={{ 
                    display: 'grid', 
                    gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', 
                    gap: 16 
                  }}>
                    {activeReport.images.map((img, idx) => (
                      <div 
                        key={idx} 
                        style={{ 
                          aspectRatio: '4/3', 
                          borderRadius: 12, 
                          overflow: 'hidden', 
                          cursor: 'pointer',
                          boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                          transition: 'transform 0.2s'
                        }}
                        onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.02)'}
                        onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
                        onClick={() => { setActiveImage(img); setZoomLevel(1); }}
                      >
                        <img 
                          src={img} 
                          alt={`Gallery ${idx}`} 
                          style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div style={{ padding: '24px 0', borderTop: '1px solid #f1f5f9', display: 'flex', justifyContent: 'flex-end' }}>
                <button className='btn btn-primary' onClick={() => setActiveReport(null)}>Close Report</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Image Full-screen Modal with Zoom & Download */}
      {activeImage && (
        <div style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(0,0,0,0.95)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 200,
          padding: 20
        }}>
          {/* Toolbar */}
          <div style={{ 
            position: 'absolute', 
            top: 24, 
            right: 24, 
            display: 'flex', 
            gap: 16,
            zIndex: 210
          }}>
            <div style={{ display: 'flex', background: 'rgba(255,255,255,0.1)', borderRadius: 30, padding: '4px 8px' }}>
              <button 
                onClick={() => setZoomLevel(z => Math.max(0.5, z - 0.25))}
                style={{ background: 'none', border: 'none', color: '#fff', padding: '8px 16px', cursor: 'pointer', fontSize: 20 }}
                title='Zoom Out'
              >
                ➖
              </button>
              <div style={{ color: '#fff', display: 'flex', alignItems: 'center', fontSize: 13, fontWeight: 600, minWidth: 45, justifyContent: 'center' }}>
                {Math.round(zoomLevel * 100)}%
              </div>
              <button 
                onClick={() => setZoomLevel(z => Math.min(3, z + 0.25))}
                style={{ background: 'none', border: 'none', color: '#fff', padding: '8px 16px', cursor: 'pointer', fontSize: 20 }}
                title='Zoom In'
              >
                ➕
              </button>
            </div>
            
            <button 
              onClick={async () => {
                try {
                  const response = await fetch(activeImage);
                  const blob = await response.blob();
                  const url = window.URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = `event-photo-${Date.now()}.jpg`;
                  document.body.appendChild(a);
                  a.click();
                  window.URL.revokeObjectURL(url);
                  document.body.removeChild(a);
                } catch (err) {
                  alert('Download failed. Try right-clicking the image and selecting "Save Image As".');
                }
              }}
              style={{ 
                background: '#4f46e5', 
                color: '#fff', 
                border: 'none', 
                borderRadius: 30, 
                padding: '8px 24px', 
                cursor: 'pointer',
                fontWeight: 600,
                fontSize: 14
              }}
            >
              ⬇️ Download
            </button>

            <button 
              onClick={() => setActiveImage(null)}
              style={{ 
                background: 'rgba(255,255,255,0.1)', 
                color: '#fff', 
                border: 'none', 
                borderRadius: '50%', 
                width: 44, 
                height: 44, 
                cursor: 'pointer',
                fontSize: 20,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              ✕
            </button>
          </div>

          <div style={{ 
            width: '100%', 
            height: '100%', 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center',
            overflow: 'hidden'
          }}>
            <img 
              src={activeImage} 
              alt='Full view' 
              style={{ 
                maxWidth: '95%', 
                maxHeight: '85%', 
                objectFit: 'contain',
                transform: `scale(${zoomLevel})`,
                transition: 'transform 0.2s ease-out',
                cursor: 'grab'
              }}
              onMouseDown={e => e.currentTarget.style.cursor = 'grabbing'}
              onMouseUp={e => e.currentTarget.style.cursor = 'grab'}
            />
          </div>
          
          <div style={{ 
            position: 'absolute', 
            bottom: 24, 
            color: 'rgba(255,255,255,0.6)', 
            fontSize: 12,
            background: 'rgba(0,0,0,0.5)',
            padding: '4px 12px',
            borderRadius: 20
          }}>
            Scroll to zoom not implemented. Use ➕ / ➖ buttons.
          </div>
        </div>
      )}
    </>
  )
}
