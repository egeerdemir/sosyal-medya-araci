import { Router } from 'express';
import { z } from 'zod';
import { supabaseAdmin } from '../lib/supabase.js';
import { authenticateUser } from '../middleware/auth.js';
import { asyncHandler, AppError } from '../utils/errors.js';
import { generateContent, checkDailyLimit } from '../services/ai.js';

const router = Router();

const generateSchema = z.object({
  platform: z.enum(['instagram', 'tiktok', 'twitter', 'youtube']),
  topic: z.string().min(3, 'Konu en az 3 karakter olmalı').max(500),
  tone: z.string().optional().default('Genel'),
  interests: z.array(z.string()).optional().default([]),
});

// POST /api/content/generate
router.post(
  '/generate',
  authenticateUser,
  asyncHandler(async (req, res) => {
    const parsed = generateSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError(parsed.error.errors[0].message, 400, 'VALIDATION_ERROR');
    }

    const { platform, topic, tone, interests } = parsed.data;

    // Günlük limit kontrolü (route katmanında erken kontrol)
    try {
      await checkDailyLimit(req.user.id, supabaseAdmin);
    } catch (err) {
      return res.status(429).json({
        error: 'Günlük limitinize ulaştınız.',
        code: 'DAILY_LIMIT_EXCEEDED',
        upgradeUrl: '/upgrade',
      });
    }

    // generateContent içinde de checkDailyLimit çağrılır (güvenlik katmanı)
    // ve monthly_generation_count RPC ile artırılır
    const idea = await generateContent(req.user.id, platform, topic, tone, interests, supabaseAdmin);

    // content_ideas tablosuna kaydet
    const { data, error } = await supabaseAdmin
      .from('content_ideas')
      .insert({
        user_id: req.user.id,
        platform,
        title: idea.title,
        body: idea.body,
        hashtags: idea.hashtags,
        tone,
      })
      .select()
      .single();

    if (error) {
      throw new AppError('İçerik kaydedilirken hata oluştu.', 500, 'CONTENT_SAVE_ERROR');
    }

    return res.status(201).json({ idea: data });
  })
);

// GET /api/content/daily-status
router.get(
  '/daily-status',
  authenticateUser,
  asyncHandler(async (req, res) => {
    const { data: profile } = await supabaseAdmin
      .from('profiles')
      .select('subscription_plan')
      .eq('id', req.user.id)
      .single();

    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);

    const { count } = await supabaseAdmin
      .from('content_ideas')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', req.user.id)
      .gte('generated_at', today.toISOString());

    const limits = { free: 3, pro: 50, business: Infinity };
    const plan = profile?.subscription_plan || 'free';
    const dailyLimit = limits[plan] || 3;

    return res.json({
      used: count,
      limit: dailyLimit,
      remaining: Math.max(0, dailyLimit - count),
      plan,
      isUnlimited: plan === 'business',
    });
  })
);

// GET /api/content/history
router.get(
  '/history',
  authenticateUser,
  asyncHandler(async (req, res) => {
    const { platform, page = 1, limit = 10, favorites_only } = req.query;

    // Platform validasyonu
    const VALID_PLATFORMS = ['instagram', 'tiktok', 'twitter', 'youtube'];
    if (platform && !VALID_PLATFORMS.includes(platform)) {
      throw new AppError('Geçersiz platform', 400, 'INVALID_PLATFORM');
    }

    const pageNum = Math.max(1, parseInt(page) || 1);
    const limitNum = Math.min(50, Math.max(1, parseInt(limit) || 10));

    let query = supabaseAdmin
      .from('content_ideas')
      .select('*', { count: 'exact' })
      .eq('user_id', req.user.id)
      .order('generated_at', { ascending: false })
      .range((pageNum - 1) * limitNum, pageNum * limitNum - 1);

    if (platform) query = query.eq('platform', platform);
    if (favorites_only === 'true') query = query.eq('is_favorite', true);

    const { data, count, error } = await query;

    if (error) {
      throw new AppError('İçerikler getirilirken hata oluştu.', 500, 'FETCH_ERROR');
    }

    return res.json({
      ideas: data || [],
      total: count || 0,
      page: Number(pageNum),
      limit: Number(limitNum),
    });
  })
);

// PATCH /api/content/:id/favorite
router.patch(
  '/:id/favorite',
  authenticateUser,
  asyncHandler(async (req, res) => {
    const { id } = req.params;

    const { data: existing, error: fetchError } = await supabaseAdmin
      .from('content_ideas')
      .select('id, is_favorite, user_id')
      .eq('id', id)
      .eq('user_id', req.user.id)
      .single();

    if (fetchError || !existing) {
      throw new AppError('İçerik bulunamadı.', 404, 'CONTENT_NOT_FOUND');
    }

    const { data: updated, error: updateError } = await supabaseAdmin
      .from('content_ideas')
      .update({ is_favorite: !existing.is_favorite })
      .eq('id', id)
      .select('id, is_favorite')
      .single();

    if (updateError) {
      throw new AppError('İçerik güncellenirken hata oluştu.', 500, 'UPDATE_ERROR');
    }

    return res.json(updated);
  })
);

// DELETE /api/content/:id
router.delete(
  '/:id',
  authenticateUser,
  asyncHandler(async (req, res) => {
    const { id } = req.params;

    const { data: existing, error: fetchError } = await supabaseAdmin
      .from('content_ideas')
      .select('id, user_id')
      .eq('id', id)
      .eq('user_id', req.user.id)
      .single();

    if (fetchError || !existing) {
      throw new AppError('İçerik bulunamadı veya silme yetkiniz yok.', 404, 'CONTENT_NOT_FOUND');
    }

    const { error: deleteError } = await supabaseAdmin
      .from('content_ideas')
      .delete()
      .eq('id', id);

    if (deleteError) {
      throw new AppError('İçerik silinirken hata oluştu.', 500, 'DELETE_ERROR');
    }

    return res.status(204).send();
  })
);

export default router;
