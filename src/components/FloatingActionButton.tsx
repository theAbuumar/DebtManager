import React from 'react'

interface FloatingActionButtonProps {
  onIoweClick?: () => void
  onOwedToMeClick?: () => void
}

const FloatingActionButton: React.FC<FloatingActionButtonProps> = ({
  onIoweClick = () => {},
  onOwedToMeClick = () => {}
}) => {
  return (
    <div className="fixed bottom-8 right-8 z-50 flex flex-col items-end gap-3 group">
      
      {/* Sub-buttons column (visible on hover) */}
      <div className="flex flex-col items-end gap-3 opacity-0 translate-y-4 scale-95 pointer-events-none group-hover:opacity-100 group-hover:translate-y-0 group-hover:scale-100 group-hover:pointer-events-auto transition-all duration-300 origin-bottom">
        
        {/* Button 1: Я должен */}
        <div 
          onClick={onIoweClick}
          className="flex items-center gap-3 justify-end cursor-pointer group/item transition-transform duration-200 hover:-translate-x-1"
        >
          {/* Label bubble */}
          <div className="bg-white px-4 py-2 rounded-xl shadow-md border border-gray-50 text-[#1E293B] text-sm font-semibold select-none hover:bg-gray-50 transition-colors duration-200">
            Я должен
          </div>
          {/* Circular icon container */}
          <div className="w-12 h-12 rounded-full bg-white shadow-md hover:shadow-lg flex items-center justify-center transition-all duration-300">
            <div className="w-9 h-9 rounded-full bg-[#EF4444] flex items-center justify-center text-white relative shadow-inner">
              <span className="font-bold text-xs select-none">$</span>
              {/* Arrow Up-Right in the corner */}
              <svg className="w-3 h-3 absolute top-1 right-1 stroke-white stroke-[2.5]" fill="none" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 19.5l15-15m0 0H8.25m11.25 0v11.25" />
              </svg>
            </div>
          </div>
        </div>

        {/* Button 2: Мне должны */}
        <div 
          onClick={onOwedToMeClick}
          className="flex items-center gap-3 justify-end cursor-pointer group/item transition-transform duration-200 hover:-translate-x-1"
        >
          {/* Label bubble */}
          <div className="bg-white px-4 py-2 rounded-xl shadow-md border border-gray-55 text-[#1E293B] text-sm font-semibold select-none hover:bg-gray-50 transition-colors duration-200">
            Мне должны
          </div>
          {/* Circular icon container */}
          <div className="w-12 h-12 rounded-full bg-white shadow-md hover:shadow-lg flex items-center justify-center transition-all duration-300">
            <div className="w-9 h-9 rounded-full bg-[#10B981] flex items-center justify-center text-white relative shadow-inner">
              <span className="font-bold text-xs select-none">$</span>
              {/* Arrow Down-Left in the corner */}
              <svg className="w-3 h-3 absolute bottom-1 left-1 stroke-white stroke-[2.5]" fill="none" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 4.5l-15 15m0 0h11.25m-11.25 0V8.25" />
              </svg>
            </div>
          </div>
        </div>

      </div>

      {/* Main floating blue button */}
      <button className="w-14 h-14 rounded-full bg-[#3B82F6] hover:bg-[#2563EB] shadow-lg hover:shadow-xl flex items-center justify-center text-white transition-all duration-300 transform active:scale-95 group-hover:rotate-45">
        <svg className="w-6 h-6 stroke-white stroke-2" fill="none" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
        </svg>
      </button>

    </div>
  )
}

export default FloatingActionButton
