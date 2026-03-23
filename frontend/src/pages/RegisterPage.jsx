import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

function GoogleIcon() {
  return (
    <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24">
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" />
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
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

function getPasswordStrength(password) {
  if (!password) return { score: 0, label: '', color: '' }
  let score = 0
  if (password.length >= 8) score++
  if (password.length >= 12) score++
  if (/[A-Z]/.test(password)) score++
  if (/[0-9]/.test(password)) score++
  if (/[^A-Za-z0-9]/.test(password)) score++
  if (score <= 1) return { score, label: 'Zayıf', color: 'bg-red-500' }
  if (score <= 3) return { score, label: 'Orta', color: 'bg-yellow-500' }
  return { score, label: 'Güçlü', color: 'bg-green-500' }
}

function translateError(msg) {
  if (!msg) return 'Bir hata oluştu. Lütfen tekrar deneyin.'
  if (msg.includes('User already registered')) return 'Bu e-posta adresi zaten kayıtlı.'
  if (msg.includes('Password should be at least')) return 'Şifre en az 6 karakter olmalıdır.'
  if (msg.includes('Unable to validate email')) return 'Geçerli bir e-posta adresi gir.'
  if (msg.includes('Too many requests')) return 'Çok fazla deneme yaptın. Lütfen biraz bekle.'
  return 'Bir hata oluştu. Lütfen tekrar deneyin.'
}

export default function RegisterPage() {
  const navigate = useNavigate()
  const { signUp, signInWithGoogle } = useAuth()

  const [form, setForm] = useState({
    fullName: '',
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
  })
  const [loading, setLoading] = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  const strength = getPasswordStrength(form.password)

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (form.password.length < 8) {
      setError('Şifre en az 8 karakter olmalıdır.')
      return
    }
    if (form.password !== form.confirmPassword) {
      setError('Şifreler eşleşmiyor.')
      return
    }

    setLoading(true)
    const { data, error } = await signUp(form.email, form.password, {
      full_name: form.fullName,
      username: form.username,
    })
    setLoading(false)

    if (error) {
      setError(translateError(error.message))
      return
    }

    // Eğer session hemen oluştu (email doğrulama kapalıysa) → /onboard
    if (data?.session) {
      navigate('/onboard', { replace: true })
    } else {
      // Email doğrulama gerekiyor
      setSuccess(true)
    }
  }

  const handleGoogle = async () => {
    setError('')
    setGoogleLoading(true)
    const { error } = await signInWithGoogle()
    setGoogleLoading(false)
    if (error) setError(translateError(error.message))
  }

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
        <div className="bg-white rounded-2xl p-8 max-w-md w-full text-center shadow-sm border border-gray-100">
          <div className="w-14 h-14 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-7 h-7 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">E-postanı doğrula</h2>
          <p className="text-gray-500 text-sm mb-6">
            <strong>{form.email}</strong> adresine bir doğrulama bağlantısı gönderdik. Hesabını aktif etmek için e-postanı kontrol et.
          </p>
          <Link
            to="/login"
            className="inline-block px-6 py-2.5 bg-purple-600 hover:bg-purple-700 text-white font-medium rounded-lg text-sm transition-colors"
          >
            Giriş sayfasına dön
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      <LeftPanel />

      <div className="flex items-center justify-center p-8 bg-white overflow-y-auto">
        <div className="w-full max-w-md py-4">
          <div className="lg:hidden flex items-center gap-2 mb-8">
            <div className="w-8 h-8 bg-purple-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold">P</span>
            </div>
            <span className="text-xl font-bold text-gray-900">Postly</span>
          </div>

          <h1 className="text-2xl font-bold text-gray-900 mb-1">Hesap oluştur</h1>
          <p className="text-gray-500 text-sm mb-6">Ücretsiz başla, kredi kartı gerekmez</p>

          {error && (
            <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200">
              <p className="text-red-600 text-sm">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Ad Soyad</label>
                <input
                  type="text"
                  value={form.fullName}
                  onChange={handleChange('fullName')}
                  required
                  placeholder="Adın Soyadın"
                  className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Kullanıcı Adı</label>
                <input
                  type="text"
                  value={form.username}
                  onChange={handleChange('username')}
                  required
                  placeholder="kullanici_adi"
                  className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">E-posta</label>
              <input
                type="email"
                value={form.email}
                onChange={handleChange('email')}
                required
                placeholder="ornek@email.com"
                className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Şifre</label>
              <input
                type="password"
                value={form.password}
                onChange={handleChange('password')}
                required
                placeholder="En az 8 karakter"
                className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent text-sm"
              />
              {form.password && (
                <div className="mt-2">
                  <div className="flex gap-1 mb-1">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <div
                        key={i}
                        className={`h-1 flex-1 rounded-full transition-colors ${
                          i <= strength.score ? strength.color : 'bg-gray-200'
                        }`}
                      />
                    ))}
                  </div>
                  <p className={`text-xs ${
                    strength.label === 'Güçlü' ? 'text-green-600' :
                    strength.label === 'Orta' ? 'text-yellow-600' : 'text-red-600'
                  }`}>
                    Şifre gücü: {strength.label}
                  </p>
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Şifre Tekrar</label>
              <input
                type="password"
                value={form.confirmPassword}
                onChange={handleChange('confirmPassword')}
                required
                placeholder="Şifreyi tekrar gir"
                className={`w-full px-4 py-2.5 rounded-lg border focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent text-sm ${
                  form.confirmPassword && form.password !== form.confirmPassword
                    ? 'border-red-400 bg-red-50'
                    : 'border-gray-300'
                }`}
              />
              {form.confirmPassword && form.password !== form.confirmPassword && (
                <p className="text-xs text-red-500 mt-1">Şifreler eşleşmiyor</p>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 bg-purple-600 hover:bg-purple-700 disabled:opacity-60 text-white font-medium rounded-lg transition-colors flex items-center justify-center gap-2 text-sm"
            >
              {loading && (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              )}
              Kayıt Ol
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
            Google ile Kayıt
          </button>

          <p className="mt-6 text-center text-sm text-gray-500">
            Zaten hesabın var mı?{' '}
            <Link to="/login" className="text-purple-600 hover:text-purple-700 font-medium">
              Giriş yap
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
