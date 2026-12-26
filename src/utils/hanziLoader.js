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

// ==================== SPEECH ENGINE (TIẾNG VIỆT & TIẾNG TRUNG) ====================
let cachedVoices = [];
let repeatTimer = null;

function refreshVoices() {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
  const list = window.speechSynthesis.getVoices();
  if (list && list.length > 0) {
    cachedVoices = list;
  }
  return cachedVoices;
}

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  refreshVoices();
  window.speechSynthesis.addEventListener?.('voiceschanged', refreshVoices);
}

export function getVietnameseVoices() {
  const voices = refreshVoices();
  return voices.filter((v) => v.lang && v.lang.toLowerCase().startsWith('vi'));
}

export function stopSpeaking() {
  if (repeatTimer) {
    clearTimeout(repeatTimer);
    repeatTimer = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
  }
}

/**
 * Làm sạch chuỗi nghĩa tiếng Việt để đọc tự nhiên (bỏ ký hiệu /, ngoặc, viết tắt đơn vị...)
 */
export function formatVietnameseForSpeech(rawText) {
  if (!rawText) return '';
  return String(rawText)
    .replace(/\(([^)]+)\)/g, ', $1')
    .replace(/\//g, ', ')
    .replace(/…|\.\.\./g, ', ')
    .replace(/\b(\d+)\s*g\b/gi, '$1 gam')
    .replace(/\s+/g, ' ')
    .replace(/^,\s*|\s*,\s*$/g, '')
    .trim();
}

function speakWithLang(text, lang, { rate = 1, voiceURI = '', repeat = 1, repeatDelayMs = 1100, onEnd } = {}) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window) || !text) {
    return false;
  }
  stopSpeaking();

  const voices = refreshVoices();
  let chosenVoice = null;

  if (voiceURI) {
    chosenVoice = voices.find((v) => v.voiceURI === voiceURI) || null;
  }

  if (!chosenVoice) {
    const langPrefix = lang.toLowerCase().slice(0, 2);
    if (langPrefix === 'vi') {
      chosenVoice =
        voices.find((v) => v.lang.toLowerCase().startsWith('vi') && /HoaiMy|NamMinh|Google|Natural|Linh/i.test(v.name)) ||
        voices.find((v) => v.lang.toLowerCase().startsWith('vi')) ||
        null;
    } else {
      chosenVoice =
        voices.find((v) => v.lang === 'zh-CN' && /Microsoft|Google|Ting|Xiaoxiao|Yating/i.test(v.name)) ||
        voices.find((v) => v.lang.toLowerCase().startsWith('zh')) ||
        null;
    }
  }

  const speakOnce = (remaining) => {
    try {
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = chosenVoice?.lang || lang;
      utter.rate = rate;
      if (chosenVoice) {
        utter.voice = chosenVoice;
      }
      utter.onend = () => {
        if (remaining > 1) {
          repeatTimer = setTimeout(() => {
            speakOnce(remaining - 1);
          }, repeatDelayMs);
        } else {
          onEnd?.();
        }
      };
      utter.onerror = () => {
        onEnd?.();
      };
      window.speechSynthesis.speak(utter);
    } catch {
      onEnd?.();
    }
  };

  speakOnce(Math.max(1, repeat));
  return true;
}

/**
 * Phát âm tiếng Việt (vi-VN) rõ ràng cho chế độ ôn tập ghi giấy
 */
export function speakVietnamese(text, options = {}) {
  const clean = formatVietnameseForSpeech(text);
  if (!clean) return false;
  return speakWithLang(clean, 'vi-VN', {
    rate: options.rate ?? 0.95,
    voiceURI: options.voiceURI || '',
    repeat: options.repeat ?? 1,
    repeatDelayMs: options.repeatDelayMs ?? 1100,
    onEnd: options.onEnd,
  });
}

/**
 * Phát âm tiếng Trung chuẩn (zh-CN) qua Web Speech API của trình duyệt
 */
export function speakChinese(text, rateOrOptions = 0.85) {
  if (!text) return false;
  const opts =
    typeof rateOrOptions === 'number'
      ? { rate: rateOrOptions }
      : { rate: 0.85, ...rateOrOptions };
  return speakWithLang(text, 'zh-CN', opts);
}
