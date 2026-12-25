/**
 * Bộ tải dữ liệu nét chữ (Hanzi Writer Data):
 * - Ở môi trường local dev/offline: ưu tiên tải từ /hanzi-data/<char>.json và fallback jsDelivr CDN.
 * - Khi deploy online (VITE_USE_CDN=true): tải trực tiếp từ jsDelivr CDN để gọn nhẹ và không báo lỗi 404.
 */
const memoryCache = new Map();
const USE_CDN_ONLY = import.meta.env.VITE_USE_CDN === 'true';

export async function loadCharData(char) {
  if (!char) throw new Error('Thiếu ký tự');
  if (memoryCache.has(char)) {
    return memoryCache.get(char);
  }

  const encoded = encodeURIComponent(char);
  const baseUrl = (import.meta.env.BASE_URL || '/').replace(/\/$/, '');
  const localUrl = `${baseUrl}/hanzi-data/${encoded}.json`;
  const cdnUrl = `https://cdn.jsdelivr.net/npm/hanzi-writer-data@2.0/${encoded}.json`;

  let data = null;

  if (!USE_CDN_ONLY) {
    try {
      const res = await fetch(localUrl);
      if (res.ok) {
        data = await res.json();
      }
    } catch {
      // Fallback to CDN below
    }
  }

  if (!data) {
    const res = await fetch(cdnUrl);
    if (!res.ok) {
      throw new Error(`Không tìm thấy dữ liệu nét cho chữ "${char}"`);
    }
    data = await res.json();
  }

  memoryCache.set(char, data);
  return data;
}

/**
 * Phát âm tiếng Trung chuẩn (zh-CN) qua Web Speech API của trình duyệt
 */
export function speakChinese(text, rate = 0.85) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window) || !text) {
    return false;
  }
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'zh-CN';
    utter.rate = rate;

    const voices = window.speechSynthesis.getVoices();
    const zhVoice =
      voices.find((v) => v.lang === 'zh-CN' && /Microsoft|Google|Ting|Xiaoxiao|Yating/i.test(v.name)) ||
      voices.find((v) => v.lang.toLowerCase().startsWith('zh'));
    if (zhVoice) {
      utter.voice = zhVoice;
    }

    window.speechSynthesis.speak(utter);
    return true;
  } catch {
    return false;
  }
}
