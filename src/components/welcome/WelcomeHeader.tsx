import React from 'react'
import logo from '../../assets/logo.png'
import Language from './Language'
import { IoSunny } from 'react-icons/io5'
import { TbLogin } from 'react-icons/tb'
import { useNavigate } from 'react-router'

const WelcomeHeader = () => {
  const navigate=useNavigate()
  return (
    <header className="w-full h-16 bg-white/70 backdrop-blur-md border-b border-slate-200/50 px-6 md:px-16 flex items-center justify-between z-10 sticky top-0 shadow-[0_1px_2px_rgba(0,0,0,0.01)]">
      {/* Left Side: Logo & Brand */}
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-full border border-slate-200 bg-white flex items-center justify-center p-0.5 shadow-[0_1px_3px_rgba(0,0,0,0.05)] overflow-hidden">
          <img src={logo} alt="Adl 5:8 Logo" className="w-full h-full object-cover rounded-full" />
        </div>
        <span className="text-[19px] font-bold text-slate-800 tracking-tight font-sans">Debt Manager</span>
      </div>

      {/* Right Side: Navigation & Actions */}
      <div className="flex items-center gap-5">
        {/* Language Component */}
        <Language />

        {/* Theme Toggler Button */}
        <button className="w-9 h-9 rounded-full border border-slate-200 bg-white flex items-center justify-center shadow-[0_1px_3px_rgba(0,0,0,0.05)] hover:bg-slate-50 active:scale-95 transition-all cursor-pointer">
          <IoSunny className="w-[18px] h-[18px] text-amber-500" />
        </button>

        {/* Registration Link */}
        <button className="text-sm font-medium text-slate-500 hover:text-slate-800 transition-colors cursor-pointer px-1 py-1">
          Регистрация
        </button>

        {/* Login Button */}
        <button onClick={()=>navigate('/login')} className="h-9 px-4.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 hover:border-slate-300 text-slate-700 font-medium text-sm flex items-center gap-2 shadow-[0_1px_3px_rgba(0,0,0,0.05)] hover:shadow active:scale-[0.98] transition-all cursor-pointer">
          <TbLogin className="w-4.5 h-4.5 text-slate-500" />
          <span>Войти</span>
        </button>
      </div>
    </header>
  )
}

export default WelcomeHeader
