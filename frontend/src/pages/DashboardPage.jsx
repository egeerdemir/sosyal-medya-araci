import { useState } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { useContentGeneration } from '../hooks/useContentGeneration'
import ContentCard from '../components/ContentCard'
import Sidebar from '../components/Sidebar'
import Toast from '../components/Toast'

const PLATFORMS = ['Instagram', 'TikTok', 'Twitter', 'YouTube']

const PLATFORM_CONFIG = {
  Instagram: {
    icon: '📸',
    desc: 'Görsel & hikaye içerikleri',
    tones: ['Duygusal', 'İlham Verici', 'Eğlenceli', 'Profesyonel'],
  },
  TikTok: {
    icon: '🎵',
    desc: 'Kısa video fikirleri',
    tones: ['Enerjik', 'Komik', 'Trend', 'Bilgilendirici'],
  },
  Twitter: {
    icon: '✖',
    desc: 'Tweet & konu başlıkları',
    tones: ['Düşündürücü', 'Tartışmacı', 'Bilgilendirici', 'Esprili'],
  },
  YouTube: {
    icon: '▶',
    desc: 'Video başlıkları & scriptler',
    tones: ['SEO Odaklı', 'Hikaye Anlatıcı', 'Eğitici', 'Eğlenceli'],
  },
}

function getInitials(user) {
  const meta = user?.user_metadata
  if (meta?.full_name) {
    return meta.full_name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
  }
  return (user?.email || '').slice(0, 2).toUpperCase()
}

export default function DashboardPage() {
  const { user } = useAuth()
  const {
    loading,
    error,
    generatedIdeas,
    dailyCount,
    dailyLimit,
    toastMessage,
    toastType,
    toastVisible,
    showToast,
    generate,
    saveIdea,
    setGeneratedIdeas,
  } = useContentGeneration()

  const [selectedPlatform, setSelectedPlatform] = useState('Instagram')
  const [topic, setTopic] = useState('')
  const [selectedTone, setSelectedTone] = useState('Duygusal')
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const limitReached = dailyCount >= dailyLimit

  const handlePlatformSelect = (platform) => {
    setSelectedPlatform(platform)
    // Yeni platform seçilince ilk tonu seç
    setSelectedTone(PLATFORM_CONFIG[platform].tones[0])
  }

  const handleGenerate = async () => {
    if (!topic.trim() || loading) return

    if (limitReached) {
      showToast('Günlük üretim limitinize ulaştınız. Pro plana geçerek devam edebilirsiniz.', 'error')
      return
    }

    const result = await generate(selectedPlatform, topic, selectedTone)

    if (result.error) {
      showToast(result.error, 'error')
    } else {
      showToast('✨ İçerik üretildi!', 'success')
      setTopic('')
    }
  }

  const handleToggleFavorite = async (id) => {
    await saveIdea(id)
  }

  const handleDelete = (id) => {
    setGeneratedIdeas(prev => prev.filter(idea => idea.id !== id))
  }

  const handleCopy = () => {
    showToast('📋 Panoya kopyalandı!', 'info')
  }

  const currentTones = PLATFORM_CONFIG[selectedPlatform]?.tones || []

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <Sidebar activePage="dashboard" sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

      {/* Main content */}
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

        <div className="flex-1 p-4 md:p-6 lg:p-8 max-w-4xl">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-2xl font-extrabold text-gray-900 mb-1">İçerik Üret</h1>
            <p className="text-gray-500 text-sm">Platform, konu ve ton seç — yapay zeka senin için üretsin.</p>
          </div>

          {/* Step 1: Platform seç */}
          <div className="mb-8">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-3">
              1. Adım — Platform Seç
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {PLATFORMS.map(platform => {
                const cfg = PLATFORM_CONFIG[platform]
                const isSelected = selectedPlatform === platform
                return (
                  <button
                    key={platform}
                    onClick={() => handlePlatformSelect(platform)}
                    aria-label={`${platform} platformunu seç`}
                    aria-pressed={isSelected}
                    className={`
                      flex flex-col items-center gap-2 p-4 rounded-2xl border-2 transition-all duration-200 active:scale-95
                      ${isSelected
                        ? 'border-purple-500 bg-purple-50 shadow-md'
                        : 'border-gray-200 bg-white hover:border-purple-200 hover:shadow-sm'
                      }
                    `}
                  >
                    <span className="text-2xl">{cfg.icon}</span>
                    <span className={`font-semibold text-sm ${isSelected ? 'text-purple-700' : 'text-gray-700'}`}>
                      {platform}
                    </span>
                    <span className={`text-xs text-center leading-tight ${isSelected ? 'text-purple-500' : 'text-gray-400'}`}>
                      {cfg.desc}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Step 2: Konu ve Ton */}
          <div className="mb-8">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-3">
              2. Adım — Konu ve Ton
            </p>
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 space-y-5">
              {/* Konu input */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Ne hakkında içerik üretmek istiyorsun?
                </label>
                <textarea
                  value={topic}
                  onChange={e => setTopic(e.target.value)}
                  placeholder="Örn: sabah rutini, girişimcilik, sağlıklı beslenme..."
                  rows={3}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-400 focus:border-transparent resize-none transition"
                />
              </div>

              {/* Ton seçimi */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Ton</label>
                <div className="flex flex-wrap gap-2">
                  {currentTones.map(tone => (
                    <button
                      key={tone}
                      onClick={() => setSelectedTone(tone)}
                      aria-label={`${tone} tonunu seç`}
                      aria-pressed={selectedTone === tone}
                      className={`
                        px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 active:scale-95
                        ${selectedTone === tone
                          ? 'bg-purple-600 text-white shadow-md'
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                        }
                      `}
                    >
                      {tone}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Step 3: Üret butonu */}
          <div className="mb-10">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-3">
              3. Adım — Üret
            </p>
            <button
              onClick={handleGenerate}
              aria-label={limitReached ? 'Günlük limit doldu' : 'İçerik üret'}
              disabled={!topic.trim() || loading || limitReached}
              className={`
                w-full py-4 rounded-xl font-bold text-base transition-all duration-200 active:scale-95
                flex items-center justify-center gap-3
                ${topic.trim() && !loading && !limitReached
                  ? 'bg-gradient-to-r from-purple-600 to-purple-800 hover:from-purple-700 hover:to-purple-900 text-white shadow-lg shadow-purple-200'
                  : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                }
              `}
            >
              {loading ? (
                <>
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Üretiliyor...</span>
                </>
              ) : limitReached ? (
                <span>Limit Doldu</span>
              ) : (
                <>
                  <span>✨</span>
                  <span>İçerik Üret</span>
                </>
              )}
            </button>

            {/* Error display */}
            {error && (
              <p className="mt-3 text-sm text-red-600 text-center">{error}</p>
            )}
          </div>

          {/* Üretilen içerikler */}
          <div>
            {generatedIdeas.length > 0 ? (
              <div className="space-y-5">
                {generatedIdeas.map(idea => (
                  <ContentCard
                    key={idea.id}
                    idea={idea}
                    onToggleFavorite={handleToggleFavorite}
                    onDelete={handleDelete}
                    onCopy={handleCopy}
                  />
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-20 text-center">
                <span className="text-5xl mb-4">✨</span>
                <h3 className="font-bold text-gray-700 text-lg mb-2">Henüz içerik üretilmedi</h3>
                <p className="text-gray-400 text-sm max-w-xs">
                  Bir konu gir ve başla!
                </p>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Toast */}
      <Toast message={toastMessage} type={toastType} visible={toastVisible} />
    </div>
  )
}
