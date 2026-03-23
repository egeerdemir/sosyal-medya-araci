import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../lib/api'
import Toast from '../components/Toast'

const PLANS = {
  free: {
    name: 'Free',
    priceMonthly: 0,
    priceYearly: 0,
    features: [
      'Günde 3 içerik',
      '4 platform desteği',
      'Temel promptlar',
    ],
    borderClass: 'border-gray-200',
    bgClass: 'bg-white',
    badge: null,
  },
  pro: {
    name: 'Pro',
    priceMonthly: 99,
    priceYearly: 79,
    features: [
      'Günde 50 içerik',
      '4 platform desteği',
      'Gelişmiş promptlar',
      'İçerik geçmişi',
      'Favori kaydetme',
    ],
    borderClass: 'border-purple-500',
    bgClass: 'bg-purple-50',
    badge: 'En Popüler',
  },
  business: {
    name: 'Business',
    priceMonthly: 299,
    priceYearly: 239,
    features: [
      'Sınırsız içerik',
      '4 platform desteği',
      'Özel promptlar',
      'Öncelikli destek',
      'API erişimi',
    ],
    borderClass: 'border-purple-900',
    bgClass: 'bg-white',
    badge: null,
  },
}

const FAQ = [
  {
    q: 'İstediğim zaman iptal edebilir miyim?',
    a: 'Evet, istediğiniz zaman iptal edebilirsiniz. İptal işlemi anında gerçekleşir ve bir sonraki fatura döneminizde ücret alınmaz.',
  },
  {
    q: 'Ödeme güvenli mi?',
    a: 'Stripe ile güvenli ödeme. Kart bilgileriniz hiçbir zaman sunucularımızda saklanmaz, Stripe\'ın PCI-DSS sertifikalı altyapısı kullanılır.',
  },
  {
    q: 'Yıllık plan farkı nedir?',
    a: '%20 indirim ve öncelikli destek. Yıllık ödeme seçeneğiyle hem tasarruf edersiniz hem de destek kuyruğunda öncelik kazanırsınız.',
  },
]

function CheckIcon() {
  return (
    <svg className="w-4 h-4 text-purple-600 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
    </svg>
  )
}

function AccordionItem({ q, a }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="border border-gray-200 rounded-xl overflow-hidden">
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center justify-between px-5 py-4 text-left font-semibold text-gray-800 hover:bg-gray-50 transition-colors"
      >
        <span>{q}</span>
        <svg
          className={`w-5 h-5 text-gray-400 flex-shrink-0 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
          fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
        </svg>
      </button>
      {open && (
        <div className="px-5 pb-4 text-sm text-gray-600 leading-relaxed border-t border-gray-100 pt-3">
          {a}
        </div>
      )}
    </div>
  )
}

export default function UpgradePage() {
  const navigate = useNavigate()
  const [billingCycle, setBillingCycle] = useState('monthly')
  const [loadingPlan, setLoadingPlan] = useState(null)
  const [toastMessage, setToastMessage] = useState('')
  const [toastType, setToastType] = useState('error')
  const [toastVisible, setToastVisible] = useState(false)
  const [currentPlan, setCurrentPlan] = useState(null)

  useEffect(() => {
    api.getSubscription()
      .then(res => res.ok ? res.json() : null)
      .then(data => {
        if (data?.plan?.name) setCurrentPlan(data.plan.name)
      })
      .catch(() => {})
  }, [])

  const showToast = (msg, type = 'error') => {
    setToastMessage(msg)
    setToastType(type)
    setToastVisible(true)
    setTimeout(() => setToastVisible(false), 3500)
  }

  const handleCheckout = async (planId) => {
    if (planId === 'free') return
    setLoadingPlan(planId)
    try {
      const res = await api.createCheckoutSession({ planId, billingCycle })
      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        throw new Error(err.error || 'Ödeme oturumu oluşturulamadı.')
      }
      const { url } = await res.json()
      if (!url) throw new Error('Ödeme URL\'si alınamadı. Lütfen tekrar deneyin.')
      window.location.href = url
    } catch (err) {
      showToast(err.message || 'Bir hata oluştu. Lütfen tekrar deneyin.', 'error')
    } finally {
      setLoadingPlan(null)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top bar */}
      <div className="bg-white border-b border-gray-100 px-4 py-4 flex items-center gap-3">
        <button
          onClick={() => navigate('/dashboard')}
          className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-800 transition-colors"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
          Dashboard
        </button>
        <span className="text-xl font-extrabold text-purple-600 ml-auto mr-auto pr-12">Postly</span>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-12">
        {/* Header */}
        <div className="text-center mb-10">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 mb-3">
            Postly'yi Yükselt
          </h1>
          <p className="text-gray-500 text-lg mb-8">
            İçerik üretiminizi sınırsızlaştırın
          </p>

          {/* Billing toggle */}
          <div className="inline-flex items-center gap-3 bg-white border border-gray-200 rounded-full px-5 py-2 shadow-sm">
            <button
              onClick={() => setBillingCycle('monthly')}
              className={`text-sm font-semibold transition-colors ${billingCycle === 'monthly' ? 'text-purple-700' : 'text-gray-400'}`}
            >
              Aylık
            </button>
            <button
              onClick={() => setBillingCycle(c => c === 'monthly' ? 'yearly' : 'monthly')}
              className="relative w-12 h-6 bg-gray-200 rounded-full transition-colors focus:outline-none"
              aria-label="Fatura döngüsünü değiştir"
            >
              <span
                className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform duration-200 ${billingCycle === 'yearly' ? 'translate-x-6 bg-purple-600' : ''}`}
                style={billingCycle === 'yearly' ? { backgroundColor: '#7C3AED' } : {}}
              />
              <span
                className={`absolute inset-0 rounded-full transition-colors duration-200 ${billingCycle === 'yearly' ? 'bg-purple-500' : 'bg-gray-200'}`}
              />
              <span
                className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform duration-200 ${billingCycle === 'yearly' ? 'translate-x-6' : 'translate-x-0.5'}`}
              />
            </button>
            <button
              onClick={() => setBillingCycle('yearly')}
              className={`text-sm font-semibold transition-colors ${billingCycle === 'yearly' ? 'text-purple-700' : 'text-gray-400'}`}
            >
              Yıllık
            </button>
            {billingCycle === 'yearly' && (
              <span className="bg-green-100 text-green-700 text-xs font-bold px-2.5 py-1 rounded-full">
                %20 İndirim
              </span>
            )}
          </div>
        </div>

        {/* Plan cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
          {/* Free */}
          <div className={`relative rounded-2xl border-2 ${PLANS.free.borderClass} ${PLANS.free.bgClass} p-6 flex flex-col`}>
            <div className="mb-5">
              <p className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-1">Free</p>
              <div className="flex items-end gap-1">
                <span className="text-4xl font-extrabold text-gray-900">0₺</span>
                <span className="text-gray-400 text-sm mb-1">/ay</span>
              </div>
            </div>
            <ul className="space-y-3 flex-1 mb-6">
              {PLANS.free.features.map(f => (
                <li key={f} className="flex items-start gap-2 text-sm text-gray-600">
                  <CheckIcon />
                  {f}
                </li>
              ))}
            </ul>
            <button
              disabled
              className="w-full py-3 rounded-xl font-semibold text-sm bg-gray-100 text-gray-400 cursor-not-allowed"
            >
              {currentPlan === null || currentPlan === 'free' ? 'Mevcut Plan' : 'Ücretsiz Plan'}
            </button>
          </div>

          {/* Pro */}
          <div className={`relative rounded-2xl border-2 ${PLANS.pro.borderClass} ${PLANS.pro.bgClass} p-6 flex flex-col shadow-lg shadow-purple-100`}>
            {/* Badge */}
            <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
              <span className="bg-purple-600 text-white text-xs font-bold px-4 py-1.5 rounded-full shadow">
                En Popüler
              </span>
            </div>
            <div className="mb-5 mt-2">
              <p className="text-xs font-bold uppercase tracking-widest text-purple-600 mb-1">Pro</p>
              <div className="flex items-end gap-1">
                <span className="text-4xl font-extrabold text-gray-900">
                  {billingCycle === 'yearly' ? '79₺' : '99₺'}
                </span>
                <span className="text-gray-400 text-sm mb-1">/ay</span>
              </div>
              {billingCycle === 'yearly' && (
                <p className="text-xs text-purple-500 font-medium mt-1">Yıllık ödemede 948₺/yıl</p>
              )}
            </div>
            <ul className="space-y-3 flex-1 mb-6">
              {PLANS.pro.features.map(f => (
                <li key={f} className="flex items-start gap-2 text-sm text-gray-700">
                  <CheckIcon />
                  {f}
                </li>
              ))}
            </ul>
            {currentPlan === 'pro' ? (
              <button
                disabled
                className="w-full py-3 rounded-xl font-semibold text-sm bg-purple-100 text-purple-500 cursor-not-allowed"
              >
                Mevcut Plan
              </button>
            ) : (
              <button
                onClick={() => handleCheckout('pro')}
                disabled={loadingPlan === 'pro'}
                className="w-full py-3 rounded-xl font-bold text-sm text-white bg-gradient-to-r from-purple-600 to-purple-800 hover:from-purple-700 hover:to-purple-900 transition-all duration-200 shadow-md shadow-purple-200 active:scale-95 disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {loadingPlan === 'pro' ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Yükleniyor...
                  </>
                ) : (
                  'Pro\'ya Geç'
                )}
              </button>
            )}
          </div>

          {/* Business */}
          <div className={`relative rounded-2xl border-2 ${PLANS.business.borderClass} ${PLANS.business.bgClass} p-6 flex flex-col`}>
            <div className="mb-5">
              <p className="text-xs font-bold uppercase tracking-widest text-gray-500 mb-1">Business</p>
              <div className="flex items-end gap-1">
                <span className="text-4xl font-extrabold text-gray-900">
                  {billingCycle === 'yearly' ? '239₺' : '299₺'}
                </span>
                <span className="text-gray-400 text-sm mb-1">/ay</span>
              </div>
              {billingCycle === 'yearly' && (
                <p className="text-xs text-purple-500 font-medium mt-1">Yıllık ödemede 2868₺/yıl</p>
              )}
            </div>
            <ul className="space-y-3 flex-1 mb-6">
              {PLANS.business.features.map(f => (
                <li key={f} className="flex items-start gap-2 text-sm text-gray-700">
                  <CheckIcon />
                  {f}
                </li>
              ))}
            </ul>
            {currentPlan === 'business' ? (
              <button
                disabled
                className="w-full py-3 rounded-xl font-semibold text-sm bg-gray-100 text-gray-500 cursor-not-allowed"
              >
                Mevcut Plan
              </button>
            ) : (
              <button
                onClick={() => handleCheckout('business')}
                disabled={loadingPlan === 'business'}
                className="w-full py-3 rounded-xl font-bold text-sm text-white bg-gray-900 hover:bg-gray-800 transition-all duration-200 active:scale-95 disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {loadingPlan === 'business' ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Yükleniyor...
                  </>
                ) : (
                  'Business\'a Geç'
                )}
              </button>
            )}
          </div>
        </div>

        {/* FAQ */}
        <div className="max-w-2xl mx-auto">
          <h2 className="text-xl font-extrabold text-gray-900 mb-5 text-center">Sık Sorulan Sorular</h2>
          <div className="space-y-3">
            {FAQ.map(item => (
              <AccordionItem key={item.q} q={item.q} a={item.a} />
            ))}
          </div>
        </div>
      </div>

      <Toast message={toastMessage} type={toastType} visible={toastVisible} />
    </div>
  )
}
