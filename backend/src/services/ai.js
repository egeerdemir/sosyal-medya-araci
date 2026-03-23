import Anthropic from '@anthropic-ai/sdk';
import { buildSystemPrompt, buildUserPrompt, PLATFORM_CONFIGS } from './prompts.js';

const MAX_TOKENS_BY_PLATFORM = {
  twitter: 300,
  tiktok: 400,
  instagram: 800,
  youtube: 1200,
};

export async function checkDailyLimit(userId, supabaseAdmin) {
  const { data: profile, error: profileError } = await supabaseAdmin
    .from('profiles')
    .select('subscription_plan')
    .eq('id', userId)
    .single();

  if (profileError) {
    throw new Error('Kullanıcı profili alınamadı.');
  }

  const plan = profile?.subscription_plan || 'free';

  if (plan === 'business') {
    return true;
  }

  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);

  const { count, error: countError } = await supabaseAdmin
    .from('content_ideas')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', userId)
    .gte('generated_at', today.toISOString());

  if (countError) {
    throw new Error('Günlük kullanım sayısı kontrol edilemedi.');
  }

  const todayCount = count || 0;

  if (plan === 'free') {
    if (todayCount >= 3) {
      throw new Error(
        'Günlük ücretsiz limitinize (3) ulaştınız. Pro plana geçerek günde 50 içerik üretebilirsiniz.'
      );
    }
  } else if (plan === 'pro') {
    if (todayCount >= 50) {
      throw new Error('Günlük Pro plan limitinize (50) ulaştınız.');
    }
  }

  return true;
}

export async function generateContent(userId, platform, topic, tone, interests, supabaseAdmin) {
  // Güvenlik katmanı: route'ta da çağrılıyor, burada da kontrol et
  await checkDailyLimit(userId, supabaseAdmin);

  const anthropic = new Anthropic({
    apiKey: process.env.ANTHROPIC_API_KEY,
  });

  const maxTokens = MAX_TOKENS_BY_PLATFORM[platform] || 800;
  const systemPrompt = buildSystemPrompt(platform);
  const userPrompt = buildUserPrompt(platform, topic, tone, interests);

  const message = await anthropic.messages.create({
    model: 'claude-haiku-4-5-20251001',
    max_tokens: maxTokens,
    system: systemPrompt,
    messages: [{ role: 'user', content: userPrompt }],
  });

  const rawText = message.content[0].text.trim();

  let result;
  try {
    const jsonMatch = rawText.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      result = {
        title: parsed.title || 'Üretilen İçerik',
        body: parsed.body || rawText,
        hashtags: Array.isArray(parsed.hashtags) ? parsed.hashtags : [],
      };
    } else {
      throw new Error('JSON bulunamadı');
    }
  } catch {
    result = {
      title: 'Üretilen İçerik',
      body: rawText,
      hashtags: [],
    };
  }

  // Aylık sayacı artır (Supabase RPC — race condition'a karşı atomik)
  await supabaseAdmin.rpc('increment_monthly_generation_count', { user_id: userId });

  return result;
}
