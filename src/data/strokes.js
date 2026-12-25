export const BASIC_STROKES = [
  {
    id: 'heng',
    nameVi: 'Nét Ngang',
    nameZh: '横',
    pinyin: 'héng',
    symbol: '一',
    category: 'Cơ bản',
    direction: 'Từ trái sang phải, hơi chếch nhẹ lên trên',
    tip: 'Nhấn bút nhẹ ở đầu nét, kéo đều tay sang phải, hơi dừng và thu bút ở cuối nét.',
    examples: ['一', '二', '三', '十', '大', '天'],
    svgPath: 'M 14 54 Q 50 51 86 48',
    startPoint: [14, 54],
    endPoint: [86, 48],
  },
  {
    id: 'shu',
    nameVi: 'Nét Sổ',
    nameZh: '竖',
    pinyin: 'shù',
    symbol: '丨',
    category: 'Cơ bản',
    direction: 'Thẳng đứng từ trên xuống dưới',
    tip: 'Giữ nét thật thẳng làm trục cân bằng cho chữ. Có 2 dạng: sổ kim (nhọn đuôi) và sổ sương (dừng bút tròn).',
    examples: ['十', '中', '木', '山', '川', '工'],
    svgPath: 'M 50 14 L 50 86',
    startPoint: [50, 14],
    endPoint: [50, 86],
  },
  {
    id: 'pie',
    nameVi: 'Nét Phẩy',
    nameZh: '撇',
    pinyin: 'piě',
    symbol: '丿',
    category: 'Cơ bản',
    direction: 'Cong nhẹ từ trên phải xuống dưới trái',
    tip: 'Đặt bút chắc ở phía trên bên phải, vuốt cong mềm mại sang trái và nhấc bút dần cho đuôi thanh mảnh.',
    examples: ['人', '大', '木', '月', '千', '生'],
    svgPath: 'M 72 16 Q 64 58 24 86',
    startPoint: [72, 16],
    endPoint: [24, 86],
  },
  {
    id: 'na',
    nameVi: 'Nét Mác',
    nameZh: '捺',
    pinyin: 'nà',
    symbol: '㇏',
    category: 'Cơ bản',
    direction: 'Từ trên trái kéo chếch xuống dưới phải',
    tip: 'Khởi bút nhẹ, đi xuống tăng dần lực tay để tạo bụng nét đầy đặn, dừng nhẹ rồi vuốt chân nét sang phải.',
    examples: ['人', '大', '木', '天', '文', '走'],
    svgPath: 'M 22 20 Q 48 64 84 82',
    startPoint: [22, 20],
    endPoint: [84, 82],
  },
  {
    id: 'dian',
    nameVi: 'Nét Chấm',
    nameZh: '点',
    pinyin: 'diǎn',
    symbol: '丶',
    category: 'Cơ bản',
    direction: 'Nét ngắn ấn từ trên xuống dưới (thường chếch phải)',
    tip: 'Nhẹ ở đầu, ấn đậm ở bụng nét như giọt nước. Nét chấm giúp chữ có thần thái sống động.',
    examples: ['六', '主', '太', '心', '火', '汉'],
    svgPath: 'M 40 30 Q 52 46 60 66',
    startPoint: [40, 30],
    endPoint: [60, 66],
  },
  {
    id: 'ti',
    nameVi: 'Nét Hất',
    nameZh: '提',
    pinyin: 'tí',
    symbol: '㇀',
    category: 'Cơ bản',
    direction: 'Hất dứt khoát từ dưới trái lên trên phải',
    tip: 'Ấn bút mạnh ở điểm bắt đầu bên dưới trái, rồi hất nhanh và nhọn dần lên phía trên phải.',
    examples: ['打', '我', '江', '河', '好', '习'],
    svgPath: 'M 20 74 Q 48 58 82 32',
    startPoint: [20, 74],
    endPoint: [82, 32],
  },
  {
    id: 'hengzhe',
    nameVi: 'Nét Ngang Gập',
    nameZh: '横折',
    pinyin: 'héng zhé',
    symbol: '┐',
    category: 'Biến thể',
    direction: 'Đi ngang sang phải rồi dừng bút bẻ gập xuống dưới',
    tip: 'Viết liền 1 nét không nhấc bút! Tại góc gập hơi nhấn bút để tạo góc vuông sắc nét.',
    examples: ['口', '日', '田', '国', '目', '中'],
    svgPath: 'M 20 26 L 76 26 L 76 80',
    startPoint: [20, 26],
    endPoint: [76, 80],
  },
  {
    id: 'shugou',
    nameVi: 'Nét Sổ Móc',
    nameZh: '竖钩',
    pinyin: 'shù gōu',
    symbol: '亅',
    category: 'Biến thể',
    direction: 'Kéo thẳng từ trên xuống rồi móc nhọn lên bên trái',
    tip: 'Giữ thân sổ thẳng đứng, đến cuối dừng nhẹ rồi hất móc gọn hướng lên trên bên trái.',
    examples: ['小', '水', '手', '可', '东', '来'],
    svgPath: 'M 58 14 L 58 82 L 38 68',
    startPoint: [58, 14],
    endPoint: [38, 68],
  },
  {
    id: 'henggou',
    nameVi: 'Nét Ngang Móc',
    nameZh: '横钩',
    pinyin: 'héng gōu',
    symbol: '乛',
    category: 'Biến thể',
    direction: 'Đi ngang sang phải rồi móc nhanh xuống dưới trái',
    tip: 'Thường xuất hiện ở bộ Miên (宀) và bộ Mịch (冖). Góc móc dứt khoát, không kéo quá dài.',
    examples: ['字', '学', '家', '写', '买', '你'],
    svgPath: 'M 16 34 L 82 34 L 68 54',
    startPoint: [16, 34],
    endPoint: [68, 54],
  },
  {
    id: 'hengzhegou',
    nameVi: 'Ngang Gập Móc',
    nameZh: '横折钩',
    pinyin: 'héng zhé gōu',
    symbol: '𠃌',
    category: 'Biến thể',
    direction: 'Ngang sang phải → gập xuống → móc sang trái',
    tip: 'Rất hay gặp trong chữ 月, 明, 朋, 同, 习. Cân đối chiều rộng nét ngang và độ cao phần sổ.',
    examples: ['月', '明', '朋', '同', '习', '用'],
    svgPath: 'M 22 22 L 74 22 L 74 82 L 54 68',
    startPoint: [22, 22],
    endPoint: [54, 68],
  },
  {
    id: 'shuwangou',
    nameVi: 'Sổ Cong Móc',
    nameZh: '竖弯钩',
    pinyin: 'shù wān gōu',
    symbol: '乚',
    category: 'Biến thể',
    direction: 'Sổ xuống → uốn cong tròn sang phải → móc thẳng lên',
    tip: 'Khúc cua bên dưới phải bo tròn mềm mại (không gập nhọn), đáy bằng rồi móc thẳng lên trên.',
    examples: ['儿', '电', '也', '七', '见', '光'],
    svgPath: 'M 30 16 L 30 66 Q 30 82 48 82 L 76 82 L 78 62',
    startPoint: [30, 16],
    endPoint: [78, 62],
  },
  {
    id: 'xiegou',
    nameVi: 'Nét Nghiêng Móc',
    nameZh: '斜钩',
    pinyin: 'xié gōu',
    symbol: '㇂',
    category: 'Biến thể',
    direction: 'Cong chéo từ trên trái xuống dưới phải rồi móc lên',
    tip: 'Là nét chủ đạo của chữ 我, 找, 钱. Thân nét hơi võng cong tự nhiên, kéo dài để đỡ toàn chữ.',
    examples: ['我', '找', '钱', '成', '国', '民'],
    svgPath: 'M 30 14 Q 44 60 76 84 L 82 62',
    startPoint: [30, 14],
    endPoint: [82, 62],
  },
  {
    id: 'shuzhe',
    nameVi: 'Nét Sổ Gập',
    nameZh: '竖折',
    pinyin: 'shù zhé',
    symbol: '∟',
    category: 'Biến thể',
    direction: 'Sổ xuống rồi gập vuông sang phải',
    tip: 'Nét cơ bản của chữ 山, 出, 画. Góc gập vuông vắn, phần ngang hơi chếch nhẹ lên.',
    examples: ['山', '出', '画', '区', '医', '世'],
    svgPath: 'M 28 20 L 28 76 L 82 76',
    startPoint: [28, 20],
    endPoint: [82, 76],
  },
  {
    id: 'piezhe',
    nameVi: 'Nét Phẩy Gập',
    nameZh: '撇折',
    pinyin: 'piě zhé',
    symbol: '𠃋',
    category: 'Biến thể',
    direction: 'Phẩy chéo xuống trái rồi gập hất sang phải',
    tip: 'Thường thấy ở chữ 云, 去, 么, 红, 经. Góc gập gọn gàng và hất nhẹ lên phải.',
    examples: ['去', '云', '么', '红', '东', '公'],
    svgPath: 'M 54 22 L 26 70 L 78 62',
    startPoint: [54, 22],
    endPoint: [78, 62],
  },
  {
    id: 'piedian',
    nameVi: 'Nét Phẩy Chấm',
    nameZh: '撇点',
    pinyin: 'piě diǎn',
    symbol: '𡿨',
    category: 'Biến thể',
    direction: 'Phẩy xuống trái rồi bẻ góc kéo chấm dài xuống phải',
    tip: 'Nét đặc trưng của chữ 女, 好, 妈, 姐. Nét đầu thanh, chuyển sang nét sau đậm và mở rộng dần.',
    examples: ['女', '好', '妈', '姐', '妹', '她'],
    svgPath: 'M 54 18 L 32 56 L 76 82',
    startPoint: [54, 18],
    endPoint: [76, 82],
  },
  {
    id: 'hengpie',
    nameVi: 'Nét Ngang Phẩy',
    nameZh: '横撇',
    pinyin: 'héng piě',
    symbol: '㇇',
    category: 'Biến thể',
    direction: 'Ngang ngắn sang phải rồi gập phẩy xuống dưới trái',
    tip: 'Xuất hiện nhiều trong chữ 水, 又, 友, 多, 爱. Chú ý phần phẩy cong thanh thoát.',
    examples: ['水', '又', '友', '多', '名', '汉'],
    svgPath: 'M 22 28 L 72 28 Q 56 62 24 84',
    startPoint: [22, 28],
    endPoint: [24, 84],
  },
];

export const STROKE_ORDER_RULES = [
  {
    id: 1,
    title: 'Ngang trước, Sổ sau',
    zh: '先横后竖',
    pinyin: 'xiān héng hòu shù',
    desc: 'Khi nét ngang và nét sổ giao nhau, luôn viết nét ngang trước rồi mới kéo nét sổ xuống.',
    examples: ['十', '干', '王', '丰'],
  },
  {
    id: 2,
    title: 'Phẩy trước, Mác sau',
    zh: '先撇后捺',
    pinyin: 'xiān piě hòu nà',
    desc: 'Khi nét phẩy và nét mác đối xứng hoặc giao nhau, viết nét phẩy bên trái trước, nét mác bên phải sau.',
    examples: ['人', '八', '大', '木', '天'],
  },
  {
    id: 3,
    title: 'Trên trước, Dưới sau',
    zh: '从上到下',
    pinyin: 'cóng shàng dào xià',
    desc: 'Với các chữ xếp tầng theo chiều dọc, viết lần lượt từng phần từ trên xuống dưới.',
    examples: ['三', '字', '学', '家', '高'],
  },
  {
    id: 4,
    title: 'Trái trước, Phải sau',
    zh: '从左到右',
    pinyin: 'cóng zuǒ dào yòu',
    desc: 'Với chữ kết cấu trái–phải, hoàn thành bộ bên trái trước rồi mới viết phần bên phải.',
    examples: ['你', '好', '明', '汉', '谢'],
  },
  {
    id: 5,
    title: 'Ngoài trước, Trong sau',
    zh: '从外到内',
    pinyin: 'cóng wài dào nèi',
    desc: 'Với khung bao mở (như 冂, 勹), viết khung bên ngoài trước rồi mới viết các nét bên trong.',
    examples: ['月', '同', '风', '问', '向'],
  },
  {
    id: 6,
    title: 'Vào nhà trước, Đóng cửa sau',
    zh: '先里头后封口',
    pinyin: 'xiān lǐtou hòu fēngkǒu',
    desc: 'Với khung bao kín (bộ Vi 囗), viết 2 nét khung ngoài, điền chữ bên trong xong mới viết nét ngang đáy cuối cùng.',
    examples: ['日', '田', '回', '国', '园'],
  },
  {
    id: 7,
    title: 'Giữa trước, Hai bên sau',
    zh: '先中间后两边',
    pinyin: 'xiān zhōngjiān hòu liǎngbiān',
    desc: 'Với chữ đối xứng có trục giữa thẳng đứng, viết nét trụ giữa trước rồi mới viết hai nét đối xứng hai bên.',
    examples: ['小', '水', '山', '办', '永'],
  },
];

/**
 * Classifies a stroke from hanzi-writer-data medians into a Vietnamese + Chinese stroke type.
 * Coordinate system in hanzi-writer-data:
 *   x: 0 (left) -> 1024 (right)
 *   y: 0 (bottom) -> 1024 (top)  [y increases UPWARD!]
 */
export function classifyStrokeFromMedians(median) {
  if (!Array.isArray(median) || median.length < 2) {
    return { nameVi: 'Nét cơ bản', nameZh: '笔画', symbol: '丶', direction: 'Theo hướng mũi tên' };
  }

  // Simplify polyline using perpendicular distance (RDP-lite) to detect distinct segments/bends
  const simplified = simplifyPolyline(median, 38);
  const segs = [];
  for (let i = 0; i < simplified.length - 1; i++) {
    const [x1, y1] = simplified[i];
    const [x2, y2] = simplified[i + 1];
    const dx = x2 - x1;
    const dy = y2 - y1; // positive = UP, negative = DOWN
    const len = Math.hypot(dx, dy);
    if (len < 18) continue;
    const angle = (Math.atan2(dy, dx) * 180) / Math.PI; // 0 = right, 90 = up, -90 = down, 180/-180 = left
    segs.push({ dx, dy, len, angle, dir: classifyDirection(dx, dy, len, angle) });
  }

  if (segs.length === 0) {
    return { nameVi: 'Nét Chấm', nameZh: '点', symbol: '丶', direction: 'Ấn nhẹ từ trên xuống' };
  }

  const totalLen = segs.reduce((acc, s) => acc + s.len, 0);

  // Single segment strokes
  if (segs.length === 1) {
    const s = segs[0];
    if (s.len < 175 && s.dy < -25 && s.dx > 10) {
      return { nameVi: 'Nét Chấm', nameZh: '点', symbol: '丶', direction: 'Chấm xuống phải' };
    }
    if (s.len < 150 && s.dy < -30 && s.dx < -10) {
      return { nameVi: 'Chấm trái / Phẩy ngắn', nameZh: '点 / 短撇', symbol: '丿', direction: 'Nét ngắn chếch trái' };
    }
    switch (s.dir) {
      case 'heng':
        return { nameVi: 'Nét Ngang', nameZh: '横', symbol: '一', direction: 'Trái → Phải' };
      case 'ti':
        return { nameVi: 'Nét Hất', nameZh: '提', symbol: '㇀', direction: 'Hất dưới trái → trên phải' };
      case 'shu':
        return { nameVi: 'Nét Sổ', nameZh: '竖', symbol: '丨', direction: 'Thẳng từ trên → dưới' };
      case 'pie':
        return { nameVi: 'Nét Phẩy', nameZh: '撇', symbol: '丿', direction: 'Trên phải → dưới trái' };
      case 'na':
        return totalLen < 210
          ? { nameVi: 'Nét Chấm', nameZh: '点', symbol: '丶', direction: 'Chấm chếch xuống phải' }
          : { nameVi: 'Nét Mác', nameZh: '捺', symbol: '㇏', direction: 'Trên trái → kéo dài xuống phải' };
      default:
        return { nameVi: 'Nét Chấm', nameZh: '点', symbol: '丶', direction: 'Theo hướng dẫn' };
    }
  }

  // Multi-segment strokes (bends & hooks)
  const dirs = segs.map((s) => s.dir);
  const first = segs[0];
  const last = segs[segs.length - 1];
  const isHookEnd =
    last.len < 220 &&
    (last.dir === 'up-left' || last.dir === 'ti' || last.dir === 'up' || last.dir === 'pie');

  // Horizontal start
  if (first.dir === 'heng' || first.dir === 'ti') {
    if (segs.length === 2) {
      if (last.dir === 'shu') {
        return { nameVi: 'Nét Ngang Gập', nameZh: '横折', symbol: '┐', direction: 'Ngang phải → gập xuống' };
      }
      if (last.dir === 'pie') {
        return last.len < 180
          ? { nameVi: 'Nét Ngang Móc', nameZh: '横钩', symbol: '乛', direction: 'Ngang phải → móc xuống trái' }
          : { nameVi: 'Nét Ngang Phẩy', nameZh: '横撇', symbol: '㇇', direction: 'Ngang phải → phẩy xuống trái' };
      }
      if (last.dir === 'na') {
        return { nameVi: 'Ngang Gập Nghiêng', nameZh: '横斜', symbol: '乙', direction: 'Ngang → nghiêng xuống phải' };
      }
    }
    if (segs.length >= 3) {
      const hasDown = dirs.includes('shu') || dirs.includes('pie') || dirs.includes('na');
      const hasRightLater = segs.slice(2).some((s) => s.dir === 'heng' || s.dir === 'ti');
      if (hasDown && hasRightLater && (last.dir === 'up' || last.dir === 'ti' || last.dir === 'up-left')) {
        return { nameVi: 'Ngang Gập Cong Móc', nameZh: '横折弯钩', symbol: '㇈', direction: 'Ngang → xuống → cong phải → móc lên' };
      }
      if (dirs[1] === 'shu' && (last.dir === 'up-left' || last.dir === 'pie' || last.dir === 'left')) {
        return { nameVi: 'Ngang Gập Móc', nameZh: '横折钩', symbol: '𠃌', direction: 'Ngang → gập xuống → móc trái' };
      }
      if (dirs[1] === 'shu' && last.dir === 'heng') {
        return { nameVi: 'Ngang Gập Cong', nameZh: '横折弯', symbol: '㇍', direction: 'Ngang → xuống → ngang phải' };
      }
      if (dirs[1] === 'pie' && (last.dir === 'na' || last.dir === 'shu' || last.dir === 'up-left')) {
        return { nameVi: 'Ngang Phẩy Cong Móc', nameZh: '横撇弯钩', symbol: '㇌', direction: 'Ngang → phẩy → cong móc' };
      }
      if (hasDown && isHookEnd) {
        return { nameVi: 'Ngang Gập Móc', nameZh: '横折钩', symbol: '𠃌', direction: 'Ngang → gập → móc' };
      }
      return { nameVi: 'Nét Ngang Gập Phức', nameZh: '横折折', symbol: '㇅', direction: 'Ngang → nhiều lần gập' };
    }
  }

  // Vertical start
  if (first.dir === 'shu') {
    if (segs.length === 2) {
      if (last.dir === 'up-left' || last.dir === 'left' || (last.dir === 'pie' && last.len < 160)) {
        return { nameVi: 'Nét Sổ Móc', nameZh: '竖钩', symbol: '亅', direction: 'Sổ thẳng → móc lên trái' };
      }
      if (last.dir === 'ti') {
        return { nameVi: 'Nét Sổ Hất', nameZh: '竖提', symbol: '𠄌', direction: 'Sổ thẳng → hất lên phải' };
      }
      if (last.dir === 'heng') {
        return { nameVi: 'Nét Sổ Gập', nameZh: '竖折', symbol: '∟', direction: 'Sổ xuống → gập ngang phải' };
      }
      if (last.dir === 'pie') {
        return { nameVi: 'Nét Sổ Phẩy', nameZh: '竖撇', symbol: '丿', direction: 'Sổ thẳng → uốn phẩy sang trái' };
      }
    }
    if (segs.length >= 3) {
      if (dirs.includes('heng') && (last.dir === 'up' || last.dir === 'ti' || last.dir === 'up-left')) {
        return { nameVi: 'Nét Sổ Cong Móc', nameZh: '竖弯钩', symbol: '乚', direction: 'Sổ → cong ngang phải → móc lên' };
      }
      if (dirs[1] === 'heng' && (dirs[2] === 'shu' || dirs[2] === 'pie')) {
        return { nameVi: 'Sổ Gập Gập Móc', nameZh: '竖折折钩', symbol: '㇉', direction: 'Sổ → ngang → gập xuống móc' };
      }
      if (last.dir === 'up-left' || last.dir === 'up') {
        return { nameVi: 'Nét Sổ Móc', nameZh: '竖钩', symbol: '亅', direction: 'Sổ xuống → móc lên' };
      }
    }
  }

  // Diagonal down-left start (Pie)
  if (first.dir === 'pie') {
    if (segs.length === 2) {
      if (last.dir === 'na') {
        return { nameVi: 'Nét Phẩy Chấm', nameZh: '撇点', symbol: '𡿨', direction: 'Phẩy xuống trái → kéo chấm sang phải' };
      }
      if (last.dir === 'heng' || last.dir === 'ti') {
        return { nameVi: 'Nét Phẩy Gập', nameZh: '撇折', symbol: '𠃋', direction: 'Phẩy xuống trái → gập sang phải' };
      }
      if (last.dir === 'pie') {
        return { nameVi: 'Nét Phẩy', nameZh: '撇', symbol: '丿', direction: 'Cong từ trên phải → dưới trái' };
      }
    }
  }

  // Diagonal down-right start (Na / Xie)
  if (first.dir === 'na') {
    if (last.dir === 'up' || last.dir === 'ti' || last.dir === 'up-left') {
      return { nameVi: 'Nét Nghiêng Móc', nameZh: '斜钩', symbol: '㇂', direction: 'Cong chéo xuống phải → móc lên' };
    }
    if (last.dir === 'heng') {
      return { nameVi: 'Nét Mác', nameZh: '捺', symbol: '㇏', direction: 'Chéo xuống phải → vuốt ngang' };
    }
  }

  // Fallback by overall vector
  const [sx, sy] = median[0];
  const [ex, ey] = median[median.length - 1];
  const overallDir = classifyDirection(ex - sx, ey - sy, Math.hypot(ex - sx, ey - sy), (Math.atan2(ey - sy, ex - sx) * 180) / Math.PI);
  if (overallDir === 'heng') return { nameVi: 'Nét Ngang', nameZh: '横', symbol: '一', direction: 'Trái → Phải' };
  if (overallDir === 'shu') return { nameVi: 'Nét Sổ', nameZh: '竖', symbol: '丨', direction: 'Trên → Dưới' };
  if (overallDir === 'pie') return { nameVi: 'Nét Phẩy', nameZh: '撇', symbol: '丿', direction: 'Trên phải → Dưới trái' };
  if (overallDir === 'na') return { nameVi: 'Nét Mác', nameZh: '捺', symbol: '㇏', direction: 'Trên trái → Dưới phải' };
  if (overallDir === 'ti') return { nameVi: 'Nét Hất', nameZh: '提', symbol: '㇀', direction: 'Dưới trái → Trên phải' };
  return { nameVi: 'Nét Gập / Móc', nameZh: '折钩', symbol: '┐', direction: 'Viết liền không nhấc bút' };
}

function classifyDirection(dx, dy, len, angle) {
  // angle: 0 = right, 90 = up, -90 = down, +-180 = left
  if (angle >= -18 && angle <= 20) return 'heng';
  if (angle > 20 && angle <= 68) return 'ti';
  if (angle > 68 && angle <= 112) return 'up';
  if (angle > 112 && angle <= 165) return 'up-left';
  if (angle > 165 || angle < -165) return 'left';
  if (angle >= -165 && angle < -108) return 'pie';
  if (angle >= -108 && angle <= -72) return 'shu';
  return 'na'; // -72 to -18
}

function simplifyPolyline(points, tolerance) {
  if (points.length <= 2) return points;
  let maxDist = 0;
  let maxIdx = 0;
  const start = points[0];
  const end = points[points.length - 1];
  for (let i = 1; i < points.length - 1; i++) {
    const d = perpDist(points[i], start, end);
    if (d > maxDist) {
      maxDist = d;
      maxIdx = i;
    }
  }
  if (maxDist > tolerance) {
    const left = simplifyPolyline(points.slice(0, maxIdx + 1), tolerance);
    const right = simplifyPolyline(points.slice(maxIdx), tolerance);
    return left.slice(0, -1).concat(right);
  }
  return [start, end];
}

function perpDist(pt, a, b) {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  if (dx === 0 && dy === 0) return Math.hypot(pt[0] - a[0], pt[1] - a[1]);
  const num = Math.abs(dy * pt[0] - dx * pt[1] + b[0] * a[1] - b[1] * a[0]);
  return num / Math.hypot(dx, dy);
}
