import { Router } from 'express'
import { z } from 'zod'
import { supabaseAdmin } from '../lib/supabase.js'
import { authenticateUser } from '../middleware/auth.js'
import { asyncHandler, AppError } from '../utils/errors.js'

const router = Router()

const updateProfileSchema = z.object({
  full_name: z.string().min(2, 'Ad soyad en az 2 karakter olmalıdır.').max(100, 'Ad soyad en fazla 100 karakter olabilir.').optional(),
  username: z
    .string()
    .min(3, 'Kullanıcı adı en az 3 karakter olmalıdır.')
    .max(50, 'Kullanıcı adı en fazla 50 karakter olabilir.')
    .regex(/^[a-zA-Z0-9_]+$/, 'Sadece harf, rakam ve _ kullanılabilir')
    .optional(),
  interests: z.array(z.string()).max(20, 'En fazla 20 ilgi alanı eklenebilir.').optional(),
  preferred_platforms: z
    .array(z.enum(['instagram', 'tiktok', 'twitter', 'youtube']))
    .optional(),
})

// GET /api/user/profile
router.get(
  '/profile',
  authenticateUser,
  asyncHandler(async (req, res) => {
    const { data, error } = await supabaseAdmin
      .from('profiles')
      .select('id, email, username, full_name, subscription_plan, monthly_generation_count, interests, preferred_platforms, created_at, updated_at')
      .eq('id', req.user.id)
      .single()

    if (error || !data) {
      throw new AppError('Kullanıcı profili bulunamadı.', 404, 'PROFILE_NOT_FOUND')
    }

    return res.json({ profile: data })
  })
)

// PATCH /api/user/profile
router.patch(
  '/profile',
  authenticateUser,
  asyncHandler(async (req, res) => {
    const parsed = updateProfileSchema.safeParse(req.body)
    if (!parsed.success) {
      throw new AppError(parsed.error.errors[0].message, 400, 'VALIDATION_ERROR')
    }

    // Whitelist: yalnızca izin verilen alanlar güncellenir.
    // subscription_plan, stripe_customer_id gibi hassas alanlar
    // Zod şemasından geçse bile buraya dahil edilmez.
    const ALLOWED_FIELDS = ['full_name', 'username', 'interests', 'preferred_platforms']
    const updates = {}
    for (const field of ALLOWED_FIELDS) {
      if (parsed.data[field] !== undefined) {
        updates[field] = parsed.data[field]
      }
    }

    // Username değişiyorsa benzersizlik kontrolü
    if (updates.username) {
      const { data: existing, error: checkError } = await supabaseAdmin
        .from('profiles')
        .select('id')
        .eq('username', updates.username)
        .neq('id', req.user.id)
        .maybeSingle()

      if (checkError) {
        throw new AppError('Kullanıcı adı kontrol edilirken hata oluştu.', 500, 'DB_ERROR')
      }

      if (existing) {
        throw new AppError('Bu kullanıcı adı zaten kullanımda.', 409, 'USERNAME_TAKEN')
      }
    }

    const { data: updatedProfile, error: updateError } = await supabaseAdmin
      .from('profiles')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', req.user.id)
      .select('id, email, username, full_name, subscription_plan, monthly_generation_count, interests, preferred_platforms, created_at, updated_at')
      .single()

    if (updateError) {
      throw new AppError('Profil güncellenirken hata oluştu.', 500, 'UPDATE_ERROR')
    }

    return res.json({ profile: updatedProfile })
  })
)

// POST /api/user/change-password
router.post(
  '/change-password',
  authenticateUser,
  asyncHandler(async (req, res) => {
    const changePasswordSchema = z.object({
      currentPassword: z.string().min(1, 'Mevcut şifre boş olamaz.'),
      newPassword: z.string().min(8, 'Yeni şifre en az 8 karakter olmalıdır.'),
    })

    const parsed = changePasswordSchema.safeParse(req.body)
    if (!parsed.success) {
      throw new AppError(parsed.error.errors[0].message, 400, 'VALIDATION_ERROR')
    }

    const { newPassword } = parsed.data

    // Not: Frontend'de supabaseClient ile önce signIn yapılarak mevcut şifre
    // doğrulanmaktadır. Bu endpoint yalnızca şifre güncelleme işlemini yapar.
    const { error } = await supabaseAdmin.auth.admin.updateUserById(req.user.id, {
      password: newPassword,
    })

    if (error) {
      throw new AppError('Şifre güncellenirken hata oluştu.', 500, 'PASSWORD_UPDATE_ERROR')
    }

    return res.json({ message: 'Şifre başarıyla güncellendi.' })
  })
)

export default router
