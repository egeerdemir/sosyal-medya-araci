# Postly Development Roadmap

## Çalışma Kuralları
- Her phase bitmeden bir sonrakine geçme
- Her phase sonunda code-reviewer agent ile tam kod incelemesi yap
- Her kritik adımdan sonra POSTLY_ROADMAP.md'yi güncelle (tamamlanan adımları ✅ ile işaretle)
- Hata çıkarsa önce düzelt, sonra devam et

## Tamamlananlar ✅
- ✅ .claude/agents/ — 5 subagent tanımlandı (frontend-builder, backend-builder, ai-prompt-engineer, db-architect, code-reviewer)
- ✅ db-architect — profiles, content_ideas, subscription_plans, user_subscriptions tabloları; RLS politikaları; trigger'lar
- ✅ frontend-builder — LandingPage, OnboardingPage, DashboardPage, bileşenler (Vite + React + Tailwind, mor/beyaz)
- ✅ backend-builder — Express API, auth routes, content routes, plans routes
- ✅ ai-prompt-engineer — 4 platform prompt sistemi, günlük limit kontrolü (free:3/gün, pro:50/gün)
- ✅ code-reviewer — kritik hatalar düzeltildi (race condition, parametre uyumsuzluğu, validasyon, hata maskeleme)
- ⚠️ Manuel Kurulum: Supabase'de şu SQL çalıştırılmalı:
  ```sql
  CREATE OR REPLACE FUNCTION increment_monthly_generation_count(user_id uuid)
  RETURNS void LANGUAGE sql AS $$
    UPDATE profiles SET monthly_generation_count = monthly_generation_count + 1
    WHERE id = user_id;
  $$;
  ```

## Phase 1 — Auth Sistemi ✅
- ✅ Supabase Auth entegrasyonu (frontend Supabase client kurulumu)
- ✅ AuthContext ve oturum yönetimi (useSession hook, mounted flag ile race condition kapatıldı)
- ✅ Kayıt sayfası (email + şifre, şifre güç göstergesi)
- ✅ Giriş sayfası (email + şifre)
- ✅ Google OAuth ile giriş
- ✅ Şifremi unuttum akışı (reset email)
- ✅ Korumalı rotalar (ProtectedRoute bileşeni)
- ✅ Backend auth middleware entegrasyonu
- ✅ code-reviewer: 1 kritik (ResetPassword token kontrolü) + 4 uyarı düzeltildi
> ✅ Phase tamamlandı → Phase 2'ye geçildi

## Phase 2 — İçerik Üretim Motoru ✅
- ✅ Anthropic Claude API entegrasyonu (claude-haiku-4-5-20251001)
- ✅ Platform bazında promptlar: Instagram caption, TikTok hook, Twitter thread, YouTube başlık+açıklama
- ✅ Kullanıcı ilgi alanlarına göre kişiselleştirme
- ✅ Üretilen içerikleri kaydetme ve kopyalama (ContentCard + api.js)
- ✅ Günlük limit sistemi: free=3, pro=50, business=sınırsız (getDailyStatus endpoint)
- ✅ DashboardPage gerçek API entegrasyonu (mock kaldırıldı)
- ✅ Toast bildirimleri, useContentGeneration hook
- ✅ code-reviewer: 3 kritik (401 redirect, hardcode limit, getDailyStatus eksik) + 3 uyarı düzeltildi
> ✅ Phase tamamlandı → Phase 3'e geçildi

## Phase 3 — Stripe Entegrasyonu ✅
- ✅ Ödeme sayfası ve checkout flow (UpgradePage, aylık/yıllık toggle)
- ✅ Free (0₺) / Pro (99₺/ay) / Business (299₺/ay) planları
- ✅ Webhook ile abonelik durumu güncelleme (checkout.session.completed, subscription.deleted)
- ✅ Supabase user_subscriptions tablosuyla senkronizasyon
- ✅ PaymentSuccessPage (5sn countdown) ve PaymentCancelPage
- ✅ Abonelik iptal endpoint'i (cancel_at_period_end)
- ✅ supabase/migrations/002_stripe_fields.sql
- ✅ code-reviewer: 1 kritik (webhook metadata null) + 3 uyarı düzeltildi
> ✅ Phase tamamlandı → Phase 4'e geçildi

## Phase 4 — Dashboard Geliştirme ✅
- ✅ Geçmiş içerikler listesi ve filtreleme (HistoryPage, platform + favoriler filtresi, debounce arama)
- ✅ Favori içerikler (FavoritesPage, unfavorite'de otomatik listeden çıkarma)
- ✅ Kullanım istatistikleri (StatsPage, 4 StatsCard, platform dağılımı, son 7 gün)
- ✅ Profil ve abonelik yönetimi sayfası (ProfilePage, iptal modal, şifre değiştirme)
- ✅ Ortak Sidebar bileşeni (tüm sayfalarda kullanılıyor)
- ✅ Backend: /api/user/profile, /api/stats/overview, /api/stats/monthly
- ✅ code-reviewer: 2 kritik (whitelist güvenlik, partial failure tolerance) + 1 uyarı düzeltildi
> ✅ Phase tamamlandı → Phase 5'e geçildi

## Phase 5 — Deployment ✅
- ✅ Frontend: Vercel (vercel.json, framework/build config)
- ✅ Backend: Railway (railway.json, /health endpoint)
- ✅ Supabase production (003_production_settings.sql, RLS doğrulama)
- ✅ Environment variable'lar (.env.production.example, .gitignore)
- ✅ CI/CD: GitHub Actions (Vercel + Railway otomatik deploy)
- ✅ DEPLOYMENT.md — adım adım kılavuz (Supabase, Stripe, Railway, Vercel)
- ✅ code-reviewer: 2 kritik (.gitignore eksikti, CORS production açığı) + 3 uyarı düzeltildi
> ✅ Phase tamamlandı → 🚀 Proje yayına hazır!
