import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { api } from '../services/api.js'
import { useAuth } from '../state/AuthContext.jsx'

export default function Profile () {
  const { user, refreshUser } = useAuth()
  const { search } = useLocation()
  const navigate = useNavigate()
  const params = new URLSearchParams(search)
  const initialMode = params.get('mode') === 'edit' ? 'edit' : 'view'
  const [mode, setMode] = useState(initialMode)
  const apiBase = (import.meta.env.VITE_API_URL || 'http://localhost:5000')
  const [avatarPreview, setAvatarPreview] = useState(null)
  const [avatarFile, setAvatarFile] = useState(null)
  const [uploading, setUploading] = useState(false)
  const [personal, setPersonal] = useState({
    firstName: '',
    lastName: '',
    gender: '',
    dateOfBirth: '',
    hometown: '',
    contactNumber: ''
  })
  const [alumni, setAlumni] = useState({ company: '', designation: '', skills: '', experienceYears: 0, location: '' })
  const [student, setStudent] = useState({
    skills: '',
    interests: '',
    academicDetails: { course: '', year: 1, cgpa: 0 },
    placementCompany: '',
    placementRole: '',
    placementLocation: ''
  })

  useEffect(() => {
    const load = async () => {
      setPersonal({
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        gender: user.gender || '',
        dateOfBirth: user.dateOfBirth ? String(user.dateOfBirth).slice(0, 10) : '',
        hometown: user.hometown || '',
        contactNumber: user.contactNumber || ''
      })
      if (user.role === 'Alumni') {
        const res = await api.get(`/profiles/alumni/${user.id}`)
        const p = res.data || {}
        setAlumni({
          company: p.company || '',
          designation: p.designation || '',
          skills: (p.skills || []).join(', '),
          experienceYears: p.experienceYears || 0,
          location: p.location || ''
        })
      } else {
        const res = await api.get(`/profiles/student/${user.id}`)
        const p = res.data || {}
        setStudent({
          skills: (p.skills || []).join(', '),
          interests: (p.interests || []).join(', '),
          academicDetails: {
            course: p.academicDetails?.course || '',
            year: p.academicDetails?.year || 1,
            cgpa: p.academicDetails?.cgpa || 0
          },
          placementCompany: p.placementCompany || '',
          placementRole: p.placementRole || '',
          placementLocation: p.placementLocation || ''
        })
      }
    }
    load()
  }, [user])

  const savePersonal = async () => {
    await api.put('/users/me', {
      firstName: personal.firstName,
      lastName: personal.lastName,
      gender: personal.gender,
      dateOfBirth: personal.dateOfBirth || null,
      hometown: personal.hometown,
      contactNumber: personal.contactNumber
    })
    await refreshUser()
  }

  const saveAlumni = async () => {
    await api.post('/profiles/alumni', {
      ...alumni,
      skills: alumni.skills.split(',').map(s => s.trim()).filter(Boolean)
    })
  }

  const saveStudent = async () => {
    await api.post('/profiles/student', {
      skills: student.skills.split(',').map(s => s.trim()).filter(Boolean),
      interests: student.interests.split(',').map(s => s.trim()).filter(Boolean),
      academicDetails: student.academicDetails,
      placementCompany: student.placementCompany,
      placementRole: student.placementRole,
      placementLocation: student.placementLocation
    })
  }

  const uploadAvatar = async () => {
    if (!avatarFile) return
    const allowed = ['image/jpeg', 'image/png', 'image/webp']
    if (!allowed.includes(avatarFile.type)) {
      alert('Only JPG, PNG, or WEBP images are allowed')
      return
    }
    if (avatarFile.size > 2 * 1024 * 1024) {
      alert('File too large. Max 2MB')
      return
    }
    const fd = new FormData()
    fd.append('avatar', avatarFile)
    setUploading(true)
    try {
      await api.put('/users/me/avatar', fd, { headers: { 'Content-Type': 'multipart/form-data' } })
      await refreshUser()
      setAvatarFile(null)
      setAvatarPreview(null)
    } catch {
      alert('Failed to upload image')
    } finally {
      setUploading(false)
    }
  }

  const removeAvatar = async () => {
    setUploading(true)
    try {
      await api.delete('/users/me/avatar')
      await refreshUser()
    } catch {
      alert('Failed to remove image')
    } finally {
      setUploading(false)
    }
  }

  const saveAllAndGoHome = async () => {
    if (mode !== 'edit') return
    await uploadAvatar()
    await savePersonal()
    if (user.role === 'Alumni') {
      await saveAlumni()
    } else {
      await saveStudent()
    }
    alert('Profile updated')
    navigate('/dashboard')
  }

  return (
    <>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
        <div
          style={{
            width: 56,
            height: 56,
            borderRadius: 12,
            overflow: 'hidden',
            background: '#e5e7eb',
            border: '2px solid #e5e7eb'
          }}
        >
          {(user.avatarUrl || avatarPreview) ? (
            <img
              src={(avatarPreview ? avatarPreview : `${apiBase}${user.avatarUrl}`)}
              alt='Avatar'
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          ) : (
            <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#6b7280', fontWeight: 700 }}>
              {(`${user.firstName?.[0] || ''}${user.lastName?.[0] || ''}`).toUpperCase() || 'U'}
            </div>
          )}
        </div>
        <div>
          <div style={{ fontSize: 18, fontWeight: 700 }}>{user.firstName} {user.lastName}</div>
          <div style={{ color: '#6b7280' }}>{user.role}</div>
        </div>
      </div>
      <h2 style={{ display: 'flex', alignItems: 'center' }}>
        <span className='profile-icon'>👤</span>
        <span>Your Profile</span>
      </h2>
      <div style={{ marginBottom: 12, display: 'flex', gap: 8 }}>
        <button
          type='button'
          className='btn btn-outline'
          onClick={() => setMode('view')}
          disabled={mode === 'view'}
        >
          View details
        </button>
        <button
          type='button'
          className='btn btn-primary'
          onClick={() => setMode('edit')}
          disabled={mode === 'edit'}
        >
          Update profile
        </button>
      </div>
      {mode === 'view' && (
        <>
          {user.role === 'Alumni' ? (
            <div className='card' style={{ padding: 16, display: 'grid', gap: 8 }}>
              <div><strong>Name:</strong> {user.firstName} {user.lastName}</div>
              <div><strong>Email:</strong> {user.email}</div>
              <div><strong>Gender:</strong> {user.gender || 'Not specified'}</div>
              <div><strong>Date of birth:</strong> {user.dateOfBirth ? String(user.dateOfBirth).slice(0, 10) : 'Not specified'}</div>
              <div><strong>Contact No:</strong> {user.contactNumber || 'Not specified'}</div>
              <div><strong>Hometown:</strong> {user.hometown || 'Not specified'}</div>
              <div><strong>Role:</strong> {user.role}</div>
              <div><strong>Account created:</strong> {user.createdAt ? String(user.createdAt).slice(0, 10) : '—'}</div>
              <hr />
              <div><strong>Company:</strong> {alumni.company || 'Not specified'}</div>
              <div><strong>Designation:</strong> {alumni.designation || 'Not specified'}</div>
              <div><strong>Location:</strong> {alumni.location || 'Not specified'}</div>
              <div><strong>Experience (years):</strong> {alumni.experienceYears || 0}</div>
              <div><strong>Skills:</strong> {alumni.skills || 'Not specified'}</div>
            </div>
          ) : (
            <div className='card' style={{ padding: 16, display: 'grid', gap: 8 }}>
              <div><strong>Name:</strong> {user.firstName} {user.lastName}</div>
              <div><strong>Email:</strong> {user.email}</div>
              <div><strong>Gender:</strong> {user.gender || 'Not specified'}</div>
              <div><strong>Date of birth:</strong> {user.dateOfBirth ? String(user.dateOfBirth).slice(0, 10) : 'Not specified'}</div>
              <div><strong>Contact No:</strong> {user.contactNumber || 'Not specified'}</div>
              <div><strong>Hometown:</strong> {user.hometown || 'Not specified'}</div>
              <div><strong>Role:</strong> {user.role}</div>
              <div><strong>Account created:</strong> {user.createdAt ? String(user.createdAt).slice(0, 10) : '—'}</div>
              <hr />
              <div><strong>Course:</strong> {student.academicDetails.course || 'Not specified'}</div>
              <div><strong>Year:</strong> {student.academicDetails.year || 'Not specified'}</div>
              <div><strong>CGPA:</strong> {student.academicDetails.cgpa || 'Not specified'}</div>
              <div><strong>Skills:</strong> {student.skills || 'Not specified'}</div>
              <div><strong>Interests:</strong> {student.interests || 'Not specified'}</div>
              <div><strong>Placement company:</strong> {student.placementCompany || 'Not specified'}</div>
              <div><strong>Placement role:</strong> {student.placementRole || 'Not specified'}</div>
              <div><strong>Placement location:</strong> {student.placementLocation || 'Not specified'}</div>
            </div>
          )}
        </>
      )}
      {mode === 'edit' && (
        <>
          {user.role === 'Alumni' ? (
            <div className='card' style={{ padding: 16, display: 'grid', gap: 16 }}>
              <div className='field'>
                <div className='label'>Profile image</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <input type='file' accept='image/jpeg,image/png,image/webp' onChange={e => {
                    const file = e.target.files?.[0]
                    if (!file) return
                    setAvatarFile(file)
                    const reader = new FileReader()
                    reader.onload = () => setAvatarPreview(reader.result)
                    reader.readAsDataURL(file)
                  }} />
                  <button type='button' className='btn btn-outline' disabled={!avatarFile || uploading} onClick={uploadAvatar}>Upload</button>
                  <button type='button' className='btn btn-outline' disabled={uploading} onClick={removeAvatar}>Remove</button>
                </div>
                {avatarPreview && (
                  <div style={{ marginTop: 8 }}>
                    <div className='label'>Preview</div>
                    <img src={avatarPreview} style={{ width: 120, height: 120, borderRadius: 12, objectFit: 'cover', border: '1px solid #e5e7eb' }} />
                  </div>
                )}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <input placeholder='First name' value={personal.firstName} onChange={e => setPersonal({ ...personal, firstName: e.target.value })} />
                <input placeholder='Last name' value={personal.lastName} onChange={e => setPersonal({ ...personal, lastName: e.target.value })} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <input type='date' value={personal.dateOfBirth} onChange={e => setPersonal({ ...personal, dateOfBirth: e.target.value })} />
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <label><input type='radio' name='gender' value='Female' checked={personal.gender === 'Female'} onChange={e => setPersonal({ ...personal, gender: e.target.value })} /> Female</label>
                  <label><input type='radio' name='gender' value='Male' checked={personal.gender === 'Male'} onChange={e => setPersonal({ ...personal, gender: e.target.value })} /> Male</label>
                  <label><input type='radio' name='gender' value='Other' checked={personal.gender === 'Other'} onChange={e => setPersonal({ ...personal, gender: e.target.value })} /> Other</label>
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <input placeholder='Contact No' value={personal.contactNumber} onChange={e => setPersonal({ ...personal, contactNumber: e.target.value })} />
                <input placeholder='Email' value={user.email} disabled />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <input placeholder='Hometown' value={personal.hometown} onChange={e => setPersonal({ ...personal, hometown: e.target.value })} />
                <input placeholder='Current location' value={alumni.location} onChange={e => setAlumni({ ...alumni, location: e.target.value })} />
              </div>
              <hr />
              <div style={{ fontWeight: 600 }}>Job details</div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <input placeholder='Company' value={alumni.company} onChange={e => setAlumni({ ...alumni, company: e.target.value })} />
                <input placeholder='Designation' value={alumni.designation} onChange={e => setAlumni({ ...alumni, designation: e.target.value })} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <input placeholder='Experience (years)' type='number' value={alumni.experienceYears} onChange={e => setAlumni({ ...alumni, experienceYears: Number(e.target.value) })} />
                <input placeholder='Skills (comma)' value={alumni.skills} onChange={e => setAlumni({ ...alumni, skills: e.target.value })} />
              </div>
              <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                <button className='btn btn-primary' type='button' onClick={saveAllAndGoHome} disabled={!user.approved}>
                  Save & go to home
                </button>
              </div>
            </div>
          ) : (
            <div className='card' style={{ padding: 16, display: 'grid', gap: 16 }}>
              <div className='field'>
                <div className='label'>Profile image</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <input type='file' accept='image/jpeg,image/png,image/webp' onChange={e => {
                    const file = e.target.files?.[0]
                    if (!file) return
                    setAvatarFile(file)
                    const reader = new FileReader()
                    reader.onload = () => setAvatarPreview(reader.result)
                    reader.readAsDataURL(file)
                  }} />
                  <button type='button' className='btn btn-outline' disabled={!avatarFile || uploading} onClick={uploadAvatar}>Upload</button>
                  <button type='button' className='btn btn-outline' disabled={uploading} onClick={removeAvatar}>Remove</button>
                </div>
                {avatarPreview && (
                  <div style={{ marginTop: 8 }}>
                    <div className='label'>Preview</div>
                    <img src={avatarPreview} style={{ width: 120, height: 120, borderRadius: 12, objectFit: 'cover', border: '1px solid #e5e7eb' }} />
                  </div>
                )}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <input placeholder='First name' value={personal.firstName} onChange={e => setPersonal({ ...personal, firstName: e.target.value })} />
                <input placeholder='Last name' value={personal.lastName} onChange={e => setPersonal({ ...personal, lastName: e.target.value })} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <input type='date' value={personal.dateOfBirth} onChange={e => setPersonal({ ...personal, dateOfBirth: e.target.value })} />
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <label><input type='radio' name='gender' value='Female' checked={personal.gender === 'Female'} onChange={e => setPersonal({ ...personal, gender: e.target.value })} /> Female</label>
                  <label><input type='radio' name='gender' value='Male' checked={personal.gender === 'Male'} onChange={e => setPersonal({ ...personal, gender: e.target.value })} /> Male</label>
                  <label><input type='radio' name='gender' value='Other' checked={personal.gender === 'Other'} onChange={e => setPersonal({ ...personal, gender: e.target.value })} /> Other</label>
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <input placeholder='Contact No' value={personal.contactNumber} onChange={e => setPersonal({ ...personal, contactNumber: e.target.value })} />
                <input placeholder='Email' value={user.email} disabled />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <input placeholder='Hometown' value={personal.hometown} onChange={e => setPersonal({ ...personal, hometown: e.target.value })} />
                <input placeholder='Current location' value={student.placementLocation} onChange={e => setStudent({ ...student, placementLocation: e.target.value })} />
              </div>
              <hr />
              <div style={{ fontWeight: 600 }}>Education</div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
                <input placeholder='Course / Degree' value={student.academicDetails.course} onChange={e => setStudent({ ...student, academicDetails: { ...student.academicDetails, course: e.target.value } })} />
                <input placeholder='Year' type='number' value={student.academicDetails.year} onChange={e => setStudent({ ...student, academicDetails: { ...student.academicDetails, year: Number(e.target.value) } })} />
                <input placeholder='CGPA' type='number' step='0.01' value={student.academicDetails.cgpa} onChange={e => setStudent({ ...student, academicDetails: { ...student.academicDetails, cgpa: Number(e.target.value) } })} />
              </div>
              <div style={{ fontWeight: 600 }}>Job details (if placed)</div>
              <input placeholder='Placement company' value={student.placementCompany} onChange={e => setStudent({ ...student, placementCompany: e.target.value })} />
              <input placeholder='Placement role/designation' value={student.placementRole} onChange={e => setStudent({ ...student, placementRole: e.target.value })} />
              <input placeholder='Placement location' value={student.placementLocation} onChange={e => setStudent({ ...student, placementLocation: e.target.value })} />
              <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                <button className='btn btn-primary' type='button' onClick={saveAllAndGoHome}>
                  Save & go to home
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </>
  )
}
