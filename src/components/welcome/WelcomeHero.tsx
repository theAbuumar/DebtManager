import React from 'react'
import { TbArrowRight } from 'react-icons/tb'

const WelcomeHero = () => {
  return (
    <section className="relative w-full max-w-5xl mx-auto px-6 pt-16 pb-24 flex flex-col items-center text-center z-10">
      {/* Pill Badge */}
      <div className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#eff6ff]/90 border border-[#dbeafe]/80 text-[#2563eb] text-[11px] font-bold uppercase tracking-wider mb-8 shadow-sm">
        <span className="w-1.5 h-1.5 rounded-full bg-[#2563eb]"></span>
        Умное управление долгами
      </div>

      {/* Main Title */}
      <h1 className="text-[52px] sm:text-[64px] md:text-[76px] font-black text-[#0f172a] leading-[1.08] tracking-tight mb-8 max-w-4xl select-none font-sans">
        Учитывай каждый
        <br />
        долг.
        <br />
        <span className="text-[#2563eb]">Управляй</span>
        <br />
        <span className="bg-gradient-to-r from-[#2563eb] via-[#4f46e5] to-[#d97706] bg-clip-text text-transparent">
          финансами.
        </span>
      </h1>

      {/* Description */}
      <p className="text-slate-500 text-[15px] sm:text-[17px] leading-relaxed max-w-2xl mb-10 px-4 font-sans">
        Мощная офлайн-платформа для управления долгами, отслеживания
        <br className="hidden sm:inline" /> контактов и организации финансовых
        записей — даже без интернета.
      </p>

      {/* CTA Buttons */}
      <div className="flex items-center gap-6 mb-12">
        <button className="h-12 px-6 rounded-xl bg-[#2563eb] text-white font-semibold text-sm flex items-center gap-2 shadow-lg shadow-blue-500/20 hover:bg-blue-600 active:scale-95 transition-all cursor-pointer font-sans">
          <span>Начать бесплатно</span>
          <TbArrowRight className="w-4.5 h-4.5" />
        </button>
        <button className="text-slate-500 hover:text-slate-800 font-semibold text-sm transition-colors cursor-pointer font-sans">
          Создать аккаунт
        </button>
      </div>

      {/* Feature Badges Row matching your screenshot */}
      <div className="flex flex-wrap items-center justify-center gap-3.5 select-none">
        <div className="px-4.5 py-2 text-[13px] font-medium text-slate-400 bg-white/40 border border-slate-200/50 rounded-xl shadow-[0_1px_2px_rgba(0,0,0,0.01)] hover:bg-white/70 hover:text-slate-600 transition-all duration-200 cursor-default font-sans">
          Офлайн-режим
        </div>
        <div className="px-4.5 py-2 text-[13px] font-medium text-slate-400 bg-white/40 border border-slate-200/50 rounded-xl shadow-[0_1px_2px_rgba(0,0,0,0.01)] hover:bg-white/70 hover:text-slate-600 transition-all duration-200 cursor-default font-sans">
          Многоязычность
        </div>
        <div className="px-4.5 py-2 text-[13px] font-medium text-slate-400 bg-white/40 border border-slate-200/50 rounded-xl shadow-[0_1px_2px_rgba(0,0,0,0.01)] hover:bg-white/70 hover:text-slate-600 transition-all duration-200 cursor-default font-sans">
          Синхронизация
        </div>
        <div className="px-4.5 py-2 text-[13px] font-medium text-slate-400 bg-white/40 border border-slate-200/50 rounded-xl shadow-[0_1px_2px_rgba(0,0,0,0.01)] hover:bg-white/70 hover:text-slate-600 transition-all duration-200 cursor-default font-sans">
          Безопасность
        </div>
      </div>
    </section>
  )
}

export default WelcomeHero
