import React from 'react'
import logo from '../assets/logo.png'
import { MdDashboard, MdOutlinePayments, MdDelete, MdGroup, MdFolderCopy } from "react-icons/md";
import { Typography } from '@mui/material';
import { NavLink } from 'react-router';
import { useTranslation } from '../utils/translate'

interface BarItem {
  id: string
  labelKey: string
  path: string
  Icon: React.ComponentType<any>
}

const bar: BarItem[] = [
  {
    id: 'dashboard',
    labelKey: 'navDashboard',
    path: '/',
    Icon: MdDashboard
  },
  {
    id: 'debts',
    labelKey: 'navDebts',
    path: '/debts',
    Icon: MdOutlinePayments
  },
  {
    id: 'archive',
    labelKey: 'navArchive',
    path: '/archive',
    Icon: MdDelete
  },
  {
    id: 'contacts',
    labelKey: 'navContacts',
    path: '/contacts',
    Icon: MdGroup
  },
  {
    id: 'folders',
    labelKey: 'navFolders',
    path: '/folders',
    Icon: MdFolderCopy
  },
  {
    id: 'users',
    labelKey: 'navUsers',
    path: '/users',
    Icon: MdGroup
  }
]

const Navigation: React.FC = () => {
  const { t } = useTranslation()

  return (
    <div className='w-1/5 bg-[#f8f8f9] dark:bg-slate-950 border-r border-transparent dark:border-slate-800 transition-colors duration-250 select-none shrink-0 min-h-screen'>
      <div className='p-6 space-y-6'>
        
        {/* Brand Logo header */}
        <div className="flex items-center gap-3">
          <img src={logo} alt="Logo" className='rounded-full w-12 h-12 shadow-sm border border-white dark:border-slate-800'/>
          <Typography variant='h6' sx={{ 
            fontWeight: 'bold', 
            color: 'inherit',
            fontSize: '1.1rem' 
          }} className="text-[#1E293B] dark:text-white">
            Debt Manager
          </Typography>
        </div>

        {/* Menu list */}
        <div className='flex flex-col gap-1.5 pt-4'>
          {bar.map((el) => {
            const Ic = el.Icon
            return (
              <NavLink 
                key={el.id}
                to={el.path} 
                className={({ isActive }) => `
                  flex p-3 px-4 rounded-2xl items-center gap-3 font-semibold text-sm transition-all duration-200
                  ${isActive 
                    ? 'text-blue-600 bg-blue-50 dark:text-blue-400 dark:bg-blue-950/40 border border-blue-100/50 dark:border-blue-900/30' 
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200/50 dark:hover:bg-slate-900/60'
                  }
                `}
              >
                <Ic size={20} className="shrink-0" />
                <span>{t(el.labelKey)}</span>
              </NavLink>
            )
          })}
        </div>

      </div>
    </div>
  )
}

export default Navigation