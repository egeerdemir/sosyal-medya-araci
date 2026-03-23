# Postly — Supabase Veritabanı Kurulum Kılavuzu

## Kurulum Adımları

### 1. Supabase CLI Kurulumu

```bash
# macOS (Homebrew)
brew install supabase/tap/supabase

# npm ile
npm install -g supabase
```

### 2. Yerel Geliştirme Ortamını Başlatma

```bash
# Proje kök dizininde çalıştır
supabase init

# Docker ile yerel Supabase'i ayağa kaldır
supabase start
```

### 3. Migration'ı Uygulama

```bash
# Yerel ortamda migration çalıştır
supabase db reset

# Ya da yalnızca yeni migration'ı uygula
supabase migration up
```

### 4. Seed Verisini Yükleme

```bash
# Yerel ortam için (supabase start sonrası)
supabase db seed

# Manuel olarak çalıştırmak istersen
psql "postgresql://postgres:postgres@localhost:54322/postgres" -f supabase/seed.sql
```

### 5. Uzak Supabase Projesine Deploy

```bash
# Supabase projesine bağlan
supabase link --project-ref <PROJECT_REF>

# Migration'ları uzak projeye uygula
supabase db push

# Seed verisini uzak projeye uygula (dikkatli kullan)
psql "<SUPABASE_DB_URL>" -f supabase/seed.sql
```

---

## Tablo Açıklamaları

### `profiles`
Supabase `auth.users` tablosunu genişleten kullanıcı profil tablosu. Yeni bir kullanıcı kayıt olduğunda `on_auth_user_created` trigger'ı otomatik olarak bu tabloya bir satır ekler.

| Sütun | Tür | Açıklama |
|---|---|---|
| `id` | UUID | `auth.users.id` ile eşleşen birincil anahtar |
| `username` | TEXT | Benzersiz kullanıcı adı |
| `full_name` | TEXT | Tam ad (kayıt sırasında meta veriden alınır) |
| `avatar_url` | TEXT | Profil fotoğrafı URL'si |
| `subscription_plan` | TEXT | Aktif plan: `free`, `pro`, `business` |
| `interests` | TEXT[] | Kullanıcının ilgi alanları |
| `preferred_platforms` | TEXT[] | Tercih edilen sosyal medya platformları |
| `monthly_generation_count` | INTEGER | Mevcut ay içinde üretilen içerik sayısı |
| `created_at` | TIMESTAMPTZ | Oluşturulma zamanı |
| `updated_at` | TIMESTAMPTZ | Son güncelleme zamanı (trigger ile otomatik) |

### `content_ideas`
AI tarafından veya kullanıcı tarafından oluşturulan sosyal medya içerik fikirleri.

| Sütun | Tür | Açıklama |
|---|---|---|
| `id` | UUID | Birincil anahtar |
| `user_id` | UUID | İçeriği oluşturan kullanıcı |
| `platform` | TEXT | Hedef platform: `instagram`, `tiktok`, `twitter`, `youtube` |
| `title` | TEXT | İçerik başlığı |
| `body` | TEXT | İçerik metni |
| `hashtags` | TEXT[] | Önerilen hashtagler |
| `tone` | TEXT | Ton: `eğlenceli`, `profesyonel`, `ilham verici`, `bilgilendirici` |
| `is_favorite` | BOOLEAN | Kullanıcı favoriye aldı mı? |
| `is_published` | BOOLEAN | İçerik yayınlandı mı? |
| `generated_at` | TIMESTAMPTZ | İçeriğin oluşturulma zamanı |
| `scheduled_at` | TIMESTAMPTZ | Planlanan yayın zamanı (opsiyonel) |

### `subscription_plans`
Uygulamada sunulan abonelik planlarının tanımları.

| Sütun | Tür | Açıklama |
|---|---|---|
| `id` | UUID | Birincil anahtar |
| `name` | TEXT | Plan kodu: `free`, `pro`, `business` |
| `display_name` | TEXT | Kullanıcıya gösterilen plan adı |
| `price_monthly` | DECIMAL | Aylık fiyat (TL) |
| `price_yearly` | DECIMAL | Yıllık fiyat (TL) |
| `max_generations_per_month` | INTEGER | Aylık içerik limiti (`NULL` = sınırsız) |
| `features` | JSONB | Plana dahil özellikler (JSON nesnesi) |
| `is_active` | BOOLEAN | Plan aktif mi? |

### `user_subscriptions`
Kullanıcıların aktif ve geçmiş abonelik kayıtları.

| Sütun | Tür | Açıklama |
|---|---|---|
| `id` | UUID | Birincil anahtar |
| `user_id` | UUID | Abone olan kullanıcı |
| `plan_id` | UUID | Seçilen abonelik planı |
| `status` | TEXT | Durum: `active`, `cancelled`, `expired` |
| `started_at` | TIMESTAMPTZ | Abonelik başlangıç tarihi |
| `expires_at` | TIMESTAMPTZ | Abonelik bitiş tarihi |
| `created_at` | TIMESTAMPTZ | Kaydın oluşturulma zamanı |

---

## RLS Politikası Özeti

| Tablo | SELECT | INSERT | UPDATE | DELETE |
|---|---|---|---|---|
| `profiles` | Sadece kendi profili | Trigger (SECURITY DEFINER) | Sadece kendi profili | — |
| `content_ideas` | Sadece kendi içerikleri | Sadece kendi içerikleri | Sadece kendi içerikleri | Sadece kendi içerikleri |
| `subscription_plans` | Herkes | Yalnızca service_role | Yalnızca service_role | Yalnızca service_role |
| `user_subscriptions` | Sadece kendi aboneliği | Yalnızca service_role | Yalnızca service_role | — |

> **Not:** `service_role` ile yapılan işlemler (backend API, Supabase Edge Functions) RLS politikalarını atlar. Hassas yazma işlemleri (abonelik oluşturma/güncelleme) her zaman backend üzerinden yapılmalıdır.

---

## Seed Verisi

`seed.sql` dosyası aşağıdaki üç abonelik planını yükler:

| Plan | Fiyat (Aylık) | Fiyat (Yıllık) | İçerik Limiti |
|---|---|---|---|
| Ücretsiz | 0 ₺ | 0 ₺ | 10 içerik/ay |
| Pro | 99 ₺ | 990 ₺ | 100 içerik/ay |
| Business | 299 ₺ | 2.990 ₺ | Sınırsız |
