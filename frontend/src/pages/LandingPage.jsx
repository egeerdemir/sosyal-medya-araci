import { useNavigate } from 'react-router-dom'

const features = [
  {
    icon: '✨',
    title: 'AI Destekli İçerik',
    description: 'Yapay zeka ile saniyeler içinde özgün ve ilgi çekici içerikler üret.',
  },
  {
    icon: '🎯',
    title: 'Platform Odaklı',
    description: 'Instagram, TikTok, Twitter ve YouTube için özelleştirilmiş formatlar.',
  },
  {
    icon: '🚀',
    title: 'Hızlı & Kolay',
    description: 'İlgi alanlarını seç, platform belirle, içeriğini al. Bu kadar basit.',
  },
]

export default function LandingPage() {
  const navigate = useNavigate()

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-600 via-primary-700 to-purple-900 flex flex-col">
      {/* Navbar */}
      <nav className="flex items-center justify-between px-6 py-5 md:px-12">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center shadow-md">
            <span className="text-primary-600 font-bold text-sm">P</span>
          </div>
          <span className="text-white font-bold text-xl tracking-tight">Postly</span>
        </div>
        <button
          onClick={() => navigate('/onboard')}
          className="text-white/80 hover:text-white font-medium text-sm transition-colors duration-200"
        >
          Giriş Yap
        </button>
      </nav>

      {/* Hero */}
      <main className="flex-1 flex flex-col items-center justify-center px-6 py-16 text-center">
        <div className="animate-slide-up max-w-3xl mx-auto">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 rounded-full px-4 py-2 mb-8 backdrop-blur-sm">
            <span className="text-yellow-300 text-sm">✦</span>
            <span className="text-white/90 text-sm font-medium">AI destekli sosyal medya asistanı</span>
          </div>

          {/* Heading */}
          <h1 className="text-5xl md:text-7xl font-extrabold text-white leading-tight mb-6 tracking-tight">
            İçerik üretmek{' '}
            <span className="text-yellow-300">hiç bu kadar</span>
            <br />
            kolay olmamıştı
          </h1>

          <p className="text-xl text-white/80 mb-12 max-w-xl mx-auto leading-relaxed">
            İlgi alanlarını seç, platformunu belirle — Postly senin için özgün, etkileşim odaklı içerikler üretsin.
          </p>

          {/* CTA */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <button
              onClick={() => navigate('/onboard')}
              className="w-full sm:w-auto bg-white text-primary-600 font-bold py-4 px-10 rounded-2xl text-lg shadow-xl hover:shadow-2xl hover:bg-primary-50 transition-all duration-200 active:scale-95"
            >
              Ücretsiz Başla →
            </button>
            <button
              onClick={() => navigate('/dashboard')}
              className="w-full sm:w-auto text-white/90 hover:text-white font-semibold py-4 px-10 rounded-2xl text-lg border border-white/30 hover:border-white/60 transition-all duration-200 backdrop-blur-sm"
            >
              Demo'ya Bak
            </button>
          </div>
        </div>

        {/* Features */}
        <div className="mt-24 grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl w-full mx-auto animate-fade-in">
          {features.map((f) => (
            <div
              key={f.title}
              className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl p-6 text-left hover:bg-white/15 transition-all duration-200"
            >
              <div className="text-3xl mb-4">{f.icon}</div>
              <h3 className="text-white font-bold text-lg mb-2">{f.title}</h3>
              <p className="text-white/70 text-sm leading-relaxed">{f.description}</p>
            </div>
          ))}
        </div>
      </main>

      {/* Footer */}
      <footer className="text-center py-8 text-white/40 text-sm">
        © 2026 Postly. Tüm hakları saklıdır.
      </footer>
    </div>
  )
}
