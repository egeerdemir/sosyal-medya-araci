-- RLS'nin tüm tablolarda aktif olduğunu doğrula
DO $$
DECLARE
  t text;
BEGIN
  FOR t IN SELECT tablename FROM pg_tables WHERE schemaname = 'public'
  LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t);
  END LOOP;
END;
$$;

-- API rate limiting için pg_stat_statements aktif et (Supabase'de default açık)
-- Realtime için content_ideas tablosunu publication'a ekle (opsiyonel)
-- ALTER PUBLICATION supabase_realtime ADD TABLE content_ideas;
