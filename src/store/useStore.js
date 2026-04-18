import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export const isValidEmail = (email) =>
  /^[a-zA-Z]+\.(ug|pg)\d{2}@plaksha\.edu(\.in)?$/.test(email.trim())

// 2 machines per floor, 4 floors
export const FLOORS = [
  { id: 'F1', label: 'Floor 1', machines: ['Floor 1 - Machine 1', 'Floor 1 - Machine 2'] },
  { id: 'F3', label: 'Floor 3', machines: ['Floor 3 - Machine 1', 'Floor 3 - Machine 2'] },
  { id: 'F5', label: 'Floor 5', machines: ['Floor 5 - Machine 1', 'Floor 5 - Machine 2'] },
  { id: 'F7', label: 'Floor 7', machines: ['Floor 7 - Machine 1', 'Floor 7 - Machine 2'] },
]

// All machines flat list
export const ALL_MACHINES = FLOORS.flatMap(f => f.machines)

// Slots: 6 AM to 10 PM (hour slots)
export const SLOTS = Array.from({ length: 17 }, (_, i) => {
  const h = 6 + i
  const suffix = h < 12 ? 'AM' : 'PM'
  const display = h === 12 ? 12 : h > 12 ? h - 12 : h
  return { hour: h, label: `${display}:00 ${suffix}` }
})

const today = () => new Date().toDateString()

export const useStore = create(
  persist(
    (set, get) => ({
      user: { id: 'guest@plaksha.edu.in', name: 'Guest', email: 'guest@plaksha.edu.in' },,
      // bookings: { [machineId_hour_date]: { userId, userName, bookedAt } }
      bookings: {},
      // waitlist: { [machineId_hour_date]: [{ userId, userName }] }
      waitlist: {},
      // strikes: { [userId]: count }
      strikes: {},
      // todayBooking: { [userId]: { machineId, hour, key, date } }
      todayBooking: {},
      // notifications: [{ id, userId, msg, read, ts }]
      notifications: [],

      login: (user) => set({ user }),
      logout: () => set({ user: null }),

      slotKey: (machineId, hour) => `${machineId}__${hour}__${today()}`,

      getSlotStatus: (machineId, hour) => {
        const { user, bookings, slotKey } = get()
        const now = new Date()
        const curH = now.getHours() + now.getMinutes() / 60
        const key = slotKey(machineId, hour)
        const bk = bookings[key]

        if (hour + 1 <= curH)              return { s: 'past' }
        if (hour > curH + 3)               return { s: 'unavailable' }
        if (bk && bk.userId === user?.id)  return { s: 'mine',    bk }
        if (bk)                            return { s: 'booked',  bk }
        return { s: 'available' }
      },

      bookSlot: (machineId, hour) => {
        const { user, bookings, todayBooking, strikes, slotKey } = get()
        if (!user) return { ok: false, msg: 'Not logged in' }

        const tb = todayBooking[user.id]
        if (tb && tb.date === today()) return { ok: false, msg: 'You already have 1 booking today.' }

        const userStrikes = strikes[user.id] || 0
        if (userStrikes >= 3) return { ok: false, msg: 'You are temporarily banned (3 no-shows).' }

        const now = new Date()
        const curH = now.getHours() + now.getMinutes() / 60
        if (hour > curH + 3) return { ok: false, msg: 'Can only book within the next 3 hours.' }
        if (hour + 1 <= curH) return { ok: false, msg: 'This slot has already passed.' }

        const key = slotKey(machineId, hour)
        if (bookings[key]) return { ok: false, msg: 'Slot just got taken. Try another.' }

        const notif = { id: Date.now(), userId: user.id, msg: `✅ Booked ${machineId} at ${SLOTS.find(s => s.hour === hour)?.label}`, read: false, ts: new Date().toISOString() }

        set({
          bookings: { ...bookings, [key]: { userId: user.id, userName: user.name, bookedAt: new Date().toISOString() } },
          todayBooking: { ...todayBooking, [user.id]: { machineId, hour, key, date: today() } },
          notifications: [notif, ...get().notifications],
        })
        return { ok: true }
      },

      cancelSlot: (key) => {
        const { user, bookings, todayBooking, waitlist } = get()
        const newB = { ...bookings }
        delete newB[key]
        const newTD = { ...todayBooking }
        if (newTD[user.id]?.key === key) delete newTD[user.id]

        // promote waitlist
        const wl = (waitlist[key] || []).slice()
        const newWL = { ...waitlist }
        let newNotifs = [...get().notifications]
        if (wl.length > 0) {
          const next = wl.shift()
          newB[key] = { userId: next.userId, userName: next.userName, bookedAt: new Date().toISOString() }
          newWL[key] = wl
          newTD[next.userId] = { machineId: key.split('__')[0], hour: parseInt(key.split('__')[1]), key, date: today() }
          newNotifs = [{ id: Date.now(), userId: next.userId, msg: '🎉 Waitlist: you got a slot!', read: false, ts: new Date().toISOString() }, ...newNotifs]
        }
        set({ bookings: newB, todayBooking: newTD, waitlist: newWL, notifications: newNotifs })
      },

      joinWaitlist: (machineId, hour) => {
        const { user, waitlist, slotKey } = get()
        if (!user) return { ok: false }
        const key = slotKey(machineId, hour)
        const wl = waitlist[key] || []
        if (wl.find(w => w.userId === user.id)) return { ok: false, msg: 'Already in waitlist' }
        set({ waitlist: { ...waitlist, [key]: [...wl, { userId: user.id, userName: user.name }] } })
        return { ok: true }
      },

      markAllRead: () => {
        const { user, notifications } = get()
        set({ notifications: notifications.map(n => n.userId === user?.id ? { ...n, read: true } : n) })
      },

      addStrike: (userId) => {
        const s = get().strikes
        set({ strikes: { ...s, [userId]: (s[userId] || 0) + 1 } })
      },
    }),
    { name: 'plaksha-v2', partialize: s => ({ user: s.user, bookings: s.bookings, waitlist: s.waitlist, strikes: s.strikes, todayBooking: s.todayBooking, notifications: s.notifications }) }
  )
)
