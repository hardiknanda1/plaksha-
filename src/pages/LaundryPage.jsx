import React, { useState } from 'react'
import { useStore, FLOORS, SLOTS } from '../store/useStore'
import SlotModal from '../components/SlotModal'

const IconRefresh = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#1a7fe8" strokeWidth="2.2" strokeLinecap="round">
    <polyline points="23 4 23 10 17 10"/>
    <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/>
  </svg>
)

export default function LaundryPage({ onBack }) {
  const { getSlotStatus, user } = useStore()
  const [modalSlot, setModalSlot] = useState(null) // { machineId, hour, status, bk }
  const [refresh, setRefresh] = useState(0)

  const now = new Date()
  const curH = now.getHours() + now.getMinutes() / 60

  // Only show slots within today's window: current hour onwards up to +3
  // but display ALL slots 6AM–10PM, graying out beyond window
  const isBookable = (hour) => hour <= curH + 3 && hour + 1 > curH

  const handleCellClick = (machineId, hour) => {
    const { s, bk } = getSlotStatus(machineId, hour)
    if (s === 'past') return
    setModalSlot({ machineId, hour, status: s, bk })
  }

  const handleRefresh = () => setRefresh(r => r + 1)

  return (
    <div style={S.wrap}>
      {/* ── HEADER ── */}
      <div style={S.header}>
        <button style={S.backBtn} onClick={onBack}>
          <span style={{ fontSize: 20, color: '#1a1a1a' }}>←</span>
        </button>
        <span style={S.headerTitle}>Laundry Booking</span>
        <button style={S.refreshBtn} onClick={handleRefresh}>
          <IconRefresh />
        </button>
      </div>

      {/* ── LEGEND ── */}
      <div style={S.legend}>
        <LegendDot color="#2ecc71" label="Available" />
        <LegendDot color="#e74c3c" label="Booked" />
        <LegendDot color="#bdbdbd" label="Unavailable" />
      </div>

      {/* ── SCROLLABLE CONTENT ── */}
      <div style={S.scroll} key={refresh}>
        {FLOORS.map(floor => (
          <div key={floor.id} style={S.floorBlock}>
            {/* Floor heading */}
            <div style={S.floorHeading}>{floor.label}</div>

            {/* Each machine in this floor */}
            {floor.machines.map(machineId => {
              return (
                <div key={machineId} style={S.machineBlock}>
                  {/* Machine label */}
                  <div style={S.machineLabel}>
                    <span style={S.machineDroplet}>💧</span>
                    <span style={S.machineName}>{machineId}</span>
                  </div>

                  {/* Horizontal slot scroll */}
                  <div style={S.slotsScroll}>
                    <div style={S.slotsRow}>
                      {SLOTS.map(slot => {
                        const { s, bk } = getSlotStatus(machineId, slot.hour)
                        const clickable = s !== 'past'
                        return (
                          <SlotCell
                            key={slot.hour}
                            label={slot.label}
                            status={s}
                            onClick={clickable ? () => handleCellClick(machineId, slot.hour) : undefined}
                          />
                        )
                      })}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        ))}

        <div style={{ height: 80 }} />
      </div>

      {/* ── MODAL ── */}
      {modalSlot && (
        <SlotModal
          slot={modalSlot}
          onClose={() => setModalSlot(null)}
        />
      )}
    </div>
  )
}

function LegendDot({ color, label }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
      <div style={{ width: 9, height: 9, borderRadius: '50%', background: color }} />
      <span style={{ fontSize: 12, color: '#555' }}>{label}</span>
    </div>
  )
}

function SlotCell({ label, status, onClick }) {
  const colors = {
    available:   { bg: '#2ecc71', text: '#fff', border: '#27ae60' },
    booked:      { bg: '#e74c3c', text: '#fff', border: '#c0392b' },
    mine:        { bg: '#1a7fe8', text: '#fff', border: '#1565c5' },
    unavailable: { bg: '#e0e0e0', text: '#999', border: '#bdbdbd' },
    past:        { bg: '#eeeeee', text: '#bbb', border: '#e0e0e0' },
    beyond:      { bg: '#e0e0e0', text: '#999', border: '#bdbdbd' },
  }
  const c = colors[status] || colors.unavailable

  return (
    <button
      style={{
        minWidth: 88, height: 42, borderRadius: 10,
        background: c.bg, color: c.text,
        border: `1.5px solid ${c.border}`,
        fontSize: 13, fontWeight: 600, fontFamily: 'Poppins',
        cursor: onClick ? 'pointer' : 'default',
        flexShrink: 0, transition: 'opacity 0.15s',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}
      onClick={onClick}
    >
      {label}
    </button>
  )
}

const S = {
  wrap: { display: 'flex', flexDirection: 'column', height: '100vh', background: '#fff' },

  /* Header */
  header: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    padding: '14px 20px', borderBottom: '1px solid #f0f0f0', background: '#fff',
    flexShrink: 0,
  },
  backBtn:     { background: 'none', border: 'none', cursor: 'pointer', padding: 4, display: 'flex', alignItems: 'center' },
  headerTitle: { fontFamily: 'Poppins', fontWeight: 700, fontSize: 17, color: '#1a1a1a' },
  refreshBtn:  { background: 'none', border: 'none', cursor: 'pointer', padding: 4, display: 'flex', alignItems: 'center' },

  /* Legend */
  legend: {
    display: 'flex', gap: 18, padding: '10px 20px',
    borderBottom: '1px solid #f0f0f0', background: '#fff', flexShrink: 0,
  },

  /* Scroll */
  scroll: { flex: 1, overflowY: 'auto', overflowX: 'hidden' },

  /* Floor block */
  floorBlock: { padding: '18px 0 4px' },
  floorHeading: {
    fontFamily: 'Poppins', fontWeight: 700, fontSize: 16, color: '#1a1a1a',
    padding: '0 20px 10px',
    borderBottom: '2px solid #f0f0f0', marginBottom: 12,
  },

  /* Machine block */
  machineBlock: { padding: '0 20px 16px' },
  machineLabel: { display: 'flex', alignItems: 'center', gap: 6, marginBottom: 10 },
  machineDroplet: { fontSize: 18 },
  machineName: { fontFamily: 'Poppins', fontWeight: 600, fontSize: 14, color: '#1a1a1a' },

  /* Slots */
  slotsScroll: { overflowX: 'auto', marginRight: -20, paddingRight: 20 },
  slotsRow: { display: 'flex', gap: 8, paddingBottom: 4 },
}
