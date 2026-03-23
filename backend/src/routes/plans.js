import { Router } from 'express';
import { supabaseAdmin } from '../lib/supabase.js';
import { authenticateUser } from '../middleware/auth.js';
import { asyncHandler, AppError } from '../utils/errors.js';

const router = Router();

// GET /api/plans (public)
router.get(
  '/',
  asyncHandler(async (req, res) => {
    const { data: plans, error } = await supabaseAdmin
      .from('subscription_plans')
      .select('*')
      .eq('is_active', true)
      .order('price', { ascending: true });

    if (error) {
      throw new AppError('Planlar getirilirken hata oluştu.', 500, 'FETCH_ERROR');
    }

    return res.json({ plans: plans || [] });
  })
);

// GET /api/plans/current
router.get(
  '/current',
  authenticateUser,
  asyncHandler(async (req, res) => {
    const { data, error } = await supabaseAdmin
      .from('user_subscriptions')
      .select(
        `
        id,
        status,
        started_at,
        expires_at,
        stripe_subscription_id,
        stripe_price_id,
        subscription_plans (
          id,
          name,
          price,
          features,
          monthly_generation_limit
        )
      `
      )
      .eq('user_id', req.user.id)
      .eq('status', 'active')
      .order('started_at', { ascending: false })
      .limit(1)
      .single();

    if (error && error.code !== 'PGRST116') {
      throw new AppError('Abonelik bilgisi getirilirken hata oluştu.', 500, 'FETCH_ERROR');
    }

    if (!data) {
      // Kullanıcının stripe_customer_id durumuna bakılmaksızın free plan döndür
      return res.json({ subscription: null, plan: { name: 'free' } });
    }

    const { subscription_plans: plan, ...subscription } = data;

    return res.json({ subscription, plan });
  })
);

export default router;
