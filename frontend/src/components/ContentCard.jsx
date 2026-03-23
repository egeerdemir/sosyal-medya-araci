import { useState } from 'react'

const platformColors = {
  Instagram: 'bg-gradient-to-r from-orange-400 to-pink-500 text-white',
  TikTok: 'bg-gray-900 text-white',
  Twitter: 'bg-blue-500 text-white',
  YouTube: 'bg-red-600 text-white',
}

const platformIcons = {
  Instagram: '📸',
  TikTok: '🎵',
  Twitter: '✖',
  YouTube: '▶',
}

function formatDate(dateStr) {
  if (!dateStr) return ''
  const d = new Date(dateStr)
  return d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
}

export default function ContentCard({ idea, onToggleFavorite, onDelete, onCopy }) {
  const [copied, setCopied] = useState(false)
  const [expanded, setExpanded] = useState(false)

  const { id, platform, title, body, hashtags = [], is_favorite, generated_at } = idea

  const fullText = `${title}\n\n${body}\n\n${hashtags.map(h => `#${h}`).join(' ')}`

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(fullText)
    } catch {
      const textarea = document.createElement('textarea')
      textarea.value = fullText
      document.body.appendChild(textarea)
      textarea.select()
      document.execCommand('copy')
      document.body.removeChild(textarea)
    }
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
    if (onCopy) onCopy(fullText)
  }

  const isLong = body && body.length > 180
  const displayBody = isLong && !expanded ? body.slice(0, 180) + '…' : body

  return (
    <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden hover:shadow-xl transition-all duration-200">
      {/* Platform bar */}
      <div className={`flex items-center justify-between px-5 py-3 ${platformColors[platform] || 'bg-purple-600 text-white'}`}>
        <div className="flex items-center gap-2">
          <span className="text-sm">{platformIcons[platform] || '📄'}</span>
          <span className="font-semibold text-sm tracking-wide">{platform}</span>
        </div>
        {generated_at && (
          <span className="text-xs opacity-70">{formatDate(generated_at)}</span>
        )}
      </div>

      {/* Content */}
      <div className="p-5">
        <h3 className="font-bold text-gray-900 text-base mb-3 leading-snug">{title}</h3>

        <p className="text-gray-600 text-sm leading-relaxed mb-1">
          {displayBody}
        </p>
        {isLong && (
          <button
            onClick={() => setExpanded(!expanded)}
            className="text-purple-600 text-xs font-medium mb-3 hover:underline"
          >
            {expanded ? 'Daha az göster' : 'Devamını gör'}
          </button>
        )}
        {!isLong && <div className="mb-3" />}

        {/* Hashtags */}
        {hashtags.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-5">
            {hashtags.map((tag, i) => (
              <span
                key={i}
                className="bg-purple-100 text-purple-700 text-xs font-medium px-2.5 py-1 rounded-lg"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-2">
          <button
            onClick={handleCopy}
            aria-label="İçeriği panoya kopyala"
            className={`
              flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl font-medium text-sm
              transition-all duration-200 active:scale-95
              ${copied
                ? 'bg-green-50 text-green-600 border border-green-200'
                : 'bg-gray-50 hover:bg-gray-100 text-gray-700 border border-gray-200'
              }
            `}
          >
            {copied ? (
              <>
                <span>✅</span>
                <span>Kopyalandı!</span>
              </>
            ) : (
              <>
                <span>📋</span>
                <span>Kopyala</span>
              </>
            )}
          </button>

          <button
            onClick={() => onToggleFavorite && onToggleFavorite(id)}
            aria-label={is_favorite ? 'Favorilerden çıkar' : 'Favorilere ekle'}
            className={`
              flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl font-medium text-sm
              transition-all duration-200 active:scale-95
              ${is_favorite
                ? 'bg-yellow-50 text-yellow-600 border border-yellow-300'
                : 'bg-white hover:bg-yellow-50 text-gray-600 border border-gray-200'
              }
            `}
          >
            <span>{is_favorite ? '⭐' : '☆'}</span>
            <span>{is_favorite ? 'Kaydedildi' : 'Kaydet'}</span>
          </button>

          <button
            onClick={() => onDelete && onDelete(id)}
            className="px-3 py-2.5 rounded-xl font-medium text-sm transition-all duration-200 active:scale-95 bg-white hover:bg-red-50 text-red-400 hover:text-red-600 border border-gray-200 hover:border-red-200"
            title="Sil"
            aria-label="İçeriği sil"
          >
            🗑️
          </button>
        </div>
      </div>
    </div>
  )
}
