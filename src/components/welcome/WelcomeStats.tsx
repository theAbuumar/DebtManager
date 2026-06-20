import React from 'react'

const stats = [
  {
    value: '10K+',
    title: 'Активных пользователей',
    subtitle: 'управляют долгами ежедневно'
  },
  {
    value: '50K+',
    title: 'Долгов отслежено',
    subtitle: 'по всем счетам'
  },
  {
    value: '99.9%',
    title: 'Доступность',
    subtitle: 'надёжно и всегда на связи'
  },
  {
    value: '3',
    title: 'Языка',
    subtitle: 'EN · RU · TG'
  }
]

const WelcomeStats = () => {
  return (
    <section className="w-full max-w-7xl mx-auto px-6 md:px-16 py-16 md:py-24 z-10 relative">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-y-12 md:gap-y-0 w-full relative">
        {stats.map((stat, index) => (
          <div key={index} className="flex flex-col items-center text-center relative px-4">
            {/* Stat Value */}
            <span className="text-[42px] md:text-[50px] font-black text-slate-800 leading-none tracking-tight font-sans select-none">
              {stat.value}
            </span>

            {/* Stat Title */}
            <span className="text-slate-655 text-slate-700 font-semibold text-[14.5px] sm:text-[15.5px] mt-4 font-sans select-none">
              {stat.title}
            </span>

            {/* Stat Subtitle */}
            <span className="text-slate-400 font-medium text-[11px] sm:text-[12px] mt-1.5 font-sans uppercase tracking-wider select-none">
              {stat.subtitle}
            </span>

            {/* Vertical Divider (only for screen widths where we have columns next to each other) */}
            {index < stats.length - 1 && (
              <div className="hidden md:block absolute right-0 top-1/2 -translate-y-1/2 w-[1.5px] h-14 bg-slate-200/80" />
            )}
          </div>
        ))}
      </div>
    </section>
  )
}

export default WelcomeStats
