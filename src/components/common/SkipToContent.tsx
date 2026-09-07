'use client'

import React from 'react'

const SkipToContent = () => {
  return (
    <a
      href="#main-content"
      className="sr-only sr-only-focusable fixed top-4 left-4 z-[9999] px-6 py-3 bg-blue-600 text-white font-bold text-sm rounded-xl shadow-2xl shadow-blue-600/40 focus:not-sr-only focus:static focus:block transition-all"
    >
      Skip to main content
    </a>
  )
}

export default SkipToContent
