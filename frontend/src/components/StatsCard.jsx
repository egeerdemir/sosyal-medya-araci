export default function StatsCard({ title, value, subtitle, icon, color }) {
  // color: hex veya tailwind class ('purple', 'blue', 'yellow', 'green')
  const borderColorMap = {
    purple: 'bg-purple-600',
    blue: 'bg-blue-500',
    yellow: 'bg-yellow-400',
    green: 'bg-green-500',
  }

  const iconBgMap = {
    purple: 'bg-purple-100 text-purple-600',
    blue: 'bg-blue-100 text-blue-600',
    yellow: 'bg-yellow-100 text-yellow-600',
    green: 'bg-green-100 text-green-600',
  }

  const borderColor = borderColorMap[color] || 'bg-purple-600'
  const iconBg = iconBgMap[color] || 'bg-purple-100 text-purple-600'

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden flex">
      {/* Sol renkli çizgi */}
      <div className={`w-1.5 flex-shrink-0 ${borderColor}`} />

      <div className="flex-1 p-5 flex items-center gap-4">
        {/* Icon */}
        <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl flex-shrink-0 ${iconBg}`}>
          {icon}
        </div>

        {/* Text */}
        <div className="min-w-0">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-0.5">{title}</p>
          <p className="text-2xl font-extrabold text-gray-900 leading-none">{value}</p>
          {subtitle && (
            <p className="text-xs text-gray-400 mt-1 truncate">{subtitle}</p>
          )}
        </div>
      </div>
    </div>
  )
}
