import { pinyin } from 'pinyin-pro';
import { CHAR_INFO_MAP, extractHanziChars } from '../data/vocabulary.js';
import { RADICALS } from '../data/radicals.js';

const COMMON_HANZI_STR =
  '的一是在不了有和人这中大为上个国我以要他时来用们生到作地于出就分对成会可主发年动同工也能下过子说产种面而方后多定行学法所民得经十三之进着等部度家电力里如水化高自二理起小物现实加量都两体制机当使点从业本去把性好应开它合还因由其些然前外天政四日那社义事平形相全表间样与关各重新线内数正心反你明看原又么利比或但质气第向道命此变条只没结解问意建月公无系军很情者最立代想已通并提直题党程展五果料象员革位入常文总次品式活设及管特件长求老头基资边流路级少图山统接知较将组见计别她手角期根论运农指几九区强放决西被干做必战先回则任取据处队南给色光门即保治北造百规热领七海口东导器压志世金增争济阶油思术极交受联什认六共权收证改清己美再采转更单风切打白教速花带安场身车例真务具万每目至达走积示议声报斗完类八离华名确才科张信马节话米整空元况今集温传土许步群广石记需段研界拉林律叫且究观越织装影算低持音众书布复容儿须际商非验连断深难近矿千周委素技备半办青省列习响约支般史感劳便团往酸历市克何除消构府称太准精值号率族维划选标写存候毛亲快效斯院查江型眼王按格养易置派层片始却专状育厂京识适属圆包火住调满县局照参红细引听该铁价严龙飞福永爱笑哭吃喝茶咖啡饭菜酒肉鱼鸡牛羊狗猫鸟树草雪雨云雷电风晴冷暖春夏秋冬早晚午夜昨明星期岁爸妈哥姐弟妹爷奶友朋师校班课笔纸画歌画舞球跑跳游游泳买买卖贵便宜钱块元左右前后上下里外东西南北远近高矮胖瘦长短大小多少快慢新旧好坏真假对错难易忙累饿饱渴困疼病医护警司厨银邮馆店街路桥车船飞机票护照行旅乐高兴喜欢快乐幸福健康平安梦想希望努力加油谢谢客气请问再见欢迎抱歉麻烦认识介绍帮助关心担心害怕生气难过哭泣微笑安静热闹漂亮美丽可爱聪明勇敢诚实善良礼貌热情认真仔细随便当然可能应该必须愿意打算决定准备开始结束完成继续改变提高进步成功失败经验机会问题答案原因结果方法办法习惯环境文化历史科学艺术音乐电影电视手机电脑网络软件游戏运动锻炼休息睡觉起床洗刷穿戴整理打扫做饭购物聊天散步拍照旅行风景世界地球太阳月亮星星天空海洋河流湖泊森林草原沙漠城市乡村房子房间客厅卧室厨房卫生间窗户门桌椅床灯钟镜伞包鞋帽衣裤裙袜眼镜钥匙钱包卡书本词典报纸杂志信封邮票礼物生日节日春节中秋端午国庆圣诞感冒发烧咳嗽药';

export function stripAccents(str) {
  if (!str) return '';
  return String(str)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[đĐ]/g, 'd')
    .replace(/[üǖǘǚǜ]/gi, 'u')
    .toLowerCase();
}

export function normalizeForPinyin(str) {
  const base = stripAccents(str)
    .replace(/([lnjqxy])v/g, '$1u')
    .replace(/[^a-z0-9\u4e00-\u9fff\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const compact = base.replace(/\s+/g, '');
  const noDigits = base.replace(/[1-5]/g, '').replace(/\s+/g, ' ').trim();
  const compactNoDigits = noDigits.replace(/\s+/g, '');
  return { base, compact, noDigits, compactNoDigits };
}

export function getToneNumberPinyin(hanziStr) {
  if (!hanziStr) return '';
  try {
    return pinyin(hanziStr, { toneType: 'num' })
      .toLowerCase()
      .replace(/ü/g, 'u');
  } catch {
    return '';
  }
}

function safePinyin(str) {
  try {
    return pinyin(str, { toneType: 'symbol' });
  } catch {
    return '';
  }
}

/**
 * Chấm điểm mức độ khớp của 1 mục từ với từ khóa `query` (0 = không khớp, điểm càng cao càng ưu tiên).
 * Hỗ trợ:
 * - Chữ Hán trực tiếp
 * - Pinyin có dấu / không dấu / viết liền / có số thanh (VD: ganmao, gan mao, gan3 mao4)
 * - Tiếng Việt có dấu / không dấu
 * - Tìm nhiều từ khóa kết hợp không phụ thuộc thứ tự (VD: "bị cảm", "cảm lạnh", "uống trà")
 */
export function scoreSearchMatch(query, { word = '', pinyinText = '', meaning = '', hanViet = '', extra = '' }) {
  const rawQ = (query || '').trim();
  if (!rawQ) return 1;

  const qLower = rawQ.toLowerCase();
  const qNorm = normalizeForPinyin(rawQ);
  const qHasToneDigit = /[1-5]/.test(qNorm.base);

  // 1. Khớp chính xác chữ Hán
  if (word === rawQ) return 120;
  if (word.includes(rawQ)) return 105;

  // 2. Khớp chính xác một nghĩa tiếng Việt (tách theo dấu phẩy / chấm phẩy)
  const meaningSegments = meaning
    .toLowerCase()
    .split(/[,;/]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  const meaningSegmentsStripped = meaningSegments.map((s) => stripAccents(s).replace(/\s+/g, ' ').trim());

  if (meaningSegments.includes(qLower)) return 110;
  if (qNorm.noDigits && meaningSegmentsStripped.includes(qNorm.noDigits)) return 102;

  // 3. Khớp Pinyin (có dấu, không dấu, viết liền, số thanh)
  const pySource = pinyinText || (word ? safePinyin(word) : '');
  const pyNorm = normalizeForPinyin(pySource);

  if (qNorm.compactNoDigits) {
    const exactPyMatch =
      pyNorm.noDigits === qNorm.noDigits || pyNorm.compactNoDigits === qNorm.compactNoDigits;
    const subPyMatch =
      pyNorm.noDigits.includes(qNorm.noDigits) || pyNorm.compactNoDigits.includes(qNorm.compactNoDigits);

    if (exactPyMatch || subPyMatch) {
      if (qHasToneDigit && word) {
        const toneNumPy = getToneNumberPinyin(word);
        const toneNumCompact = toneNumPy.replace(/\s+/g, '');
        if (toneNumPy === qNorm.base || toneNumCompact === qNorm.compact) return 108;
        if (toneNumPy.includes(qNorm.base) || toneNumCompact.includes(qNorm.compact)) return 88;
      } else {
        return exactPyMatch ? 100 : 84;
      }
    }
  }

  if (qHasToneDigit && word) {
    const toneNumPy = getToneNumberPinyin(word);
    const toneNumCompact = toneNumPy.replace(/\s+/g, '');
    if (toneNumPy.includes(qNorm.base) || toneNumCompact.includes(qNorm.compact)) return 86;
  }

  // 4. Khớp cụm tiếng Việt / Hán Việt (có dấu hoặc không dấu)
  const rawHay = `${meaning} ${hanViet} ${extra}`.toLowerCase();
  if (rawHay.includes(qLower)) return 92;

  const viHay = stripAccents(`${meaning} ${hanViet} ${extra}`).replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
  if (qNorm.noDigits && viHay.includes(qNorm.noDigits)) return 85;

  // 5. Khớp nhiều từ khóa rời (tất cả từ khóa cùng nằm trong nghĩa tiếng Việt HOẶC cùng nằm trong Pinyin)
  const qTokens = qNorm.noDigits.split(' ').filter((t) => t.length >= 2);
  if (qTokens.length >= 2) {
    const meaningOnlyWords = stripAccents(`${meaning} ${hanViet}`)
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter(Boolean);
    const allInVi = qTokens.every((tok) =>
      meaningOnlyWords.some((w) => w === tok || (tok.length >= 4 && w.startsWith(tok)))
    );
    if (allInVi) return 74;

    const pyWords = pyNorm.noDigits.split(/\s+/).filter(Boolean);
    const allInPy = qTokens.every((tok) => pyWords.some((w) => w === tok));
    if (allInPy) return 72;
  }

  return 0;
}

export function matchesSearchQuery(query, fields) {
  return scoreSearchMatch(query, fields) > 0;
}

// ==================== CHỈ MỤC CHỮ ĐƠN THEO PINYIN ====================
let cachedCharIndex = null;

function getCharIndex() {
  if (cachedCharIndex) return cachedCharIndex;

  const seen = new Set();
  const chars = [];

  for (const ch of Object.keys(CHAR_INFO_MAP)) {
    if (!seen.has(ch)) {
      seen.add(ch);
      chars.push(ch);
    }
  }
  for (const ch of COMMON_HANZI_STR) {
    if (/[\u4e00-\u9fff]/.test(ch) && !seen.has(ch)) {
      seen.add(ch);
      chars.push(ch);
    }
  }
  for (const r of RADICALS) {
    if (/[\u4e00-\u9fff]/.test(r.char) && !seen.has(r.char)) {
      seen.add(r.char);
      chars.push(r.char);
    }
  }

  cachedCharIndex = chars.map((ch) => {
    let pySym = '';
    let pyNum = '';
    try {
      pySym = pinyin(ch, { toneType: 'symbol' });
      pyNum = pinyin(ch, { toneType: 'num' }).toLowerCase().replace(/ü/g, 'u');
    } catch {
      pySym = '';
      pyNum = '';
    }
    const plain = stripAccents(pySym).replace(/\s+/g, '');
    const info = CHAR_INFO_MAP[ch] || null;
    return {
      char: ch,
      pinyin: pySym,
      plain,
      pyNum,
      hanViet: info?.hanViet || '',
      meaning: info?.meaning || '',
    };
  });

  return cachedCharIndex;
}

export function searchCharsByPinyin(query, limit = 14) {
  const raw = (query || '').trim();
  if (!raw || /[\u4e00-\u9fff]/.test(raw)) return [];

  const qNorm = normalizeForPinyin(raw);
  const qCompact = qNorm.compact;
  const qNoDigit = qNorm.compactNoDigits;
  if (!qNoDigit || qNoDigit.length > 7) return [];

  const hasDigit = /[1-5]/.test(qCompact);
  const index = getCharIndex();

  const exactMatches = [];
  const prefixMatches = [];

  for (const entry of index) {
    if (hasDigit) {
      if (entry.pyNum === qCompact) exactMatches.push(entry);
    } else {
      if (entry.plain === qNoDigit) {
        exactMatches.push(entry);
      } else if (qNoDigit.length >= 2 && entry.plain.startsWith(qNoDigit)) {
        prefixMatches.push(entry);
      }
    }
    if (exactMatches.length >= limit) break;
  }

  return [...exactMatches, ...prefixMatches].slice(0, limit);
}

// ==================== GHÉP NHIỀU TỪ GỘP LẠI (PHRASE COMPOSER) ====================
/**
 * Khi người dùng nhập một cụm nhiều từ tiếng Việt (VD: "tôi bị cảm", "hôm nay tôi nghỉ ngơi")
 * hoặc nhiều âm Pinyin gộp lại (VD: "wo gan mao", "woganmao", "wo ai ni", "woaini"),
 * hàm này tự động tách & ghép từ các mục trong kho từ để tạo thành cụm chữ Hán hoàn chỉnh!
 */
export function composeMultiWordPhrase(query, vocabList = []) {
  const raw = (query || '').trim();
  if (!raw || /[\u4e00-\u9fff]/.test(raw) || !vocabList.length) return null;

  // Xây bảng tra nhanh theo nghĩa tiếng Việt chính xác & theo Pinyin compact
  const viMap = new Map(); // normalized vi phrase -> vocab item
  const pyMap = new Map(); // compact pinyin -> vocab item

  for (const item of vocabList) {
    const pyCompact = normalizeForPinyin(item.pinyin || '').compactNoDigits;
    if (pyCompact && !pyMap.has(pyCompact)) {
      pyMap.set(pyCompact, item);
    }

    const segs = (item.meaning || '')
      .split(/[,;/]+/)
      .map((s) => s.replace(/\([^)]*\)/g, '').trim())
      .filter(Boolean);

    for (const seg of segs) {
      const keyExact = seg.toLowerCase().replace(/\s+/g, ' ');
      const keyPlain = stripAccents(seg).replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
      if (keyExact && !viMap.has(keyExact)) viMap.set(keyExact, item);
      if (keyPlain && !viMap.has(keyPlain)) viMap.set(keyPlain, item);
    }
  }

  // 1. Thử tách theo cụm từ tiếng Việt (nếu có ít nhất 2 từ)
  const rawLowerWords = raw.toLowerCase().replace(/[,?!.]/g, ' ').trim().split(/\s+/).filter(Boolean);
  const plainWords = stripAccents(raw).replace(/[^a-z0-9\s]/g, ' ').trim().split(/\s+/).filter(Boolean);

  if (rawLowerWords.length >= 2) {
    const viParts = segmentTokensGreedy(rawLowerWords, plainWords, viMap);
    if (viParts && viParts.length >= 2) {
      const combinedWord = viParts.map((p) => p.word).join('');
      return {
        type: 'composed-vi',
        word: combinedWord,
        pinyin: safePinyin(combinedWord),
        meaning: viParts.map((p) => p.matchedLabel).join(' + '),
        parts: viParts,
      };
    }
  }

  // 2. Thử tách theo chuỗi Pinyin nhiều âm tiết (có cách: "wo gan mao", hoặc viết liền: "woganmao", "woaini")
  const qNorm = normalizeForPinyin(raw);
  if (qNorm.compactNoDigits.length >= 4) {
    // Bổ sung chữ đơn phổ biến vào pyMap để không bị khuyết âm tiết cơ bản
    for (const chEntry of getCharIndex()) {
      if (chEntry.plain && !pyMap.has(chEntry.plain)) {
        pyMap.set(chEntry.plain, {
          word: chEntry.char,
          pinyin: chEntry.pinyin,
          meaning: chEntry.meaning || chEntry.pinyin,
        });
      }
    }

    const pyTokens = qNorm.noDigits.includes(' ')
      ? qNorm.noDigits.split(' ').filter(Boolean)
      : null;

    let pyParts = null;
    if (pyTokens && pyTokens.length >= 2) {
      pyParts = segmentTokensGreedy(pyTokens, pyTokens, pyMap);
    }
    if (!pyParts) {
      pyParts = segmentCompactPinyin(qNorm.compactNoDigits, pyMap);
    }

    if (pyParts && pyParts.length >= 2) {
      const combinedWord = pyParts.map((p) => p.word).join('');
      return {
        type: 'composed-pinyin',
        word: combinedWord,
        pinyin: safePinyin(combinedWord),
        meaning: pyParts.map((p) => (p.meaning || '').split(/[,;]/)[0]).filter(Boolean).join(' · '),
        parts: pyParts,
      };
    }
  }

  return null;
}

function segmentTokensGreedy(exactTokens, plainTokens, dictMap) {
  const n = plainTokens.length;
  if (n > 16) return null;
  // Quy hoạch động để luôn phủ hết cả cụm (VD: "uống" + "trà sữa" -> 喝奶茶 thay vì kẹt ở "uống trà")
  const dp = new Array(n + 1).fill(null);
  dp[0] = [];

  for (let i = 0; i < n; i++) {
    if (!dp[i]) continue;
    for (let len = Math.min(4, n - i); len >= 1; len--) {
      const phraseExact = exactTokens.slice(i, i + len).join(' ');
      const phrasePlain = plainTokens.slice(i, i + len).join(' ');
      const hit = dictMap.get(phraseExact) || dictMap.get(phrasePlain);
      if (hit) {
        const candidate = [...dp[i], { ...hit, matchedLabel: phraseExact }];
        if (!dp[i + len] || candidate.length < dp[i + len].length) {
          dp[i + len] = candidate;
        }
      }
    }
  }

  return dp[n];
}

function segmentCompactPinyin(compactStr, pyMap) {
  const n = compactStr.length;
  if (n > 28) return null;
  // Quy hoạch động tìm cách tách ít mảnh nhất (ưu tiên từ ghép 2-3 chữ như "ganmao" hơn chữ lẻ)
  const dp = new Array(n + 1).fill(null);
  dp[0] = [];

  for (let i = 0; i < n; i++) {
    if (!dp[i]) continue;
    for (let len = Math.min(12, n - i); len >= 1; len--) {
      const sub = compactStr.slice(i, i + len);
      const hit = pyMap.get(sub);
      if (hit) {
        const candidate = [...dp[i], { ...hit, matchedLabel: sub }];
        if (!dp[i + len] || candidate.length < dp[i + len].length) {
          dp[i + len] = candidate;
        }
      }
    }
  }

  return dp[n];
}

// ==================== TRA TỪ ĐIỂN VIỆT → TRUNG TRỰC TUYẾN ====================
const onlineLookupCache = new Map();

/**
 * Dịch bất kỳ từ hoặc câu nhiều từ tiếng Việt sang chữ Hán + Pinyin trực tuyến.
 * Hỗ trợ tra cả những từ/câu chưa có trong kho từ cục bộ!
 */
export async function lookupOnlineViToZh(query, signal) {
  const raw = (query || '').trim();
  if (!raw || raw.length < 2 || /[\u4e00-\u9fff]/.test(raw)) {
    return null;
  }
  const cacheKey = raw.toLowerCase();
  if (onlineLookupCache.has(cacheKey)) {
    return onlineLookupCache.get(cacheKey);
  }

  const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=vi&tl=zh-CN&dt=t&dt=bd&q=${encodeURIComponent(raw)}`;
  const res = await fetch(url, { signal });
  if (!res.ok) return null;
  const data = await res.json();

  const translatedRaw = Array.isArray(data?.[0])
    ? data[0].map((seg) => seg?.[0] || '').join('')
    : '';
  const hanzi = extractHanziChars(translatedRaw).join('');
  if (!hanzi) return null;

  // Thu thập thêm các từ đồng nghĩa từ bảng từ điển (data[1]) nếu có
  const alternatives = [];
  if (Array.isArray(data?.[1])) {
    for (const posBlock of data[1]) {
      const terms = posBlock?.[1];
      if (Array.isArray(terms)) {
        for (const t of terms) {
          const cleanT = extractHanziChars(String(t)).join('');
          if (cleanT && cleanT !== hanzi && !alternatives.some((a) => a.word === cleanT)) {
            alternatives.push({
              word: cleanT,
              pinyin: safePinyin(cleanT),
            });
          }
          if (alternatives.length >= 5) break;
        }
      }
    }
  }

  const result = {
    query: raw,
    word: hanzi,
    pinyin: safePinyin(hanzi),
    alternatives,
  };
  onlineLookupCache.set(cacheKey, result);
  return result;
}
