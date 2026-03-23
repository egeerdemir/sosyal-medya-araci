const platformConfig = {
  Instagram: {
    icon: (
      <svg viewBox="0 0 24 24" className="w-8 h-8" fill="none">
        <defs>
          <linearGradient id="ig-grad" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#F58529" />
            <stop offset="50%" stopColor="#DD2A7B" />
            <stop offset="100%" stopColor="#8134AF" />
          </linearGradient>
        </defs>
        <rect x="2" y="2" width="20" height="20" rx="5" ry="5" fill="url(#ig-grad)" />
        <circle cx="12" cy="12" r="4" fill="none" stroke="white" strokeWidth="2" />
        <circle cx="17.5" cy="6.5" r="1.2" fill="white" />
      </svg>
    ),
    color: 'from-orange-400 via-pink-500 to-purple-600',
    textColor: 'text-pink-600',
    bgLight: 'bg-pink-50',
    borderSelected: 'border-pink-400',
  },
  TikTok: {
    icon: (
      <svg viewBox="0 0 24 24" className="w-8 h-8" fill="currentColor">
        <path d="M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 01-2.88 2.5 2.89 2.89 0 01-2.89-2.89 2.89 2.89 0 012.89-2.89c.28 0 .54.04.79.1V9.01a6.34 6.34 0 00-.79-.05 6.34 6.34 0 00-6.34 6.34 6.34 6.34 0 006.34 6.34 6.34 6.34 0 006.33-6.34V9.41a8.16 8.16 0 004.77 1.52V7.48a4.85 4.85 0 01-1-.79z" />
      </svg>
    ),
    color: 'from-gray-900 to-gray-700',
    textColor: 'text-gray-800',
    bgLight: 'bg-gray-50',
    borderSelected: 'border-gray-700',
  },
  Twitter: {
    icon: (
      <svg viewBox="0 0 24 24" className="w-8 h-8" fill="currentColor">
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
      </svg>
    ),
    color: 'from-gray-900 to-black',
    textColor: 'text-gray-900',
    bgLight: 'bg-gray-50',
    borderSelected: 'border-gray-800',
  },
  YouTube: {
    icon: (
      <svg viewBox="0 0 24 24" className="w-8 h-8" fill="currentColor">
        <path d="M23.498 6.186a3.016 3.016 0 00-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 00.502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 002.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 002.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" fill="red" />
      </svg>
    ),
    color: 'from-red-500 to-red-700',
    textColor: 'text-red-600',
    bgLight: 'bg-red-50',
    borderSelected: 'border-red-400',
  },
}

export default function PlatformCard({ platform, selected, onToggle }) {
  const config = platformConfig[platform]

  return (
    <button
      type="button"
      onClick={() => onToggle(platform)}
      className={`
        relative flex flex-col items-center justify-center gap-3 p-6 rounded-2xl border-2
        transition-all duration-200 active:scale-95 select-none w-full
        ${selected
          ? `${config.bgLight} ${config.borderSelected} shadow-lg`
          : 'bg-white border-gray-200 hover:border-gray-300 hover:shadow-md'
        }
      `}
    >
      {selected && (
        <div className="absolute top-3 right-3 w-5 h-5 bg-primary-600 rounded-full flex items-center justify-center">
          <span className="text-white text-xs font-bold">✓</span>
        </div>
      )}
      <div className={selected ? '' : 'grayscale opacity-70 group-hover:grayscale-0'}>
        {config.icon}
      </div>
      <span className={`font-semibold text-sm ${selected ? config.textColor : 'text-gray-500'}`}>
        {platform}
      </span>
    </button>
  )
}
