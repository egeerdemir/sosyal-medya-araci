import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { api } from '../lib/api'
import Sidebar from '../components/Sidebar'
import Toast from '../components/Toast'

function getInitials(user) {
  const meta = user?.user_metadata
  if (meta?.full_name) {
    return meta.full_name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
  }
  return (user?.email || '').slice(0, 2).toUpperCase()
}

function CancelModal({ onConfirm, onCancel, loading }) {
  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6">
        <h2 className="text-lg font-bold text-gray-900 mb-2">Aboneliği İptal Et</h2>
        <p className="text-gray-600 text-sm mb-1">
          Aboneliği iptal etmek istediğinize emin misiniz?
        </p>
        <p className="text-gray-400 text-sm mb-6">
          Dönem sonuna kadar erişiminiz devam edecek.
        </p>
        <div className="flex gap-3">
          <button
            onClick={onConfirm}
            disabled={loading}
            className="flex-1 py-2.5 rounded-xl bg-red-600 text-white font-semibold text-sm hover:bg-red-700 transition-all duration-200 disabled:opacity-60"
          >
            {loading ? 'İptal ediliyor...' : 'İptal Et'}
          </button>
          <button
            onClick={onCancel}
            disabled={loading}
            className="flex-1 py-2.5 rounded-xl bg-gray-100 text-gray-700 font-semibold text-sm hover:bg-gray-200 transition-all duration-200"
          >
            Vazgeç
          </button>
        </div>
      </div>
    </div>
  )
}

export default function ProfilePage() {
  const { user } = useAuth()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  // Profile state
  const [editing, setEditing] = useState(false)
  const [fullName, setFullName] = useState(user?.user_metadata?.full_name || '')
  const [username, setUsername] = useState(user?.user_metadata?.username || user?.email?.split('@')[0] || '')
  const [savingProfile, setSavingProfile] = useState(false)

  // Password state
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [savingPassword, setSavingPassword] = useState(false)

  // Subscription state
  const [subscription, setSubscription] = useState(null)
  const [subLoading, setSubLoading] = useState(true)
  const [showCancelModal, setShowCancelModal] = useState(false)
  const [cancelLoading, setCancelLoading] = useState(false)

  // Toast
  const [toastMessage, setToastMessage] = useState('')
  const [toastType, setToastType] = useState('success')
  const [toastVisible, setToastVisible] = useState(false)

  const showToast = (msg, type = 'success') => {
    setToastMessage(msg)
    setToastType(type)
    setToastVisible(true)
    setTimeout(() => setToastVisible(false), 3500)
  }

  useEffect(() => {
    api.getSubscription()
      .then(r => r.json())
      .then(data => setSubscription(data))
      .catch(() => {})
      .finally(() => setSubLoading(false))
  }, [])

  // Modal açıkken sayfanın scroll olmasını engelle
  useEffect(() => {
    if (showCancelModal) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [showCancelModal])

  const originalName = user?.user_metadata?.full_name || ''
  const originalUsername = user?.user_metadata?.username || user?.email?.split('@')[0] || ''
  const hasProfileChanges = fullName !== originalName || username !== originalUsername

  const handleSaveProfile = async () => {
    if (!hasProfileChanges) return
    setSavingProfile(true)
    try {
      await api.updateProfile({ full_name: fullName, username })
      showToast('Profil güncellendi!', 'success')
      setEditing(false)
    } catch {
      showToast('Profil güncellenemedi.', 'error')
    } finally {
      setSavingProfile(false)
    }
  }

  const handleChangePassword = async (e) => {
    e.preventDefault()
    if (!currentPassword || !newPassword || !confirmPassword) {
      showToast('Tüm alanları doldurun.', 'error')
      return
    }
    if (newPassword !== confirmPassword) {
      showToast('Yeni şifreler eşleşmiyor.', 'error')
      return
    }
    if (newPassword.length < 6) {
      showToast('Yeni şifre en az 6 karakter olmalı.', 'error')
      return
    }
    setSavingPassword(true)
    try {
      await api.updateProfile({ current_password: currentPassword, new_password: newPassword })
      showToast('Şifre değiştirildi!', 'success')
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
    } catch {
      showToast('Şifre değiştirilemedi. Mevcut şifrenizi kontrol edin.', 'error')
    } finally {
      setSavingPassword(false)
    }
  }

  const handleCancelSubscription = async () => {
    setCancelLoading(true)
    try {
      await api.cancelSubscription()
      showToast('Abonelik iptal edildi. Dönem sonuna kadar erişiminiz devam edecek.', 'info')
      setShowCancelModal(false)
      // Refresh subscription
      const res = await api.getSubscription()
      const data = await res.json()
      setSubscription(data)
    } catch {
      showToast('İptal işlemi başarısız.', 'error')
    } finally {
      setCancelLoading(false)
    }
  }

  const plan = subscription?.plan?.name?.toLowerCase() || 'free'
  const isPaid = plan === 'pro' || plan === 'business'

  const PLAN_FEATURES = {
    free: ['Günde 5 içerik', '4 platform', 'Temel şablonlar'],
    pro: ['Sınırsız içerik', '4 platform', 'Gelişmiş şablonlar', 'Öncelikli destek'],
    business: ['Sınırsız içerik', '4 platform', 'Özel şablonlar', '7/24 destek', 'API erişimi'],
  }

  const planBadgeColor = {
    free: 'bg-gray-100 text-gray-700',
    pro: 'bg-purple-100 text-purple-700',
    business: 'bg-blue-100 text-blue-700',
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <Sidebar activePage="profile" sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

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

        <div className="flex-1 p-4 md:p-6 lg:p-8">
          <h1 className="text-2xl font-extrabold text-gray-900 mb-6">Profil & Abonelik</h1>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 max-w-5xl">
            {/* Sol: Profil Bilgileri */}
            <div className="space-y-5">
              {/* Profil kartı */}
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                <div className="flex items-center justify-between mb-5">
                  <h2 className="font-bold text-gray-900 text-base">Profil Bilgileri</h2>
                  {!editing ? (
                    <button
                      onClick={() => setEditing(true)}
                      className="text-sm font-medium text-purple-600 hover:text-purple-700 transition-colors"
                    >
                      ✏️ Düzenle
                    </button>
                  ) : (
                    <button
                      onClick={() => {
                        setEditing(false)
                        setFullName(originalName)
                        setUsername(originalUsername)
                      }}
                      className="text-sm font-medium text-gray-400 hover:text-gray-600 transition-colors"
                    >
                      İptal
                    </button>
                  )}
                </div>

                {/* Avatar */}
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-16 h-16 rounded-full bg-purple-600 flex items-center justify-center text-white font-extrabold text-xl flex-shrink-0">
                    {getInitials(user)}
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">{fullName || username}</p>
                    <p className="text-sm text-gray-400">{user?.email}</p>
                  </div>
                </div>

                <div className="space-y-4">
                  {/* Ad Soyad */}
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wide">
                      Ad Soyad
                    </label>
                    <input
                      type="text"
                      value={fullName}
                      onChange={e => setFullName(e.target.value)}
                      disabled={!editing}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-purple-400 focus:border-transparent transition disabled:bg-gray-50 disabled:text-gray-500"
                    />
                  </div>

                  {/* Kullanıcı Adı */}
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wide">
                      Kullanıcı Adı
                    </label>
                    <input
                      type="text"
                      value={username}
                      onChange={e => setUsername(e.target.value)}
                      disabled={!editing}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-purple-400 focus:border-transparent transition disabled:bg-gray-50 disabled:text-gray-500"
                    />
                  </div>

                  {/* Email (readonly) */}
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wide">
                      E-posta
                    </label>
                    <input
                      type="email"
                      value={user?.email || ''}
                      readOnly
                      className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm text-gray-400 bg-gray-50 cursor-not-allowed"
                    />
                  </div>

                  {/* Kaydet butonu */}
                  {editing && (
                    <button
                      onClick={handleSaveProfile}
                      disabled={!hasProfileChanges || savingProfile}
                      className="w-full py-2.5 rounded-xl bg-purple-600 text-white font-semibold text-sm hover:bg-purple-700 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {savingProfile ? 'Kaydediliyor...' : 'Kaydet'}
                    </button>
                  )}
                </div>
              </div>

              {/* Şifre Değiştir */}
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                <h2 className="font-bold text-gray-900 text-base mb-5">Şifre Değiştir</h2>
                <form onSubmit={handleChangePassword} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wide">
                      Mevcut Şifre
                    </label>
                    <input
                      type="password"
                      value={currentPassword}
                      onChange={e => setCurrentPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-purple-400 focus:border-transparent transition"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wide">
                      Yeni Şifre
                    </label>
                    <input
                      type="password"
                      value={newPassword}
                      onChange={e => setNewPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-purple-400 focus:border-transparent transition"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wide">
                      Yeni Şifre (Tekrar)
                    </label>
                    <input
                      type="password"
                      value={confirmPassword}
                      onChange={e => setConfirmPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-purple-400 focus:border-transparent transition"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={savingPassword}
                    className="w-full py-2.5 rounded-xl bg-gray-900 text-white font-semibold text-sm hover:bg-gray-800 transition-all duration-200 disabled:opacity-50"
                  >
                    {savingPassword ? 'Değiştiriliyor...' : 'Şifreyi Değiştir'}
                  </button>
                </form>
              </div>
            </div>

            {/* Sağ: Abonelik Bilgileri */}
            <div>
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                <h2 className="font-bold text-gray-900 text-base mb-5">Abonelik Bilgileri</h2>

                {subLoading ? (
                  <div className="space-y-3 animate-pulse">
                    <div className="h-10 bg-gray-100 rounded-xl w-1/3" />
                    <div className="h-4 bg-gray-100 rounded w-2/3" />
                    <div className="h-4 bg-gray-100 rounded w-1/2" />
                  </div>
                ) : (
                  <>
                    {/* Plan badge */}
                    <div className="flex items-center gap-3 mb-5">
                      <span className={`text-lg font-extrabold px-4 py-2 rounded-xl uppercase tracking-wide ${planBadgeColor[plan] || planBadgeColor.free}`}>
                        {plan === 'free' ? 'Ücretsiz' : plan === 'pro' ? 'Pro' : 'Business'}
                      </span>
                    </div>

                    {/* Faturalandırma */}
                    {isPaid && subscription?.billing && (
                      <div className="flex items-center gap-2 mb-4">
                        <span className="text-sm text-gray-600">
                          {subscription.billing.interval === 'year' ? '📅 Yıllık' : '📅 Aylık'}
                        </span>
                        {subscription.billing.amount && (
                          <span className="text-sm font-semibold text-gray-900">
                            — {subscription.billing.amount} {subscription.billing.currency?.toUpperCase() || 'TRY'}
                          </span>
                        )}
                      </div>
                    )}

                    {/* Plan özellikleri */}
                    <div className="mb-6">
                      <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">
                        Plan Özellikleri
                      </p>
                      <ul className="space-y-2">
                        {(PLAN_FEATURES[plan] || PLAN_FEATURES.free).map((feature, i) => (
                          <li key={i} className="flex items-center gap-2 text-sm text-gray-700">
                            <span className="text-green-500">✓</span>
                            {feature}
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* CTA butonları */}
                    {isPaid ? (
                      <button
                        onClick={() => setShowCancelModal(true)}
                        className="w-full py-3 rounded-xl bg-red-50 text-red-600 font-semibold text-sm border border-red-200 hover:bg-red-100 transition-all duration-200"
                      >
                        Aboneliği İptal Et
                      </button>
                    ) : (
                      <Link
                        to="/upgrade"
                        className="w-full py-3 rounded-xl bg-gradient-to-r from-purple-600 to-purple-800 text-white font-semibold text-sm hover:from-purple-700 hover:to-purple-900 transition-all duration-200 shadow-md shadow-purple-200 block text-center"
                      >
                        ✨ Pro'ya Yükselt
                      </Link>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Cancel Modal */}
      {showCancelModal && (
        <CancelModal
          onConfirm={handleCancelSubscription}
          onCancel={() => setShowCancelModal(false)}
          loading={cancelLoading}
        />
      )}

      <Toast message={toastMessage} type={toastType} visible={toastVisible} />
    </div>
  )
}
