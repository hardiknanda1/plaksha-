import React, { useState } from 'react'
import { useStore } from '../store/useStore'
import heroBanner from '../../Pink Green Bold Aesthetic Girlboss Promo Instagram Post.png'
import laundryCategoryImage from '../../image.png'

const CATEGORIES = [
  {
    id: 'laundry',
    label: 'Laundry',
    icon: '',
    img: laundryCategoryImage,
    available: true,
  },
  {
    id: 'meeting',
    label: 'Meeting Rooms',
    icon: '👥',
    img: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=800&q=70',
    available: false,
  },
  {
    id: 'kitchen',
    label: 'Kitchen',
    icon: '🍳',
    img: 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=800&q=70',
    available: false,
  },
]

// Icons for bottom tab
const IconHome = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
    <path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/>
  </svg>
)
const IconBookings = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/>
    <line x1="8" y1="18" x2="21" y2="18"/>
    <line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/>
    <line x1="3" y1="18" x2="3.01" y2="18"/>
  </svg>
)
const IconProfile = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
    <circle cx="12" cy="7" r="4"/>
  </svg>
)
const IconLaundry = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M3 6l1 14h16l1-14H3z"/><path d="M3 6h18"/>
    <circle cx="12" cy="13" r="4"/>
  </svg>
)

export default function HomePage({ onGoLaundry, onGoBookings, onGoProfile }) {
  const { user, notifications } = useStore()
  const firstName = user?.name || 'Friend'
  const unread = notifications.filter(n => n.userId === user?.id && !n.read).length
  const [activeTab, setActiveTab] = useState('home')

  const handleCategory = (cat) => {
    if (!cat.available) return
    if (cat.id === 'laundry') onGoLaundry()
  }

  return (
    <div style={S.wrap}>
      {/* ── SCROLL CONTENT ── */}
      <div style={S.scroll}>
        {/* ── HERO BANNER ── */}
        <div style={S.hero}>
          <img src={heroBanner} alt="Hero banner" style={S.heroImg} />
        </div>

        <div style={S.contentPad}>

        {/* Greeting card */}
        <div style={S.greetCard}>
          <div style={S.greetName}>Hi, {firstName}!</div>
          <div style={S.greetSub}>What would you like to book today?</div>
        </div>

        {/* Resources heading */}
        <div style={S.sectionHead}>Resources</div>

        {/* Category cards */}
        <div style={S.catList}>
          {CATEGORIES.map(cat => (
            <button
              key={cat.id}
              style={{ ...S.catCard, ...(cat.available ? {} : S.catCardDim) }}
              onClick={() => handleCategory(cat)}
            >
              <div style={S.catImgWrap}>
                <img src={cat.img} alt={cat.label} style={S.catImg} />
                <div style={S.catImgOverlay} />
                {!cat.available && (
                  <div style={S.soonBadge}>Coming Soon</div>
                )}
                {/* Center icon + label */}
                <div style={S.catCenter}>
                  <span style={S.catIcon}>{cat.icon}</span>
                  <span style={S.catLabel}>{cat.label}</span>
                </div>
              </div>
            </button>
          ))}
        </div>

        <div style={{ height: 80 }} />
        </div>
      </div>

      {/* ── BOTTOM TAB BAR ── */}
      <div style={S.tabBar}>
        {[
          { id: 'home',     label: 'Home',       Icon: IconHome,     action: () => setActiveTab('home') },
          { id: 'bookings', label: 'My Bookings', Icon: IconBookings, action: () => { setActiveTab('bookings'); onGoBookings?.() } },
          { id: 'profile',  label: 'Profile',     Icon: IconProfile,  action: () => { setActiveTab('profile'); onGoProfile?.() } },
          { id: 'laundry',  label: 'laundry',     Icon: IconLaundry,  action: () => { setActiveTab('laundry'); onGoLaundry() } },
        ].map(t => (
          <button key={t.id} style={S.tabBtn} onClick={t.action}>
            <span style={{ color: activeTab === t.id ? '#1a7fe8' : '#aaa', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <t.Icon />
            </span>
            <span style={{ fontSize: 10, color: activeTab === t.id ? '#1a7fe8' : '#aaa', marginTop: 2 }}>{t.label}</span>
          </button>
        ))}
      </div>
    </div>
  )
}

const S = {
  wrap: { display: 'flex', flexDirection: 'column', height: '100vh', background: '#f5f6fa', position: 'relative', overflow: 'hidden' },

  /* Hero */
  hero: { position: 'relative', flexShrink: 0, overflow: 'visible' },
  heroImg: {
    width: '100%',
    height: 'auto',
    display: 'block',
    objectFit: 'contain',
  },
  heroOverlay: {
    position: 'absolute', inset: 0,
    background: 'linear-gradient(160deg, rgba(26,127,232,0.82) 0%, rgba(16,80,160,0.88) 100%)',
  },
  heroText: { position: 'absolute', bottom: 28, left: 20, right: 70 },
  heroH1: {
    fontFamily: 'Poppins', fontWeight: 800, fontSize: 26, color: '#fff',
    lineHeight: 1.25, whiteSpace: 'pre-line', marginBottom: 8,
    textShadow: '0 2px 8px rgba(0,0,0,0.2)',
  },
  heroP: { fontSize: 14, color: 'rgba(255,255,255,0.88)', fontWeight: 400 },
  bellBtn: {
    position: 'absolute', top: 16, right: 16,
    background: 'rgba(255,255,255,0.2)', border: 'none', borderRadius: '50%',
    width: 40, height: 40, display: 'flex', alignItems: 'center', justifyContent: 'center',
    cursor: 'pointer', backdropFilter: 'blur(4px)',
  },
  bellBadge: {
    position: 'absolute', top: -2, right: -2,
    background: '#e74c3c', color: '#fff', borderRadius: '50%',
    width: 16, height: 16, fontSize: 9, fontWeight: 700,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
  },

  /* Scroll area */
  scroll: { flex: 1, overflowY: 'auto' },
  contentPad: { padding: '0 16px' },

  /* Greeting card */
  greetCard: {
    background: '#fff', borderRadius: 16, padding: '18px 20px',
    margin: '16px 0', boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
  },
  greetName: { fontFamily: 'Poppins', fontWeight: 700, fontSize: 18, color: '#1a1a1a', marginBottom: 4 },
  greetSub:  { fontSize: 14, color: '#888' },

  /* Section */
  sectionHead: { fontFamily: 'Poppins', fontWeight: 700, fontSize: 18, color: '#1a1a1a', marginBottom: 12 },

  /* Category cards */
  catList: { display: 'flex', flexDirection: 'column', gap: 14 },
  catCard: {
    background: 'none', border: 'none', padding: 0,
    borderRadius: 18, overflow: 'hidden', cursor: 'pointer',
    boxShadow: '0 3px 16px rgba(0,0,0,0.1)', display: 'block', width: '100%',
    transition: 'transform 0.15s',
  },
  catCardDim: { opacity: 0.85, cursor: 'default' },
  catImgWrap: { position: 'relative', height: 150, overflow: 'hidden' },
  catImg: { width: '100%', height: '100%', objectFit: 'cover' },
  catImgOverlay: { position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.32)' },
  catCenter: {
    position: 'absolute', inset: 0,
    display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6,
  },
  catIcon:  { fontSize: 32 },
  catLabel: { fontFamily: 'Poppins', fontWeight: 700, fontSize: 20, color: '#fff', textShadow: '0 2px 6px rgba(0,0,0,0.4)' },
  soonBadge: {
    position: 'absolute', top: 10, right: 10,
    background: 'rgba(0,0,0,0.55)', color: '#fff', borderRadius: 20,
    padding: '4px 10px', fontSize: 11, fontWeight: 600, backdropFilter: 'blur(4px)',
  },

  /* Bottom tabs */
  tabBar: {
    position: 'absolute', bottom: 0, left: 0, right: 0, height: 60,
    background: '#fff', borderTop: '1px solid #eee',
    display: 'flex', alignItems: 'stretch',
    boxShadow: '0 -3px 12px rgba(0,0,0,0.06)',
  },
  tabBtn: {
    flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
    gap: 2, background: 'none', border: 'none', cursor: 'pointer', padding: '6px 0',
  },
}
