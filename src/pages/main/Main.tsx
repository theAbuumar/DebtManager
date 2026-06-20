import React, { useEffect } from 'react'
import useStore from '../../store/Zustand.js'
import { useTranslation } from '../../utils/translate'

const Main: React.FC = () => {
  const { data, info, infoDashboard } = useStore()
  const { t } = useTranslation()

  useEffect(() => {
    infoDashboard()
  }, [])

  // User's name
  const username = data?.user?.name || data?.name || 'User'

  // Sums from store
  const toReceive = info?.toReceive ?? info?.they_owe_me ?? 0
  const toPay = info?.toPay ?? info?.i_owe_them ?? 0
  const net = info?.net ?? info?.net_balance ?? (toReceive - toPay)

  const formatNumber = (num: number) => num.toLocaleString('ru-RU')

  return (
    <div className="py-2 space-y-6 select-none">
      
      {/* Welcome Title */}
      <h1 className="text-xl font-bold text-[#1E293B] dark:text-white transition-colors duration-200">
        {t('welcome')}, {username}!
      </h1>

      {/* Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

        {/* Card 1: Чистый итог */}
        <div className="border border-[#10B981] bg-[#f8f9fa] dark:bg-slate-800/30 dark:border-emerald-500/50 rounded-3xl p-6 flex items-center gap-5 shadow-sm hover:shadow-md transition-all duration-300">
          <div className="w-14 h-14 rounded-2xl bg-[#FEF3C7] dark:bg-amber-500/20 flex items-center justify-center shrink-0">
            <svg className="w-6 h-6 text-[#E28704] dark:text-amber-400" viewBox="0 0 24 24" fill="currentColor">
              <path d="M21 18c0 1.1-.9 2-2 2H5c-1.11 0-2-.9-2-2V6c0-1.1.89-2 2-2h14c1.1 0 2 .9 2 2v12zm-2 0V8H5v10h14zm-3-5c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2z" />
            </svg>
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-xs font-semibold text-gray-400 dark:text-slate-400 mb-1">{t('netTotal')}</span>
            <div className="flex items-baseline gap-1.5 flex-wrap">
              <span className="text-2xl font-bold text-[#E28704] dark:text-amber-400">
                {formatNumber(net)}
              </span>
              <span className="text-sm font-semibold text-gray-400 dark:text-slate-400">TJS</span>
            </div>
          </div>
        </div>

        {/* Card 2: Мне должны */}
        <div className="border border-gray-100 dark:border-slate-800/60 bg-white dark:bg-slate-800/30 rounded-3xl p-6 flex items-center gap-5 shadow-sm hover:shadow-md transition-all duration-300">
          <div className="w-14 h-14 rounded-2xl bg-[#D1FAE5] dark:bg-emerald-500/20 flex items-center justify-center shrink-0">
            <svg className="w-6 h-6 text-[#10B981] dark:text-emerald-400" viewBox="0 0 24 24" fill="currentColor">
              <path d="M20 4H4c-1.11 0-1.99.89-1.99 2L2 18c0 1.11.89 2 2 2h16c1.1 0 2-.89 2-2V6c0-1.11-.9-2-2-2zm0 14H4v-6h16v6zm0-10H4V6h16v2z" />
              <path d="M12 14h3v-2h-3v-3h-2v3H8v2h3v3h2v-3z" />
            </svg>
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-xs font-semibold text-gray-400 dark:text-slate-400 mb-1">{t('theyOweMe')}</span>
            <div className="flex items-baseline gap-1.5 flex-wrap">
              <span className="text-2xl font-bold text-[#10B981] dark:text-emerald-400">
                {formatNumber(toReceive)}
              </span>
              <span className="text-sm font-semibold text-gray-400 dark:text-slate-400">TJS</span>
            </div>
          </div>
        </div>

        {/* Card 3: Я должен */}
        <div className="border border-gray-100 dark:border-slate-800/60 bg-white dark:bg-slate-800/30 rounded-3xl p-6 flex items-center gap-5 shadow-sm hover:shadow-md transition-all duration-300">
          <div className="w-14 h-14 rounded-2xl bg-[#FEE2E2] dark:bg-rose-500/20 flex items-center justify-center shrink-0">
            <svg className="w-6 h-6 text-[#EF4444] dark:text-rose-400" viewBox="0 0 24 24" fill="currentColor">
              <path d="M20 4H4c-1.11 0-1.99.89-1.99 2L2 18c0 1.11.89 2 2 2h16c1.1 0 2-.89 2-2V6c0-1.11-.9-2-2-2zm0 14H4v-6h16v6zm0-10H4V6h16v2z" />
              <path d="M8 13h8v2H8z" />
            </svg>
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-xs font-semibold text-gray-400 dark:text-slate-400 mb-1">{t('iOweThem')}</span>
            <div className="flex items-baseline gap-1.5 flex-wrap">
              <span className="text-2xl font-bold text-[#EF4444] dark:text-rose-400">
                {formatNumber(toPay)}
              </span>
              <span className="text-sm font-semibold text-gray-400 dark:text-slate-400">TJS</span>
            </div>
          </div>
        </div>

      </div>

    </div>
  )
}

export default Main