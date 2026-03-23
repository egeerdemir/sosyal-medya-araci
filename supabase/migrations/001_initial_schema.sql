-- ============================================================
-- Postly - Initial Database Schema
-- Migration: 001_initial_schema.sql
-- ============================================================

-- ============================================================
-- 1. PROFILES TABLOSU
-- ============================================================
CREATE TABLE IF NOT EXISTS profiles (
    id                       UUID        PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    username                 TEXT        UNIQUE,
    full_name                TEXT,
    avatar_url               TEXT,
    subscription_plan        TEXT        NOT NULL DEFAULT 'free'
                                         CHECK (subscription_plan IN ('free', 'pro', 'business')),
    interests                TEXT[]      NOT NULL DEFAULT '{}',
    preferred_platforms      TEXT[]      NOT NULL DEFAULT '{}',
    monthly_generation_count INTEGER     NOT NULL DEFAULT 0,
    created_at               TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at               TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- 2. CONTENT_IDEAS TABLOSU
-- ============================================================
CREATE TABLE IF NOT EXISTS content_ideas (
    id           UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id      UUID        NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    platform     TEXT        NOT NULL
                             CHECK (platform IN ('instagram', 'tiktok', 'twitter', 'youtube')),
    title        TEXT        NOT NULL,
    body         TEXT        NOT NULL,
    hashtags     TEXT[]      NOT NULL DEFAULT '{}',
    tone         TEXT        CHECK (tone IN ('eğlenceli', 'profesyonel', 'ilham verici', 'bilgilendirici')),
    is_favorite  BOOLEAN     NOT NULL DEFAULT false,
    is_published BOOLEAN     NOT NULL DEFAULT false,
    generated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    scheduled_at TIMESTAMPTZ
);

-- ============================================================
-- 3. SUBSCRIPTION_PLANS TABLOSU
-- ============================================================
CREATE TABLE IF NOT EXISTS subscription_plans (
    id                        UUID           PRIMARY KEY DEFAULT gen_random_uuid(),
    name                      TEXT           NOT NULL UNIQUE,
    display_name              TEXT,
    price_monthly             DECIMAL(10, 2),
    price_yearly              DECIMAL(10, 2),
    max_generations_per_month INTEGER,
    features                  JSONB          NOT NULL DEFAULT '{}',
    is_active                 BOOLEAN        NOT NULL DEFAULT true,
    created_at                TIMESTAMPTZ    NOT NULL DEFAULT NOW()
);

-- ============================================================
-- 4. USER_SUBSCRIPTIONS TABLOSU
-- ============================================================
CREATE TABLE IF NOT EXISTS user_subscriptions (
    id         UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id    UUID        NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    plan_id    UUID        NOT NULL REFERENCES subscription_plans(id),
    status     TEXT        NOT NULL DEFAULT 'active'
                           CHECK (status IN ('active', 'cancelled', 'expired')),
    started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    expires_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- 5. INDEKSLER
-- ============================================================
CREATE INDEX IF NOT EXISTS idx_content_ideas_user_id
    ON content_ideas(user_id);

CREATE INDEX IF NOT EXISTS idx_content_ideas_platform
    ON content_ideas(platform);

CREATE INDEX IF NOT EXISTS idx_content_ideas_is_favorite
    ON content_ideas(is_favorite);

CREATE INDEX IF NOT EXISTS idx_content_ideas_generated_at
    ON content_ideas(generated_at DESC);

CREATE INDEX IF NOT EXISTS idx_user_subscriptions_user_id
    ON user_subscriptions(user_id);

CREATE INDEX IF NOT EXISTS idx_user_subscriptions_status
    ON user_subscriptions(status);

-- ============================================================
-- 6. UPDATED_AT OTOMATİK GÜNCELLEME FONKSİYONU
-- ============================================================
CREATE OR REPLACE FUNCTION handle_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$;

CREATE OR REPLACE TRIGGER trigger_profiles_updated_at
    BEFORE UPDATE ON profiles
    FOR EACH ROW
    EXECUTE FUNCTION handle_updated_at();

-- ============================================================
-- 7. AUTH.USERS → PROFILES OTOMATİK KAYIT TRİGGER'I
-- ============================================================
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    INSERT INTO public.profiles (id, full_name, avatar_url)
    VALUES (
        NEW.id,
        NEW.raw_user_meta_data ->> 'full_name',
        NEW.raw_user_meta_data ->> 'avatar_url'
    )
    ON CONFLICT (id) DO NOTHING;
    RETURN NEW;
END;
$$;

-- Trigger'ı auth.users üzerine bağla (varsa önce düşür)
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW
    EXECUTE FUNCTION handle_new_user();

-- ============================================================
-- 8. ROW LEVEL SECURITY (RLS)
-- ============================================================

-- -- profiles --
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY IF NOT EXISTS "profiles: kullanici kendi profilini gorebilir"
    ON profiles
    FOR SELECT
    USING (auth.uid() = id);

CREATE POLICY IF NOT EXISTS "profiles: kullanici kendi profilini guncelleyebilir"
    ON profiles
    FOR UPDATE
    USING (auth.uid() = id)
    WITH CHECK (auth.uid() = id);

-- Yeni kullanıcı kaydı trigger ile oluşturulduğu için INSERT politikası
-- service_role (SECURITY DEFINER) üzerinden geçer; ek politika gerekmez.

-- -- content_ideas --
ALTER TABLE content_ideas ENABLE ROW LEVEL SECURITY;

CREATE POLICY IF NOT EXISTS "content_ideas: kullanici kendi iceriklerini gorebilir"
    ON content_ideas
    FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY IF NOT EXISTS "content_ideas: kullanici kendi iceriklerini ekleyebilir"
    ON content_ideas
    FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY IF NOT EXISTS "content_ideas: kullanici kendi iceriklerini guncelleyebilir"
    ON content_ideas
    FOR UPDATE
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY IF NOT EXISTS "content_ideas: kullanici kendi iceriklerini silebilir"
    ON content_ideas
    FOR DELETE
    USING (auth.uid() = user_id);

-- -- subscription_plans --
ALTER TABLE subscription_plans ENABLE ROW LEVEL SECURITY;

CREATE POLICY IF NOT EXISTS "subscription_plans: herkes okuyabilir"
    ON subscription_plans
    FOR SELECT
    USING (true);

-- Yazma işlemleri yalnızca service_role (admin) tarafından yapılabilir;
-- normal kullanıcılar için INSERT/UPDATE/DELETE politikası tanımlanmaz.

-- -- user_subscriptions --
ALTER TABLE user_subscriptions ENABLE ROW LEVEL SECURITY;

CREATE POLICY IF NOT EXISTS "user_subscriptions: kullanici kendi aboneliklerini gorebilir"
    ON user_subscriptions
    FOR SELECT
    USING (auth.uid() = user_id);
