import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../state/AuthContext.jsx'
import { api } from '../services/api.js'

export default function StudentDashboard () {
  const { user } = useAuth()
  const [studentProfile, setStudentProfile] = useState(null)
  const [recommendedJobs, setRecommendedJobs] = useState([])
  const [events, setEvents] = useState([])
  const [myEventIds, setMyEventIds] = useState([])
  const [myJobIds, setMyJobIds] = useState([])
  const [pastEvents, setPastEvents] = useState([])
  const [upcomingEvents, setUpcomingEvents] = useState([])
  const [viewReport, setViewReport] = useState(null)

  useEffect(() => {
    const load = async () => {
      if (user?.role === 'Student') {
        try {
          const [profileRes, recRes, eventsRes, myInterestsRes, myAppsRes] = await Promise.all([
            api.get(`/profiles/student/${user.id}`),
            api.get('/recommendations/jobs'),
            api.get('/events'),
            api.get('/events/my-interests'),
            api.get('/jobs/my-applications')
          ])
          setStudentProfile(profileRes.data || null)
          setRecommendedJobs((recRes.data || []).slice(0, 3))
          setEvents((eventsRes.data || []).slice(0, 4))
          setMyEventIds(myInterestsRes.data || [])
          setMyJobIds(myAppsRes.data || [])
        } catch (e) {
          setStudentProfile(null)
          setRecommendedJobs([])
          setEvents([])
          setMyEventIds([])
          setMyJobIds([])
        }
      } else if (user?.role === 'Alumni') {
        try {
          const res = await api.get('/events')
          const all = res.data || []
          const now = new Date()
          const past = all
            .filter(e => new Date(e.date) < now)
            .sort((a, b) => new Date(b.date) - new Date(a.date))
          const upcoming = all
            .filter(e => new Date(e.date) >= now)
            .sort((a, b) => new Date(a.date) - new Date(b.date))
          setPastEvents(past)
          setUpcomingEvents(upcoming)
        } catch (e) {
          setPastEvents([])
          setUpcomingEvents([])
        }
      }
    }
    load()
  }, [user])

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
      <div className='card'>
        <img
          src='https://tse1.mm.bing.net/th/id/OIP.qW2iUvqDp8Q2xumbpCsuFgHaE8?pid=Api&P=0&h=180'
          alt='Alumni friends'
          style={{ width: '100%', height: 180, objectFit: 'cover' }}
        />
        <div style={{ padding: 16 }}>
          <h3>Alumni Friends</h3>
          <p>Expand your network. Reconnect with your alma mater.</p>
          <Link className='btn btn-primary' to='/alumni'>View Alumni</Link>
        </div>
      </div>
      <div className='card'>
        <img
          src='https://tse2.mm.bing.net/th/id/OIP.dQJrmLD1m2AfG6Wk5LhhPAHaF0?pid=Api&P=0&h=180'
          alt='Events'
          style={{ width: '100%', height: 180, objectFit: 'cover' }}
        />
        <div style={{ padding: 16 }}>
          <h3>Events</h3>
          <p>Keep an eye out for our evolving list of events.</p>
          <Link className='btn btn-primary' to='/events'>View Events</Link>
        </div>
      </div>
      <div className='card'>
        <img
          src='https://images.unsplash.com/photo-1488590528505-98d2b5aba04b?q=80&w=800&auto=format&fit=crop'
          alt='Jobs and opportunities'
          style={{ width: '100%', height: 180, objectFit: 'cover' }}
        />
        <div style={{ padding: 16 }}>
          <h3>Jobs & Advertisements</h3>
          <p>Access job listings, internships, and announcements posted by alumni or admin.</p>
          <Link className='btn btn-primary' to='/jobs'>View Jobs & Ads</Link>
        </div>
      </div>
      <div className='card' style={{ gridColumn: '1 / span 3', padding: 16 }}>
        <h3>Welcome, {user?.firstName} {user?.lastName}</h3>
        {user?.role === 'Alumni' && !user?.approved && (
          <div style={{ color: '#b45309' }}>Your alumni account is awaiting admin approval.</div>
        )}
        {user?.role === 'Student' && (
          <div style={{ marginTop: 8, color: '#374151' }}>
            Stay updated with the Portal
          </div>
        )}
      </div>
      {user?.role === 'Alumni' && (
        <>
          <div className='card' style={{ gridColumn: '1 / span 3', padding: 16 }}>
            <h3>Upcoming Events</h3>
            {upcomingEvents.length === 0 && <div style={{ color: '#6b7280' }}>No upcoming events.</div>}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginTop: 12 }}>
              {upcomingEvents.map(e => (
                <div key={e._id} className='card' style={{ padding: 12 }}>
                  <div style={{ fontWeight: 600 }}>{e.title}</div>
                  <div style={{ color: '#374151' }}>{new Date(e.date).toLocaleDateString()} — {e.location || ''}</div>
                  <div style={{ fontSize: 11, color: '#9ca3af', marginTop: 2 }}>Created: {new Date(e.createdAt).toLocaleString()}</div>
                  <Link to='/events' className='btn btn-outline' style={{ marginTop: 8 }}>
                    View in Events
                  </Link>
                </div>
              ))}
            </div>
          </div>
          <div className='card' style={{ gridColumn: '1 / span 3', padding: 16 }}>
            <h3>Past Events & Reports</h3>
            {pastEvents.length === 0 && <div style={{ color: '#6b7280' }}>No past events found.</div>}
            <div style={{ display: 'grid', gap: 16, marginTop: 12 }}>
              {pastEvents.map(e => (
                <div key={e._id} style={{ border: '1px solid #e5e7eb', borderRadius: 8, padding: 16 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
                    <div style={{ fontWeight: 600, fontSize: 18 }}>{e.title}</div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ color: '#6b7280' }}>{new Date(e.date).toLocaleDateString()}</div>
                      <div style={{ fontSize: 11, color: '#9ca3af' }}>Created: {new Date(e.createdAt).toLocaleString()}</div>
                    </div>
                  </div>
                  <div style={{ color: '#374151', marginBottom: 8 }}>{e.location}</div>
                  <p>{e.description}</p>
                  {e.images && e.images.length > 0 && (
                    <div style={{ marginTop: 12, marginBottom: 12 }}>
                      <img 
                        src={e.images[0]} 
                        alt={e.title} 
                        style={{ 
                          width: '100%', 
                          maxHeight: 300, 
                          objectFit: 'cover', 
                          borderRadius: 8,
                          border: '1px solid #e5e7eb'
                        }} 
                      />
                      {e.images.length > 1 && (
                        <div style={{ fontSize: 12, color: '#6b7280', marginTop: 4 }}>
                          + {e.images.length - 1} more photos inside report
                        </div>
                      )}
                    </div>
                  )}
                  {e.report && (
                    <button className='btn btn-primary' style={{ marginTop: 8 }} onClick={() => setViewReport(e)}>Read Report</button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {viewReport && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 100 }}>
          <div className='card' style={{ width: '90%', maxWidth: 800, maxHeight: '90vh', overflowY: 'auto', padding: 24, position: 'relative' }}>
            <button style={{ position: 'absolute', top: 16, right: 16 }} className='btn btn-outline' onClick={() => setViewReport(null)}>Close</button>
            <h2 style={{ paddingRight: 60 }}>{viewReport.title}</h2>
            <div style={{ color: '#6b7280', marginBottom: 16 }}>{new Date(viewReport.date).toLocaleDateString()} — {viewReport.location}</div>

            {viewReport.images && viewReport.images.length > 0 && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12, marginBottom: 16 }}>
                {viewReport.images.map((img, i) => (
                  <img key={i} src={img} alt='Event' style={{ width: '100%', borderRadius: 8, objectFit: 'cover' }} />
                ))}
              </div>
            )}

            <div style={{ whiteSpace: 'pre-wrap', marginBottom: 24, lineHeight: 1.6 }}>{viewReport.report}</div>

            {viewReport.participantsDetails && (
              <div style={{ background: '#f3f4f6', padding: 16, borderRadius: 8 }}>
                <h4 style={{ marginTop: 0 }}>Participants</h4>
                <div style={{ whiteSpace: 'pre-wrap' }}>{viewReport.participantsDetails}</div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Student sections hidden per request: Recommended jobs & Upcoming events */}
      {/* Student job applications tile removed per request */}
    </div>
  )
}
