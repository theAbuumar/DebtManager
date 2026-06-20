import React, { useState, useEffect, useRef } from 'react'
import { MdTranslate } from 'react-icons/md'
import useStore from '../../store/Zustand.js'

const Language: React.FC = () => {
  const { lang, setLang } = useStore()
  const [isOpen, setIsOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  const handleLanguageChange = (newLang: string) => {
    setLang(newLang)
    setIsOpen(false)
  }

  // Close dropdown on click outside
  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false)
      }
    }
    window.addEventListener('click', handleOutside)
    return () => window.removeEventListener('click', handleOutside)
  }, [])

  return (
    <div className="relative" ref={containerRef}>
      <div 
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300 font-bold hover:text-slate-800 dark:hover:text-white transition-colors cursor-pointer select-none py-2 px-3.5 border border-gray-200 dark:border-slate-700 rounded-2xl bg-white dark:bg-slate-800 shadow-sm active:scale-95 duration-200"
      >
        <MdTranslate className="w-4 h-4 text-slate-500 dark:text-slate-400" />
        <span className="text-xs uppercase font-bold">{lang}</span>
        <svg className="w-3.5 h-3.5 text-slate-400 shrink-0 ml-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
          <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
        </svg>
      </div>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-32 bg-white dark:bg-slate-800 border border-gray-100 dark:border-slate-700 rounded-2xl shadow-xl z-50 py-2 text-xs font-semibold select-none divide-y divide-gray-50 dark:divide-slate-700/50">
          <div 
            onClick={() => handleLanguageChange('ru')}
            className={`px-4 py-2.5 hover:bg-gray-50 dark:hover:bg-slate-700 cursor-pointer flex items-center justify-between transition-colors ${
              lang === 'ru' ? 'text-blue-500' : 'text-slate-700 dark:text-slate-300'
            }`}
          >
            <span>Русский</span>
            {lang === 'ru' && <span className="text-xs font-bold text-blue-500">✓</span>}
          </div>
          <div 
            onClick={() => handleLanguageChange('en')}
            className={`px-4 py-2.5 hover:bg-gray-50 dark:hover:bg-slate-700 cursor-pointer flex items-center justify-between transition-colors ${
              lang === 'en' ? 'text-blue-500' : 'text-slate-700 dark:text-slate-300'
            }`}
          >
            <span>English</span>
            {lang === 'en' && <span className="text-xs font-bold text-blue-500">✓</span>}
          </div>
        </div>
      )}
    </div>
  )
}

export default Language
