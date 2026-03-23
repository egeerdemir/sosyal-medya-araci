const interestIcons = {
  'Teknoloji': '💻',
  'Moda': '👗',
  'Yemek': '🍳',
  'Spor': '⚽',
  'Seyahat': '✈️',
  'Güzellik': '💄',
  'Oyun': '🎮',
  'Eğitim': '📚',
  'Müzik': '🎵',
  'Sanat': '🎨',
}

export default function InterestChip({ label, selected, onToggle }) {
  const icon = interestIcons[label] || '🔖'

  return (
    <button
      type="button"
      onClick={() => onToggle(label)}
      className={`
        flex items-center gap-2 px-4 py-3 rounded-xl border-2 font-medium text-sm
        transition-all duration-200 active:scale-95 select-none
        ${selected
          ? 'bg-primary-600 border-primary-600 text-white shadow-md shadow-primary-200'
          : 'bg-white border-gray-200 text-gray-700 hover:border-primary-300 hover:bg-primary-50 hover:text-primary-700'
        }
      `}
    >
      <span className="text-base">{icon}</span>
      <span>{label}</span>
      {selected && (
        <span className="ml-1 bg-white/30 rounded-full w-4 h-4 flex items-center justify-center text-xs">✓</span>
      )}
    </button>
  )
}
