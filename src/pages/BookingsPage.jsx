import React from 'react'
import { useStore, SLOTS, FLOORS } from '../store/useStore'

export default function BookingsPage({ onBack }) {
  const { user, todayBooking, bookings, cancelSlot, strikes, notifications, markAllRead } = useStore()

  const tb = todayBooking[user?.id]
  const activeKey = tb?.date === new Date().toDateString() ? tb?.key : null
  const activeBooking = activeKey && bookings[activeKey] ? { ...tb, key: activeKey } : null

  const slot = activeBooking ? SLOTS.find(s => s.hour === activeBooking.hour) : null
  const floor = activeBooking ? FLOORS.find(f => f.machines.includes(activeBooking.machineId)) : null
  const userStrikes = strikes[user?.id] || 0
  const myNotifs = notifications.filter(n => n.userId === user?.id).slice(0, 10)

  const handleCancel = () => {
    if (activeBooking) cancelSlot(activeBooking.key)
  }

  return (
    <div style={S.wrap}>
      <div style={S.header}>
        <button style={S.back} onClick={onBack}>← Back</button>
        <span style={S.title}>My Bookings</span>
        <div style={{ width: 60 }} />
      </div>

      <div style={S.scroll}>

        {/* User card */}
        <div style={S.card}>
          <div style={S.avatar}>{user?.name?.slice(0, 2).toUpperCase()}</div>
          <div style={S.userInfo}>
            <div style={S.userName}>{user?.name}</div>
            <div style={S.userId}>{user?.id}</div>
          </div>
          <div style={S.strikePill}>
            ⚠️ {userStrikes}/3
          </div>
        </div>

        {/* Active booking */}
        <div style={S.sectionLabel}>Today's Booking</div>
        {activeBooking && slot && floor ? (
          <div style={S.bookingCard}>
            <div style={S.bkTop}>
              <span style={{ fontSize: 28 }}>💧</span>
              <span style={S.bkBadge}>Active</span>
            </div>
            <div style={S.bkMachine}>{activeBooking.machineId}</div>
            <div style={S.bkFloor}>{floor.label}</div>
            <div style={S.bkTime}>
              {slot.label} → {SLOTS.find(s => s.hour === activeBooking.hour + 1)?.label || 'End'}
            </div>
            <button style={S.cancelBtn} onClick={handleCancel}>Cancel Booking</button>
          </div>
        ) : (
          <div style={S.emptyCard}>
            <div style={{ fontSize: 40, marginBottom: 10 }}>📭</div>
            <div style={S.emptyTitle}>No bookings today</div>
            <div style={S.emptySub}>Go to Laundry to book a slot</div>
          </div>
        )}

        {/* Notifications */}
        <div style={S.sectionLabel}>Recent Notifications</div>
        {myNotifs.length === 0 ? (
          <div style={S.emptyCard}>
            <div style={{ fontSize: 32, marginBottom: 8 }}>🔔</div>
            <div style={S.emptyTitle}>No notifications yet</div>
          </div>
        ) : (
          <div style={S.notifList}>
            {myNotifs.map(n => (
              <div key={n.id} style={{ ...S.notifItem, background: n.read ? '#fff' : '#f0f7ff' }}>
                <div style={S.notifMsg}>{n.msg}</div>
                <div style={S.notifTime}>{new Date(n.ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                {!n.read && <div style={S.unreadDot} />}
              </div>
            ))}
          </div>
        )}

        {/* Rules */}
        <div style={S.sectionLabel}>Booking Rules</div>
        <div style={S.rulesCard}>
          {['🕐 Max 1 booking per day', '⏰ Only bookable within next 3 hours', '⚠️ 3 no-shows = 24hr ban', '✋ Please cancel if you don\'t need the slot'].map(r => (
            <div key={r} style={S.rule}>{r}</div>
          ))}
        </div>

        <div style={{ height: 40 }} />
      </div>
    </div>
  )
}

const S = {
  wrap:  { display: 'flex', flexDirection: 'column', height: '100vh', background: '#f5f6fa' },
  header: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 20px', background: '#fff', borderBottom: '1px solid #eee', flexShrink: 0 },
  back:  { fontSize: 14, color: '#1a7fe8', background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'Poppins', fontWeight: 500 },
  title: { fontFamily: 'Poppins', fontWeight: 700, fontSize: 17, color: '#1a1a1a' },
  scroll: { flex: 1, overflowY: 'auto', padding: '16px 16px 0' },

  card: { background: '#fff', borderRadius: 16, padding: '16px 18px', display: 'flex', alignItems: 'center', gap: 14, boxShadow: '0 2px 10px rgba(0,0,0,0.06)', marginBottom: 20 },
  avatar: { width: 46, height: 46, borderRadius: '50%', background: '#1a7fe8', color: '#fff', fontFamily: 'Poppins', fontWeight: 700, fontSize: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  userInfo: { flex: 1 },
  userName: { fontFamily: 'Poppins', fontWeight: 600, fontSize: 15, color: '#1a1a1a' },
  userId:   { fontSize: 12, color: '#999', marginTop: 2 },
  strikePill: { background: '#fff3cd', color: '#856404', border: '1px solid #ffc107', borderRadius: 20, padding: '4px 10px', fontSize: 12, fontWeight: 600 },

  sectionLabel: { fontFamily: 'Poppins', fontWeight: 700, fontSize: 15, color: '#1a1a1a', marginBottom: 10 },

  bookingCard: { background: '#fff', borderRadius: 16, padding: '20px', boxShadow: '0 2px 10px rgba(0,0,0,0.07)', marginBottom: 20 },
  bkTop:     { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  bkBadge:   { background: '#d4edda', color: '#155724', borderRadius: 20, padding: '4px 12px', fontSize: 12, fontWeight: 600 },
  bkMachine: { fontFamily: 'Poppins', fontWeight: 700, fontSize: 18, color: '#1a1a1a', marginBottom: 2 },
  bkFloor:   { fontSize: 13, color: '#888', marginBottom: 10 },
  bkTime:    { fontFamily: 'Poppins', fontWeight: 600, fontSize: 16, color: '#1a7fe8', marginBottom: 16 },
  cancelBtn: { width: '100%', background: '#fff0f0', color: '#e74c3c', border: '1px solid #fecaca', borderRadius: 10, padding: '12px', fontSize: 14, fontWeight: 600, fontFamily: 'Poppins', cursor: 'pointer' },

  emptyCard: { background: '#fff', borderRadius: 16, padding: '32px', textAlign: 'center', boxShadow: '0 2px 10px rgba(0,0,0,0.05)', marginBottom: 20 },
  emptyTitle: { fontFamily: 'Poppins', fontWeight: 600, fontSize: 16, color: '#1a1a1a', marginBottom: 4 },
  emptySub:   { fontSize: 13, color: '#aaa' },

  notifList: { display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 20 },
  notifItem: { borderRadius: 12, padding: '13px 16px', boxShadow: '0 1px 6px rgba(0,0,0,0.05)', position: 'relative', border: '1px solid #eee' },
  notifMsg:  { fontSize: 14, color: '#1a1a1a', marginBottom: 3 },
  notifTime: { fontSize: 11, color: '#aaa' },
  unreadDot: { position: 'absolute', top: 14, right: 14, width: 8, height: 8, borderRadius: '50%', background: '#1a7fe8' },

  rulesCard: { background: '#fff', borderRadius: 16, padding: '16px 18px', boxShadow: '0 2px 10px rgba(0,0,0,0.05)', marginBottom: 20 },
  rule: { fontSize: 13, color: '#555', padding: '8px 0', borderBottom: '1px solid #f5f5f5' },
}
