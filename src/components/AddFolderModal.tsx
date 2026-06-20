import React, { useState } from 'react'
import useStore  from '../store/Zustand.js'

interface AddFolderModalProps {
  isOpen: boolean
  onClose: () => void
  onSuccess?: (newFolderId: string) => void
}

const AddFolderModal: React.FC<AddFolderModalProps> = ({ 
  isOpen, 
  onClose, 
  onSuccess 
}) => {
  const [folderName, setFolderName] = useState('')

  const { addFolder, getFolder } = useStore()

  if (!isOpen) return null

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!folderName.trim()) return

    const obj = {
      name: folderName,
      color: '#ff8800'
    }

    const result = await addFolder(obj)
    await getFolder()

    if (onSuccess && result) {
      const folderObj = result.data || result
      const newId = folderObj.id || folderObj._id || folderObj.name
      if (newId) {
        onSuccess(newId)
      }
    }

    setFolderName('')
    onClose()
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      {/* Modal Card */}
      <div className="bg-white w-full max-w-xl rounded-3xl shadow-2xl p-8 space-y-6 transform scale-100 transition-all duration-300">
        
        {/* Title */}
        <h3 className="text-lg font-bold text-[#1E293B] select-none">
          Быстрое добавление папки
        </h3>

        {/* Input Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="relative">
            <input 
              type="text" 
              value={folderName}
              onChange={(e) => setFolderName(e.target.value)}
              placeholder="Название папки *" 
              className="w-full px-4 py-3.5 rounded-xl border border-gray-200 outline-none focus:border-blue-500 transition-colors duration-200 text-sm placeholder-gray-400"
              required
              autoFocus
            />
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-4 select-none">
            <button 
              type="button" 
              onClick={() => {
                setFolderName('')
                onClose()
              }}
              className="text-blue-500 font-bold text-sm hover:underline cursor-pointer active:scale-95 transition-all duration-200"
            >
              Отмена
            </button>
            <button 
              type="submit" 
              disabled={!folderName.trim()}
              className={`font-bold text-sm py-2.5 px-6 rounded-xl transition-all duration-200 active:scale-95 ${
                folderName.trim() 
                  ? 'bg-blue-500 hover:bg-blue-600 text-white shadow-md cursor-pointer' 
                  : 'bg-[#F8FAFC] text-[#94A3B8] cursor-not-allowed border border-gray-100'
              }`}
            >
              Создать И Выбрать
            </button>
          </div>
        </form>

      </div>
    </div>
  )
}

export default AddFolderModal
