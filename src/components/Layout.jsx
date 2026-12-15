import React from 'react'
import { Header } from './Header'
import { Outlet } from 'react-router'

export const Layout = () => {
  return (
    <div className='min-h-screen bg-gray-50 text-gray-900'>
      <div className='max-w-7xl mx-auto'>
        <Header />
        <main className='p-4'>
          <Outlet />
        </main>
      </div>
    </div>
  )
}
