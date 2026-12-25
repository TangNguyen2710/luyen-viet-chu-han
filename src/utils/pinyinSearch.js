import { pinyin } from 'pinyin-pro';
import { CHAR_INFO_MAP } from '../data/vocabulary.js';
import { RADICALS } from '../data/radicals.js';

/**
 * Kho ~600+ chữ Hán phổ biến nhất (HSK 1-3 + thông dụng) để hỗ trợ gõ Pinyin tìm chữ ngay cả khi chưa lưu vào kho từ.
 */
const COMMON_HANZI_STR =
  '的一是在不了有和人这中大为上个国我以要他时来用们生到作地于出就分对成会可主发年动同工也能下过子说产种面而方后多定行学法所民得经十三之进着等部度家电力里如水化高自二理起小物现实加量都两体制机当使点从业本去把性好应开它合还因由其些然前外天政四日那社义事平形相全表间样与关各重新线内数正心反你明看原又么利比或但质气第向道命此变条只没结解问意建月公无系军很情者最立代想已通并提直题党程展五果料象员革位入常文总次品式活设及管特件长求老头基资边流路级少图山统接知较将组见计别她手角期根论运农指几九区强放决西被干做必战先回则任取据处队南给色光门即保治北造百规热领七海口东导器压志世金增争济阶油思术极交受联什认六共权收证改清己美再采转更单风切打白教速花带安场身车例真务具万每目至达走积示议声报斗完类八离华名确才科张信马节话米整空元况今集温传土许步群广石记需段研界拉林律叫且究观越织装影算低持音众书布复容儿须际商非验连断深难近矿千周委素技备半办青省列习响约支般史感劳便团往酸历市克何除消构府称太准精值号率族维划选标写存候毛亲快效斯院查江型眼王按格养易置派层片始却专状育厂京识适属圆包火住调满县局照参红细引听该铁价严龙飞福永爱笑哭吃喝茶咖啡饭菜酒肉鱼鸡牛羊狗猫鸟树草雪雨云雷电风晴冷暖春夏秋冬早晚午夜昨明星期岁爸妈哥姐弟妹爷奶友朋师校班课笔纸画歌画舞球跑跳游游泳买买卖贵便宜钱块元左右前后上下里外东西南北远近高矮胖瘦长短大小多少快慢新旧好坏真假对错难易忙累饿饱渴困疼病医护警司厨银邮馆店街路桥车船飞机票护照行旅乐高兴喜欢快乐幸福健康平安梦想希望努力加油谢谢客气请问再见欢迎抱歉麻烦认识介绍帮助关心担心害怕生气难过哭泣微笑安静热闹漂亮美丽可爱聪明勇敢诚实善良礼貌热情认真仔细随便当然可能应该必须愿意打算决定准备开始结束完成继续改变提高进步成功失败经验机会问题答案原因结果方法办法习惯环境文化历史科学艺术音乐电影电视手机电脑网络软件游戏运动锻炼休息睡觉起床洗刷穿戴整理打扫做饭购物聊天散步拍照旅行风景世界地球太阳月亮星星天空海洋河流湖泊森林草原沙漠城市乡村房子房间客厅卧室厨房卫生间窗户门桌椅床灯钟镜伞包鞋帽衣裤裙袜眼镜钥匙钱包卡书本词典报纸杂志信封邮票礼物生日节日春节中秋端午国庆圣诞';

/**
 * Chuẩn hóa chuỗi tiếng Việt / Pinyin: bỏ dấu thanh, chuyển đ -> d, ü -> u, lowercase.
 */
export function stripAccents(str) {
  if (!str) return '';
  return String(str)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[đĐ]/g, 'd')
    .replace(/[üǖǘǚǜ]/gi, 'u')
    .toLowerCase();
}

/**
 * Chuẩn hóa chuỗi để so sánh Pinyin linh hoạt:
 * - Bỏ dấu thanh
 * - Hỗ trợ nhập "v" thay cho "ü" (VD: nv -> nu, lv -> lu)
 * - Tạo cả dạng có khoảng trắng và dạng viết liền không dấu cách
 */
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

/**
 * Sinh chuỗi pinyin có số thanh (VD: "ni3 hao3") từ chữ Hán để khớp khi người dùng gõ kèm số thanh.
 */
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

/**
 * Kiểm tra xem từ khóa tìm kiếm `query` có khớp với bất kỳ trường nào không:
 * Hỗ trợ: chữ Hán, Pinyin có dấu, Pinyin không dấu, Pinyin viết liền, Pinyin có số thanh, và tiếng Việt có/không dấu.
 */
export function matchesSearchQuery(query, { word = '', pinyinText = '', meaning = '', hanViet = '', extra = '' }) {
  const rawQ = (query || '').trim();
  if (!rawQ) return true;

  const qLower = rawQ.toLowerCase();
  const qNorm = normalizeForPinyin(rawQ);
  const qHasToneDigit = /[1-5]/.test(qNorm.base);

  // 1. Khớp trực tiếp chữ Hán hoặc text gốc
  const rawHay = `${word} ${pinyinText} ${meaning} ${hanViet} ${extra}`.toLowerCase();
  if (rawHay.includes(qLower)) return true;

  // 2. Khớp tiếng Việt / Hán Việt không dấu
  const viHay = stripAccents(`${meaning} ${hanViet} ${extra}`);
  if (qNorm.noDigits && viHay.includes(qNorm.noDigits)) return true;

  // 3. Khớp Pinyin không dấu (cả có cách lẫn viết liền)
  const pySource = pinyinText || (word ? safePinyin(word) : '');
  const pyNorm = normalizeForPinyin(pySource);
  if (qNorm.compactNoDigits) {
    if (pyNorm.base.includes(qNorm.noDigits) || pyNorm.compact.includes(qNorm.compactNoDigits)) {
      // Nếu người dùng cố tình gõ số thanh (VD: "ni3"), kiểm tra thêm khớp số thanh
      if (qHasToneDigit && word) {
        const toneNumPy = getToneNumberPinyin(word);
        const toneNumCompact = toneNumPy.replace(/\s+/g, '');
        if (toneNumPy.includes(qNorm.base) || toneNumCompact.includes(qNorm.compact)) {
          return true;
        }
        return false;
      }
      return true;
    }
  }

  // 4. Khớp trực tiếp theo số thanh (VD: "ni3hao3", "hao3")
  if (qHasToneDigit && word) {
    const toneNumPy = getToneNumberPinyin(word);
    const toneNumCompact = toneNumPy.replace(/\s+/g, '');
    if (toneNumPy.includes(qNorm.base) || toneNumCompact.includes(qNorm.compact)) {
      return true;
    }
  }

  return false;
}

function safePinyin(str) {
  try {
    return pinyin(str, { toneType: 'symbol' });
  } catch {
    return '';
  }
}

/**
 * Bảng chỉ mục Pinyin -> Chữ Hán (khởi tạo 1 lần khi dùng lần đầu)
 */
let cachedCharIndex = null;

function getCharIndex() {
  if (cachedCharIndex) return cachedCharIndex;

  const seen = new Set();
  const chars = [];

  // Ưu tiên các chữ đã có giải thích bộ thủ chi tiết trong CHAR_INFO_MAP
  for (const ch of Object.keys(CHAR_INFO_MAP)) {
    if (!seen.has(ch)) {
      seen.add(ch);
      chars.push(ch);
    }
  }
  // Tiếp theo là 600+ chữ Hán phổ biến
  for (const ch of COMMON_HANZI_STR) {
    if (/[\u4e00-\u9fff]/.test(ch) && !seen.has(ch)) {
      seen.add(ch);
      chars.push(ch);
    }
  }
  // Thêm các chữ bộ thủ chính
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
      plain, // vd: "hao", "ni", "nu"
      pyNum, // vd: "hao3", "ni3", "nu3"
      hanViet: info?.hanViet || '',
      meaning: info?.meaning || '',
    };
  });

  return cachedCharIndex;
}

/**
 * Tìm gợi ý chữ Hán đơn theo Pinyin không dấu / có số thanh (VD: "ai" -> 爱, "hao" -> 好, "ni3" -> 你)
 */
export function searchCharsByPinyin(query, limit = 16) {
  const raw = (query || '').trim();
  if (!raw || /[\u4e00-\u9fff]/.test(raw)) return [];

  const qNorm = normalizeForPinyin(raw);
  const qCompact = qNorm.compact;
  const qNoDigit = qNorm.compactNoDigits;
  if (!qNoDigit || qNoDigit.length > 8) return [];

  const hasDigit = /[1-5]/.test(qCompact);
  const index = getCharIndex();

  const exactMatches = [];
  const prefixMatches = [];

  for (const entry of index) {
    if (hasDigit) {
      if (entry.pyNum === qCompact) {
        exactMatches.push(entry);
      }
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
