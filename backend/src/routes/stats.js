import { Router } from 'express'
import { supabaseAdmin } from '../lib/supabase.js'
import { authenticateUser } from '../middleware/auth.js'
import { asyncHandler, AppError } from '../utils/errors.js'

const router = Router()

// GET /api/stats/overview
router.get(
  '/overview',
  authenticateUser,
  asyncHandler(async (req, res) => {
    const userId = req.user.id

    // Bu ayın başlangıcı
    const startOfMonth = new Date()
    startOfMonth.setDate(1)
    startOfMonth.setUTCHours(0, 0, 0, 0)

    // Son 7 günün başlangıcı
    const sevenDaysAgo = new Date()
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6)
    sevenDaysAgo.setUTCHours(0, 0, 0, 0)

    // Paralel sorgular — her biri ayrı try/catch ile sarılıdır;
    // bir sorgu hata verirse diğerleri etkilenmez, hata durumunda varsayılan değer döner.
    const [
      totalCount,
      thisMonthCount,
      favoritesCount,
      platformData,
      last7DaysData,
    ] = await Promise.all([
      // 1. Toplam içerik sayısı
      supabaseAdmin
        .from('content_ideas')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', userId)
        .then(({ count, error }) => {
          if (error) { console.error('stats totalCount error:', error); return 0 }
          return count ?? 0
        })
        .catch(() => 0),

      // 2. Bu ay üretilen
      supabaseAdmin
        .from('content_ideas')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', userId)
        .gte('generated_at', startOfMonth.toISOString())
        .then(({ count, error }) => {
          if (error) { console.error('stats thisMonthCount error:', error); return 0 }
          return count ?? 0
        })
        .catch(() => 0),

      // 3. Favori sayısı
      supabaseAdmin
        .from('content_ideas')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', userId)
        .eq('is_favorite', true)
        .then(({ count, error }) => {
          if (error) { console.error('stats favoritesCount error:', error); return 0 }
          return count ?? 0
        })
        .catch(() => 0),

      // 4. Platform dağılımı
      supabaseAdmin
        .from('content_ideas')
        .select('platform')
        .eq('user_id', userId)
        .then(({ data, error }) => {
          if (error) { console.error('stats platformData error:', error); return [] }
          return data ?? []
        })
        .catch(() => []),

      // 5. Son 7 gün içerikleri (tarih için)
      supabaseAdmin
        .from('content_ideas')
        .select('generated_at')
        .eq('user_id', userId)
        .gte('generated_at', sevenDaysAgo.toISOString())
        .then(({ data, error }) => {
          if (error) { console.error('stats last7DaysData error:', error); return [] }
          return data ?? []
        })
        .catch(() => []),
    ])

    // Platform dağılımını hesapla
    const platformDistribution = { instagram: 0, tiktok: 0, twitter: 0, youtube: 0 }
    platformData.forEach(({ platform }) => {
      if (platform && platform in platformDistribution) {
        platformDistribution[platform]++
      }
    })

    // En çok üretilen platform
    const topPlatform = Object.entries(platformDistribution).reduce(
      (top, [platform, count]) => (count > top.count ? { platform, count } : top),
      { platform: null, count: 0 }
    ).platform

    // Son 7 gün için günlük üretim
    const dailyMap = {}
    for (let i = 6; i >= 0; i--) {
      const d = new Date()
      d.setDate(d.getDate() - i)
      const dateStr = d.toISOString().slice(0, 10)
      dailyMap[dateStr] = 0
    }

    last7DaysData.forEach(({ generated_at }) => {
      const dateStr = new Date(generated_at).toISOString().slice(0, 10)
      if (dateStr in dailyMap) {
        dailyMap[dateStr]++
      }
    })

    const last7Days = Object.entries(dailyMap).map(([date, count]) => ({ date, count }))

    return res.json({
      totalContent: totalCount,
      thisMonth: thisMonthCount,
      favorites: favoritesCount,
      topPlatform,
      platformDistribution,
      last7Days,
    })
  })
)

// GET /api/stats/monthly
router.get(
  '/monthly',
  authenticateUser,
  asyncHandler(async (req, res) => {
    const userId = req.user.id

    const thirtyDaysAgo = new Date()
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 29)
    thirtyDaysAgo.setUTCHours(0, 0, 0, 0)

    const { data, error } = await supabaseAdmin
      .from('content_ideas')
      .select('generated_at')
      .eq('user_id', userId)
      .gte('generated_at', thirtyDaysAgo.toISOString())

    if (error) {
      throw new AppError('Aylık istatistikler getirilirken hata oluştu.', 500, 'STATS_FETCH_ERROR')
    }

    // Son 30 gün için günlük harita oluştur
    const dailyMap = {}
    for (let i = 29; i >= 0; i--) {
      const d = new Date()
      d.setDate(d.getDate() - i)
      const dateStr = d.toISOString().slice(0, 10)
      dailyMap[dateStr] = 0
    }

    if (data) {
      data.forEach(({ generated_at }) => {
        const dateStr = new Date(generated_at).toISOString().slice(0, 10)
        if (dateStr in dailyMap) {
          dailyMap[dateStr]++
        }
      })
    }

    const result = Object.entries(dailyMap).map(([date, count]) => ({ date, count }))

    return res.json({ data: result })
  })
)

export default router
