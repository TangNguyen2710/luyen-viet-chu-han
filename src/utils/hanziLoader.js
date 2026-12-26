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

// ==================== SPEECH ENGINE (ONLINE AUDIO + BROWSER FALLBACK) ====================
let cachedVoices = [];
let repeatTimer = null;
let activeAudio = null;
let speakSessionId = 0;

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

export function getChineseVoices() {
  const voices = refreshVoices();
  return voices.filter((v) => v.lang && v.lang.toLowerCase().startsWith('zh'));
}

export function stopSpeaking() {
  speakSessionId += 1;
  if (repeatTimer) {
    clearTimeout(repeatTimer);
    repeatTimer = null;
  }
  if (activeAudio) {
    try {
      activeAudio.onended = null;
      activeAudio.onerror = null;
      activeAudio.pause();
      activeAudio.src = '';
    } catch {
      // ignore
    }
    activeAudio = null;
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

function buildOnlineTtsUrl(text, tl) {
  return `https://translate.googleapis.com/translate_tts?ie=UTF-8&client=gtx&tl=${encodeURIComponent(tl)}&q=${encodeURIComponent(text)}`;
}

/**
 * Phát giọng đọc trực tuyến qua HTMLAudioElement (hoạt động trên MỌI trình duyệt kể cả khi Windows không có gói giọng Việt/Trung).
 * Nếu lỗi mạng sẽ tự động fallback sang speechSynthesis của trình duyệt.
 */
function playOnlineTts(text, tl, { rate = 1, repeat = 1, repeatDelayMs = 1050, onEnd, fallbackLang } = {}) {
  if (typeof window === 'undefined' || !text) {
    onEnd?.();
    return false;
  }

  stopSpeaking();
  const session = speakSessionId;
  const url = buildOnlineTtsUrl(text, tl);

  const playOnce = (remaining) => {
    if (session !== speakSessionId) return;

    const audio = new Audio();
    audio.preload = 'auto';
    audio.src = url;
    audio.playbackRate = Math.max(0.6, Math.min(1.5, rate));
    activeAudio = audio;

    audio.onended = () => {
      if (session !== speakSessionId) return;
      if (remaining > 1) {
        repeatTimer = setTimeout(() => playOnce(remaining - 1), repeatDelayMs);
      } else {
        activeAudio = null;
        onEnd?.();
      }
    };

    audio.onerror = () => {
      if (session !== speakSessionId) return;
      activeAudio = null;
      // Fallback sang Web Speech API nếu không tải được audio online
      speakWithBrowserSynthesis(text, fallbackLang || tl, {
        rate,
        repeat: remaining,
        repeatDelayMs,
        onEnd,
        skipStop: true,
        session,
      });
    };

    const playPromise = audio.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        if (session !== speakSessionId) return;
        activeAudio = null;
        speakWithBrowserSynthesis(text, fallbackLang || tl, {
          rate,
          repeat: remaining,
          repeatDelayMs,
          onEnd,
          skipStop: true,
          session,
        });
      });
    }
  };

  playOnce(Math.max(1, repeat));
  return true;
}

function speakWithBrowserSynthesis(
  text,
  lang,
  { rate = 1, voiceURI = '', repeat = 1, repeatDelayMs = 1050, onEnd, skipStop = false, session: existingSession } = {}
) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window) || !text) {
    onEnd?.();
    return false;
  }

  if (!skipStop) {
    stopSpeaking();
  }
  const session = existingSession ?? speakSessionId;

  const voices = refreshVoices();
  let chosenVoice = null;

  if (voiceURI && voiceURI !== 'online') {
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
    if (session !== speakSessionId) return;
    try {
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = chosenVoice?.lang || lang;
      utter.rate = rate;
      if (chosenVoice) {
        utter.voice = chosenVoice;
      }
      utter.onend = () => {
        if (session !== speakSessionId) return;
        if (remaining > 1) {
          repeatTimer = setTimeout(() => speakOnce(remaining - 1), repeatDelayMs);
        } else {
          onEnd?.();
        }
      };
      utter.onerror = () => {
        if (session !== speakSessionId) return;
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
 * Phát âm tiếng Việt (vi-VN):
 * - Mặc định dùng giọng Online chuẩn tiếng Việt (chạy mượt trên mọi trình duyệt kể cả Windows không có gói giọng Việt).
 * - Nếu người dùng chọn cụ thể một giọng cài sẵn trên máy (voiceURI !== 'online' && voiceURI !== ''), dùng giọng máy đó.
 */
export function speakVietnamese(text, options = {}) {
  const clean = formatVietnameseForSpeech(text);
  if (!clean) {
    options.onEnd?.();
    return false;
  }

  const useBrowserVoice = options.voiceURI && options.voiceURI !== 'online';
  if (useBrowserVoice) {
    return speakWithBrowserSynthesis(clean, 'vi-VN', {
      rate: options.rate ?? 1,
      voiceURI: options.voiceURI,
      repeat: options.repeat ?? 1,
      repeatDelayMs: options.repeatDelayMs ?? 1050,
      onEnd: options.onEnd,
    });
  }

  return playOnlineTts(clean, 'vi', {
    rate: options.rate ?? 1,
    repeat: options.repeat ?? 1,
    repeatDelayMs: options.repeatDelayMs ?? 1050,
    onEnd: options.onEnd,
    fallbackLang: 'vi-VN',
  });
}

/**
 * Phát âm tiếng Trung chuẩn (zh-CN):
 * - Nếu máy có sẵn giọng Trung (zh-CN) thì đọc tức thì; nếu Windows không có giọng Trung thì tự dùng giọng Online zh-CN!
 */
export function speakChinese(text, rateOrOptions = 0.9) {
  if (!text) return false;
  const opts =
    typeof rateOrOptions === 'number'
      ? { rate: rateOrOptions }
      : { rate: 0.9, ...rateOrOptions };

  const nativeZhVoices = getChineseVoices();
  if (nativeZhVoices.length > 0) {
    return speakWithBrowserSynthesis(text, 'zh-CN', opts);
  }
  return playOnlineTts(text, 'zh-CN', {
    ...opts,
    fallbackLang: 'zh-CN',
  });
}
