import { useState, useEffect, useRef } from 'react'
import { api } from '../lib/api'

export function useContentGeneration() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [generatedIdeas, setGeneratedIdeas] = useState([])
  const [dailyCount, setDailyCount] = useState(0)
  const [dailyLimit, setDailyLimit] = useState(3)
  const [toastMessage, setToastMessage] = useState(null)
  const [toastType, setToastType] = useState('success')
  const [toastVisible, setToastVisible] = useState(false)

  // Component mount olduğunda gerçek günlük limit ve kullanım sayısını backend'den al
  useEffect(() => {
    let cancelled = false
    async function fetchDailyStatus() {
      try {
        const res = await api.getDailyStatus()
        if (!res.ok) return
        const data = await res.json().catch(() => null)
        if (!data || cancelled) return
        setDailyCount(data.used ?? 0)
        if (data.limit !== Infinity) {
          setDailyLimit(data.limit ?? 3)
        }
      } catch {
        // Sessizce geç; varsayılan değerler (3) kullanılmaya devam eder
      }
    }
    fetchDailyStatus()
    return () => { cancelled = true }
  }, [])

  // Toast timer ref — unmount sırasında temizlenir
  const toastTimerRef = useRef(null)

  // useEffect cleanup: component unmount olursa timer'ı iptal et (memory leak önlemi)
  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current)
    }
  }, [])

  const showToast = (message, type = 'success') => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current)
    setToastMessage(message)
    setToastType(type)
    setToastVisible(true)
    toastTimerRef.current = setTimeout(() => setToastVisible(false), 3000)
  }

  const generate = async (platform, topic, tone) => {
    setLoading(true)
    setError(null)
    try {
      const res = await api.generateContent({ platform, topic, tone })
      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data.message || 'İçerik üretilirken bir hata oluştu')
      }
      const data = await res.json()
      // Backend'in döndürdüğü yapıya göre idea objesini normalize et
      const idea = {
        id: data.id || Date.now(),
        platform,
        title: data.title || data.idea?.title || `${topic} — ${platform} için İçerik`,
        body: data.body || data.idea?.body || data.content || '',
        hashtags: data.hashtags || data.idea?.hashtags || [],
        is_favorite: false,
        generated_at: data.generated_at || new Date().toISOString(),
      }
      setGeneratedIdeas(prev => [idea, ...prev])
      // Sadece başarılı üretimde sayacı artır;
      // hata fırlatılırsa catch bloğuna düşer ve bu satır çalışmaz
      setDailyCount(prev => prev + 1)
      return { idea }
    } catch (err) {
      // Hata durumunda dailyCount'u artırmıyoruz
      setError(err.message)
      return { error: err.message }
    } finally {
      setLoading(false)
    }
  }

  const clearIdeas = () => {
    setGeneratedIdeas([])
  }

  const copyToClipboard = async (text) => {
    try {
      await navigator.clipboard.writeText(text)
      showToast('📋 Panoya kopyalandı!', 'info')
    } catch {
      // Fallback
      const textarea = document.createElement('textarea')
      textarea.value = text
      document.body.appendChild(textarea)
      textarea.select()
      document.execCommand('copy')
      document.body.removeChild(textarea)
      showToast('📋 Panoya kopyalandı!', 'info')
    }
  }

  const saveIdea = async (id) => {
    try {
      const res = await api.toggleFavorite(id)
      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data.message || 'Kaydetme işlemi başarısız')
      }
      setGeneratedIdeas(prev =>
        prev.map(idea =>
          idea.id === id ? { ...idea, is_favorite: !idea.is_favorite } : idea
        )
      )
    } catch (err) {
      setError(err.message)
    }
  }

  return {
    loading,
    error,
    generatedIdeas,
    dailyCount,
    dailyLimit,
    toastMessage,
    toastType,
    toastVisible,
    showToast,
    generate,
    clearIdeas,
    copyToClipboard,
    saveIdea,
    setGeneratedIdeas,
  }
}
