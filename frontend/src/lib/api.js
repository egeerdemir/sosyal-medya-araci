import { supabase } from './supabase'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000'

// Her istekte Supabase token'ı header'a ekle
// Session null ise (kullanıcı çıkış yapmış) token gönderilmez;
// backend 401 dönerse login sayfasına yönlendir.
async function authFetch(path, options = {}) {
  const { data: { session } } = await supabase.auth.getSession()
  const token = session?.access_token

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  })

  if (response.status === 401) {
    window.location.href = '/login'
    // Yönlendirme olurken çağıran koda da hata fırlat
    throw new Error('Oturum süreniz doldu. Lütfen tekrar giriş yapın.')
  }

  return response
}

export const api = {
  generateContent: (body) => authFetch('/api/content/generate', { method: 'POST', body: JSON.stringify(body) }),
  getHistory: (params) => authFetch(`/api/content/history?${new URLSearchParams(params)}`),
  toggleFavorite: (id) => authFetch(`/api/content/${id}/favorite`, { method: 'PATCH' }),
  deleteContent: (id) => authFetch(`/api/content/${id}`, { method: 'DELETE' }),
  getDailyStatus: () => authFetch('/api/content/daily-status'),
  getPlans: () => authFetch('/api/plans'),
  getCurrentPlan: () => authFetch('/api/plans/current'),
  createCheckoutSession: (body) => authFetch('/api/stripe/create-checkout-session', { method: 'POST', body: JSON.stringify(body) }),
  getSubscription: () => authFetch('/api/plans/current'),
  cancelSubscription: () => authFetch('/api/stripe/cancel-subscription', { method: 'POST' }),
  updateProfile: (body) => authFetch('/api/user/profile', { method: 'PATCH', body: JSON.stringify(body) }),
}
