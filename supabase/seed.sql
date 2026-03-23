-- ============================================================
-- Postly - Seed Data
-- seed.sql
-- ============================================================

-- Abonelik planları (çakışma durumunda mevcut kaydı güncelle)
INSERT INTO subscription_plans (name, display_name, price_monthly, price_yearly, max_generations_per_month, features, is_active)
VALUES
    (
        'free',
        'Ücretsiz',
        0.00,
        0.00,
        10,
        '{
            "platforms": ["instagram", "twitter"],
            "tone_options": true,
            "hashtag_suggestions": false,
            "scheduling": false,
            "analytics": false,
            "priority_support": false
        }'::jsonb,
        true
    ),
    (
        'pro',
        'Pro',
        99.00,
        990.00,
        100,
        '{
            "platforms": ["instagram", "tiktok", "twitter", "youtube"],
            "tone_options": true,
            "hashtag_suggestions": true,
            "scheduling": true,
            "analytics": false,
            "priority_support": false
        }'::jsonb,
        true
    ),
    (
        'business',
        'Business',
        299.00,
        2990.00,
        NULL,
        '{
            "platforms": ["instagram", "tiktok", "twitter", "youtube"],
            "tone_options": true,
            "hashtag_suggestions": true,
            "scheduling": true,
            "analytics": true,
            "priority_support": true
        }'::jsonb,
        true
    )
ON CONFLICT (name) DO UPDATE
    SET
        display_name              = EXCLUDED.display_name,
        price_monthly             = EXCLUDED.price_monthly,
        price_yearly              = EXCLUDED.price_yearly,
        max_generations_per_month = EXCLUDED.max_generations_per_month,
        features                  = EXCLUDED.features,
        is_active                 = EXCLUDED.is_active;
