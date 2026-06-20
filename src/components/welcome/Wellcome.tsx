import React from 'react'
import WelcomeHeader from './WelcomeHeader'
import WelcomeHero from './WelcomeHero'
import WelcomeFeatures from './WelcomeFeatures'
import WelcomeStats from './WelcomeStats'

const Wellcome = () => {
  return (
    <div className="min-h-screen bg-[#f8fafc] relative overflow-hidden flex flex-col font-sans text-slate-800">
      {/* Grid Background Pattern */}
      <div
        className="absolute inset-0 z-0 pointer-events-none opacity-[0.45]"
        style={{
          backgroundImage: `
            linear-gradient(to right, #e2e8f0 1.2px, transparent 1.2px),
            linear-gradient(to bottom, #e2e8f0 1.2px, transparent 1.2px)
          `,
          backgroundSize: '48px 48px'
        }}
      />

      {/* Decorative Blur Backgrounds */}
      <div className="absolute top-0 right-1/4 w-[600px] h-[600px] bg-blue-100/40 rounded-full blur-[120px] pointer-events-none z-0" />
      <div className="absolute bottom-10 left-1/4 w-[500px] h-[500px] bg-indigo-100/35 rounded-full blur-[100px] pointer-events-none z-0" />

      {/* Header Section */}
      <WelcomeHeader />

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col items-center relative z-10 w-full">
        <WelcomeHero />
        <WelcomeFeatures />
        <WelcomeStats />
      </main>
    </div>
  )
}

export default Wellcome
