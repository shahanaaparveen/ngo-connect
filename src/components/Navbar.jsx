import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

const links = ['Home', 'Features', 'How It Works', 'Contact']

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()

  return (
    <nav className="fixed top-0 w-full z-50 bg-white border-b border-gray-100 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <a href="#home" className="flex items-center gap-2">
          <span className="w-8 h-8 rounded-lg bg-orange-500 flex items-center justify-center text-white font-bold text-sm">N</span>
          <span className="font-bold text-gray-900 text-lg tracking-tight">NGO <span className="text-orange-500">Connect</span></span>
        </a>

        {/* Nav links + Login together on the right */}
        <div className="hidden md:flex items-center gap-8">
          <ul className="flex items-center gap-8">
            {links.map(l => (
              <li key={l}>
                <a href={`#${l.toLowerCase().replace(' ', '-')}`}
                  className="text-sm text-gray-600 hover:text-orange-500 font-medium transition-colors">
                  {l}
                </a>
              </li>
            ))}
          </ul>
          <button onClick={() => navigate('/login')}
            className="px-5 py-2 text-sm font-semibold rounded-lg bg-gray-900 text-white hover:bg-orange-500 transition-colors">
            Login
          </button>
        </div>

        <button onClick={() => setOpen(!open)} className="md:hidden p-2 rounded-lg text-gray-600 hover:bg-gray-100">
          {open ? (
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          ) : (
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          )}
        </button>
      </div>

      {open && (
        <div className="md:hidden bg-white border-t border-gray-100 px-4 py-4 flex flex-col gap-4">
          {links.map(l => (
            <a key={l} href={`#${l.toLowerCase().replace(' ', '-')}`}
              onClick={() => setOpen(false)}
              className="text-sm text-gray-700 hover:text-orange-500 font-medium">
              {l}
            </a>
          ))}
          <button onClick={() => { navigate('/login'); setOpen(false) }}
            className="mt-2 px-5 py-2 text-sm font-semibold rounded-lg bg-gray-900 text-white text-center hover:bg-orange-500 transition-colors">
            Login
          </button>
        </div>
      )}
    </nav>
  )
}
