import React, { useState, useRef, useEffect } from 'react'
import useStore from '../store/Zustand.js'
import AddFolderModal from './AddFolderModal'
import { axiosRequest } from '../utils/utils'

interface AddDebtFormProps {
  isOpen: boolean
  onClose: () => void
  initialType?: 'pay' | 'receive'
}

const AddDebtForm: React.FC<AddDebtFormProps> = ({ isOpen, onClose, initialType = 'receive' }) => {
  const { folders, getFolder, contacts, getContacts, addContact, addDebt } = useStore()
  const [debtType, setDebtType] = useState<'pay' | 'receive'>(initialType)
  const [folder, setFolder] = useState('Нет')
  const [dueDate, setDueDate] = useState('')
  const [amount, setAmount] = useState('')
  const [personName, setPersonName] = useState('')
  const [description, setDescription] = useState('')
  const [showContactsDropdown, setShowContactsDropdown] = useState(false)
  const [isFolderModalOpen, setIsFolderModalOpen] = useState(false)
  const dateInputRef = useRef<HTMLInputElement>(null)
  const contactsContainerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (isOpen) {
      getFolder()
      getContacts()
      setDebtType(initialType)
    } else {
      setPersonName('')
      setAmount('')
      setFolder('Нет')
      setDueDate('')
      setDescription('')
      setShowContactsDropdown(false)
    }
  }, [isOpen, initialType])

  // Close contacts dropdown when clicking outside
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (
        contactsContainerRef.current &&
        !contactsContainerRef.current.contains(e.target as Node)
      ) {
        setShowContactsDropdown(false)
      }
    }
    window.addEventListener('click', handleOutsideClick)
    return () => window.removeEventListener('click', handleOutsideClick)
  }, [])

  const handleSave = async () => {
    if (!personName.trim()) return

    try {
      let contactId = ''
      const existingContact = contactList.find(
        (c: any) => getContactName(c).toLowerCase() === personName.toLowerCase()
      )

      if (existingContact) {
        contactId = getContactId(existingContact)
      } else {
        const newContact = await addContact({ name: personName })
        const contactObj = newContact?.data || newContact
        contactId = contactObj?.id || contactObj?._id || contactObj?.name
      }

      if (!contactId) {
        alert('Не удалось определить или создать контакт.')
        return
      }

      const debtAmount = parseFloat(amount) || 0
      const direction = debtType === 'pay' ? 'i_owe_them' : 'they_owe_me'

      const payload: any = {
        contact_id: contactId,
        direction,
        amount: debtAmount,
        currency: 'USD',
        description: description || ''
      }

      if (dueDate) {
        payload.due_date = dueDate
      }

      // Check for mutual debt cancellation (netting)
      const debtsRes = await axiosRequest.get('/debts')
      const allDebts = Array.isArray(debtsRes.data)
        ? debtsRes.data
        : (Array.isArray(debtsRes.data?.data) ? debtsRes.data.data : [])

      const oppositeDirection = direction === 'i_owe_them' ? 'they_owe_me' : 'i_owe_them'
      const oppositeDebts = allDebts.filter((d: any) =>
        String(d.contact_id) === String(contactId) &&
        d.direction === oppositeDirection &&
        d.status !== 'paid'
      )

      // Fetch payment details for each opposite debt in parallel to find actual remaining balances
      const oppositeDebtsWithRemaining = await Promise.all(
        oppositeDebts.map(async (d: any) => {
          try {
            const payRes = await axiosRequest.get(`/debts/${d.id}/payments`)
            const payments = Array.isArray(payRes.data) ? payRes.data : (Array.isArray(payRes.data?.data) ? payRes.data.data : [])
            const paid = payments.reduce((sum: number, p: any) => sum + (parseFloat(p.amount) || 0), 0)
            const remaining = Math.max(0, (parseFloat(d.amount) || 0) - paid)
            return { ...d, remaining }
          } catch {
            return { ...d, remaining: parseFloat(d.amount) || 0 }
          }
        })
      )

      // Only consider debts that have a positive remaining amount
      const activeOppositeDebts = oppositeDebtsWithRemaining.filter((d: any) => d.remaining > 0)
      const totalOppositeAmount = activeOppositeDebts.reduce((sum: number, d: any) => sum + d.remaining, 0)

      if (totalOppositeAmount > 0) {
        if (totalOppositeAmount >= debtAmount) {
          // Case 1: Opposite debt is larger or equal. Deduct from opposite debts, do not add a new debt.
          let amountToSubtract = debtAmount
          for (const d of activeOppositeDebts) {
            if (amountToSubtract <= 0) break
            const paymentAmount = Math.min(d.remaining, amountToSubtract)
            await axiosRequest.post(`/debts/${d.id}/payments`, { amount: paymentAmount, note: 'Взаимозачет (снижение долга)' })
            amountToSubtract -= paymentAmount
          }
        } else {
          // Case 2: Opposite debt is smaller. Pay off the opposite debts completely, and create a new debt for the remainder.
          for (const d of activeOppositeDebts) {
            await axiosRequest.post(`/debts/${d.id}/payments`, { amount: d.remaining, note: 'Взаимозачет (снижение долга)' })
          }
          const remainingNewAmount = debtAmount - totalOppositeAmount
          const newPayload = { ...payload, amount: remainingNewAmount }
          await addDebt(newPayload)
        }
        // Force reload the dashboard
        await useStore.getState().infoDashboard()
      } else {
        // No opposite debts found, add normally
        await addDebt(payload)
      }

      onClose()
    } catch (err: any) {
      console.error(err)
      const serverMessage = err?.response?.data?.message || err?.response?.data?.error || err?.message || err
      alert('Ошибка при добавлении долга:\n' + serverMessage)
    }
  }

  // Безопасно формируем список папок с бэка
  const folderList = Array.isArray(folders)
    ? folders
    : (Array.isArray(folders?.data) ? folders.data : [])

  // Безопасно формируем список контактов с бэка
  const contactList = Array.isArray(contacts)
    ? contacts
    : (Array.isArray(contacts?.data) ? contacts.data : [])

  const getContactName = (c: any) => c.name || c.title || c.username || String(c)
  const getContactId = (c: any) => c.id || c._id || getContactName(c)

  const filteredContacts = contactList.filter((c: any) => {
    const name = getContactName(c)
    return name.toLowerCase().includes(personName.toLowerCase())
  })

  // Безопасное вычисление математического выражения (например, 10+20)
  const evaluateExpression = (val: string): string => {
    const cleaned = val.replace(/[^0-9+\-*/().]/g, '')
    if (!cleaned) return val
    try {
      const result = new Function(`return (${cleaned})`)()
      if (typeof result === 'number' && !isNaN(result) && isFinite(result)) {
        return String(result)
      }
    } catch {
      // Игнорируем ошибки парсинга
    }
    return val
  }

  const handleAmountKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      setAmount(evaluateExpression(amount))
    }
  }

  if (!isOpen) return null

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
        {/* Modal Container */}
        <div className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden transition-all duration-300 transform scale-100">

          {/* Header */}
          <div className="px-8 py-5 border-b border-gray-100 flex items-center gap-3 shrink-0">
            {/* Dollar/Sync Icon */}
            <div className="w-8 h-8 rounded-full bg-gray-50 flex items-center justify-center text-gray-700">
              <svg className="w-5 h-5 stroke-current stroke-2" fill="none" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v12m-3-3h6M4 12a8 8 0 018-8v0a8 8 0 018 8v0a8 8 0 01-8 8v0a8 8 0 01-8-8z" />
              </svg>
            </div>
            <h2 className="text-xl font-bold text-[#1E293B] select-none">Добавить долг</h2>
          </div>

          {/* Scrollable Form Body */}
          <form onSubmit={(e) => e.preventDefault()} className="flex-1 overflow-y-auto p-8 space-y-6">

            {/* Имя человека */}
            <div className="space-y-2">
              <label className="text-sm font-semibold text-[#64748B]">Имя человека *</label>
              <div className="relative" ref={contactsContainerRef}>
                <input
                  type="text"
                  value={personName}
                  onChange={(e) => {
                    setPersonName(e.target.value)
                    setShowContactsDropdown(true)
                  }}
                  onFocus={() => setShowContactsDropdown(true)}
                  onClick={() => setShowContactsDropdown(true)}
                  placeholder="Введите или выберите имя..."
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:border-blue-500 transition-colors duration-200"
                  required
                />
                {/* Dropdown Arrow/Indicator */}
                <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
                  <svg className="w-5 h-5 stroke-current stroke-2" fill="none" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
                  </svg>
                </div>

                {/* Autocomplete list */}
                {showContactsDropdown && (personName.trim() !== '' || filteredContacts.length > 0) && (
                  <div className="absolute left-0 right-0 mt-1 max-h-60 overflow-y-auto bg-white border border-gray-100 rounded-2xl shadow-xl z-50 py-2 select-none">
                    {filteredContacts.map((c: any) => {
                      const name = getContactName(c)
                      const id = getContactId(c)
                      return (
                        <div
                          key={id}
                          onClick={() => {
                            setPersonName(name)
                            setShowContactsDropdown(false)
                          }}
                          className="px-4 py-3 hover:bg-gray-50 text-sm font-semibold text-slate-700 cursor-pointer transition-colors"
                        >
                          {name}
                        </div>
                      )
                    })}
                    {/* Option to create a new one if no exact match */}
                    {personName.trim() !== '' && !filteredContacts.some(c => getContactName(c).toLowerCase() === personName.toLowerCase()) && (
                      <div
                        onClick={() => {
                          setShowContactsDropdown(false)
                        }}
                        className="px-4 py-3 hover:bg-blue-50 text-sm font-semibold text-blue-600 border-t border-gray-50 cursor-pointer transition-colors"
                      >
                        "{personName}" (будет добавлен новый контакт)
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Row: Сумма & Тип */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

              {/* Сумма */}
              <div className="space-y-2">
                <label className="text-sm font-semibold text-[#64748B]">Сумма *</label>
                <div className="relative flex items-center">
                  <input
                    type="text"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    onKeyDown={handleAmountKeyDown}
                    placeholder="Введите сумму"
                    className="w-full pl-4 pr-10 py-3 rounded-xl border border-gray-200 outline-none focus:border-blue-500 transition-colors duration-200"
                    required
                  />
                  {/* Calculator Icon */}
                  <div className="absolute right-3 text-gray-400">
                    <svg className="w-5 h-5 stroke-current stroke-2" fill="none" viewBox="0 0 24 24">
                      <rect x="4" y="2" width="16" height="20" rx="2" ry="2" />
                      <line x1="8" y1="6" x2="16" y2="6" />
                      <line x1="16" y1="14" x2="16" y2="18" />
                      <path d="M16 10h.01M12 10h.01M8 10h.01M12 14h.01M8 14h.01M12 18h.01M8 18h.01" />
                    </svg>
                  </div>
                </div>
              </div>

              {/* Тип */}
              <div className="space-y-2">
                <label className="text-sm font-semibold text-[#64748B]">Тип *</label>
                <div className="flex w-full h-[48px] rounded-xl overflow-hidden border border-gray-200 select-none">

                  {/* Я Должен */}
                  <button
                    type="button"
                    onClick={() => setDebtType('pay')}
                    className={`flex-1 text-center font-bold text-sm transition-all duration-200 ${debtType === 'pay'
                        ? 'bg-red-50 text-red-500 border border-red-500 rounded-xl'
                        : 'bg-white text-gray-400 hover:bg-gray-50'
                      }`}
                  >
                    Я Должен
                  </button>

                  {/* Мне Должны */}
                  <button
                    type="button"
                    onClick={() => setDebtType('receive')}
                    className={`flex-1 text-center font-bold text-sm transition-all duration-200 ${debtType === 'receive'
                        ? 'bg-emerald-50 text-emerald-500 border border-emerald-500 rounded-xl'
                        : 'bg-white text-gray-400 hover:bg-gray-50'
                      }`}
                  >
                    Мне Должны
                  </button>

                </div>
              </div>

            </div>

            {/* Папка */}
            <div className="space-y-2">
              <label className="text-sm font-semibold text-[#64748B]">Папка</label>
              <div className="flex items-center gap-3">
                <div className="relative flex-1">
                  <select
                    value={folder}
                    onChange={(e) => setFolder(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none appearance-none focus:border-blue-500 transition-colors duration-200 bg-white"
                  >
                    <option value="Нет">Нет</option>
                    {folderList.map((f: any) => {
                      const id = f.id || f._id || f.name || f
                      const name = f.name || f.title || f
                      return (
                        <option key={id} value={id}>
                          {name}
                        </option>
                      )
                    })}
                  </select>
                  {/* Dropdown Arrow */}
                  <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
                    <svg className="w-5 h-5 stroke-current stroke-2" fill="none" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
                    </svg>
                  </div>
                </div>
                {/* Plus Button */}
                <button
                  type="button"
                  onClick={() => setIsFolderModalOpen(true)}
                  className="w-[48px] h-[48px] border border-gray-200 hover:bg-gray-50 rounded-xl flex items-center justify-center text-blue-500 font-bold text-xl active:scale-95 transition-all duration-200"
                >
                  +
                </button>
              </div>
            </div>

            {/* Дата погашения */}
            <div className="space-y-2">
              <label className="text-sm font-semibold text-[#64748B]">Дата погашения</label>
              <div className="relative flex items-center">
                {/* Hidden native date input */}
                <input
                  type="date"
                  ref={dateInputRef}
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="absolute opacity-0 pointer-events-none w-0 h-0"
                />
                {/* Visible text input */}
                <input
                  type="text"
                  readOnly
                  value={dueDate ? new Date(dueDate).toLocaleDateString('ru-RU') : ''}
                  onClick={() => dateInputRef.current?.showPicker()}
                  placeholder="Выберите дату (необязательно)"
                  className="w-full pl-4 pr-10 py-3 rounded-xl border border-gray-200 outline-none focus:border-blue-500 transition-colors duration-200 cursor-pointer bg-white"
                />
                {/* Calendar Icon */}
                <div
                  onClick={() => dateInputRef.current?.showPicker()}
                  className="absolute right-3 text-gray-400 cursor-pointer p-1 hover:text-gray-600 transition-colors duration-200"
                >
                  <svg className="w-5 h-5 stroke-current stroke-2" fill="none" viewBox="0 0 24 24">
                    <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                    <line x1="16" y1="2" x2="16" y2="6" />
                    <line x1="8" y1="2" x2="8" y2="6" />
                    <line x1="3" y1="10" x2="21" y2="10" />
                  </svg>
                </div>
              </div>
            </div>

            {/* Описание */}
            <div className="space-y-2">
              <label className="text-sm font-semibold text-[#64748B]">Описание</label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Введите описание"
                className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:border-blue-500 transition-colors duration-200"
              />
            </div>

          </form>

          {/* Footer Actions */}
          <div className="px-8 py-5 border-t border-gray-100 flex items-center justify-end gap-5 shrink-0 select-none">
            <button
              type="button"
              onClick={onClose}
              className="text-blue-500 font-bold text-sm hover:underline cursor-pointer active:scale-95 transition-all duration-200"
            >
              Отмена
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="bg-[#3B82F6] hover:bg-[#2563EB] text-white font-bold px-6 py-2.5 rounded-xl shadow-md hover:shadow-lg cursor-pointer active:scale-95 transition-all duration-200"
            >
              Сохранить
            </button>
          </div>

        </div>
      </div>

      <AddFolderModal
        isOpen={isFolderModalOpen}
        onClose={() => setIsFolderModalOpen(false)}
        onSuccess={(id) => setFolder(id)}
      />
    </>
  )
}

export default AddDebtForm
