import React, { useState } from 'react'
import { useStore, SLOTS, FLOORS } from '../store/useStore'

export default function SlotModal({ slot, onClose }) {
  const { user, bookSlot, cancelSlot, joinWaitlist, waitlist, slotKey, todayBooking } = useStore()
  const [state, setState] = useState('idle') // idle | loading | done | error
  const [msg, setMsg]     = useState('')
  const [waitlisted, setWaitlisted] = useState(false)

  const { machineId, hour, status, bk } = slot
  const slotLabel = SLOTS.find(s => s.hour === hour)?.label || ''
  const nextLabel = SLOTS.find(s => s.hour === hour + 1)?.label || 'End'
  const floor = FLOORS.find(f => f.machines.includes(machineId))
  const key = slotKey(machineId, hour)
  const wl = waitlist[key] || []
  const hasTodayBooking = todayBooking[user?.id]?.date === new Date().toDateString()

  const doBook = async () => {
    setState('loading')
    await new Promise(r => setTimeout(r, 600))
    const r = bookSlot(machineId, hour)
    if (r.ok) { setState('done'); setMsg(`Booked! ${machineId} · ${slotLabel}`) }
    else       { setState('error'); setMsg(r.msg) }
  }

  const doCancel = async () => {
    setState('loading')
    await new Promise(r => setTimeout(r, 400))
    cancelSlot(key)
    setState('done')
    setMsg('Booking cancelled successfully.')
  }

  const doWaitlist = () => {
    const r = joinWaitlist(machineId, hour)
    if (r.ok) setWaitlisted(true)
    else setMsg(r.msg || 'Already in waitlist')
  }

  const isLoading = state === 'loading'
  const isDone    = state === 'done'

  return (
    <div style={S.overlay} onClick={e => e.target === e.currentTarget && onClose()}>
      <div style={S.sheet}>
        {/* Handle */}
        <div style={S.handle} />

        {/* Close */}
        <button style={S.closeX} onClick={onClose}>✕</button>

        {/* Machine info */}
        <div style={S.machineRow}>
          <div style={S.machineIconBox}>💧</div>
          <div>
            <div style={S.machineName}>{machineId}</div>
            <div style={S.machineFloor}>{floor?.label} · Washing Machine</div>
          </div>
        </div>

        {/* Time */}
        <div style={S.timeRow}>
          <span style={S.timeVal}>{slotLabel}</span>
          <span style={S.timeDash}> – </span>
          <span style={S.timeVal}>{nextLabel}</span>
        </div>
        <div style={S.timeSub}>1 hour slot</div>

        {/* Status chip */}
        <div style={{ ...S.chip, ...(
          status === 'available' ? S.chipGreen :
          status === 'mine'      ? S.chipBlue  : S.chipRed
        )}}>
          { status === 'available' ? '✓ Available' :
            status === 'mine'      ? '★ Your Slot' :
            status === 'booked'    ? '✗ Booked'    : 'Out of window' }
        </div>

        {/* Body */}
        {!isDone ? (
          <>
            {/* Show who booked */}
            {status === 'booked' && bk && (
              <div style={S.bookerCard}>
                <div style={S.bookerAvatar}>{bk.userName?.slice(0,2).toUpperCase()}</div>
                <div>
                  <div style={S.bookerName}>{bk.userName}</div>
                  <div style={S.bookerId}>{bk.userId}</div>
                  <div style={S.bookerTime}>Booked at {new Date(bk.bookedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                </div>
              </div>
            )}

            {/* Waitlist row */}
            {status === 'booked' && (
              <div style={S.waitRow}>
                <span style={S.waitCount}>{wl.length} in waitlist</span>
                {!wl.find(w => w.userId === user?.id) && !waitlisted && !hasTodayBooking ? (
                  <button style={S.waitBtn} onClick={doWaitlist}>Join Waitlist</button>
                ) : (waitlisted || wl.find(w => w.userId === user?.id)) ? (
                  <span style={S.inWait}>✓ In waitlist</span>
                ) : null}
              </div>
            )}

            {/* Book */}
            {status === 'available' && (
              <>
                {hasTodayBooking && (
                  <div style={S.warnBox}>⚠️ You already have a booking today. Cancel it first.</div>
                )}
                <button
                  style={{ ...S.bookBtn, opacity: (isLoading || hasTodayBooking) ? 0.65 : 1 }}
                  onClick={doBook}
                  disabled={isLoading || hasTodayBooking}
                >
                  {isLoading ? <span style={S.spinner} /> : '⚡  Book This Slot'}
                </button>
              </>
            )}

            {/* Cancel own */}
            {status === 'mine' && (
              <button style={S.cancelBtn} onClick={doCancel} disabled={isLoading}>
                {isLoading ? <span style={{ ...S.spinner, borderTopColor: '#e74c3c' }} /> : 'Cancel My Booking'}
              </button>
            )}

            {/* Error msg */}
            {state === 'error' && <div style={S.errMsg}>{msg}</div>}
          </>
        ) : (
          <div style={S.successBox}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>
              {msg.includes('cancel') ? '🗑️' : '✅'}
            </div>
            <div style={S.successMsg}>{msg}</div>
            <button style={S.doneBtn} onClick={onClose}>Done</button>
          </div>
        )}
      </div>
    </div>
  )
}

const S = {
  overlay: { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', zIndex: 300, display: 'flex', alignItems: 'flex-end', justifyContent: 'center' },
  sheet: {
    background: '#fff', borderRadius: '22px 22px 0 0',
    padding: '12px 24px 40px', width: '100%', maxWidth: 430,
    position: 'relative', maxHeight: '88vh', overflowY: 'auto',
  },
  handle: { width: 40, height: 4, background: '#e0e0e0', borderRadius: 4, margin: '0 auto 20px', display: 'block' },
  closeX: { position: 'absolute', top: 16, right: 18, width: 30, height: 30, borderRadius: '50%', background: '#f5f5f5', border: 'none', fontSize: 14, color: '#555', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' },

  machineRow: { display: 'flex', alignItems: 'center', gap: 14, marginBottom: 18 },
  machineIconBox: { width: 48, height: 48, borderRadius: 14, background: '#e8f4fd', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24 },
  machineName:  { fontFamily: 'Poppins', fontWeight: 700, fontSize: 17, color: '#1a1a1a' },
  machineFloor: { fontSize: 13, color: '#888', marginTop: 2 },

  timeRow: { display: 'flex', alignItems: 'center', marginBottom: 4 },
  timeVal: { fontFamily: 'Poppins', fontWeight: 800, fontSize: 28, color: '#1a1a1a' },
  timeDash: { fontFamily: 'Poppins', fontSize: 22, color: '#ccc', margin: '0 6px' },
  timeSub: { fontSize: 13, color: '#aaa', marginBottom: 16 },

  chip: { display: 'inline-flex', borderRadius: 100, padding: '6px 16px', fontSize: 13, fontWeight: 600, marginBottom: 20 },
  chipGreen: { background: '#d4edda', color: '#155724' },
  chipBlue:  { background: '#d0e8fb', color: '#0c5490' },
  chipRed:   { background: '#fde8e8', color: '#a51f1f' },

  bookerCard: { background: '#f9f9f9', border: '1px solid #eee', borderRadius: 14, padding: 16, display: 'flex', gap: 14, marginBottom: 14 },
  bookerAvatar: { width: 44, height: 44, borderRadius: '50%', background: '#fde8e8', color: '#e74c3c', fontFamily: 'Poppins', fontWeight: 700, fontSize: 15, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  bookerName: { fontWeight: 600, fontSize: 15, color: '#1a1a1a', marginBottom: 2 },
  bookerId:   { fontSize: 12, color: '#999', marginBottom: 2 },
  bookerTime: { fontSize: 11, color: '#bbb' },

  waitRow:  { display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: '#f9f9f9', borderRadius: 12, padding: '12px 16px', marginBottom: 14 },
  waitCount: { fontSize: 13, color: '#555' },
  waitBtn:  { fontSize: 13, fontWeight: 600, color: '#1a7fe8', background: '#e8f2fd', border: 'none', borderRadius: 8, padding: '7px 14px', cursor: 'pointer', fontFamily: 'Poppins' },
  inWait:   { fontSize: 13, color: '#2ecc71', fontWeight: 600 },

  warnBox: { background: '#fff8e1', border: '1px solid #ffe082', borderRadius: 10, padding: '11px 14px', fontSize: 13, color: '#8a6d00', marginBottom: 12 },

  bookBtn: {
    width: '100%', background: '#1a7fe8', color: '#fff', border: 'none',
    borderRadius: 14, padding: '16px', fontSize: 16, fontWeight: 700,
    fontFamily: 'Poppins', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
  },
  cancelBtn: {
    width: '100%', background: '#fff0f0', color: '#e74c3c', border: '1px solid #fecaca',
    borderRadius: 14, padding: '14px', fontSize: 15, fontWeight: 600,
    fontFamily: 'Poppins', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
  },
  spinner: { width: 22, height: 22, borderRadius: '50%', border: '3px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', animation: 'spin 0.8s linear infinite', display: 'inline-block' },
  errMsg: { marginTop: 12, fontSize: 13, color: '#e74c3c', textAlign: 'center' },

  successBox: { textAlign: 'center', paddingTop: 12 },
  successMsg: { fontSize: 15, color: '#1a1a1a', marginBottom: 24, lineHeight: 1.5 },
  doneBtn: { background: '#1a7fe8', color: '#fff', border: 'none', borderRadius: 12, padding: '13px 36px', fontSize: 15, fontWeight: 600, fontFamily: 'Poppins', cursor: 'pointer' },
}
