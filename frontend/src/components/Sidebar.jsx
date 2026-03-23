import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { api } from '../lib/api'

function getInitials(user) {
  const meta = user?.user_metadata
  if (meta?.full_name) {
    return meta.full_name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2)
  }
  const email = user?.email || ''
  return email.slice(0, 2).toUpperCase()
}

function getDisplayName(user) {
  return user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'Kullanıcı'
}

const NAV_ITEMS = [
  { id: 'dashboard', icon: '🏠', label: 'İçerik Üret', to: '/dashboard' },
  { id: 'history', icon: '📚', label: 'Geçmiş', to: '/history' },
  { id: 'favorites', icon: '⭐', label: 'Favoriler', to: '/favorites' },
  { id: 'stats', icon: '📊', label: 'İstatistikler', to: '/stats' },
  { id: 'profile', icon: '👤', label: 'Profil', to: '/profile' },
]

export default function Sidebar({ activePage, sidebarOpen, setSidebarOpen }) {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()
  const [dailyCount, setDailyCount] = useState(0)
  const [dailyLimit, setDailyLimit] = useState(5)
  const [plan, setPlan] = useState('free')

  useEffect(() => {
    api.getDailyStatus()
      .then(r => r.json())
      .then(data => {
        setDailyCount(data.used ?? data.daily_count ?? 0)
        setDailyLimit(data.limit ?? data.daily_limit ?? 5)
      })
      .catch(() => {})

    api.getSubscription()
      .then(r => r.json())
      .then(data => {
        const planName = data?.plan?.name?.toLowerCase() || 'free'
        setPlan(planName)
      })
      .catch(() => {})
  }, [])

  const isUnlimited = plan === 'pro' || plan === 'business'
  const limitReached = !isUnlimited && dailyCount >= dailyLimit

  const handleSignOut = async () => {
    await signOut()
    navigate('/login')
  }

  return (
    <aside
      className={`
        fixed lg:sticky top-0 h-screen w-[280px] bg-white border-r border-gray-100
        flex flex-col z-50 lg:z-auto transition-transform duration-300 overflow-y-auto flex-shrink-0
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}
    >
      {/* Logo */}
      <div className="px-6 py-5 border-b border-gray-100">
        <span className="text-2xl font-extrabold text-purple-600 tracking-tight">Postly</span>
      </div>

      {/* User info */}
      <div className="px-6 py-4 border-b border-gray-100">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-purple-600 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
            {getInitials(user)}
          </div>
          <div className="min-w-0">
            <p className="font-semibold text-gray-900 text-sm truncate">{getDisplayName(user)}</p>
            <p className="text-xs text-gray-400 truncate">{user?.email}</p>
          </div>
        </div>
      </div>

      {/* Daily usage counter */}
      <div className="px-6 py-4 border-b border-gray-100">
        {isUnlimited ? (
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-purple-600 uppercase tracking-wide">
              {plan === 'pro' ? 'Pro Plan' : 'Business Plan'} — Sınırsız
            </span>
          </div>
        ) : (
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-gray-500">Günlük Kullanım</span>
              <span className={`text-xs font-bold ${limitReached ? 'text-yellow-600' : 'text-purple-600'}`}>
                {dailyCount}/{dailyLimit} ücretsiz içerik
              </span>
            </div>
            <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${limitReached ? 'bg-yellow-400' : 'bg-purple-600'}`}
                style={{ width: `${Math.min((dailyCount / dailyLimit) * 100, 100)}%` }}
              />
            </div>
            {limitReached && (
              <p className="text-xs text-yellow-600 font-medium mt-2">
                ⚠️ Limit doldu! Pro'ya geç
              </p>
            )}
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className="px-4 py-4 flex-1">
        {NAV_ITEMS.map(item => (
          <Link
            key={item.id}
            to={item.to}
            onClick={() => setSidebarOpen && setSidebarOpen(false)}
            className={`
              w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium mb-1
              transition-all duration-200
              ${activePage === item.id
                ? 'bg-purple-50 text-purple-700'
                : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
              }
            `}
          >
            <span>{item.icon}</span>
            <span>{item.label}</span>
          </Link>
        ))}
      </nav>

      {/* Bottom section */}
      <div className="px-4 py-4 border-t border-gray-100 space-y-2">
        {plan === 'free' ? (
          <Link
            to="/upgrade"
            className="w-full py-3 px-4 rounded-xl font-semibold text-sm text-white bg-gradient-to-r from-purple-600 to-purple-800 hover:from-purple-700 hover:to-purple-900 transition-all duration-200 shadow-md shadow-purple-200 active:scale-95 block text-center"
          >
            ✨ Pro'ya Yükselt
          </Link>
        ) : (
          <div className="px-3 py-2 rounded-xl bg-purple-50 text-purple-700 text-sm font-semibold text-center capitalize">
            {plan === 'pro' ? '⚡ Pro Plan' : '🏢 Business Plan'}
          </div>
        )}
        <button
          onClick={handleSignOut}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-gray-500 hover:text-red-600 hover:bg-red-50 transition-all duration-200"
        >
          <span>🚪</span>
          <span>Çıkış Yap</span>
        </button>
      </div>
    </aside>
  )
}
