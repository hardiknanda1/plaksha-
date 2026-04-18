import React, { useState } from 'react'
import { useStore } from './store/useStore'
import LoginPage from './pages/LoginPage'
import HomePage from './pages/HomePage'
import LaundryPage from './pages/LaundryPage'
import BookingsPage from './pages/BookingsPage'

export default function App() {
  const user = useStore(s => s.user)
  const [page, setPage] = useState('home')

  if (!user) return <LoginPage />

  if (page === 'laundry')  return <LaundryPage  onBack={() => setPage('home')} />
  if (page === 'bookings') return <BookingsPage onBack={() => setPage('home')} />

  return (
    <HomePage
      onGoLaundry={() => setPage('laundry')}
      onGoBookings={() => setPage('bookings')}
      onGoProfile={() => setPage('bookings')}
    />
  )
}
