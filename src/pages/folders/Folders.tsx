import React, { useEffect, useState } from 'react'
import useStore from '../../store/Zustand.js'
import AddFolderModal from '../../components/AddFolderModal'

const Folders: React.FC = () => {
  const { folders, getFolder, deleteFolder } = useStore()
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null)

  useEffect(() => {
    getFolder()
  }, [])


  // Close dropdown menu when clicking anywhere else
  useEffect(() => {
    const handleOutsideClick = () => {
      setActiveMenuId(null)
    }
    window.addEventListener('click', handleOutsideClick)
    return () => window.removeEventListener('click', handleOutsideClick)
  }, [])

  const folderList = Array.isArray(folders) 
    ? folders 
    : (Array.isArray(folders?.data) ? folders.data : [])

  const formatNumber = (num: number) => num.toLocaleString('ru-RU')


  // Helper getters to safely extract values with defaults
  const getNet = (f: any) => f.net ?? f.netBalance ?? f.balance ?? 0
  const getToReceive = (f: any) => f.toReceive ?? f.totalReceive ?? f.receive ?? 0
  const getToPay = (f: any) => f.toPay ?? f.totalPay ?? f.pay ?? 0

  const handleEdit = (id: string, e: React.MouseEvent) => {
    e.stopPropagation()
    console.log('Edit folder', id)
    setActiveMenuId(null)
  }

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation()
    await deleteFolder(id)
    setActiveMenuId(null)
  }

  return (
    <div className="py-2 space-y-6 flex-1 flex flex-col">
      {/* Header section */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-[#1E293B] select-none">
          Папки
        </h1>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 bg-[#3B82F6] hover:bg-[#2563EB] text-white font-bold py-2.5 px-6 rounded-xl shadow-md hover:shadow-lg transition-all duration-200 active:scale-95 text-sm cursor-pointer select-none"
        >
          {/* Plus Icon */}
          <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
          </svg>
          Добавить Папку
        </button>
      </div>

      {/* Grid List */}
      {folderList.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center py-20 text-gray-400 select-none">
          <svg className="w-16 h-16 stroke-current mb-4" fill="none" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M2.25 12.75V12A2.25 2.25 0 014.5 9.75h15A2.25 2.25 0 0121.75 12v.75m-19.5 0A2.25 2.25 0 004.5 15h15a2.25 2.25 0 002.25-2.25m-19.5 0v.25A2.25 2.25 0 004.5 17.5h15a2.25 2.25 0 002.25-2.25v-.25m-19.5 0V9M2.25 9.75h19.5" />
          </svg>
          <span className="text-sm font-semibold">Список папок пуст</span>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {folderList.map((f: any) => {
            const id = f.id || f._id || f.name
            const name = f.name || f.title
            const isMenuOpen = activeMenuId === id

            const net = getNet(f)
            const receive = getToReceive(f)
            const pay = getToPay(f)

            return (
              <div 
                key={id} 
                className="relative bg-white rounded-3xl border border-gray-100 p-6 flex flex-col gap-6 shadow-sm hover:shadow-md transition-all duration-300"
              >
                {/* Card Top Row */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    {/* Folder Icon Box */}
                    <div className="w-12 h-12 rounded-2xl bg-[#E0F2FE] flex items-center justify-center shrink-0">
                      <svg className="w-6 h-6 text-[#0284C7] fill-current" viewBox="0 0 24 24">
                        <path d="M20 6h-8l-2-2H4c-1.11 0-1.99.89-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2zm-1 12H5V8h14v10z"/>
                      </svg>
                    </div>
                    {/* Title */}
                    <h4 className="font-bold text-lg text-[#1E293B] select-all truncate max-w-[150px]">
                      {name}
                    </h4>
                  </div>

                  {/* Ellipsis Dropdown Trigger */}
                  <div className="relative">
                    <button 
                      onClick={(e) => {
                        e.stopPropagation()
                        setActiveMenuId(isMenuOpen ? null : id)
                      }}
                      className="p-2 hover:bg-gray-50 active:scale-95 rounded-full cursor-pointer transition-all duration-200"
                    >
                      <svg className="w-5 h-5 text-gray-400 hover:text-gray-600" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2.01.9-2.01 2 .91 2 2.01 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z"/>
                      </svg>
                    </button>

                    {/* Pop-up Options Menu */}
                    {isMenuOpen && (
                      <div className="absolute right-0 top-10 z-10 w-44 bg-white border border-gray-100 rounded-2xl shadow-xl py-2 flex flex-col">
                        <button 
                          onClick={(e) => handleEdit(id, e)}
                          className="flex items-center gap-3 px-4 py-3 hover:bg-gray-50 text-sm font-semibold text-slate-700 transition-colors cursor-pointer select-none text-left w-full"
                        >
                          <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />
                          </svg>
                          Редактировать
                        </button>
                        <button 
                          onClick={(e) => handleDelete(id, e)}
                          className="flex items-center gap-3 px-4 py-3 hover:bg-red-50 text-sm font-semibold text-red-500 transition-colors cursor-pointer select-none text-left w-full border-t border-gray-50"
                        >
                          <svg className="w-4 h-4 text-red-500" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
                          </svg>
                          Удалить
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Card Body - Values Table */}
                <div className="space-y-3">
                  {/* Row 1: Чистый итог */}
                  <div className="flex items-center justify-between text-xs font-semibold border-b border-gray-50 pb-2">
                    <span className="text-gray-400">Чистый итог</span>
                    <span className={`text-sm font-bold ${net >= 0 ? 'text-[#10B981]' : 'text-[#EF4444]'}`}>
                      {net >= 0 ? '' : '-'}{formatNumber(Math.abs(net))} TJS
                    </span>
                  </div>

                  {/* Row 2: Мне должны */}
                  <div className="flex items-center justify-between text-xs font-semibold border-b border-gray-50 py-2">
                    <span className="text-gray-400">Мне должны</span>
                    <span className="text-[#10B981] text-sm font-bold">
                      +{formatNumber(receive)} TJS
                    </span>
                  </div>

                  {/* Row 3: Я должен */}
                  <div className="flex items-center justify-between text-xs font-semibold border-b border-gray-50 py-2">
                    <span className="text-gray-400">Я должен</span>
                    <span className="text-[#EF4444] text-sm font-bold">
                      -{formatNumber(pay)} TJS
                    </span>
                  </div>
                </div>

                {/* Card Footer: Detail Link Arrow */}
                <div className="flex items-center justify-end pt-1">
                  <button className="p-1 hover:translate-x-1 cursor-pointer transition-transform duration-200">
                    <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                    </svg>
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Reusable folder creation modal */}
      <AddFolderModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </div>
  )
}

export default Folders
