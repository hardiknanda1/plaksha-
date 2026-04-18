import React, { useState } from 'react'
import HomePage from './pages/HomePage'
import LaundryPage from './pages/LaundryPage'
import BookingsPage from './pages/BookingsPage'

export default function App() {
  const [page, setPage] = useState('home')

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