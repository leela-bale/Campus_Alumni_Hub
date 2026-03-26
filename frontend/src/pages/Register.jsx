import { useState } from 'react'
import { useAuth } from '../state/AuthContext.jsx'
import { useNavigate, Link } from 'react-router-dom'

export default function StudentRegister () {
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
    dateOfBirth: '',
    rollNumber: '',
    hometown: '',
    gender: 'Female',
    role: 'Student',
    yearOfPassing: ''
  })
  const [error, setError] = useState(null)
  const { register } = useAuth()
  const navigate = useNavigate()

  const onChange = (e) => {
    const { name, value } = e.target

    // ✅ Restrict Roll Number: only letters & digits, max 10 chars
    if (name === 'rollNumber') {
      if (/^[a-zA-Z0-9]{0,10}$/.test(value)) {
        setForm({ ...form, rollNumber: value })
      }
      return
    }

    setForm({ ...form, [name]: value })
  }

  const onSubmit = async (e) => {
    e.preventDefault()
    setError(null)

    // ✅ Enforce EXACT 10 characters for Roll Number
    if (!/^[a-zA-Z0-9]{10}$/.test(form.rollNumber)) {
      setError('Roll Number must be exactly 10 characters (letters & digits only)')
      return
    }

    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match')
      return
    }

    const y = Number(form.yearOfPassing)
    if (!Number.isInteger(y) || y < 1950 || y > 2100) {
      setError('Enter a valid Year of Passing (e.g., 2025)')
      return
    }

    try {
      const payload = { ...form, role: 'Student' }
      await register(payload)
      navigate('/login')
    } catch (err) {
      setError('Registration failed')
    }
  }

  const resetForm = () => setForm({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
    dateOfBirth: '',
    rollNumber: '',
    hometown: '',
    gender: 'Female',
    role: 'Student',
    yearOfPassing: ''
  })

  const fillDemo = () => {
    const now = Date.now()
    setForm({
      firstName: 'Demo',
      lastName: 'Student',
      email: `demo${now}@example.com`,
      password: 'Demo@1234',
      confirmPassword: 'Demo@1234',
      dateOfBirth: '2004-01-01',
      rollNumber: 'ABCD123456', // ✅ exactly 10 chars
      hometown: 'Demo City',
      gender: 'Female',
      role: 'Student',
      yearOfPassing: String(new Date().getFullYear())
    })
  }

  return (
    <div className='card card-grid-2 card-rounded'>
      <div
        style={{
          width: '100%',
          height: '100%',
          backgroundImage:
            "linear-gradient(to top left, rgba(15,23,42,0.45), rgba(15,23,42,0.15)), url('https://images.unsplash.com/photo-1523580846011-d3a5bc25702b?q=80&w=1200&auto=format&fit=crop')",
          backgroundSize: 'cover',
          backgroundPosition: 'center'
        }}
      />

      <div style={{ padding: 32 }}>
        <div className='form'>
          <div className='form-title'>Student Register</div>
          {error && <div className='error'>{error}</div>}

          <form onSubmit={onSubmit} className='form'>
            <div className='row-2'>
              <div className='field'>
                <div className='label required'>First Name</div>
                <input name='firstName' value={form.firstName} onChange={onChange} />
              </div>
              <div className='field'>
                <div className='label required'>Last Name</div>
                <input name='lastName' value={form.lastName} onChange={onChange} />
              </div>
            </div>

            <div className='row-2'>
              <div className='field'>
                <div className='label required'>Email</div>
                <input name='email' value={form.email} onChange={onChange} />
              </div>
              <div className='field'>
                <div className='label required'>Password</div>
                <input name='password' type='password' value={form.password} onChange={onChange} />
              </div>
            </div>

            <div className='row-2'>
              <div className='field'>
                <div className='label required'>Confirm Password</div>
                <input name='confirmPassword' type='password' value={form.confirmPassword} onChange={onChange} />
              </div>
              <div className='field'>
                <div className='label required'>Date of Birth</div>
                <input name='dateOfBirth' type='date' value={form.dateOfBirth} onChange={onChange} />
              </div>
            </div>

            <div className='row-2'>
              <div className='field'>
                <div className='label required'>Hometown</div>
                <input name='hometown' value={form.hometown} onChange={onChange} />
              </div>
              <div className='field'>
                <div className='label required'>Roll Number</div>
                <input
                  name='rollNumber'
                  value={form.rollNumber}
                  onChange={onChange}
                  maxLength={10}
                />
                <small>Exactly 10 characters (letters & numbers only)</small>
              </div>
            </div>

            <div className='row-2'>
              <div className='field'>
                <div className='label required'>Year of Passing</div>
                <input
                  name='yearOfPassing'
                  value={form.yearOfPassing}
                  onChange={onChange}
                  placeholder='e.g., 2025'
                />
              </div>
              <div />
            </div>

            <div className='row-2'>
              <div className='field'>
                <div className='label required'>Gender</div>
                <div style={{ display: 'flex', gap: 12 }}>
                  <label>
                    <input type='radio' name='gender' value='Female' checked={form.gender === 'Female'} onChange={onChange} /> Female
                  </label>
                  <label>
                    <input type='radio' name='gender' value='Male' checked={form.gender === 'Male'} onChange={onChange} /> Male
                  </label>
                  <label>
                    <input type='radio' name='gender' value='Other' checked={form.gender === 'Other'} onChange={onChange} /> Other
                  </label>
                </div>
              </div>
              <div />
            </div>

            <div className='actions'>
              <span className='label'>*Indicates required field</span>
              <div style={{ display: 'flex', gap: 8 }}>
                <button type='button' className='btn btn-outline' onClick={resetForm}>Reset Form</button>
                <button className='btn btn-primary' type='submit'>Register</button>
              </div>
            </div>
          </form>

          <p>Already have a student account? <Link to='/login'>Student Login</Link></p>
        </div>
      </div>
    </div>
  )
}
