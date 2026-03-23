import { Router } from 'express'
import { z } from 'zod'
import { stripe } from '../lib/stripe.js'
import { supabaseAdmin } from '../lib/supabase.js'
import { authenticateUser } from '../middleware/auth.js'
import { asyncHandler, AppError } from '../utils/errors.js'

const router = Router()

const PRICE_IDS = {
  pro: {
    monthly: process.env.STRIPE_PRO_MONTHLY_PRICE_ID,
    yearly: process.env.STRIPE_PRO_YEARLY_PRICE_ID,
  },
  business: {
    monthly: process.env.STRIPE_BUSINESS_MONTHLY_PRICE_ID,
    yearly: process.env.STRIPE_BUSINESS_YEARLY_PRICE_ID,
  },
}

// POST /api/stripe/create-checkout-session
const checkoutSchema = z.object({
  planId: z.enum(['pro', 'business']),
  billingCycle: z.enum(['monthly', 'yearly']),
})

router.post(
  '/create-checkout-session',
  authenticateUser,
  asyncHandler(async (req, res) => {
    const parsed = checkoutSchema.safeParse(req.body)
    if (!parsed.success) {
      throw new AppError('Geçersiz istek verisi.', 400, 'VALIDATION_ERROR')
    }

    const { planId, billingCycle } = parsed.data
    const priceId = PRICE_IDS[planId][billingCycle]

    if (!priceId) {
      throw new AppError('Fiyat ID bulunamadı.', 500, 'CONFIG_ERROR')
    }

    // Stripe customer ID kontrol et veya oluştur
    const { data: profile, error: profileError } = await supabaseAdmin
      .from('profiles')
      .select('stripe_customer_id')
      .eq('id', req.user.id)
      .single()

    if (profileError) {
      throw new AppError('Profil bilgisi alınamadı.', 500, 'FETCH_ERROR')
    }

    let customerId = profile?.stripe_customer_id

    if (!customerId) {
      const customer = await stripe.customers.create({
        email: req.user.email,
        metadata: { userId: req.user.id },
      })
      customerId = customer.id

      await supabaseAdmin
        .from('profiles')
        .update({ stripe_customer_id: customerId })
        .eq('id', req.user.id)
    }

    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      mode: 'subscription',
      line_items: [{ price: priceId, quantity: 1 }],
      success_url: `${process.env.FRONTEND_URL}/payment/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.FRONTEND_URL}/payment/cancel`,
      metadata: { userId: req.user.id, planId, billingCycle },
      subscription_data: { metadata: { userId: req.user.id } },
    })

    return res.json({ url: session.url })
  })
)

// POST /api/stripe/cancel-subscription
router.post(
  '/cancel-subscription',
  authenticateUser,
  asyncHandler(async (req, res) => {
    const { data: subscription, error } = await supabaseAdmin
      .from('user_subscriptions')
      .select('id, stripe_subscription_id')
      .eq('user_id', req.user.id)
      .eq('status', 'active')
      .order('started_at', { ascending: false })
      .limit(1)
      .single()

    if (error || !subscription) {
      throw new AppError('Aktif abonelik bulunamadı.', 404, 'NOT_FOUND')
    }

    if (!subscription.stripe_subscription_id) {
      throw new AppError('Stripe abonelik ID bulunamadı.', 400, 'MISSING_STRIPE_ID')
    }

    await stripe.subscriptions.update(subscription.stripe_subscription_id, {
      cancel_at_period_end: true,
    })

    await supabaseAdmin
      .from('user_subscriptions')
      .update({ status: 'cancelled' })
      .eq('id', subscription.id)

    return res.json({ message: 'Aboneliğiniz dönem sonunda iptal edilecek.' })
  })
)

// POST /api/stripe/webhook (raw body — no auth)
router.post('/webhook', async (req, res) => {
  const sig = req.headers['stripe-signature']

  let event
  try {
    event = stripe.webhooks.constructEvent(
      req.body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET
    )
  } catch (err) {
    console.error('Webhook imza doğrulama hatası:', err.message)
    return res.status(400).json({ error: `Webhook Error: ${err.message}` })
  }

  try {
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object
        const userId = session.metadata?.userId
        if (!userId) {
          console.warn('checkout.session.completed: metadata.userId eksik, event atlandı.', session.id)
          return res.json({ received: true })
        }
        const { planId, billingCycle } = session.metadata

        // Plan ID al
        const { data: plan } = await supabaseAdmin
          .from('subscription_plans')
          .select('id')
          .eq('name', planId)
          .single()

        if (plan) {
          // user_subscriptions upsert
          await supabaseAdmin.from('user_subscriptions').upsert(
            {
              user_id: userId,
              plan_id: plan.id,
              status: 'active',
              started_at: new Date().toISOString(),
              stripe_subscription_id: session.subscription,
              stripe_price_id: session.line_items?.data?.[0]?.price?.id ?? null,
            },
            { onConflict: 'user_id' }
          )
        }

        // profiles güncelle
        await supabaseAdmin
          .from('profiles')
          .update({
            subscription_plan: planId,
            stripe_customer_id: session.customer,
          })
          .eq('id', userId)

        break
      }

      case 'customer.subscription.deleted': {
        const subscription = event.data.object
        const customerId = subscription.customer

        // stripe_customer_id ile kullanıcıyı bul
        const { data: profile } = await supabaseAdmin
          .from('profiles')
          .select('id')
          .eq('stripe_customer_id', customerId)
          .single()

        if (profile) {
          await supabaseAdmin
            .from('profiles')
            .update({ subscription_plan: 'free' })
            .eq('id', profile.id)

          await supabaseAdmin
            .from('user_subscriptions')
            .update({ status: 'expired' })
            .eq('user_id', profile.id)
            .eq('stripe_subscription_id', subscription.id)
        }

        break
      }

      case 'invoice.payment_failed': {
        const invoice = event.data.object
        console.error('Ödeme başarısız:', {
          customer: invoice.customer,
          subscription: invoice.subscription,
          amount: invoice.amount_due,
        })
        break
      }

      default:
        break
    }

    return res.json({ received: true })
  } catch (err) {
    console.error('Webhook işleme hatası:', err)
    return res.status(400).json({ error: 'Webhook işleme sırasında hata oluştu.' })
  }
})

export default router
