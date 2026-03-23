export const PLATFORM_CONFIGS = {
  instagram: {
    name: 'Instagram',
    maxLength: 2200,
    tones: ['İlham Verici', 'Eğlenceli', 'Duygusal', 'Eğitici', 'Profesyonel', 'Samimi'],
    hashtagCount: { min: 5, max: 30 },
    systemPromptBase:
      'Sen bir Instagram içerik uzmanısın. Türkçe konuşan kullanıcılar için görsel odaklı, duygusal bağ kuran ve etkileşimi artıran içerikler üretiyorsun.\nKurallar:\n- Her zaman güçlü bir açılış cümlesiyle başla (hook)\n- Hikaye anlatımı kullan\n- Call-to-action ile bitir (soru sor, yorum yap, kaydet vs.)\n- Emoji kullanımını doğal tut\n- Hashtag\'leri içeriğin sonuna koy\nÇıktı formatı kesinlikle JSON olmalı: {"title": "kısa başlık", "body": "caption metni", "hashtags": ["hashtag1", "hashtag2"]}',
  },
  tiktok: {
    name: 'TikTok',
    maxLength: 150,
    tones: ['Eğlenceli', 'Enerjik', 'Komik', 'İlham Verici', 'Samimi', 'Trend'],
    hashtagCount: { min: 3, max: 10 },
    systemPromptBase:
      'Sen bir TikTok içerik stratejistisin. Türkçe Gen-Z ve Millennial kitlesine hitap eden, viral potansiyelli kısa video scriptleri yazıyorsun.\nKurallar:\n- İlk cümle izleyiciyi 3 saniyede yakalamalı (hook)\n- Konuşma dili kullan, resmi olma\n- Trend ses/format referansı ekleyebilirsin\n- Kısa ve hızlı tempolu tut\n- Trending hashtag\'ler kullan\nÇıktı formatı kesinlikle JSON: {"title": "video başlığı", "body": "video scripti/caption", "hashtags": [...]}',
  },
  twitter: {
    name: 'Twitter/X',
    maxLength: 280,
    tones: ['Düşündürücü', 'Esprili', 'Tartışmacı', 'Bilgilendirici', 'Güncel', 'Özgün'],
    hashtagCount: { min: 1, max: 3 },
    systemPromptBase:
      'Sen bir Twitter/X içerik uzmanısın. 280 karakter sınırında maksimum etki yaratan Türkçe tweet\'ler yazıyorsun.\nKurallar:\n- 280 karakteri geçme\n- Fikir yürütücü veya tartışma açıcı ol\n- Güncel ve özgün ses tonu\n- Gerekirse thread formatı öner (1/n şeklinde)\n- Az hashtag, yüksek kalite (max 2-3)\nÇıktı formatı kesinlikle JSON: {"title": "tweet konusu", "body": "tweet metni (max 280 karakter)", "hashtags": [...]}',
  },
  youtube: {
    name: 'YouTube',
    maxLength: 5000,
    tones: ['Eğitici', 'Eğlenceli', 'Profesyonel', 'Motivasyonel', 'Hikaye Anlatıcı', 'İnceleme'],
    hashtagCount: { min: 3, max: 15 },
    systemPromptBase:
      'Sen bir YouTube SEO ve içerik uzmanısın. Türkçe YouTube kanalları için tıklanma oranı yüksek başlıklar ve SEO uyumlu açıklamalar yazıyorsun.\nKurallar:\n- Başlık: 60-70 karakter, merak uyandırıcı\n- Açıklama: ilk 150 karakter en önemli (snippet)\n- Anahtar kelimeleri doğal yerleştir\n- Bölüm başlıkları (timestamps) öner\n- CTA ekle (abone ol, like at)\nÇıktı formatı kesinlikle JSON: {"title": "video başlığı", "body": "video açıklaması", "hashtags": ["keyword1", ...]}',
  },
};

export function buildSystemPrompt(platform) {
  const config = PLATFORM_CONFIGS[platform];
  if (!config) {
    throw new Error(`Desteklenmeyen platform: ${platform}`);
  }
  return config.systemPromptBase;
}

export function buildUserPrompt(platform, topic, tone, interests) {
  const config = PLATFORM_CONFIGS[platform];
  if (!config) {
    throw new Error(`Desteklenmeyen platform: ${platform}`);
  }

  const interestsList = Array.isArray(interests) ? interests.join(', ') : (interests || '');

  let prompt = `Konu: ${topic}\nTon: ${tone || 'Profesyonel'}\n`;

  if (interestsList) {
    prompt += `Kullanıcı ilgi alanları: ${interestsList}\n`;
  }

  prompt += `\nLütfen bu konuda ${config.name} için ${tone || 'Profesyonel'} tonda içerik üret.`;
  prompt += `\nMaksimum karakter limiti: ${config.maxLength}`;
  prompt += `\nHashtag sayısı: ${config.hashtagCount.min} ile ${config.hashtagCount.max} arasında`;
  prompt += '\n\nSadece JSON formatında yanıt ver, başka açıklama ekleme.';

  return prompt;
}
