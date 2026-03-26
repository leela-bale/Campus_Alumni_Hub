import { useEffect, useState } from 'react'
import { api } from '../services/api.js'
import { useAuth } from '../state/AuthContext.jsx'

export default function Jobs () {
  const [jobs, setJobs] = useState([])
  const [q, setQ] = useState('')
  const [form, setForm] = useState({ title: '', company: '', location: '', description: '', requirements: '', deadline: '', targetYears: [], images: [] })
  const [yearOptions, setYearOptions] = useState([])
  const [selectedJob, setSelectedJob] = useState(null)
  const [application, setApplication] = useState({
    name: '',
    contactNumber: '',
    email: '',
    gender: 'Female',
    yearOfPassing: '',
    message: ''
  })
  const [applyError, setApplyError] = useState(null)
  const [appliedJobIds, setAppliedJobIds] = useState([])
  const [successMessage, setSuccessMessage] = useState('')
  const { user } = useAuth()

  const load = async () => {
    try {
      const [jobsRes, appsRes, yearsRes] = await Promise.all([
        api.get('/jobs', { q }),
        api.get('/jobs/my-applications'),
        api.get('/users/years-of-passing')
      ])
      setJobs(jobsRes.data)
      setAppliedJobIds(appsRes.data || [])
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

  const create = async () => {
    const formData = new FormData()
    formData.append('title', form.title)
    formData.append('company', form.company)
    formData.append('location', form.location)
    formData.append('description', form.description)
    formData.append('requirements', form.requirements)
    if (form.deadline) formData.append('deadline', form.deadline)
    
    if (form.targetYears && form.targetYears.length > 0) {
      form.targetYears.forEach(y => formData.append('targetYears', y))
    }
    
    if (form.images && form.images.length > 0) {
      Array.from(form.images).forEach(file => {
        formData.append('images', file)
      })
    }

    if (form._id) {
      await api.put(`/jobs/${form._id}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
    } else {
      await api.post('/jobs', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
    }
    setForm({ title: '', company: '', location: '', description: '', requirements: '', deadline: '', targetYears: [], images: [] })
    await load()
  }

  const edit = (j) => {
    setForm({
      _id: j._id,
      title: j.title,
      company: j.company,
      location: j.location,
      description: j.description,
      requirements: Array.isArray(j.requirements) ? j.requirements.join(', ') : j.requirements,
      deadline: j.deadline ? (() => {
        const d = new Date(j.deadline)
        return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16)
      })() : '',
      targetYears: j.targetYears || [],
      images: []
    })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const remove = async (id) => {
    if (!window.confirm('Are you sure you want to delete this job?')) return
    await api.delete(`/jobs/${id}`)
    await load()
  }

  const openApplyForm = (job) => {
    setSelectedJob(job)
    setApplication({
      name: `${user.firstName || ''} ${user.lastName || ''}`.trim(),
      contactNumber: '',
      email: user.email || '',
      gender: 'Female',
      yearOfPassing: '',
      message: ''
    })
    setApplyError(null)
  }

  const submitApplication = async () => {
    if (!selectedJob) return
    setApplyError(null)
    try {
      await api.post(`/jobs/${selectedJob._id}/apply`, {
        status: 'Interested',
        name: application.name,
        contactNumber: application.contactNumber,
        email: application.email,
        gender: application.gender,
        yearOfPassing: application.yearOfPassing,
        message: application.message
      })
      setSuccessMessage(`You've successfully expressed interest for ${selectedJob.title}!`)
      await load()
      setSelectedJob(null)
      setApplication({
        name: '',
        contactNumber: '',
        email: '',
        gender: 'Female',
        yearOfPassing: '',
        message: ''
      })
    } catch (err) {
      if (err.response && err.response.status === 409) {
        setApplyError('You have already expressed interest for this job.')
      } else {
        setApplyError('Failed to submit interest. Please try again.')
      }
    }
  }

  return (
    <>
      <h2>
        <span className='nav-icon-circle' style={{ marginRight: 8 }}>💼</span>
        Jobs & Advertisements
      </h2>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 12, marginBottom: 12 }}>
        <input placeholder='Search job/company/skill' value={q} onChange={e => setQ(e.target.value)} />
        <button className='btn btn-primary' onClick={load}>Search</button>
      </div>

      {(user.role === 'Alumni' || user.role === 'Admin') && (
        <div className='card' style={{ padding: 16, marginBottom: 16 }}>
          <h3>Post a job, internship, or advertisement</h3>
          {user.role === 'Alumni' && !user.approved && <div style={{ color: '#b45309' }}>Awaiting admin approval</div>}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <input placeholder='Title' value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} />
            <input placeholder='Company' value={form.company} onChange={e => setForm({ ...form, company: e.target.value })} />
            <input placeholder='Location' value={form.location} onChange={e => setForm({ ...form, location: e.target.value })} />
            <input placeholder='Requirements (comma separated)' value={form.requirements} onChange={e => setForm({ ...form, requirements: e.target.value })} />
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <label style={{ fontSize: 12, color: '#6b7280', marginBottom: 2 }}>Deadline/Event Time</label>
              <input type='datetime-local' value={form.deadline} onChange={e => setForm({ ...form, deadline: e.target.value })} style={{ padding: '8px 12px', borderRadius: 6, border: '1px solid #d1d5db' }} />
            </div>
            <textarea placeholder='Description' value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginTop: 12 }}>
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
            <div className='field'>
              <div className='label'>Upload Images</div>
              <input type='file' multiple accept='image/*' onChange={e => setForm({ ...form, images: e.target.files })} />
            </div>
          </div>
          <button className='btn btn-primary' style={{ marginTop: 12 }} onClick={create} disabled={user.role === 'Alumni' && !user.approved}>Post</button>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12 }}>
        {jobs.map(j => {
          const alreadyApplied = appliedJobIds.includes(j._id)
          return (
            <div key={j._id} className='card' style={{ padding: 16 }}>
              <h3>{j.title}</h3>
              <div style={{ color: '#374151' }}>{j.company} — {j.location}</div>
              <div style={{ fontSize: 12, color: '#6b7280', marginTop: 4 }}>
                Posted: {new Date(j.createdAt).toLocaleString()}
                {j.deadline && ` • Deadline: ${new Date(j.deadline).toLocaleString()}`}
              </div>
              {j.images && j.images.length > 0 && (
                <div style={{ display: 'flex', gap: 8, overflowX: 'auto', marginTop: 12 }}>
                  {j.images.map((img, i) => (
                    <img key={i} src={`http://localhost:3000${img}`} style={{ height: 100, borderRadius: 4, objectFit: 'cover' }} />
                  ))}
                </div>
              )}
              <p style={{ marginTop: 8 }}>{j.description}</p>
              <div style={{ color: '#6b7280' }}>{(j.requirements || []).join(', ')}</div>
              {user.role === 'Admin' && (
                <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
                  <button className='btn btn-outline' onClick={() => edit(j)}>Edit</button>
                  <button className='btn btn-outline' style={{ borderColor: '#ef4444', color: '#ef4444' }} onClick={() => remove(j._id)}>Delete</button>
                </div>
              )}
              {user.role !== 'Admin' && (
                <div style={{ display: 'flex', gap: 12, marginTop: 12 }}>
                  {alreadyApplied ? (
                    <button className='btn btn-outline' disabled>Already submitted</button>
                  ) : (
                    <button className='btn btn-primary' onClick={() => openApplyForm(j)}>Apply / Interested</button>
                  )}
                </div>
              )}
            </div>
          )
        })}
      </div>

      {selectedJob && (
        <div className='card' style={{ padding: 16, marginTop: 16 }}>
          <h3>Express interest for: {selectedJob.title}</h3>
          <div style={{ color: '#374151', marginBottom: 8 }}>{selectedJob.company} — {selectedJob.location}</div>
          <p style={{ marginBottom: 8 }}>{selectedJob.description}</p>

          <div className='field'>
            <div className='label required'>Name</div>
            <input
              value={application.name}
              onChange={e => setApplication({ ...application, name: e.target.value })}
            />
          </div>
          <div className='field'>
            <div className='label required'>Contact number</div>
            <input
              value={application.contactNumber}
              onChange={e => setApplication({ ...application, contactNumber: e.target.value })}
            />
          </div>
          <div className='field'>
            <div className='label required'>Email</div>
            <input
              value={application.email}
              onChange={e => setApplication({ ...application, email: e.target.value })}
            />
          </div>
          <div className='field'>
            <div className='label required'>Gender</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <label>
                <input
                  type='radio'
                  name='job-gender'
                  value='Female'
                  checked={application.gender === 'Female'}
                  onChange={e => setApplication({ ...application, gender: e.target.value })}
                /> Female
              </label>
              <label>
                <input
                  type='radio'
                  name='job-gender'
                  value='Male'
                  checked={application.gender === 'Male'}
                  onChange={e => setApplication({ ...application, gender: e.target.value })}
                /> Male
              </label>
              <label>
                <input
                  type='radio'
                  name='job-gender'
                  value='Other'
                  checked={application.gender === 'Other'}
                  onChange={e => setApplication({ ...application, gender: e.target.value })}
                /> Other
              </label>
            </div>
          </div>
          <div className='field'>
            <div className='label required'>Year of passing</div>
            <input
              value={application.yearOfPassing}
              onChange={e => setApplication({ ...application, yearOfPassing: e.target.value })}
            />
          </div>
          <div className='field'>
            <div className='label'>Additional details</div>
            <textarea
              placeholder='Add any additional details for this opportunity'
              value={application.message}
              onChange={e => setApplication({ ...application, message: e.target.value })}
            />
          </div>

          {applyError && <div className='error' style={{ marginTop: 8 }}>{applyError}</div>}
          <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
            <button
              className='btn btn-outline'
              onClick={() => {
                setSelectedJob(null)
                setApplication({
                  name: '',
                  contactNumber: '',
                  email: '',
                  gender: 'Female',
                  yearOfPassing: '',
                  message: ''
                })
                setApplyError(null)
              }}
            >
              Cancel
            </button>
            <button className='btn btn-primary' onClick={submitApplication}>Submit interest</button>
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
    </>
  )
}
