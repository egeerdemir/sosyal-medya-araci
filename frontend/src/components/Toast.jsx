export default function Toast({ message, type = 'success', visible }) {
  const colorMap = {
    success: 'bg-purple-600 text-white',
    error: 'bg-red-500 text-white',
    info: 'bg-blue-500 text-white',
  }

  return (
    <div
      className={`
        fixed bottom-6 right-6 z-50 px-5 py-3 rounded-xl shadow-lg font-medium text-sm
        transition-all duration-300
        ${colorMap[type] || colorMap.success}
        ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none'}
      `}
    >
      {message}
    </div>
  )
}
