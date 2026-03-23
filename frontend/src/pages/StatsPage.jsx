import { useState, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { api } from '../lib/api'
import Sidebar from '../components/Sidebar'
import StatsCard from '../components/StatsCard'

function getInitials(user) {
  const meta = user?.user_metadata
  if (meta?.full_name) {
    return meta.full_name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
  }
  return (user?.email || '').slice(0, 2).toUpperCase()
}

const PLATFORM_CONFIG = {
  Instagram: { icon: '📸', color: 'from-orange-400 to-pink-500' },
  TikTok: { icon: '🎵', color: 'from-gray-700 to-gray-900' },
  Twitter: { icon: '✖', color: 'from-blue-400 to-blue-600' },
  YouTube: { icon: '▶', color: 'from-red-500 to-red-700' },
}

function getLast7DayLabels() {
  const labels = []
  for (let i = 6; i >= 0; i--) {
    const d = new Date()
    d.setDate(d.getDate() - i)
    labels.push(d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' }))
  }
  return labels
}

export default function StatsPage() {
  const { user } = useAuth()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [loading, setLoading] = useState(true)

  const [totalContent, setTotalContent] = useState(0)
  const [monthlyCount, setMonthlyCount] = useState(0)
  const [favoritesCount, setFavoritesCount] = useState(0)
  const [topPlatform, setTopPlatform] = useState('—')
  const [platformCounts, setPlatformCounts] = useState({})
  const [weeklyData, setWeeklyData] = useState([])

  useEffect(() => {
    async function fetchAll() {
      try {
        // Total + platform distribution from history
        const [histRes, favRes, dailyRes] = await Promise.all([
          api.getHistory({ page: 1, limit: 100 }),
          api.getHistory({ favorites_only: true, page: 1, limit: 1 }),
          api.getDailyStatus(),
        ])

        const histData = await histRes.json()
        const favData = await favRes.json()
        const dailyData = await dailyRes.json()

        const allItems = histData.items || histData.content || histData.data || []
        const total = histData.total ?? histData.count ?? allItems.length

        setTotalContent(total)
        setFavoritesCount(favData.total ?? favData.count ?? 0)
        setMonthlyCount(dailyData.monthly_generation_count ?? dailyData.monthly_count ?? dailyData.used ?? 0)

        // Platform dağılımı
        const counts = { Instagram: 0, TikTok: 0, Twitter: 0, YouTube: 0 }
        allItems.forEach(item => {
          if (counts[item.platform] !== undefined) {
            counts[item.platform]++
          }
        })
        setPlatformCounts(counts)

        // En çok kullanılan platform
        const top = Object.entries(counts).sort((a, b) => b[1] - a[1])[0]
        setTopPlatform(top && top[1] > 0 ? `${PLATFORM_CONFIG[top[0]]?.icon || ''} ${top[0]}` : '—')

        // Son 7 gün (mock: allItems'tan created_at tarihine göre dağıt)
        const labels = getLast7DayLabels()
        const dayCounts = labels.map(label => {
          const count = allItems.filter(item => {
            if (!item.generated_at && !item.created_at) return false
            const d = new Date(item.generated_at || item.created_at)
            return d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' }) === label
          }).length
          return { label, count }
        })
        setWeeklyData(dayCounts)
      } catch (err) {
        console.error('Stats fetch error:', err)
      } finally {
        setLoading(false)
      }
    }

    fetchAll()
  }, [])

  const maxPlatformCount = Math.max(...Object.values(platformCounts), 1)

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <Sidebar activePage="stats" sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

      <main className="flex-1 min-w-0 flex flex-col">
        {/* Mobile top bar */}
        <div className="lg:hidden flex items-center justify-between px-4 py-3 bg-white border-b border-gray-100 sticky top-0 z-30">
          <button
            onClick={() => setSidebarOpen(true)}
            aria-label="Menüyü aç"
            className="p-2 rounded-lg text-gray-600 hover:bg-gray-100"
          >
            ☰
          </button>
          <span className="font-bold text-purple-600 text-lg">Postly</span>
          <div className="w-8 h-8 rounded-full bg-purple-600 flex items-center justify-center text-white font-bold text-xs">
            {getInitials(user)}
          </div>
        </div>

        <div className="flex-1 p-4 md:p-6 lg:p-8 max-w-5xl w-full">
          <h1 className="text-2xl font-extrabold text-gray-900 mb-6">Kullanım İstatistikleri</h1>

          {/* Stats cards */}
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-8">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="bg-white rounded-2xl border border-gray-100 shadow-sm h-24 animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-8">
              <StatsCard
                title="Toplam İçerik"
                value={totalContent}
                subtitle="Tüm zamanlar"
                icon="📝"
                color="purple"
              />
              <StatsCard
                title="Bu Ay Üretilen"
                value={monthlyCount}
                subtitle="Mevcut ay"
                icon="📅"
                color="blue"
              />
              <StatsCard
                title="Favori İçerikler"
                value={favoritesCount}
                subtitle="Kaydedilen içerikler"
                icon="⭐"
                color="yellow"
              />
              <StatsCard
                title="En Çok Kullanılan"
                value={topPlatform}
                subtitle="Platform"
                icon="🏆"
                color="green"
              />
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Platform dağılımı */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
              <h2 className="font-bold text-gray-900 text-base mb-5">Platform Dağılımı</h2>
              {loading ? (
                <div className="space-y-4 animate-pulse">
                  {[...Array(4)].map((_, i) => (
                    <div key={i} className="h-8 bg-gray-100 rounded-lg" />
                  ))}
                </div>
              ) : (
                <div className="space-y-4">
                  {Object.entries(platformCounts).map(([platform, count]) => {
                    const pct = maxPlatformCount > 0 ? Math.round((count / maxPlatformCount) * 100) : 0
                    const cfg = PLATFORM_CONFIG[platform]
                    return (
                      <div key={platform}>
                        <div className="flex items-center justify-between mb-1.5">
                          <div className="flex items-center gap-2">
                            <span className="text-sm">{cfg.icon}</span>
                            <span className="text-sm font-medium text-gray-700">{platform}</span>
                          </div>
                          <span className="text-sm font-bold text-gray-900">{count}</span>
                        </div>
                        <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full bg-gradient-to-r ${cfg.color} transition-all duration-700`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    )
                  })}
                  {Object.values(platformCounts).every(v => v === 0) && (
                    <p className="text-sm text-gray-400 text-center py-4">Henüz içerik üretilmedi.</p>
                  )}
                </div>
              )}
            </div>

            {/* Son 7 gün */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
              <h2 className="font-bold text-gray-900 text-base mb-5">Son 7 Gün</h2>
              {loading ? (
                <div className="space-y-3 animate-pulse">
                  {[...Array(7)].map((_, i) => (
                    <div key={i} className="h-7 bg-gray-100 rounded-lg" />
                  ))}
                </div>
              ) : (
                <div className="space-y-2">
                  {weeklyData.map(({ label, count }) => (
                    <div key={label} className="flex items-center justify-between py-1.5 border-b border-gray-50 last:border-0">
                      <span className="text-sm text-gray-600">{label}</span>
                      <div className="flex items-center gap-3">
                        <div className="h-1.5 bg-gray-100 rounded-full w-24 overflow-hidden">
                          <div
                            className="h-full bg-purple-500 rounded-full transition-all duration-500"
                            style={{ width: count > 0 ? `${Math.min((count / Math.max(...weeklyData.map(d => d.count), 1)) * 100, 100)}%` : '0%' }}
                          />
                        </div>
                        <span className="text-sm font-bold text-gray-900 w-6 text-right">{count}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
