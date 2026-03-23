import { useNavigate } from 'react-router-dom'

export default function Navbar({ showUserAvatar = true, userName = '' }) {
  const navigate = useNavigate()

  const initials = userName
    ? userName.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
    : 'EG'

  return (
    <nav className="bg-white border-b border-gray-100 sticky top-0 z-50 shadow-sm">
      <div className="max-w-screen-xl mx-auto flex items-center justify-between px-6 h-16">
        {/* Logo */}
        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-2.5 hover:opacity-80 transition-opacity"
        >
          <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center shadow-md">
            <span className="text-white font-bold text-sm">P</span>
          </div>
          <span className="text-primary-600 font-extrabold text-xl tracking-tight">Postly</span>
        </button>

        {/* Right side */}
        {showUserAvatar && (
          <div className="flex items-center gap-4">
            <span className="hidden md:block text-sm text-gray-500 font-medium">
              Merhaba 👋
            </span>
            <div className="w-9 h-9 bg-gradient-to-br from-primary-500 to-primary-700 rounded-full flex items-center justify-center cursor-pointer shadow-md hover:shadow-lg transition-shadow">
              <span className="text-white text-xs font-bold">{initials}</span>
            </div>
          </div>
        )}
      </div>
    </nav>
  )
}
