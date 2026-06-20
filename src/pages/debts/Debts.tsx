import React, { useEffect, useState, useRef } from 'react'
import useStore from '../../store/Zustand.js'
import { axiosRequest } from '../../utils/utils'
import { useTranslation } from '../../utils/translate'

const Debts: React.FC = () => {
  const { debts, getDebts, contacts, getContacts, folders, getFolder } = useStore()
  const { t } = useTranslation()
  
  // Filtering and sorting states
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedContact, setSelectedContact] = useState('All')
  const [selectedFolder, setSelectedFolder] = useState('All')
  const [sortBy, setSortBy] = useState<'name' | 'amount' | 'date'>('date')
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc')
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null)

  // Modals state
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false)
  const [paymentDebt, setPaymentDebt] = useState<any>(null)
  const [paymentAmount, setPaymentAmount] = useState('')
  const [paymentNote, setPaymentNote] = useState('')

  const [isQuickPayModalOpen, setIsQuickPayModalOpen] = useState(false)
  const [quickPayDebtId, setQuickPayDebtId] = useState('')
  const [quickPayAmount, setQuickPayAmount] = useState('')

  const dropdownRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    getDebts()
    getContacts()
    getFolder()
  }, [])

  // Close options menu when clicking outside
  useEffect(() => {
    const handleOutsideClick = () => {
      setActiveMenuId(null)
    }
    window.addEventListener('click', handleOutsideClick)
    return () => window.removeEventListener('click', handleOutsideClick)
  }, [])

  // Format arrays safely
  const debtsList = Array.isArray(debts) ? debts : []
  const contactList = Array.isArray(contacts) ? contacts : (Array.isArray(contacts?.data) ? contacts.data : [])
  const folderList = Array.isArray(folders) ? folders : (Array.isArray(folders?.data) ? folders.data : [])

  const getContactName = (c: any) => c.name || c.title || c.username || String(c)
  const getContactId = (c: any) => c.id || c._id || getContactName(c)

  const formatNumber = (num: number) => num.toLocaleString('ru-RU')

  const formatDate = (dateStr: string) => {
    if (!dateStr) return t('none')
    try {
      return new Date(dateStr).toLocaleDateString('ru-RU', {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
      })
    } catch {
      return dateStr
    }
  }

  // Calculate payments summary details for a debt
  const getDebtPaymentsInfo = (d: any) => {
    const totalAmount = parseFloat(d.amount) || 0
    const paymentsArray = Array.isArray(d.payments) ? d.payments : []
    const paidAmount = paymentsArray.reduce((sum: number, p: any) => sum + (parseFloat(p.amount) || 0), 0)
    const remainingAmount = Math.max(0, totalAmount - paidAmount)
    const progressPercent = d.status === 'paid' ? 100 : (totalAmount > 0 ? Math.round((paidAmount / totalAmount) * 100) : 0)
    return {
      totalAmount,
      paidAmount,
      remainingAmount,
      progressPercent
    }
  }

  // Action: Add payment to a debt
  const handleRegisterPayment = async (debtId: string, amountVal: number, noteVal: string) => {
    if (amountVal <= 0) return
    try {
      await axiosRequest.post(`/debts/${debtId}/payments`, {
        amount: amountVal,
        note: noteVal || 'Регистрация выплаты'
      })
      await getDebts()
      await useStore.getState().infoDashboard() // Update global stats
      setIsPaymentModalOpen(false)
      setIsQuickPayModalOpen(false)
      setPaymentAmount('')
      setPaymentNote('')
      setQuickPayAmount('')
      setQuickPayDebtId('')
    } catch (err: any) {
      console.error(err)
      const serverMessage = err?.response?.data?.message || err?.response?.data?.error || err?.message || err
      alert('Ошибка при регистрации платежа:\n' + serverMessage)
    }
  }

  // Action: Delete debt
  const handleDeleteDebt = async (id: string) => {
    if (!confirm(t('confirmDeleteDebt'))) return
    try {
      await axiosRequest.delete(`/debts/${id}`)
      await getDebts()
      await useStore.getState().infoDashboard()
    } catch (err: any) {
      console.error(err)
      alert('Не удалось удалить долг.')
    }
  }

  // Filtering Logic
  const filteredDebts = debtsList.filter((d: any) => {
    const contact = contactList.find((c: any) => String(getContactId(c)) === String(d.contact_id))
    const contactName = contact ? getContactName(contact) : 'Неизвестный'
    
    // Search Query
    if (searchQuery.trim() !== '' && !contactName.toLowerCase().includes(searchQuery.toLowerCase())) {
      return false
    }

    // Contact filter
    if (selectedContact !== 'All' && String(d.contact_id) !== String(selectedContact)) {
      return false
    }

    // Folder filter (through contact.folder_id)
    if (selectedFolder !== 'All') {
      if (!contact || String(contact.folder_id) !== String(selectedFolder)) {
        return false
      }
    }

    return true
  })

  // Sorting Logic
  const sortedDebts = [...filteredDebts].sort((a: any, b: any) => {
    let fieldA: any = ''
    let fieldB: any = ''

    if (sortBy === 'date') {
      fieldA = new Date(a.created_at || 0).getTime()
      fieldB = new Date(b.created_at || 0).getTime()
    } else if (sortBy === 'amount') {
      fieldA = parseFloat(a.amount) || 0
      fieldB = parseFloat(b.amount) || 0
    } else if (sortBy === 'name') {
      const contactA = contactList.find((c: any) => String(getContactId(c)) === String(a.contact_id))
      const contactB = contactList.find((c: any) => String(getContactId(c)) === String(b.contact_id))
      fieldA = contactA ? getContactName(contactA).toLowerCase() : ''
      fieldB = contactB ? getContactName(contactB).toLowerCase() : ''
    }

    if (fieldA < fieldB) return sortOrder === 'asc' ? -1 : 1
    if (fieldA > fieldB) return sortOrder === 'asc' ? 1 : -1
    return 0
  })

  // Dynamic summary stats of filtered items
  const stats = sortedDebts.reduce((acc, d: any) => {
    const { remainingAmount } = getDebtPaymentsInfo(d)
    if (d.direction === 'they_owe_me') {
      acc.toReceive += remainingAmount
    } else {
      acc.toPay += remainingAmount
    }
    return acc
  }, { toReceive: 0, toPay: 0 })

  const netBalance = stats.toReceive - stats.toPay

  // CSV Exporter
  const handleExport = () => {
    const headers = ['Имя контакта', 'Направление', 'Сумма', 'Выплачено', 'Остаток', 'Валюта', 'Статус', 'Описание', 'Дата создания', 'Дата погашения'];
    const rows = sortedDebts.map(d => {
      const contact = contactList.find((c: any) => String(getContactId(c)) === String(d.contact_id))
      const contactName = contact ? getContactName(contact) : 'Неизвестный'
      const directionStr = d.direction === 'they_owe_me' ? 'Мне должны' : 'Я должен'
      const { paidAmount, remainingAmount } = getDebtPaymentsInfo(d)
      return [
        contactName,
        directionStr,
        d.amount,
        paidAmount,
        remainingAmount,
        d.currency,
        d.status,
        d.description || '',
        formatDate(d.created_at),
        formatDate(d.due_date)
      ]
    })

    const csvContent = '\uFEFF' + [headers.join(','), ...rows.map(e => e.map(val => `"${String(val).replace(/"/g, '""')}"`).join(','))].join('\n')
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.setAttribute('href', url)
    link.setAttribute('download', `debts_export_${new Date().toISOString().slice(0, 10)}.csv`)
    link.style.visibility = 'hidden'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  return (
    <div className="py-2 space-y-6 flex-1 flex flex-col transition-colors duration-250">
      
      {/* Header section */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-[#1E293B] dark:text-white select-none transition-colors duration-200">
          {selectedFolder !== 'All' 
            ? (folderList.find((f: any) => String(f.id || f._id) === String(selectedFolder))?.name || 'Папка') 
            : t('allDebts')}
        </h1>
        <div className="flex items-center gap-3">
          <button 
            onClick={handleExport}
            className="flex items-center gap-2 border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-700 dark:text-slate-200 font-semibold py-2.5 px-6 rounded-xl hover:bg-gray-50 dark:hover:bg-slate-700 transition-all duration-200 active:scale-95 text-sm cursor-pointer select-none"
          >
            <svg className="w-4 h-4 stroke-current" fill="none" strokeWidth="2.5" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
            </svg>
            {t('export')}
          </button>
          <button 
            onClick={() => setIsQuickPayModalOpen(true)}
            className="flex items-center gap-2 bg-[#3B82F6] hover:bg-[#2563EB] text-white font-bold py-2.5 px-6 rounded-xl shadow-md hover:shadow-lg transition-all duration-200 active:scale-95 text-sm cursor-pointer select-none"
          >
            <span className="text-base select-none">$</span>
            {t('quickPay')}
          </button>
        </div>
      </div>

      {/* Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

        {/* Card 1: Чистый итог */}
        <div className="border border-[#10B981] dark:border-emerald-500/50 bg-[#f8f9fa] dark:bg-slate-800/30 rounded-3xl p-6 flex items-center gap-5 shadow-sm hover:shadow-md transition-all duration-300">
          <div className="w-14 h-14 rounded-2xl bg-[#FEF3C7] dark:bg-amber-500/20 flex items-center justify-center shrink-0">
            <svg className="w-6 h-6 text-[#E28704] dark:text-amber-400" viewBox="0 0 24 24" fill="currentColor">
              <path d="M21 18c0 1.1-.9 2-2 2H5c-1.11 0-2-.9-2-2V6c0-1.1.89-2 2-2h14c1.1 0 2 .9 2 2v12zm-2 0V8H5v10h14zm-3-5c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2z" />
            </svg>
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-xs font-semibold text-gray-400 dark:text-slate-400 mb-1">{t('netTotal')}</span>
            <div className="flex items-baseline gap-1.5 flex-wrap">
              <span className="text-2xl font-bold text-[#E28704] dark:text-amber-400">
                {formatNumber(netBalance)}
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
                {formatNumber(stats.toReceive)}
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
                {formatNumber(stats.toPay)}
              </span>
              <span className="text-sm font-semibold text-gray-400 dark:text-slate-400">TJS</span>
            </div>
          </div>
        </div>

      </div>

      {/* Control bar / Filtering panel */}
      <div className="bg-white dark:bg-slate-800/80 rounded-3xl p-5 border border-gray-100 dark:border-slate-700/60 shadow-sm space-y-4 transition-colors duration-200">
        
        {/* Search */}
        <div className="relative">
          <input 
            type="text"
            placeholder={t('searchByName')}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-11 pr-4 py-3 rounded-2xl border border-gray-100 dark:border-slate-700/60 outline-none focus:border-blue-500 bg-gray-50/50 dark:bg-slate-900/40 text-gray-600 dark:text-slate-200 font-semibold text-sm placeholder:text-gray-400 dark:placeholder:text-slate-500"
          />
          <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 dark:text-slate-500">
            <svg className="w-5 h-5 stroke-current stroke-2" fill="none" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.637 10.637z" />
            </svg>
          </div>
        </div>

        {/* Dropdowns & buttons */}
        <div className="flex flex-wrap items-center gap-3">
          
          {/* Contacts Filter */}
          <div className="relative flex-1 min-w-[200px]">
            <select
              value={selectedContact}
              onChange={(e) => setSelectedContact(e.target.value)}
              className="w-full pl-4 pr-10 py-3 rounded-2xl border border-gray-100 dark:border-slate-700/60 outline-none bg-gray-50/50 dark:bg-slate-900/40 text-gray-600 dark:text-slate-200 appearance-none font-semibold text-sm cursor-pointer"
            >
              <option value="All">{t('allContacts')}</option>
              {contactList.map((c: any) => {
                const id = getContactId(c)
                const name = getContactName(c)
                return (
                  <option key={id} value={id}>{name}</option>
                )
              })}
            </select>
            <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400 dark:text-slate-500">
              <svg className="w-4 h-4 stroke-current stroke-2" fill="none" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
              </svg>
            </div>
          </div>

          {/* Folders Filter */}
          <div className="relative flex-1 min-w-[200px]">
            <select
              value={selectedFolder}
              onChange={(e) => setSelectedFolder(e.target.value)}
              className="w-full pl-4 pr-10 py-3 rounded-2xl border border-gray-100 dark:border-slate-700/60 outline-none bg-gray-50/50 dark:bg-slate-900/40 text-gray-600 dark:text-slate-200 appearance-none font-semibold text-sm cursor-pointer"
            >
              <option value="All">{t('allFolders')}</option>
              {folderList.map((f: any) => {
                const id = f.id || f._id || f.name || f
                const name = f.name || f.title || f
                return (
                  <option key={id} value={id}>{name}</option>
                )
              })}
            </select>
            <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400 dark:text-slate-500">
              <svg className="w-4 h-4 stroke-current stroke-2" fill="none" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
              </svg>
            </div>
          </div>

          {/* Sort selection */}
          <div className="relative flex-1 min-w-[180px]">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="w-full pl-4 pr-10 py-3 rounded-2xl border border-gray-100 dark:border-slate-700/60 outline-none bg-gray-50/50 dark:bg-slate-900/40 text-gray-600 dark:text-slate-200 appearance-none font-semibold text-sm cursor-pointer"
            >
              <option value="date">{t('sortByDate')}</option>
              <option value="amount">{t('sortByAmount')}</option>
              <option value="name">{t('sortByName')}</option>
            </select>
            <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400 dark:text-slate-500">
              <svg className="w-4 h-4 stroke-current stroke-2" fill="none" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
              </svg>
            </div>
          </div>

          {/* Toggle sort order */}
          <button 
            onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
            className="w-[44px] h-[44px] border border-gray-100 dark:border-slate-700/60 hover:bg-gray-50 dark:hover:bg-slate-700 rounded-2xl flex items-center justify-center text-gray-500 dark:text-slate-400 font-bold active:scale-95 transition-all cursor-pointer bg-white dark:bg-slate-800"
            title={sortOrder === 'asc' ? 'По возрастанию' : 'По убыванию'}
          >
            <svg className="w-5 h-5 stroke-current stroke-2" fill="none" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 7.5L7.5 3m0 0L12 7.5M7.5 3v13.5m13.5 0L16.5 21m0 0L12 16.5m4.5 4.5V7.5" />
            </svg>
          </button>

        </div>

      </div>

      {/* Debts Table */}
      <div className="bg-white dark:bg-slate-800/80 rounded-3xl border border-gray-100 dark:border-slate-700/60 shadow-sm overflow-hidden flex-1 flex flex-col min-h-[300px] transition-colors duration-200">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse select-none">
            <thead>
              <tr className="border-b border-gray-50 dark:border-slate-700/40 text-[10px] tracking-wider text-gray-400 dark:text-slate-400 font-bold uppercase bg-gray-50/20 dark:bg-slate-900/10">
                <th className="py-5 px-6">{t('fullName')}</th>
                <th className="py-5 px-6">{t('amount')}</th>
                <th className="py-5 px-6">{t('progress')}</th>
                <th className="py-5 px-6">{t('dueDate')}</th>
                <th className="py-5 px-6 w-16"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 dark:divide-slate-700/40">
              {sortedDebts.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center py-20 text-gray-400 dark:text-slate-500 font-semibold text-sm">
                    {t('noDebts')}
                  </td>
                </tr>
              ) : (
                sortedDebts.map((d: any) => {
                  const contact = contactList.find((c: any) => String(getContactId(c)) === String(d.contact_id))
                  const contactName = contact ? getContactName(contact) : 'Неизвестный'
                  const contactEmail = contact?.email || 'Контакты'
                  
                  const isReceive = d.direction === 'they_owe_me'
                  const { paidAmount, remainingAmount, progressPercent } = getDebtPaymentsInfo(d)

                  return (
                    <tr key={d.id} className="hover:bg-gray-50/30 dark:hover:bg-slate-700/20 transition-colors group">
                      
                      {/* Name & Avatar */}
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-4">
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                            isReceive 
                              ? 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-500 dark:text-emerald-400' 
                              : 'bg-red-50 dark:bg-rose-500/10 text-red-500 dark:text-rose-400'
                          }`}>
                            {isReceive ? (
                              <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 17h-2v-2h2v2zm2.07-7.75l-.9.92C13.45 12.9 13 13.5 13 15h-2v-.5c0-1.1.45-2.1 1.17-2.83l1.24-1.26c.37-.36.59-.86.59-1.41 0-1.1-.9-2-2-2s-2 .9-2 2H7c0-2.76 2.24-5 5-5s5 2.24 5 5c0 1.04-.42 1.99-1.07 2.75z" />
                              </svg>
                            ) : (
                              <svg className="w-5 h-5 stroke-current stroke-2" fill="none" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M15 12H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                              </svg>
                            )}
                          </div>
                          <div className="flex flex-col min-w-0">
                            <span className="font-semibold text-gray-800 dark:text-slate-200 text-sm truncate">{contactName}</span>
                            <span className="text-xs text-gray-400 dark:text-slate-500 truncate">{contactEmail}</span>
                          </div>
                        </div>
                      </td>

                      {/* Amount */}
                      <td className="py-4 px-6">
                        <span className={`font-bold text-sm ${
                          isReceive ? 'text-emerald-500 dark:text-emerald-400' : 'text-red-500 dark:text-rose-450'
                        }`}>
                          {isReceive ? '+' : '-'}{formatNumber(remainingAmount)} TJS
                        </span>
                      </td>

                      {/* Progress bar */}
                      <td className="py-4 px-6 min-w-[200px]">
                        <div className="flex flex-col">
                          <div className="flex items-center justify-between text-[11px] font-semibold text-gray-400 dark:text-slate-500 mb-1">
                            <span>{formatNumber(paidAmount)} TJS {t('paid')}</span>
                            <span>{progressPercent}%</span>
                          </div>
                          <div className="w-full bg-gray-100 dark:bg-slate-700 h-1.5 rounded-full overflow-hidden">
                            <div 
                              className={`h-full rounded-full transition-all duration-500 ${
                                isReceive ? 'bg-emerald-500' : 'bg-red-500'
                              }`}
                              style={{ width: `${progressPercent}%` }}
                            />
                          </div>
                        </div>
                      </td>

                      {/* Date */}
                      <td className="py-4 px-6 whitespace-nowrap">
                        <div className="flex items-center gap-2 text-xs font-semibold text-gray-400 dark:text-slate-500">
                          <svg className="w-4 h-4 stroke-current stroke-2 shrink-0" fill="none" viewBox="0 0 24 24">
                            <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                            <line x1="16" y1="2" x2="16" y2="6" />
                            <line x1="8" y1="2" x2="8" y2="6" />
                            <line x1="3" y1="10" x2="21" y2="10" />
                          </svg>
                          <span>{formatDate(d.created_at)} - {formatDate(d.due_date)}</span>
                        </div>
                      </td>

                      {/* Options menu */}
                      <td className="py-4 px-6 text-right relative">
                        <button 
                          onClick={(e) => {
                            e.stopPropagation()
                            setActiveMenuId(activeMenuId === d.id ? null : d.id)
                          }}
                          className="w-8 h-8 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-700 flex items-center justify-center text-gray-400 hover:text-gray-600 dark:hover:text-slate-200 transition-colors cursor-pointer"
                        >
                          <svg className="w-5 h-5 stroke-current stroke-2" fill="none" viewBox="0 0 24 24">
                            <circle cx="12" cy="5" r="1" fill="currentColor" />
                            <circle cx="12" cy="12" r="1" fill="currentColor" />
                            <circle cx="12" cy="19" r="1" fill="currentColor" />
                          </svg>
                        </button>

                        {/* Options Dropdown menu */}
                        {activeMenuId === d.id && (
                          <div 
                            ref={dropdownRef}
                            className="absolute right-6 mt-1 w-48 bg-white dark:bg-slate-800 border border-gray-100 dark:border-slate-700 rounded-2xl shadow-xl z-50 py-2 text-left"
                            onClick={(e) => e.stopPropagation()}
                          >
                            {d.status !== 'paid' && (
                              <button
                                onClick={() => {
                                  setPaymentDebt(d)
                                  setPaymentAmount(String(remainingAmount))
                                  setIsPaymentModalOpen(true)
                                  setActiveMenuId(null)
                                }}
                                className="w-full px-4 py-2.5 hover:bg-gray-50 dark:hover:bg-slate-700 text-xs font-semibold text-gray-700 dark:text-slate-300 flex items-center gap-2 cursor-pointer transition-colors"
                              >
                                {t('registerPayment')}
                              </button>
                            )}
                            <button
                              onClick={() => {
                                handleDeleteDebt(d.id)
                                setActiveMenuId(null)
                              }}
                              className="w-full px-4 py-2.5 hover:bg-red-50 dark:hover:bg-rose-950/20 text-xs font-semibold text-red-600 dark:text-rose-450 flex items-center gap-2 cursor-pointer transition-colors"
                            >
                              {t('deleteDebt')}
                            </button>
                          </div>
                        )}
                      </td>

                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal 1: Register Payment on specific debt */}
      {isPaymentModalOpen && paymentDebt && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-slate-800 w-full max-w-md rounded-3xl shadow-2xl p-6 space-y-4 border dark:border-slate-700">
            <h3 className="text-lg font-bold text-gray-850 dark:text-white">{t('registerPayment')}</h3>
            <p className="text-xs text-gray-400 dark:text-slate-450">
              Погашение долга контакта: <b>{getContactName(contactList.find((c: any) => String(getContactId(c)) === String(paymentDebt.contact_id)) || 'Неизвестный')}</b>
            </p>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-gray-400 dark:text-slate-400">{t('paymentAmount')}</label>
              <input 
                type="number"
                value={paymentAmount}
                onChange={(e) => setPaymentAmount(e.target.value)}
                placeholder="Сумма"
                className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-gray-800 dark:text-white outline-none focus:border-blue-500 font-semibold"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-gray-400 dark:text-slate-400">{t('paymentNote')}</label>
              <input 
                type="text"
                value={paymentNote}
                onChange={(e) => setPaymentNote(e.target.value)}
                placeholder="Например, наличные или перевод"
                className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-gray-800 dark:text-white outline-none focus:border-blue-500 font-semibold"
              />
            </div>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button 
                onClick={() => setIsPaymentModalOpen(false)}
                className="text-gray-500 dark:text-slate-450 font-semibold text-sm hover:underline cursor-pointer"
              >
                {t('cancel')}
              </button>
              <button 
                onClick={() => handleRegisterPayment(paymentDebt.id, parseFloat(paymentAmount) || 0, paymentNote)}
                className="bg-blue-500 hover:bg-blue-600 text-white font-bold px-5 py-2 rounded-xl transition-all cursor-pointer shadow-md active:scale-95 text-sm"
              >
                {t('save')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal 2: Quick Payment (Select debt + pay) */}
      {isQuickPayModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-slate-800 w-full max-w-md rounded-3xl shadow-2xl p-6 space-y-4 border dark:border-slate-700">
            <h3 className="text-lg font-bold text-gray-850 dark:text-white">{t('quickPayTitle')}</h3>
            
            <div className="space-y-1">
              <label className="text-xs font-semibold text-gray-400 dark:text-slate-400">{t('selectDebt')}</label>
              <select
                value={quickPayDebtId}
                onChange={(e) => {
                  setQuickPayDebtId(e.target.value)
                  const chosen = debtsList.find((d: any) => d.id === e.target.value)
                  if (chosen) {
                    const { remainingAmount } = getDebtPaymentsInfo(chosen)
                    setQuickPayAmount(String(remainingAmount))
                  }
                }}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-gray-800 dark:text-white outline-none appearance-none cursor-pointer text-sm font-semibold"
              >
                <option value="">-- Выберите долг из списка --</option>
                {debtsList.filter((d: any) => d.status !== 'paid').map((d: any) => {
                  const contact = contactList.find((c: any) => String(getContactId(c)) === String(d.contact_id))
                  const name = contact ? getContactName(contact) : 'Неизвестный'
                  const { remainingAmount } = getDebtPaymentsInfo(d)
                  const type = d.direction === 'they_owe_me' ? 'Мне должны' : 'Я должен'
                  return (
                    <option key={d.id} value={d.id}>{name} ({type}: {formatNumber(remainingAmount)} TJS)</option>
                  )
                })}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-gray-400 dark:text-slate-400">{t('paymentAmount')}</label>
              <input 
                type="number"
                value={quickPayAmount}
                onChange={(e) => setQuickPayAmount(e.target.value)}
                placeholder="Сумма"
                className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-gray-800 dark:text-white outline-none focus:border-blue-500 font-semibold"
              />
            </div>
            
            <div className="flex items-center justify-end gap-3 pt-2">
              <button 
                onClick={() => setIsQuickPayModalOpen(false)}
                className="text-gray-500 dark:text-slate-450 font-semibold text-sm hover:underline cursor-pointer"
              >
                {t('cancel')}
              </button>
              <button 
                onClick={() => handleRegisterPayment(quickPayDebtId, parseFloat(quickPayAmount) || 0, 'Быстрый платёж')}
                disabled={!quickPayDebtId}
                className="bg-blue-500 hover:bg-blue-600 disabled:bg-gray-200 dark:disabled:bg-slate-700 disabled:text-gray-400 text-white font-bold px-5 py-2 rounded-xl transition-all cursor-pointer shadow-md active:scale-95 text-sm"
              >
                Оплатить
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  )
}

export default Debts
