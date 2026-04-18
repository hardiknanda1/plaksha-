import React, { useState } from 'react'
import { useStore, isValidEmail } from '../store/useStore'

export default function LoginPage() {
  const login = useStore(s => s.login)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    if (!isValidEmail(email)) {
      setError('Please use your Plaksha email (e.g. john.ug24@plaksha.edu.in)')
      return
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters')
      return
    }
    setLoading(true)
    await new Promise(r => setTimeout(r, 800))
    const raw = email.split('.')[0]
    const name = raw.charAt(0).toUpperCase() + raw.slice(1)
    login({ id: email.toLowerCase().trim(), name, email: email.toLowerCase().trim() })
    setLoading(false)
  }

  return (
    <div style={S.wrap}>
      {/* Blue hero top */}
      <div style={S.hero}>
        <div style={S.heroOverlay} />
        <div style={S.heroContent}>
          <div style={S.logoCircle}>🏛️</div>
          <h1 style={S.heroTitle}>Plaksha Commons</h1>
          <p style={S.heroSub}>Book hostel resources instantly</p>
        </div>
      </div>

      {/* White form card */}
      <div style={S.card}>
        <h2 style={S.cardTitle}>Sign In</h2>
        <p style={S.cardSub}>Use your Plaksha college email</p>

        <form onSubmit={submit} style={S.form}>
          <div style={S.field}>
            <label style={S.label}>College Email</label>
            <input
              style={S.input}
              type="email"
              placeholder="john.ug24@plaksha.edu.in"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
            />
          </div>

          <div style={S.field}>
            <label style={S.label}>Password</label>
            <input
              style={S.input}
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
            />
          </div>

          {error && <div style={S.errorBox}>{error}</div>}

          <button style={S.btn} type="submit" disabled={loading}>
            {loading
              ? <span style={S.spinner} />
              : 'Sign In'
            }
          </button>
        </form>

        <p style={S.hint}>Only <strong>@plaksha.edu.in</strong> accounts are accepted</p>
      </div>
    </div>
  )
}

const S = {
  wrap: { minHeight: '100vh', background: '#f5f6fa', display: 'flex', flexDirection: 'column' },

  hero: {
    position: 'relative', height: 240,
    background: 'linear-gradient(160deg, #1a7fe8 0%, #1255a8 100%)',
    overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center',
  },
  heroOverlay: {
    position: 'absolute', inset: 0,
    background: 'url(https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&q=60) center/cover no-repeat',
    opacity: 0.18,
  },
  heroContent: { position: 'relative', textAlign: 'center', color: '#fff' },
  logoCircle: { fontSize: 44, marginBottom: 10 },
  heroTitle: { fontFamily: 'Poppins', fontWeight: 700, fontSize: 26, color: '#fff', marginBottom: 6 },
  heroSub:   { fontFamily: 'Poppins', fontSize: 14, color: 'rgba(255,255,255,0.85)' },

  card: {
    background: '#fff', borderRadius: '24px 24px 0 0',
    marginTop: -24, padding: '32px 24px 40px', flex: 1,
    boxShadow: '0 -4px 20px rgba(0,0,0,0.06)',
  },
  cardTitle: { fontFamily: 'Poppins', fontWeight: 700, fontSize: 22, color: '#1a1a1a', marginBottom: 4 },
  cardSub:   { fontSize: 14, color: '#888', marginBottom: 28 },

  form:  { display: 'flex', flexDirection: 'column', gap: 18 },
  field: { display: 'flex', flexDirection: 'column', gap: 6 },
  label: { fontSize: 13, fontWeight: 600, color: '#444' },
  input: {
    background: '#f8f9fb', border: '1.5px solid #e5e7eb', borderRadius: 12,
    padding: '13px 16px', fontSize: 14, color: '#1a1a1a', outline: 'none',
    transition: 'border-color 0.2s',
  },

  errorBox: {
    background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 10,
    padding: '11px 14px', fontSize: 13, color: '#dc2626',
  },

  btn: {
    background: '#1a7fe8', color: '#fff', border: 'none',
    borderRadius: 12, padding: '15px', fontSize: 16, fontWeight: 600,
    fontFamily: 'Poppins', cursor: 'pointer', transition: 'background 0.2s',
    display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 52,
  },
  spinner: {
    width: 22, height: 22, borderRadius: '50%',
    border: '3px solid rgba(255,255,255,0.3)', borderTopColor: '#fff',
    animation: 'spin 0.8s linear infinite', display: 'inline-block',
  },
  hint: { textAlign: 'center', fontSize: 12, color: '#aaa', marginTop: 20 },
}
