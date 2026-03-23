import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import InterestChip from '../components/InterestChip.jsx'
import PlatformCard from '../components/PlatformCard.jsx'

const ALL_INTERESTS = [
  'Teknoloji', 'Moda', 'Yemek', 'Spor', 'Seyahat',
  'Güzellik', 'Oyun', 'Eğitim', 'Müzik', 'Sanat',
]

const ALL_PLATFORMS = ['Instagram', 'TikTok', 'Twitter', 'YouTube']

export default function OnboardingPage({ onComplete } = {}) {
  const navigate = useNavigate()
  const [step, setStep] = useState(1)
  const [selectedInterests, setSelectedInterests] = useState([])
  const [selectedPlatforms, setSelectedPlatforms] = useState([])

  const toggleInterest = (label) => {
    setSelectedInterests(prev =>
      prev.includes(label) ? prev.filter(i => i !== label) : [...prev, label]
    )
  }

  const togglePlatform = (platform) => {
    setSelectedPlatforms(prev =>
      prev.includes(platform) ? prev.filter(p => p !== platform) : [...prev, platform]
    )
  }

  const handleNext = () => {
    if (step === 1 && selectedInterests.length === 0) return
    setStep(2)
  }

  const handleBack = () => {
    setStep(1)
  }

  const handleFinish = () => {
    if (selectedPlatforms.length === 0) return
    const profile = {
      interests: selectedInterests,
      platforms: selectedPlatforms,
      createdAt: new Date().toISOString(),
    }
    if (onComplete) {
      onComplete(profile)
    } else {
      localStorage.setItem('postly_profile', JSON.stringify(profile))
    }
    navigate('/dashboard')
  }

  const progressPercent = step === 1 ? 50 : 100

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-purple-50 flex flex-col">
      {/* Top Bar */}
      <div className="flex items-center justify-between px-6 py-5 md:px-12">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center shadow-md">
            <span className="text-white font-bold text-sm">P</span>
          </div>
          <span className="text-primary-600 font-extrabold text-xl tracking-tight">Postly</span>
        </div>
        <span className="text-sm text-gray-400 font-medium">Adım {step} / 2</span>
      </div>

      {/* Progress Bar */}
      <div className="px-6 md:px-12">
        <div className="max-w-xl mx-auto">
          <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-primary-500 to-primary-700 rounded-full transition-all duration-500 ease-out"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      </div>

      {/* Content */}
      <main className="flex-1 flex items-center justify-center px-6 py-10">
        <div className="w-full max-w-xl animate-slide-up">
          {step === 1 && (
            <div className="card">
              <div className="mb-8">
                <div className="w-12 h-12 bg-primary-100 rounded-2xl flex items-center justify-center mb-4">
                  <span className="text-2xl">🎯</span>
                </div>
                <h1 className="text-2xl font-extrabold text-gray-900 mb-2">İlgi Alanlarını Seç</h1>
                <p className="text-gray-500 text-sm">
                  En az bir ilgi alanı seç. Postly sana bu konularda içerik önerileri sunacak.
                </p>
              </div>

              <div className="flex flex-wrap gap-3 mb-8">
                {ALL_INTERESTS.map(interest => (
                  <InterestChip
                    key={interest}
                    label={interest}
                    selected={selectedInterests.includes(interest)}
                    onToggle={toggleInterest}
                  />
                ))}
              </div>

              {selectedInterests.length > 0 && (
                <p className="text-primary-600 text-sm font-medium mb-6 bg-primary-50 rounded-xl px-4 py-2.5">
                  {selectedInterests.length} ilgi alanı seçildi ✓
                </p>
              )}

              <button
                onClick={handleNext}
                disabled={selectedInterests.length === 0}
                className={`
                  w-full py-3.5 rounded-xl font-semibold text-base transition-all duration-200 active:scale-95
                  ${selectedInterests.length > 0
                    ? 'bg-primary-600 hover:bg-primary-700 text-white shadow-lg shadow-primary-200'
                    : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                  }
                `}
              >
                Devam Et →
              </button>
            </div>
          )}

          {step === 2 && (
            <div className="card">
              <div className="mb-8">
                <div className="w-12 h-12 bg-primary-100 rounded-2xl flex items-center justify-center mb-4">
                  <span className="text-2xl">📱</span>
                </div>
                <h1 className="text-2xl font-extrabold text-gray-900 mb-2">Platform Seç</h1>
                <p className="text-gray-500 text-sm">
                  Hangi platformlarda içerik üretmek istiyorsun? Birden fazla seçebilirsin.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-8">
                {ALL_PLATFORMS.map(platform => (
                  <PlatformCard
                    key={platform}
                    platform={platform}
                    selected={selectedPlatforms.includes(platform)}
                    onToggle={togglePlatform}
                  />
                ))}
              </div>

              {selectedPlatforms.length > 0 && (
                <p className="text-primary-600 text-sm font-medium mb-6 bg-primary-50 rounded-xl px-4 py-2.5">
                  {selectedPlatforms.join(', ')} seçildi ✓
                </p>
              )}

              <div className="flex gap-3">
                <button
                  onClick={handleBack}
                  className="flex-1 py-3.5 rounded-xl font-semibold text-base border-2 border-gray-200 text-gray-600 hover:border-gray-300 hover:bg-gray-50 transition-all duration-200 active:scale-95"
                >
                  ← Geri
                </button>
                <button
                  onClick={handleFinish}
                  disabled={selectedPlatforms.length === 0}
                  className={`
                    flex-1 py-3.5 rounded-xl font-semibold text-base transition-all duration-200 active:scale-95
                    ${selectedPlatforms.length > 0
                      ? 'bg-primary-600 hover:bg-primary-700 text-white shadow-lg shadow-primary-200'
                      : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                    }
                  `}
                >
                  Başla 🚀
                </button>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
