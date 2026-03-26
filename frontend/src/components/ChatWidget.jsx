import { useEffect, useRef, useState } from 'react'
import { useAuth } from '../state/AuthContext.jsx'
import { api } from '../services/api.js'

export default function ChatWidget () {
  const { user } = useAuth()
  const [open, setOpen] = useState(true)
  const [messages, setMessages] = useState([])
  const [text, setText] = useState('')
  const [loading, setLoading] = useState(false)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState(null)
  const bottomRef = useRef(null)

  const canChat = !!user && (user.role === 'Student' || user.role === 'Admin')

  const load = async () => {
    if (!canChat) return
    try {
      setLoading(true)
      const res = await api.get('/chat')
      setMessages(res.data || [])
      setError(null)
    } catch (e) {
      setError('Unable to load chat')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
    const id = setInterval(load, 5000)
    return () => clearInterval(id)
  }, [user])

  useEffect(() => {
    if (bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: 'smooth' })
    }
  }, [messages, open])

  const send = async (e) => {
    e.preventDefault()
    if (!text.trim() || sending) return
    try {
      setSending(true)
      await api.post('/chat', { message: text.trim() })
      setText('')
      await load()
    } catch (e) {
      setError('Unable to send message')
    } finally {
      setSending(false)
    }
  }

  if (!canChat) return null

  return (
    <div
      style={{
        position: 'fixed',
        right: 16,
        bottom: 16,
        width: open ? 320 : 120,
        zIndex: 50,
        fontSize: 14
      }}
    >
      <div
        style={{
          background: '#1e3a8a',
          color: '#ffffff',
          borderRadius: open ? '12px 12px 0 0' : 999,
          padding: '8px 12px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          cursor: 'pointer',
          boxShadow: '0 4px 10px rgba(0,0,0,0.3)'
        }}
        onClick={() => setOpen(o => !o)}
      >
        <span>{open ? 'Public chat' : 'Chat'}</span>
        <span style={{ fontSize: 18 }}>{open ? '▾' : '▴'}</span>
      </div>
      {open && (
        <div
          style={{
            background: '#ffffff',
            borderRadius: '0 0 12px 12px',
            boxShadow: '0 10px 25px rgba(0,0,0,0.25)',
            display: 'flex',
            flexDirection: 'column',
            maxHeight: 380
          }}
        >
          <div style={{ padding: 8, borderBottom: '1px solid #e5e7eb', color: '#6b7280' }}>
            Messages are visible to all students and admins.
          </div>
          <div
            style={{
              padding: 8,
              overflowY: 'auto',
              flex: 1,
              background: '#f9fafb'
            }}
          >
            {loading && messages.length === 0 && (
              <div style={{ color: '#6b7280' }}>Loading chat…</div>
            )}
            {!loading && messages.length === 0 && (
              <div style={{ color: '#6b7280' }}>No messages yet. Say hello.</div>
            )}
            {messages.map(m => {
              const mine =
                (m.user && m.user._id === user.id) ||
                (!m.user && m.role === user.role && user.role === 'Admin')
              const displayName = m.user
                ? `${m.user.firstName} ${m.user.lastName}`
                : (m.name || 'User')
              const displayRole = m.user?.role || m.role || ''
              return (
                <div
                  key={m._id}
                  style={{
                    marginBottom: 6,
                    display: 'flex',
                    justifyContent: mine ? 'flex-end' : 'flex-start'
                  }}
                >
                  <div
                    style={{
                      maxWidth: '80%',
                      padding: 6,
                      borderRadius: 8,
                      background: mine ? '#2563eb' : '#e5e7eb',
                      color: mine ? '#ffffff' : '#111827'
                    }}
                  >
                    <div style={{ fontSize: 11, opacity: 0.85 }}>
                      {displayName} · {displayRole}
                    </div>
                    <div>{m.message}</div>
                  </div>
                </div>
              )
            })}
            <div ref={bottomRef} />
          </div>
          {error && (
            <div style={{ padding: 6, color: '#b91c1c', fontSize: 12 }}>{error}</div>
          )}
          <form onSubmit={send} style={{ display: 'flex', padding: 8, borderTop: '1px solid #e5e7eb', gap: 4 }}>
            <input
              value={text}
              onChange={e => setText(e.target.value)}
              placeholder='Type a message'
              style={{ flex: 1, borderRadius: 6, border: '1px solid #d1d5db', padding: '6px 8px' }}
            />
            <button
              type='submit'
              disabled={!text.trim() || sending}
              className='btn btn-primary'
              style={{ padding: '6px 10px' }}
            >
              Send
            </button>
          </form>
        </div>
      )}
    </div>
  )
}
