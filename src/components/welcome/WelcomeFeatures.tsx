import React, { useEffect, useRef, useState } from 'react'

const features = [
  {
    title: 'Книга долгов',
    description: 'Записывайте каждую операцию с точностью. Отслеживайте, кто должен вам и кому вы должны — в одном интерфейсе.',
    iconBg: 'bg-blue-50 text-blue-600',
    icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
      </svg>
    )
  },
  {
    title: 'Менеджер контактов',
    description: 'Организуйте контакты с детальными профилями. Привязывайте долги к людям для мгновенной ясности.',
    iconBg: 'bg-emerald-50 text-emerald-600',
    icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
        <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
      </svg>
    )
  },
  {
    title: 'Офлайн-режим',
    description: 'Работает без интернета. Данные хранятся локально и синхронизируются автоматически при подключении.',
    iconBg: 'bg-amber-50 text-amber-600',
    icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
      </svg>
    )
  },
  {
    title: 'Аналитика',
    description: 'Наглядные панели, показывающие тренды долгов, историю платежей и остатки на одном экране.',
    iconBg: 'bg-rose-50 text-rose-600',
    icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
      </svg>
    )
  },
  {
    title: 'Безопасность',
    description: 'JWT-аутентификация, шифрование данных и контроль доступа по ролям защищают вашу финансовую информацию.',
    iconBg: 'bg-violet-50 text-violet-600',
    icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
      </svg>
    )
  },
  {
    title: 'Многоязычность',
    description: 'Используйте DebtBook на английском, русском или таджикском. Переключайте языки без потери данных.',
    iconBg: 'bg-teal-50 text-teal-600',
    icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
        <path strokeLinecap="round" strokeLinejoin="round" d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
      </svg>
    )
  }
]

const WelcomeFeatures = () => {
  const [isVisible, setIsVisible] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true)
          if (containerRef.current) {
            observer.unobserve(containerRef.current)
          }
        }
      },
      {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
      }
    )

    if (containerRef.current) {
      observer.observe(containerRef.current)
    }

    return () => {
      if (containerRef.current) {
        observer.unobserve(containerRef.current)
      }
    }
  }, [])

  return (
    <section 
      ref={containerRef}
      className="w-full max-w-7xl mx-auto px-6 md:px-16 py-20 flex flex-col items-center z-10 relative"
    >
      {/* Small uppercase tag */}
      <span className="text-[#2563eb] text-xs font-extrabold uppercase tracking-[0.2em] mb-4 select-none font-sans">
        Возможности
      </span>

      {/* Title */}
      <h2 className="text-[38px] sm:text-[44px] md:text-[52px] font-black text-center leading-[1.1] tracking-tight mb-16 select-none font-sans text-slate-800">
        Всё, что нужно для
        <br />
        <span className="text-[#94a3b8]">управления долгами</span>
      </h2>

      {/* Staggered Animated Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 w-full">
        {features.map((item, index) => (
          <div
            key={index}
            style={{
              transitionDelay: `${index * 100}ms`
            }}
            className={`p-8 bg-[#f8fafc]/40 border border-slate-200/50 rounded-2xl shadow-[0_1px_3px_rgba(0,0,0,0.01)] hover:bg-white hover:shadow-[0_12px_30px_rgba(0,0,0,0.03)] hover:border-slate-200 hover:-translate-y-1 transition-all duration-700 transform flex flex-col items-start text-left ${
              isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-16'
            }`}
          >
            {/* Icon Box */}
            <div className={`w-10 h-10 rounded-xl ${item.iconBg} flex items-center justify-center mb-6 shadow-sm`}>
              {item.icon}
            </div>

            {/* Feature Title */}
            <h3 className="text-[17px] font-bold text-slate-800 mb-3 select-none font-sans">
              {item.title}
            </h3>

            {/* Feature Description */}
            <p className="text-slate-400 text-[13.5px] leading-relaxed font-sans font-medium">
              {item.description}
            </p>
          </div>
        ))}
      </div>
    </section>
  )
}

export default WelcomeFeatures
