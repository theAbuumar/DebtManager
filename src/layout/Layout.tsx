import React, { useState } from 'react'
import { Outlet } from 'react-router'
import Navigation from '../components/Navigation'
import Header from '../components/Header'
import FloatingActionButton from '../components/FloatingActionButton'
import AddDebtForm from '../components/AddDebtForm'

const Layout = () => {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [initialType, setInitialType] = useState<'pay' | 'receive'>('receive')

  const handleIoweClick = () => {
    setInitialType('pay')
    setIsModalOpen(true)
  }

  const handleOwedToMeClick = () => {
    setInitialType('receive')
    setIsModalOpen(true)
  }

  return (
    <div className="flex min-h-screen bg-gray-50 dark:bg-slate-900 text-[#1E293B] dark:text-slate-100 transition-colors duration-250">
      <Navigation />
      <main className="flex-1 p-8 overflow-y-auto relative flex flex-col gap-6">
        <Header />
        <div className="flex-1">
          <Outlet />
        </div>
        <div className='absolute left-5 bottom-5'>
          <FloatingActionButton 
            onIoweClick={handleIoweClick}
            onOwedToMeClick={handleOwedToMeClick}
          />
        </div>
      </main>


      <AddDebtForm isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} initialType={initialType} />
    </div>
  )
}

export default Layout