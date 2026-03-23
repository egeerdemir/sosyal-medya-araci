# Postly Deployment Kılavuzu

## Ön Koşullar
- Supabase hesabı (supabase.com)
- Vercel hesabı (vercel.com)
- Railway hesabı (railway.app)
- Stripe hesabı (stripe.com)
- GitHub repo

## 1. Supabase Kurulumu

### Yeni proje oluştur
1. supabase.com → New Project
2. Project URL ve anon key'i not al
3. Service Role Key'i not al (Settings → API)

### Migration'ları çalıştır
```bash
# Supabase CLI kur
npm install -g supabase

# Login
supabase login

# Projeyi bağla
supabase link --project-ref YOUR_PROJECT_REF

# Migration'ları uygula
supabase db push
```

### RPC Fonksiyonu
Supabase Dashboard → SQL Editor'da çalıştır:
```sql
CREATE OR REPLACE FUNCTION increment_monthly_generation_count(user_id uuid)
RETURNS void LANGUAGE sql AS $$
  UPDATE profiles SET monthly_generation_count = monthly_generation_count + 1
  WHERE id = user_id;
$$;
```

### Google Auth
Supabase Dashboard → Authentication → Providers → Google:
- Client ID ve Client Secret ekle
- Redirect URL'i not al: `https://your-project.supabase.co/auth/v1/callback`

## 2. Stripe Kurulumu

### Ürünler oluştur
Stripe Dashboard → Products → Add product:
1. **Postly Pro** → Monthly: 99₺, Yearly: 79₺/ay (948₺)
2. **Postly Business** → Monthly: 299₺, Yearly: 239₺/ay (2868₺)

Price ID'lerini not al (price_xxx formatında).

### Webhook
Stripe Dashboard → Webhooks → Add endpoint:
- URL: `https://your-backend.railway.app/api/stripe/webhook`
- Events: `checkout.session.completed`, `customer.subscription.updated`, `customer.subscription.deleted`, `invoice.payment_failed`
- Webhook secret'ı not al (whsec_xxx)

## 3. Backend — Railway

```bash
# Railway CLI kur
npm install -g @railway/cli

# Login
railway login

# Yeni proje
railway init

# Deploy
cd backend
railway up
```

### Environment Variables (Railway Dashboard)
```
NODE_ENV=production
SUPABASE_URL=...
SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
ANTHROPIC_API_KEY=...
STRIPE_SECRET_KEY=...
STRIPE_WEBHOOK_SECRET=...
STRIPE_PRO_MONTHLY_PRICE_ID=...
STRIPE_PRO_YEARLY_PRICE_ID=...
STRIPE_BUSINESS_MONTHLY_PRICE_ID=...
STRIPE_BUSINESS_YEARLY_PRICE_ID=...
FRONTEND_URL=https://postly.vercel.app
```

## 4. Frontend — Vercel

```bash
# Vercel CLI kur
npm install -g vercel

# Login
vercel login

# Deploy
cd frontend
vercel --prod
```

### Environment Variables (Vercel Dashboard)
```
VITE_SUPABASE_URL=...
VITE_SUPABASE_ANON_KEY=...
VITE_API_URL=https://your-backend.railway.app
```

## 5. GitHub Actions (Opsiyonel CI/CD)

GitHub repo → Settings → Secrets ekle:
- `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID`
- `RAILWAY_TOKEN`
- `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_API_URL`

## 6. Son Kontroller

- [ ] Supabase'de tüm migration'lar çalıştı mı?
- [ ] RPC fonksiyonu oluşturuldu mu?
- [ ] Stripe webhook URL backend URL'ine mi işaret ediyor?
- [ ] Backend health check çalışıyor mu? → GET /health
- [ ] Frontend Vercel'de build başarılı mı?
- [ ] CORS: backend FRONTEND_URL doğru set edildi mi?
- [ ] Google Auth redirect URL Supabase'e eklendi mi?
