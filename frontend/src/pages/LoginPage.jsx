import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

function GoogleIcon() {
  return (
    <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  )
}

function LeftPanel() {
  return (
    <div className="hidden lg:flex flex-col justify-center px-12 bg-gradient-to-br from-purple-700 to-purple-500 text-white">
      <div className="mb-10">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center">
            <span className="text-purple-700 font-bold text-lg">P</span>
          </div>
          <span className="text-2xl font-bold tracking-tight">Postly</span>
        </div>
        <p className="text-purple-200 text-sm">Sosyal medya yönetim platformu</p>
      </div>
      <h2 className="text-3xl font-bold mb-4 leading-snug">
        İçerik üretimini<br />hızlandır
      </h2>
      <p className="text-purple-200 mb-8 text-base leading-relaxed">
        Tüm sosyal medya hesaplarını tek yerden yönet, yapay zeka ile içerik üret.
      </p>
      <ul className="space-y-4">
        {[
          { icon: '✦', text: 'Yapay zeka destekli içerik önerileri' },
          { icon: '✦', text: 'Çoklu platform yönetimi' },
          { icon: '✦', text: 'Otomatik zamanlama ve analitik' },
        ].map((item, i) => (
          <li key={i} className="flex items-start gap-3">
            <span className="text-purple-300 mt-0.5 text-xs">{item.icon}</span>
            <span className="text-purple-100 text-sm">{item.text}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default function LoginPage() {
  const navigate = useNavigate()
  const { signIn, signInWithGoogle } = useAuth()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    const { error } = await signIn(email, password)
    setLoading(false)
    if (error) {
      setError(translateError(error.message))
    } else {
      navigate('/dashboard', { replace: true })
    }
  }

  const handleGoogle = async () => {
    setError('')
    setGoogleLoading(true)
    const { error } = await signInWithGoogle()
    setGoogleLoading(false)
    if (error) {
      setError(translateError(error.message))
    }
  }

  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      <LeftPanel />

      <div className="flex items-center justify-center p-8 bg-white">
        <div className="w-full max-w-md">
          {/* Mobilde logo */}
          <div className="lg:hidden flex items-center gap-2 mb-8">
            <div className="w-8 h-8 bg-purple-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold">P</span>
            </div>
            <span className="text-xl font-bold text-gray-900">Postly</span>
          </div>

          <h1 className="text-2xl font-bold text-gray-900 mb-1">Tekrar hoş geldin</h1>
          <p className="text-gray-500 text-sm mb-8">Hesabına giriş yap</p>

          {error && (
            <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200">
              <p className="text-red-600 text-sm">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">E-posta</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="ornek@email.com"
                className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Şifre</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="••••••••"
                className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent text-sm"
              />
            </div>

            <div className="flex justify-end">
              <Link to="/forgot-password" className="text-sm text-purple-600 hover:text-purple-700">
                Şifremi unuttum
              </Link>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 bg-purple-600 hover:bg-purple-700 disabled:opacity-60 text-white font-medium rounded-lg transition-colors flex items-center justify-center gap-2 text-sm"
            >
              {loading && (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              )}
              Giriş Yap
            </button>
          </form>

          <div className="my-5 flex items-center gap-3">
            <div className="flex-1 h-px bg-gray-200" />
            <span className="text-xs text-gray-400">veya</span>
            <div className="flex-1 h-px bg-gray-200" />
          </div>

          <button
            onClick={handleGoogle}
            disabled={googleLoading}
            className="w-full py-2.5 px-4 border border-gray-300 hover:bg-gray-50 disabled:opacity-60 text-gray-700 font-medium rounded-lg transition-colors flex items-center justify-center text-sm"
          >
            {googleLoading ? (
              <div className="w-4 h-4 border-2 border-gray-400 border-t-transparent rounded-full animate-spin mr-2" />
            ) : (
              <GoogleIcon />
            )}
            Google ile Giriş
          </button>

          <p className="mt-6 text-center text-sm text-gray-500">
            Hesabın yok mu?{' '}
            <Link to="/register" className="text-purple-600 hover:text-purple-700 font-medium">
              Kayıt ol
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}

function translateError(msg) {
  if (!msg) return 'Bir hata oluştu. Lütfen tekrar deneyin.'
  if (msg.includes('Invalid login credentials')) return 'E-posta veya şifre hatalı.'
  if (msg.includes('Email not confirmed')) return 'E-posta adresin henüz doğrulanmamış. Gelen kutunu kontrol et.'
  if (msg.includes('Too many requests')) return 'Çok fazla deneme yaptın. Lütfen biraz bekle.'
  if (msg.includes('User not found')) return 'Bu e-posta ile kayıtlı bir hesap bulunamadı.'
  return 'Bir hata oluştu. Lütfen tekrar deneyin.'
}
