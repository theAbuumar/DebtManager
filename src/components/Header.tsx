import React from 'react'
import { IoMenu, IoMoonOutline, IoSunnyOutline } from "react-icons/io5";
import Language from './welcome/Language';
import { AiOutlineFullscreen } from "react-icons/ai";
import useStore from '../store/Zustand.js'

const Header: React.FC = () => {
  const { dark, setDark } = useStore()

  return (
    <div className='sticky top-0 left-0 w-full flex justify-between items-center z-40 py-2 select-none bg-gray-50/20 dark:bg-slate-900/10 backdrop-blur-md'>
        <div className='p-3 rounded-2xl bg-gray-200 dark:bg-slate-800 text-gray-700 dark:text-slate-300 w-fit cursor-pointer hover:bg-gray-300 dark:hover:bg-slate-700 transition-colors duration-200 active:scale-95'>
          <IoMenu size={22}/>
        </div>
        <div className='flex gap-3 items-center'>
            <Language/>
            
            {/* Dark Mode toggle button */}
            <button 
              onClick={setDark}
              className='p-2.5 rounded-2xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-500 dark:text-slate-300 cursor-pointer hover:bg-gray-50 dark:hover:bg-slate-700 transition-all duration-200 shadow-sm active:scale-95'
              title={dark ? "Светлая тема" : "Темная тема"}
            >
              {dark ? <IoSunnyOutline size={18} /> : <IoMoonOutline size={18} />}
            </button>

            <button className='p-2.5 rounded-2xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-500 dark:text-slate-300 cursor-pointer hover:bg-gray-50 dark:hover:bg-slate-700 transition-all duration-200 shadow-sm active:scale-95'>
              <AiOutlineFullscreen size={18}/>
            </button>
            
            <img src='https://www.w3schools.com/howto/img_avatar.png' alt="" className='rounded-full w-10 h-10 border border-gray-200 dark:border-slate-700'/>
        </div>
    </div>
  )
}

export default Header