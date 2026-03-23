import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'

export default function PaymentSuccessPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const sessionId = searchParams.get('session_id')
  const [countdown, setCountdown] = useState(5)

  useEffect(() => {
    if (!sessionId) {
      navigate('/dashboard', { replace: true })
      return
    }
    if (countdown <= 0) {
      navigate('/dashboard', { replace: true })
      return
    }
    const timer = setTimeout(() => setCountdown(c => c - 1), 1000)
    return () => clearTimeout(timer)
  }, [countdown, navigate, sessionId])

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-10 max-w-md w-full text-center">
        {/* Animated checkmark */}
        <div className="flex justify-center mb-6">
          <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center animate-bounce-once">
            <svg
              className="w-10 h-10 text-green-500 checkmark-draw"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2.5}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M5 13l4 4L19 7"
                className="animate-draw"
              />
            </svg>
          </div>
        </div>

        <h1 className="text-2xl font-extrabold text-gray-900 mb-3">
          Ödeme Başarılı! 🎉
        </h1>
        <p className="text-gray-500 text-sm leading-relaxed mb-8">
          Pro planınız aktifleştirildi. Harika içerikler üretmeye başlayabilirsiniz!
        </p>

        <button
          onClick={() => navigate('/dashboard', { replace: true })}
          className="w-full py-3 rounded-xl font-bold text-sm text-white bg-gradient-to-r from-purple-600 to-purple-800 hover:from-purple-700 hover:to-purple-900 transition-all duration-200 shadow-md shadow-purple-200 active:scale-95 mb-4"
        >
          Dashboard'a Git
        </button>

        <p className="text-xs text-gray-400">
          {countdown > 0
            ? `${countdown} saniye içinde otomatik yönlendiriliyorsunuz...`
            : 'Yönlendiriliyor...'}
        </p>
      </div>

      <style>{`
        @keyframes bounceOnce {
          0%, 100% { transform: scale(1); }
          30% { transform: scale(1.15); }
          60% { transform: scale(0.95); }
        }
        .animate-bounce-once {
          animation: bounceOnce 0.6s ease-out;
        }
        @keyframes drawPath {
          from { stroke-dashoffset: 30; opacity: 0; }
          to { stroke-dashoffset: 0; opacity: 1; }
        }
        .animate-draw {
          stroke-dasharray: 30;
          stroke-dashoffset: 30;
          animation: drawPath 0.5s ease-out 0.2s forwards;
        }
      `}</style>
    </div>
  )
}
