import { useNavigate } from 'react-router-dom'

export default function PaymentCancelPage() {
  const navigate = useNavigate()

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-10 max-w-md w-full text-center">
        {/* Icon */}
        <div className="flex justify-center mb-6">
          <div className="w-20 h-20 rounded-full bg-yellow-50 flex items-center justify-center">
            <svg
              className="w-10 h-10 text-yellow-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </div>
        </div>

        <h1 className="text-2xl font-extrabold text-gray-900 mb-3">
          Ödeme İptal Edildi
        </h1>
        <p className="text-gray-500 text-sm leading-relaxed mb-8">
          Ödeme tamamlanamadı. İstediğiniz zaman tekrar deneyebilirsiniz.
        </p>

        <div className="space-y-3">
          <button
            onClick={() => navigate('/upgrade')}
            className="w-full py-3 rounded-xl font-bold text-sm text-white bg-gradient-to-r from-purple-600 to-purple-800 hover:from-purple-700 hover:to-purple-900 transition-all duration-200 shadow-md shadow-purple-200 active:scale-95"
          >
            Planlara Dön
          </button>
          <button
            onClick={() => navigate('/dashboard')}
            className="w-full py-3 rounded-xl font-semibold text-sm text-gray-600 bg-gray-100 hover:bg-gray-200 transition-all duration-200 active:scale-95"
          >
            Dashboard'a Dön
          </button>
        </div>
      </div>
    </div>
  )
}
