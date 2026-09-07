'use client'

import { useTheme } from 'next-themes'
import { useEffect, useState } from 'react'
import { FiSun, FiMoon } from 'react-icons/fi'

export default function ThemeToggle() {
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) {
    return (
      <div className="w-10 h-10 rounded-full bg-slate-800/50 border border-slate-700/50 animate-pulse" />
    )
  }

  const isDark = theme === 'dark'

  return (
    <button
      onClick={() => setTheme(isDark ? 'light' : 'dark')}
      className="relative w-10 h-10 flex items-center justify-center rounded-full bg-slate-800/50 dark:bg-slate-800/50 bg-slate-200/50 hover:bg-slate-700/50 dark:hover:bg-slate-700/50 hover:bg-slate-300/50 border border-slate-700/50 dark:border-slate-700/50 border-slate-300/50 text-slate-300 dark:text-slate-300 text-slate-600 transition-all duration-300 overflow-hidden focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-white dark:focus:ring-offset-slate-950"
      aria-label="Toggle Theme"
    >
      <span
        className={`absolute transition-all duration-300 ${
          isDark ? 'rotate-0 scale-100 opacity-100' : 'rotate-90 scale-0 opacity-0'
        }`}
      >
        <FiMoon className="w-5 h-5 text-indigo-400" />
      </span>
      <span
        className={`absolute transition-all duration-300 ${
          isDark ? '-rotate-90 scale-0 opacity-0' : 'rotate-0 scale-100 opacity-100'
        }`}
      >
        <FiSun className="w-5 h-5 text-amber-500" />
      </span>
    </button>
  )
}
