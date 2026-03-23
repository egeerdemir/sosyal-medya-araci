import { useState, useEffect, useCallback, useRef } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { api } from '../lib/api'
import Sidebar from '../components/Sidebar'
import ContentCard from '../components/ContentCard'
import Toast from '../components/Toast'

function getInitials(user) {
  const meta = user?.user_metadata
  if (meta?.full_name) {
    return meta.full_name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
  }
  return (user?.email || '').slice(0, 2).toUpperCase()
}

const FILTERS = [
  { key: '', label: 'Tümü' },
  { key: 'Instagram', label: 'Instagram' },
  { key: 'TikTok', label: 'TikTok' },
  { key: 'Twitter', label: 'Twitter' },
  { key: 'YouTube', label: 'YouTube' },
  { key: 'favorites', label: 'Favoriler' },
]

function SkeletonCard() {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden animate-pulse">
      <div className="h-12 bg-gray-200" />
      <div className="p-5 space-y-3">
        <div className="h-4 bg-gray-200 rounded w-3/4" />
        <div className="h-3 bg-gray-100 rounded w-full" />
        <div className="h-3 bg-gray-100 rounded w-5/6" />
        <div className="flex gap-2 pt-2">
          <div className="h-10 bg-gray-100 rounded-xl flex-1" />
          <div className="h-10 bg-gray-100 rounded-xl flex-1" />
          <div className="h-10 w-12 bg-gray-100 rounded-xl" />
        </div>
      </div>
    </div>
  )
}

export default function HistoryPage() {
  const { user } = useAuth()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [activeFilter, setActiveFilter] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [contents, setContents] = useState([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(false)
  const [hasMore, setHasMore] = useState(false)
  const [toastMessage, setToastMessage] = useState('')
  const [toastType, setToastType] = useState('success')
  const [toastVisible, setToastVisible] = useState(false)

  const debounceTimer = useRef(null)

  const showToast = (msg, type = 'success') => {
    setToastMessage(msg)
    setToastType(type)
    setToastVisible(true)
    setTimeout(() => setToastVisible(false), 3000)
  }

  // Debounce search input
  useEffect(() => {
    if (debounceTimer.current) clearTimeout(debounceTimer.current)
    debounceTimer.current = setTimeout(() => {
      setDebouncedSearch(searchQuery)
    }, 300)
    return () => clearTimeout(debounceTimer.current)
  }, [searchQuery])

  const fetchContents = useCallback(async (pageNum = 1, append = false) => {
    setLoading(true)
    try {
      const params = { page: pageNum, limit: 20 }
      if (activeFilter === 'favorites') {
        params.favorites_only = true
      } else if (activeFilter) {
        params.platform = activeFilter
      }

      const res = await api.getHistory(params)
      const data = await res.json()

      const items = data.items || data.content || data.data || []
      const totalCount = data.total ?? data.count ?? items.length

      // Client-side search filter
      const filtered = debouncedSearch.trim()
        ? items.filter(item =>
            item.title?.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
            item.body?.toLowerCase().includes(debouncedSearch.toLowerCase())
          )
        : items

      if (append) {
        setContents(prev => [...prev, ...filtered])
      } else {
        setContents(filtered)
        setTotal(totalCount)
      }

      setHasMore(items.length === 20)
    } catch {
      showToast('İçerikler yüklenirken hata oluştu.', 'error')
    } finally {
      setLoading(false)
    }
  }, [activeFilter, debouncedSearch])

  // Reset and fetch on filter/search change
  useEffect(() => {
    setPage(1)
    fetchContents(1, false)
  }, [activeFilter, debouncedSearch, fetchContents])

  const handleLoadMore = async () => {
    const nextPage = page + 1
    setPage(nextPage)
    await fetchContents(nextPage, true)
  }

  const handleToggleFavorite = async (id) => {
    try {
      const res = await api.toggleFavorite(id)
      const data = await res.json()
      setContents(prev =>
        prev.map(item =>
          item.id === id ? { ...item, is_favorite: data.is_favorite ?? !item.is_favorite } : item
        )
      )
    } catch {
      showToast('Favori güncellenemedi.', 'error')
    }
  }

  const handleDelete = async (id) => {
    try {
      await api.deleteContent(id)
      setContents(prev => prev.filter(item => item.id !== id))
      setTotal(prev => prev - 1)
      showToast('İçerik silindi.', 'success')
    } catch {
      showToast('Silinemedi.', 'error')
    }
  }

  const handleCopy = () => {
    showToast('📋 Panoya kopyalandı!', 'info')
  }

  const emptyPlatformLabel = activeFilter && activeFilter !== 'favorites' ? activeFilter : null

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <Sidebar activePage="history" sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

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

        <div className="flex-1 p-4 md:p-6 lg:p-8 max-w-4xl w-full">
          {/* Header */}
          <div className="mb-6 flex items-center justify-between flex-wrap gap-3">
            <h1 className="text-2xl font-extrabold text-gray-900">İçerik Geçmişi</h1>
            <span className="text-sm text-gray-500 font-medium bg-white border border-gray-200 rounded-lg px-3 py-1.5">
              Toplam {total} içerik
            </span>
          </div>

          {/* Filters + Search */}
          <div className="mb-6 space-y-3">
            {/* Filter bar — horizontal scroll */}
            <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
              {FILTERS.map(f => (
                <button
                  key={f.key}
                  onClick={() => setActiveFilter(f.key)}
                  className={`
                    flex-shrink-0 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200
                    ${activeFilter === f.key
                      ? 'bg-purple-600 text-white shadow-sm'
                      : 'bg-white text-gray-600 border border-gray-200 hover:border-purple-300 hover:text-purple-600'
                    }
                  `}
                >
                  {f.label}
                </button>
              ))}
            </div>

            {/* Search */}
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">🔍</span>
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="İçeriklerde ara..."
                className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-gray-200 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-400 focus:border-transparent bg-white"
              />
            </div>
          </div>

          {/* Content list */}
          {loading && contents.length === 0 ? (
            <div className="space-y-5">
              <SkeletonCard />
              <SkeletonCard />
              <SkeletonCard />
            </div>
          ) : contents.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <span className="text-5xl mb-4">📭</span>
              <h3 className="font-bold text-gray-700 text-lg mb-2">
                {emptyPlatformLabel
                  ? `Henüz ${emptyPlatformLabel} içeriği yok.`
                  : activeFilter === 'favorites'
                  ? 'Henüz favori içeriğin yok.'
                  : 'Henüz içerik üretilmedi.'
                }
              </h3>
              <Link
                to="/dashboard"
                className="mt-3 inline-block text-sm font-semibold text-purple-600 hover:underline"
              >
                İçerik üretmeye başla →
              </Link>
            </div>
          ) : (
            <div className="space-y-5">
              {contents.map(item => (
                <ContentCard
                  key={item.id}
                  idea={item}
                  onToggleFavorite={handleToggleFavorite}
                  onDelete={handleDelete}
                  onCopy={handleCopy}
                />
              ))}

              {/* Load more */}
              {hasMore && (
                <div className="pt-2 flex justify-center">
                  <button
                    onClick={handleLoadMore}
                    disabled={loading}
                    className="px-8 py-3 rounded-xl font-semibold text-sm bg-white border border-gray-200 text-gray-700 hover:bg-gray-50 hover:border-purple-300 transition-all duration-200 disabled:opacity-50"
                  >
                    {loading ? (
                      <span className="flex items-center gap-2">
                        <span className="w-4 h-4 border-2 border-purple-400 border-t-transparent rounded-full animate-spin inline-block" />
                        Yükleniyor...
                      </span>
                    ) : (
                      'Daha Fazla Yükle'
                    )}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </main>

      <Toast message={toastMessage} type={toastType} visible={toastVisible} />
    </div>
  )
}
