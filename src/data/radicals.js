/**
 * 214 Bộ thủ chữ Hán (Khang Hy + biến thể Giản thể thông dụng)
 * Mỗi bộ gồm: số thứ tự, chữ bộ, biến thể, số nét, âm Hán Việt, pinyin, nghĩa tiếng Việt, ví dụ và mức độ thông dụng.
 */
export const RADICALS = [
  // 1 nét
  { id: 1, char: '一', variants: [], strokes: 1, hanViet: 'Nhất', pinyin: 'yī', meaning: 'số một, ngang', examples: ['一', '三', '天', '下'], common: true },
  { id: 2, char: '丨', variants: [], strokes: 1, hanViet: 'Cổn', pinyin: 'gǔn', meaning: 'nét sổ thẳng', examples: ['中', '丰', '串'], common: false },
  { id: 3, char: '丶', variants: [], strokes: 1, hanViet: 'Chủ', pinyin: 'zhǔ', meaning: 'điểm, chấm', examples: ['主', '丸', '丹'], common: false },
  { id: 4, char: '丿', variants: [], strokes: 1, hanViet: 'Phiệt', pinyin: 'piě', meaning: 'nét phẩy', examples: ['久', '么', '之'], common: false },
  { id: 5, char: '乙', variants: ['乛', '乚'], strokes: 1, hanViet: 'Ất', pinyin: 'yǐ', meaning: 'vị trí thứ 2 trong thiên can', examples: ['九', '也', '习'], common: false },
  { id: 6, char: '亅', variants: [], strokes: 1, hanViet: 'Quyết', pinyin: 'jué', meaning: 'nét sổ có móc', examples: ['了', '事', '予'], common: false },

  // 2 nét
  { id: 7, char: '二', variants: [], strokes: 2, hanViet: 'Nhị', pinyin: 'èr', meaning: 'số hai', examples: ['二', '五', '些'], common: true },
  { id: 8, char: '亠', variants: [], strokes: 2, hanViet: 'Đầu', pinyin: 'tóu', meaning: 'phần đầu, nắp đậy', examples: ['六', '京', '高', '亮'], common: true },
  { id: 9, char: '人', variants: ['亻'], strokes: 2, hanViet: 'Nhân', pinyin: 'rén', meaning: 'con người', examples: ['你', '他', '们', '休', '作'], common: true },
  { id: 10, char: '儿', variants: [], strokes: 2, hanViet: 'Nhi', pinyin: 'ér', meaning: 'trẻ con, chân người', examples: ['儿', '元', '先', '见', '光'], common: true },
  { id: 11, char: '入', variants: [], strokes: 2, hanViet: 'Nhập', pinyin: 'rù', meaning: 'đi vào', examples: ['入', '全', '两'], common: false },
  { id: 12, char: '八', variants: ['丷'], strokes: 2, hanViet: 'Bát', pinyin: 'bā', meaning: 'số tám, chia tách', examples: ['八', '公', '六', '共', '兴'], common: true },
  { id: 13, char: '冂', variants: [], strokes: 2, hanViet: 'Quynh', pinyin: 'jiōng', meaning: 'vùng biên giới xa', examples: ['内', '同', '再'], common: false },
  { id: 14, char: '冖', variants: [], strokes: 2, hanViet: 'Mịch', pinyin: 'mì', meaning: 'trùm khăn lên', examples: ['写', '军', '农'], common: true },
  { id: 15, char: '冫', variants: [], strokes: 2, hanViet: 'Băng', pinyin: 'bīng', meaning: 'nước đá, lạnh giá', examples: ['冷', '冰', '准', '净'], common: true },
  { id: 16, char: '几', variants: [], strokes: 2, hanViet: 'Kỷ', pinyin: 'jī', meaning: 'ghế dựa, bàn nhỏ', examples: ['几', '风', '凭'], common: true },
  { id: 17, char: '凵', variants: [], strokes: 2, hanViet: 'Khảm', pinyin: 'qǔ', meaning: 'há miệng, hố sâu', examples: ['出', '画', '凶'], common: false },
  { id: 18, char: '刀', variants: ['刂'], strokes: 2, hanViet: 'Đao', pinyin: 'dāo', meaning: 'con dao, cắt gọt', examples: ['刀', '分', '切', '到', '别'], common: true },
  { id: 19, char: '力', variants: [], strokes: 2, hanViet: 'Lực', pinyin: 'lì', meaning: 'sức mạnh, nỗ lực', examples: ['力', '办', '加', '动', '努'], common: true },
  { id: 20, char: '勹', variants: [], strokes: 2, hanViet: 'Bao', pinyin: 'bāo', meaning: 'bao bọc lại', examples: ['包', '句', '勺'], common: true },
  { id: 21, char: '匕', variants: [], strokes: 2, hanViet: 'Chủy', pinyin: 'bǐ', meaning: 'cái thìa, dao găm', examples: ['北', '化', '比'], common: false },
  { id: 22, char: '匚', variants: [], strokes: 2, hanViet: 'Phương', pinyin: 'fāng', meaning: 'tủ đựng đồ', examples: ['区', '医', '匠'], common: false },
  { id: 23, char: '匸', variants: [], strokes: 2, hanViet: 'Hệ', pinyin: 'xì', meaning: 'che đậy, giấu giếm', examples: ['匹', '匿'], common: false },
  { id: 24, char: '十', variants: [], strokes: 2, hanViet: 'Thập', pinyin: 'shí', meaning: 'số mười, đầy đủ', examples: ['十', '千', '午', '半', '南'], common: true },
  { id: 25, char: '卜', variants: [], strokes: 2, hanViet: 'Bốc', pinyin: 'bǔ', meaning: 'xem bói', examples: ['占', '卡', '点'], common: false },
  { id: 26, char: '卩', variants: ['㔾'], strokes: 2, hanViet: 'Tiết', pinyin: 'jié', meaning: 'đốt tre, ấn tín', examples: ['卫', '印', '即', '却'], common: false },
  { id: 27, char: '厂', variants: [], strokes: 2, hanViet: 'Hán', pinyin: 'hàn', meaning: 'sườn núi, vách đá', examples: ['厂', '厅', '历', '厚'], common: true },
  { id: 28, char: '厶', variants: [], strokes: 2, hanViet: 'Tư', pinyin: 'sī', meaning: 'riêng tư', examples: ['去', '参', '私'], common: true },
  { id: 29, char: '又', variants: [], strokes: 2, hanViet: 'Hựu', pinyin: 'yòu', meaning: 'lại nữa, bàn tay phải', examples: ['又', '友', '双', '对', '发'], common: true },

  // 3 nét
  { id: 30, char: '口', variants: [], strokes: 3, hanViet: 'Khẩu', pinyin: 'kǒu', meaning: 'cái miệng, ăn nói', examples: ['口', '吃', '喝', '吗', '叫', '和'], common: true },
  { id: 31, char: '囗', variants: [], strokes: 3, hanViet: 'Vi', pinyin: 'wéi', meaning: 'vây quanh, biên giới', examples: ['国', '回', '园', '因', '四'], common: true },
  { id: 32, char: '土', variants: [], strokes: 3, hanViet: 'Thổ', pinyin: 'tǔ', meaning: 'đất đai', examples: ['土', '地', '在', '坐', '城'], common: true },
  { id: 33, char: '士', variants: [], strokes: 3, hanViet: 'Sĩ', pinyin: 'shì', meaning: 'kẻ sĩ, học giả', examples: ['士', '声', '吉'], common: false },
  { id: 34, char: '夂', variants: [], strokes: 3, hanViet: 'Trĩ', pinyin: 'zhǐ', meaning: 'đi từ phía sau đến', examples: ['冬', '各', '处'], common: false },
  { id: 35, char: '夊', variants: [], strokes: 3, hanViet: 'Tuy', pinyin: 'suī', meaning: 'đi chậm rãi', examples: ['夏', '复'], common: false },
  { id: 36, char: '夕', variants: [], strokes: 3, hanViet: 'Tịch', pinyin: 'xī', meaning: 'buổi tối, hoàng hôn', examples: ['多', '名', '外', '梦'], common: true },
  { id: 37, char: '大', variants: [], strokes: 3, hanViet: 'Đại', pinyin: 'dà', meaning: 'to lớn', examples: ['大', '天', '太', '夫', '奇'], common: true },
  { id: 38, char: '女', variants: [], strokes: 3, hanViet: 'Nữ', pinyin: 'nǚ', meaning: 'phụ nữ, con gái', examples: ['女', '好', '妈', '姐', '她', '妹'], common: true },
  { id: 39, char: '子', variants: [], strokes: 3, hanViet: 'Tử', pinyin: 'zǐ', meaning: 'con cái, trẻ nhỏ', examples: ['子', '字', '学', '好', '孩'], common: true },
  { id: 40, char: '宀', variants: [], strokes: 3, hanViet: 'Miên', pinyin: 'mián', meaning: 'mái nhà, che chở', examples: ['家', '安', '字', '室', '客'], common: true },
  { id: 41, char: '寸', variants: [], strokes: 3, hanViet: 'Thốn', pinyin: 'cùn', meaning: 'tấc (đơn vị đo)', examples: ['对', '时', '导', '封'], common: true },
  { id: 42, char: '小', variants: ['⺌'], strokes: 3, hanViet: 'Tiểu', pinyin: 'xiǎo', meaning: 'nhỏ bé', examples: ['小', '少', '尔', '常'], common: true },
  { id: 43, char: '尢', variants: ['尣'], strokes: 3, hanViet: 'Uông', pinyin: 'wāng', meaning: 'yếu đuối, khập khiễng', examples: ['尤', '就'], common: false },
  { id: 44, char: '尸', variants: [], strokes: 3, hanViet: 'Thi', pinyin: 'shī', meaning: 'thân thể, nhà cửa', examples: ['尺', '居', '屋', '层'], common: true },
  { id: 45, char: '屮', variants: [], strokes: 3, hanViet: 'Triệt', pinyin: 'chè', meaning: 'mầm cỏ mới mọc', examples: ['屯', '出'], common: false },
  { id: 46, char: '山', variants: [], strokes: 3, hanViet: 'Sơn', pinyin: 'shān', meaning: 'núi non', examples: ['山', '岁', '岛', '岸'], common: true },
  { id: 47, char: '巛', variants: ['川'], strokes: 3, hanViet: 'Xuyên', pinyin: 'chuān', meaning: 'sông ngòi', examples: ['川', '州', '巡'], common: false },
  { id: 48, char: '工', variants: [], strokes: 3, hanViet: 'Công', pinyin: 'gōng', meaning: 'người thợ, công việc', examples: ['工', '左', '差', '巧'], common: true },
  { id: 49, char: '己', variants: ['已', '巳'], strokes: 3, hanViet: 'Kỷ', pinyin: 'jǐ', meaning: 'bản thân mình', examples: ['己', '已', '巴', '改'], common: true },
  { id: 50, char: '巾', variants: [], strokes: 3, hanViet: 'Cân', pinyin: 'jīn', meaning: 'cái khăn, vải vóc', examples: ['市', '布', '师', '帮', '常'], common: true },
  { id: 51, char: '干', variants: [], strokes: 3, hanViet: 'Can', pinyin: 'gān', meaning: 'can dự, khô ráo, lá chắn', examples: ['干', '平', '年', '幸'], common: true },
  { id: 52, char: '幺', variants: ['乡'], strokes: 3, hanViet: 'Yêu', pinyin: 'yāo', meaning: 'nhỏ nhắn', examples: ['幼', '几', '乡'], common: false },
  { id: 53, char: '广', variants: [], strokes: 3, hanViet: 'Nghiễm', pinyin: 'guǎng', meaning: 'mái nhà rộng', examples: ['广', '店', '床', '度', '座'], common: true },
  { id: 54, char: '廴', variants: [], strokes: 3, hanViet: 'Dẫn', pinyin: 'yǐn', meaning: 'bước đi dài', examples: ['建', '延'], common: false },
  { id: 55, char: '廾', variants: [], strokes: 3, hanViet: 'Củng', pinyin: 'gǒng', meaning: 'chắp hai tay', examples: ['开', '弄', '弃'], common: false },
  { id: 56, char: '弋', variants: [], strokes: 3, hanViet: 'Dặc', pinyin: 'yì', meaning: 'bắn cung, cái cọc', examples: ['式', '代'], common: false },
  { id: 57, char: '弓', variants: [], strokes: 3, hanViet: 'Cung', pinyin: 'gōng', meaning: 'cái cung tên', examples: ['弓', '引', '张', '弟', '强'], common: true },
  { id: 58, char: '彐', variants: ['彑'], strokes: 3, hanViet: 'Kệ', pinyin: 'jì', meaning: 'đầu con nhím', examples: ['归', '录', '当'], common: false },
  { id: 59, char: '彡', variants: [], strokes: 3, hanViet: 'Sam', pinyin: 'shān', meaning: 'lông tóc dài, hoa văn', examples: ['形', '彩', '影'], common: false },
  { id: 60, char: '彳', variants: [], strokes: 3, hanViet: 'Xích', pinyin: 'chì', meaning: 'bước chân trái, đi bộ', examples: ['很', '行', '得', '往', '街'], common: true },

  // 4 nét
  { id: 61, char: '心', variants: ['忄', '⺗'], strokes: 4, hanViet: 'Tâm', pinyin: 'xīn', meaning: 'trái tim, tâm tư, cảm xúc', examples: ['心', '想', '思', '快', '情', '忙'], common: true },
  { id: 62, char: '戈', variants: [], strokes: 4, hanViet: 'Qua', pinyin: 'gē', meaning: 'cây giáo, vũ khí', examples: ['我', '找', '成', '战', '或'], common: true },
  { id: 63, char: '戶', variants: ['户'], strokes: 4, hanViet: 'Hộ', pinyin: 'hù', meaning: 'cửa một cánh, hộ gia đình', examples: ['户', '房', '所', '扇'], common: true },
  { id: 64, char: '手', variants: ['扌'], strokes: 4, hanViet: 'Thủ', pinyin: 'shǒu', meaning: 'bàn tay, động tác tay', examples: ['手', '打', '找', '把', '拿', '拉'], common: true },
  { id: 65, char: '支', variants: [], strokes: 4, hanViet: 'Chi', pinyin: 'zhī', meaning: 'cành nhánh, chống đỡ', examples: ['支', '技', '鼓'], common: false },
  { id: 66, char: '攴', variants: ['攵'], strokes: 4, hanViet: 'Phộc', pinyin: 'pū', meaning: 'đánh khẽ, gõ', examples: ['教', '放', '故', '做', '数'], common: true },
  { id: 67, char: '文', variants: [], strokes: 4, hanViet: 'Văn', pinyin: 'wén', meaning: 'văn chương, chữ viết', examples: ['文', '这', '刘'], common: true },
  { id: 68, char: '斗', variants: [], strokes: 4, hanViet: 'Đẩu', pinyin: 'dǒu', meaning: 'cái đấu đong gạo', examples: ['斗', '料', '科'], common: false },
  { id: 69, char: '斤', variants: [], strokes: 4, hanViet: 'Cân', pinyin: 'jīn', meaning: 'cái rìu, đơn vị cân', examples: ['斤', '新', '听', '近'], common: true },
  { id: 70, char: '方', variants: [], strokes: 4, hanViet: 'Phương', pinyin: 'fāng', meaning: 'hình vuông, phương hướng', examples: ['方', '放', '旅', '旁'], common: true },
  { id: 71, char: '无', variants: ['旡'], strokes: 4, hanViet: 'Vô', pinyin: 'wú', meaning: 'không có', examples: ['无', '既'], common: false },
  { id: 72, char: '日', variants: [], strokes: 4, hanViet: 'Nhật', pinyin: 'rì', meaning: 'mặt trời, ngày, thời gian', examples: ['日', '明', '时', '早', '晚', '春'], common: true },
  { id: 73, char: '曰', variants: [], strokes: 4, hanViet: 'Viết', pinyin: 'yuē', meaning: 'nói rằng', examples: ['书', '最', '更'], common: false },
  { id: 74, char: '月', variants: [], strokes: 4, hanViet: 'Nguyệt', pinyin: 'yuè', meaning: 'mặt trăng, tháng (hoặc bộ Nhục - thịt)', examples: ['月', '明', '朋', '期', '有'], common: true },
  { id: 75, char: '木', variants: [], strokes: 4, hanViet: 'Mộc', pinyin: 'mù', meaning: 'cây cối, gỗ', examples: ['木', '本', '林', '树', '校', '桌'], common: true },
  { id: 76, char: '欠', variants: [], strokes: 4, hanViet: 'Khiếm', pinyin: 'qiàn', meaning: 'thiếu nợ, ngáp', examples: ['欢', '次', '歌', '饮'], common: true },
  { id: 77, char: '止', variants: [], strokes: 4, hanViet: 'Chỉ', pinyin: 'zhǐ', meaning: 'dừng lại, bàn chân', examples: ['止', '正', '步', '此', '岁'], common: true },
  { id: 78, char: '歹', variants: [], strokes: 4, hanViet: 'Đãi', pinyin: 'dǎi', meaning: 'xấu xa, chết chóc', examples: ['死', '残', '列'], common: false },
  { id: 79, char: '殳', variants: [], strokes: 4, hanViet: 'Thù', pinyin: 'shū', meaning: 'binh khí dài bằng tre', examples: ['段', '没', '杀'], common: false },
  { id: 80, char: '毋', variants: ['母'], strokes: 4, hanViet: 'Vô / Mẫu', pinyin: 'wú', meaning: 'chớ, đừng (mẹ)', examples: ['母', '每', '毒'], common: true },
  { id: 81, char: '比', variants: [], strokes: 4, hanViet: 'Tỷ', pinyin: 'bǐ', meaning: 'so sánh', examples: ['比', '皆'], common: false },
  { id: 82, char: '毛', variants: [], strokes: 4, hanViet: 'Mao', pinyin: 'máo', meaning: 'lông, tóc', examples: ['毛', '笔', '尾'], common: true },
  { id: 83, char: '氏', variants: [], strokes: 4, hanViet: 'Thị', pinyin: 'shì', meaning: 'họ tộc', examples: ['氏', '民', '纸'], common: false },
  { id: 84, char: '气', variants: [], strokes: 4, hanViet: 'Khí', pinyin: 'qì', meaning: 'hơi thở, không khí', examples: ['气', '汽', '氧'], common: true },
  { id: 85, char: '水', variants: ['氵', '氺'], strokes: 4, hanViet: 'Thủy', pinyin: 'shuǐ', meaning: 'nước, chất lỏng', examples: ['水', '汉', '河', '海', '洗', '漂'], common: true },
  { id: 86, char: '火', variants: ['灬'], strokes: 4, hanViet: 'Hỏa', pinyin: 'huǒ', meaning: 'lửa, nhiệt độ', examples: ['火', '热', '点', '照', '灯', '烧'], common: true },
  { id: 87, char: '爪', variants: ['爫'], strokes: 4, hanViet: 'Trảo', pinyin: 'zhǎo', meaning: 'móng vuốt', examples: ['爱', '爬', '受', '采'], common: true },
  { id: 88, char: '父', variants: [], strokes: 4, hanViet: 'Phụ', pinyin: 'fù', meaning: 'người cha', examples: ['父', '爸', '爷'], common: true },
  { id: 89, char: '爻', variants: [], strokes: 4, hanViet: 'Hào', pinyin: 'yáo', meaning: 'hào âm dương trong Kinh Dịch', examples: ['爽'], common: false },
  { id: 90, char: '爿', variants: ['丬'], strokes: 4, hanViet: 'Tường', pinyin: 'qiáng', meaning: 'mảnh gỗ xẻ', examples: ['床', '状', '将'], common: false },
  { id: 91, char: '片', variants: [], strokes: 4, hanViet: 'Phiến', pinyin: 'piàn', meaning: 'mảnh, lát mỏng', examples: ['片', '版', '牌'], common: false },
  { id: 92, char: '牙', variants: [], strokes: 4, hanViet: 'Nha', pinyin: 'yá', meaning: 'cái răng', examples: ['牙', '穿', '呀'], common: false },
  { id: 93, char: '牛', variants: ['牜'], strokes: 4, hanViet: 'Ngưu', pinyin: 'niú', meaning: 'con trâu, con bò', examples: ['牛', '物', '特', '生'], common: true },
  { id: 94, char: '犬', variants: ['犭'], strokes: 4, hanViet: 'Khuyển', pinyin: 'quǎn', meaning: 'con chó, loài thú', examples: ['狗', '猫', '独', '猜', '猪'], common: true },

  // 5 nét
  { id: 95, char: '玄', variants: [], strokes: 5, hanViet: 'Huyền', pinyin: 'xuán', meaning: 'màu đen huyền, sâu xa', examples: ['玄', '率'], common: false },
  { id: 96, char: '玉', variants: ['王'], strokes: 5, hanViet: 'Ngọc', pinyin: 'yù', meaning: 'đá ngọc quý', examples: ['玉', '王', '玩', '现', '班', '理'], common: true },
  { id: 97, char: '瓜', variants: [], strokes: 5, hanViet: 'Qua', pinyin: 'guā', meaning: 'quả dưa', examples: ['瓜', '孤'], common: false },
  { id: 98, char: '瓦', variants: [], strokes: 5, hanViet: 'Ngõa', pinyin: 'wǎ', meaning: 'ngói lợp nhà', examples: ['瓦', '瓶'], common: false },
  { id: 99, char: '甘', variants: [], strokes: 5, hanViet: 'Cam', pinyin: 'gān', meaning: 'ngọt ngào', examples: ['甘', '甜', '某'], common: false },
  { id: 100, char: '生', variants: [], strokes: 5, hanViet: 'Sinh', pinyin: 'shēng', meaning: 'sinh sôi, sự sống', examples: ['生', '姓', '星', '产'], common: true },
  { id: 101, char: '用', variants: [], strokes: 5, hanViet: 'Dụng', pinyin: 'yòng', meaning: 'sử dụng', examples: ['用', '角'], common: true },
  { id: 102, char: '田', variants: [], strokes: 5, hanViet: 'Điền', pinyin: 'tián', meaning: 'ruộng đồng', examples: ['田', '男', '电', '画', '界', '留'], common: true },
  { id: 103, char: '疋', variants: ['⺪'], strokes: 5, hanViet: 'Sơ / Thất', pinyin: 'pǐ', meaning: 'tấm vải, chân', examples: ['蛋', '疏'], common: false },
  { id: 104, char: '疒', variants: [], strokes: 5, hanViet: 'Nạch', pinyin: 'nè', meaning: 'bệnh tật', examples: ['病', '疼', '痛', '瘦'], common: true },
  { id: 105, char: '癶', variants: [], strokes: 5, hanViet: 'Bát', pinyin: 'bō', meaning: 'gạt ngược ra', examples: ['登', '发'], common: false },
  { id: 106, char: '白', variants: [], strokes: 5, hanViet: 'Bạch', pinyin: 'bái', meaning: 'màu trắng, rõ ràng', examples: ['白', '百', '的', '皇'], common: true },
  { id: 107, char: '皮', variants: [], strokes: 5, hanViet: 'Bì', pinyin: 'pí', meaning: 'da, vỏ bọc', examples: ['皮', '破', '被'], common: false },
  { id: 108, char: '皿', variants: [], strokes: 5, hanViet: 'Mãnh', pinyin: 'mǐn', meaning: 'bát đĩa, đồ đựng', examples: ['盆', '盘', '盛', '盖'], common: true },
  { id: 109, char: '目', variants: [], strokes: 5, hanViet: 'Mục', pinyin: 'mù', meaning: 'con mắt, nhìn ngắm', examples: ['目', '看', '眼', '睡', '相', '真'], common: true },
  { id: 110, char: '矛', variants: [], strokes: 5, hanViet: 'Mâu', pinyin: 'máo', meaning: 'cây mâu (vũ khí)', examples: ['矛', '柔'], common: false },
  { id: 111, char: '矢', variants: [], strokes: 5, hanViet: 'Thỉ', pinyin: 'shǐ', meaning: 'mũi tên', examples: ['知', '短', '矮'], common: true },
  { id: 112, char: '石', variants: [], strokes: 5, hanViet: 'Thạch', pinyin: 'shí', meaning: 'đá sỏi', examples: ['石', '破', '碗', '研', '硬'], common: true },
  { id: 113, char: '示', variants: ['礻'], strokes: 5, hanViet: 'Thị', pinyin: 'shì', meaning: 'thần linh, cúng tế, chỉ bảo', examples: ['示', '祝', '福', '礼', '视'], common: true },
  { id: 114, char: '禸', variants: [], strokes: 5, hanViet: 'Nhựu', pinyin: 'róu', meaning: 'vết chân thú', examples: ['离', '禹'], common: false },
  { id: 115, char: '禾', variants: [], strokes: 5, hanViet: 'Hòa', pinyin: 'hé', meaning: 'cây lúa, ngũ cốc', examples: ['和', '秋', '种', '科', '秒', '租'], common: true },
  { id: 116, char: '穴', variants: [], strokes: 5, hanViet: 'Huyệt', pinyin: 'xuè', meaning: 'hang động, lỗ hổng', examples: ['空', '穿', '窗', '突'], common: true },
  { id: 117, char: '立', variants: [], strokes: 5, hanViet: 'Lập', pinyin: 'lì', meaning: 'đứng thẳng, thành lập', examples: ['立', '站', '音', '童', '亲'], common: true },

  // 6 nét
  { id: 118, char: '竹', variants: ['⺮'], strokes: 6, hanViet: 'Trúc', pinyin: 'zhú', meaning: 'cây tre trúc', examples: ['竹', '笑', '笔', '第', '等', '筷'], common: true },
  { id: 119, char: '米', variants: [], strokes: 6, hanViet: 'Mễ', pinyin: 'mǐ', meaning: 'hạt gạo', examples: ['米', '粉', '糖', '粗', '精'], common: true },
  { id: 120, char: '糸', variants: ['纟'], strokes: 6, hanViet: 'Mịch', pinyin: 'mì', meaning: 'sợi tơ nhỏ, dệt may', examples: ['红', '绿', '给', '经', '纸', '练'], common: true },
  { id: 121, char: '缶', variants: [], strokes: 6, hanViet: 'Phẫu', pinyin: 'fǒu', meaning: 'đồ sành, cái vò', examples: ['缸', '缺'], common: false },
  { id: 122, char: '网', variants: ['罒'], strokes: 6, hanViet: 'Võng', pinyin: 'wǎng', meaning: 'cái lưới', examples: ['网', '买', '罗', '罪', '置'], common: true },
  { id: 123, char: '羊', variants: ['⺶'], strokes: 6, hanViet: 'Dương', pinyin: 'yáng', meaning: 'con dê, con cừu', examples: ['羊', '美', '着', '群', '鲜'], common: true },
  { id: 124, char: '羽', variants: [], strokes: 6, hanViet: 'Vũ', pinyin: 'yǔ', meaning: 'lông chim, đôi cánh', examples: ['习', '羽', '翻', '翼'], common: true },
  { id: 125, char: '老', variants: ['耂'], strokes: 6, hanViet: 'Lão', pinyin: 'lǎo', meaning: 'già cả, tôn kính', examples: ['老', '考', '者', '孝'], common: true },
  { id: 126, char: '而', variants: [], strokes: 6, hanViet: 'Nhi', pinyin: 'ér', meaning: 'mà, nhưng', examples: ['而', '耐', '耍'], common: false },
  { id: 127, char: '耒', variants: [], strokes: 6, hanViet: 'Lỗi', pinyin: 'lěi', meaning: 'cái cày ruộng', examples: ['耕', '耗'], common: false },
  { id: 128, char: '耳', variants: [], strokes: 6, hanViet: 'Nhĩ', pinyin: 'ěr', meaning: 'cái tai, lắng nghe', examples: ['耳', '闻', '聪', '职', '联'], common: true },
  { id: 129, char: '聿', variants: [], strokes: 6, hanViet: 'Duật', pinyin: 'yù', meaning: 'cây bút lông', examples: ['笔', '建', '书'], common: false },
  { id: 130, char: '肉', variants: ['月'], strokes: 6, hanViet: 'Nhục', pinyin: 'ròu', meaning: 'thịt, bộ phận cơ thể', examples: ['肉', '脸', '胖', '脚', '能', '脑'], common: true },
  { id: 131, char: '臣', variants: [], strokes: 6, hanViet: 'Thần', pinyin: 'chén', meaning: 'bề tôi, quan lại', examples: ['臣', '卧', '临'], common: false },
  { id: 132, char: '自', variants: [], strokes: 6, hanViet: 'Tự', pinyin: 'zì', meaning: 'tự bản thân, cái mũi', examples: ['自', '息', '鼻'], common: true },
  { id: 133, char: '至', variants: [], strokes: 6, hanViet: 'Chí', pinyin: 'zhì', meaning: 'đến nơi, tột cùng', examples: ['至', '到', '室'], common: false },
  { id: 134, char: '臼', variants: [], strokes: 6, hanViet: 'Cữu', pinyin: 'jiù', meaning: 'cái cối giã gạo', examples: ['旧', '舅', '兴'], common: false },
  { id: 135, char: '舌', variants: [], strokes: 6, hanViet: 'Thiệt', pinyin: 'shé', meaning: 'cái lưỡi', examples: ['舌', '甜', '舒', '话'], common: false },
  { id: 136, char: '舛', variants: [], strokes: 6, hanViet: 'Suyễn', pinyin: 'chuǎn', meaning: 'sai lầm, trái ngược', examples: ['舞'], common: false },
  { id: 137, char: '舟', variants: [], strokes: 6, hanViet: 'Chu', pinyin: 'zhōu', meaning: 'con thuyền', examples: ['船', '航', '般'], common: true },
  { id: 138, char: '艮', variants: [], strokes: 6, hanViet: 'Cấn', pinyin: 'gèn', meaning: 'dừng lại, quẻ Cấn', examples: ['很', '跟', '银', '良'], common: true },
  { id: 139, char: '色', variants: [], strokes: 6, hanViet: 'Sắc', pinyin: 'sè', meaning: 'màu sắc, vẻ đẹp', examples: ['色', '艳'], common: false },
  { id: 140, char: '艸', variants: ['艹'], strokes: 6, hanViet: 'Thảo', pinyin: 'cǎo', meaning: 'cỏ cây, hoa lá', examples: ['草', '花', '茶', '菜', '药', '苹'], common: true },
  { id: 141, char: '虍', variants: [], strokes: 6, hanViet: 'Hô', pinyin: 'hū', meaning: 'vằn con hổ', examples: ['虎', '处', '虚', '号'], common: false },
  { id: 142, char: '虫', variants: [], strokes: 6, hanViet: 'Trùng', pinyin: 'chóng', meaning: 'côn trùng, sâu bọ', examples: ['虫', '蛋', '蜜', '蜂', '虽'], common: true },
  { id: 143, char: '血', variants: [], strokes: 6, hanViet: 'Huyết', pinyin: 'xuè', meaning: 'máu', examples: ['血', '众'], common: false },
  { id: 144, char: '行', variants: [], strokes: 6, hanViet: 'Hành', pinyin: 'xíng', meaning: 'đi lại, con đường', examples: ['行', '街', '卫'], common: true },
  { id: 145, char: '衣', variants: ['衤'], strokes: 6, hanViet: 'Y', pinyin: 'yī', meaning: 'áo quần, trang phục', examples: ['衣', '衫', '裤', '裙', '初', '被'], common: true },
  { id: 146, char: '襾', variants: ['西'], strokes: 6, hanViet: 'Á / Tây', pinyin: 'xī', meaning: 'che đậy, hướng tây', examples: ['西', '要', '票'], common: true },

  // 7 nét
  { id: 147, char: '見', variants: ['见'], strokes: 7, hanViet: 'Kiến', pinyin: 'jiàn', meaning: 'trông thấy, gặp gỡ', examples: ['见', '观', '觉', '现'], common: true },
  { id: 148, char: '角', variants: [], strokes: 7, hanViet: 'Giác', pinyin: 'jiǎo', meaning: 'góc, sừng thú', examples: ['角', '解'], common: false },
  { id: 149, char: '言', variants: ['讠'], strokes: 7, hanViet: 'Ngôn', pinyin: 'yán', meaning: 'lời nói, ngôn ngữ', examples: ['说', '话', '请', '谢', '语', '读', '认'], common: true },
  { id: 150, char: '谷', variants: [], strokes: 7, hanViet: 'Cốc', pinyin: 'gǔ', meaning: 'thung lũng, khe núi', examples: ['谷', '欲', '容'], common: false },
  { id: 151, char: '豆', variants: [], strokes: 7, hanViet: 'Đậu', pinyin: 'dòu', meaning: 'hạt đậu', examples: ['豆', '短', '丰'], common: false },
  { id: 152, char: '豕', variants: [], strokes: 7, hanViet: 'Thỉ', pinyin: 'shǐ', meaning: 'con lợn', examples: ['家', '象', '豪'], common: false },
  { id: 153, char: '豸', variants: [], strokes: 7, hanViet: 'Trãi', pinyin: 'zhì', meaning: 'loài thú không chân / mèo báo', examples: ['貌', '豹'], common: false },
  { id: 154, char: '貝', variants: ['贝'], strokes: 7, hanViet: 'Bối', pinyin: 'bèi', meaning: 'vỏ sò, tiền bạc, quý giá', examples: ['贵', '买', '卖', '财', '费', '宝'], common: true },
  { id: 155, char: '赤', variants: [], strokes: 7, hanViet: 'Xích', pinyin: 'chì', meaning: 'màu đỏ thẫm', examples: ['赤', '赫'], common: false },
  { id: 156, char: '走', variants: [], strokes: 7, hanViet: 'Tẩu', pinyin: 'zǒu', meaning: 'đi bộ, chạy', examples: ['走', '起', '超', '越', '趣'], common: true },
  { id: 157, char: '足', variants: ['⻊'], strokes: 7, hanViet: 'Túc', pinyin: 'zú', meaning: 'bàn chân, đầy đủ', examples: ['足', '跑', '路', '跳', '踢', '跟'], common: true },
  { id: 158, char: '身', variants: [], strokes: 7, hanViet: 'Thân', pinyin: 'shēn', meaning: 'thân thể, bản thân', examples: ['身', '躺', '射', '谢'], common: true },
  { id: 159, char: '車', variants: ['车'], strokes: 7, hanViet: 'Xa', pinyin: 'chē', meaning: 'xe cộ', examples: ['车', '轻', '较', '转', '轮'], common: true },
  { id: 160, char: '辛', variants: [], strokes: 7, hanViet: 'Tân', pinyin: 'xīn', meaning: 'cay đắng, vất vả', examples: ['辛', '辣', '办', '辞'], common: false },
  { id: 161, char: '辰', variants: [], strokes: 7, hanViet: 'Thần', pinyin: 'chén', meaning: 'buổi sớm, nhật nguyệt tinh', examples: ['辰', '农', '晨'], common: false },
  { id: 162, char: '辵', variants: ['辶'], strokes: 7, hanViet: 'Sước', pinyin: 'chuò', meaning: 'bước đi, con đường', examples: ['这', '进', '远', '近', '道', '送', '还'], common: true },
  { id: 163, char: '邑', variants: ['阝(phải)'], strokes: 7, hanViet: 'Ấp', pinyin: 'yì', meaning: 'vùng đất, thành thị (nằm bên phải)', examples: ['都', '那', '部', '邮', '邻'], common: true },
  { id: 164, char: '酉', variants: [], strokes: 7, hanViet: 'Dậu', pinyin: 'yǒu', meaning: 'bình rượu, lên men', examples: ['酒', '酸', '醉', '配', '醒'], common: true },
  { id: 165, char: '釆', variants: [], strokes: 7, hanViet: 'Biện', pinyin: 'biàn', meaning: 'phân biệt', examples: ['采', '番', '释'], common: false },
  { id: 166, char: '里', variants: [], strokes: 7, hanViet: 'Lý', pinyin: 'lǐ', meaning: 'làng xóm, bên trong, dặm', examples: ['里', '重', '野', '量'], common: true },

  // 8 nét
  { id: 167, char: '金', variants: ['钅'], strokes: 8, hanViet: 'Kim', pinyin: 'jīn', meaning: 'kim loại, vàng bạc', examples: ['金', '钱', '银', '钟', '错', '铁'], common: true },
  { id: 168, char: '長', variants: ['长'], strokes: 8, hanViet: 'Trường', pinyin: 'cháng', meaning: 'dài, trưởng thành', examples: ['长', '张'], common: true },
  { id: 169, char: '門', variants: ['门'], strokes: 8, hanViet: 'Môn', pinyin: 'mén', meaning: 'cánh cửa hai cánh', examples: ['门', '问', '间', '闻', '关', '开'], common: true },
  { id: 170, char: '阜', variants: ['阝(trái)'], strokes: 8, hanViet: 'Phụ', pinyin: 'fù', meaning: 'gò đất, đồi núi (nằm bên trái)', examples: ['院', '阳', '阴', '陈', '队', '防'], common: true },
  { id: 171, char: '隶', variants: [], strokes: 8, hanViet: 'Đãi', pinyin: 'lì', meaning: 'kịp, phụ thuộc', examples: ['隶', '康'], common: false },
  { id: 172, char: '隹', variants: [], strokes: 8, hanViet: 'Chuy', pinyin: 'zhuī', meaning: 'chim đuôi ngắn', examples: ['难', '准', '虽', '集', '双'], common: true },
  { id: 173, char: '雨', variants: ['⻗'], strokes: 8, hanViet: 'Vũ', pinyin: 'yǔ', meaning: 'mưa, thời tiết', examples: ['雨', '雪', '云', '电', '雷', '需'], common: true },
  { id: 174, char: '青', variants: [], strokes: 8, hanViet: 'Thanh', pinyin: 'qīng', meaning: 'màu xanh lục/lam, trẻ trung', examples: ['青', '请', '情', '晴', '清', '静'], common: true },
  { id: 175, char: '非', variants: [], strokes: 8, hanViet: 'Phi', pinyin: 'fēi', meaning: 'không phải, sai trái', examples: ['非', '靠', '悲'], common: false },

  // 9 nét
  { id: 176, char: '面', variants: [], strokes: 9, hanViet: 'Diện', pinyin: 'miàn', meaning: 'khuôn mặt, bề mặt, mì sợi', examples: ['面', '碗'], common: true },
  { id: 177, char: '革', variants: [], strokes: 9, hanViet: 'Cách', pinyin: 'gé', meaning: 'da thú, cải cách', examples: ['鞋', '革', '靶'], common: false },
  { id: 178, char: '韋', variants: ['韦'], strokes: 9, hanViet: 'Vi', pinyin: 'wéi', meaning: 'da thuộc mềm', examples: ['伟', '围', '韩'], common: false },
  { id: 179, char: '韭', variants: [], strokes: 9, hanViet: 'Cửu', pinyin: 'jiǔ', meaning: 'rau hẹ', examples: ['韭'], common: false },
  { id: 180, char: '音', variants: [], strokes: 9, hanViet: 'Âm', pinyin: 'yīn', meaning: 'âm thanh, tiếng nói', examples: ['音', '意', '响', '暗'], common: true },
  { id: 181, char: '頁', variants: ['页'], strokes: 9, hanViet: 'Hiệt', pinyin: 'yè', meaning: 'cái đầu, trang sách', examples: ['页', '题', '颜', '顺', '领', '顶'], common: true },
  { id: 182, char: '風', variants: ['风'], strokes: 9, hanViet: 'Phong', pinyin: 'fēng', meaning: 'cơn gió', examples: ['风', '飘', '刮'], common: true },
  { id: 183, char: '飛', variants: ['飞'], strokes: 9, hanViet: 'Phi', pinyin: 'fēi', meaning: 'bay lượn', examples: ['飞'], common: true },
  { id: 184, char: '食', variants: ['饣'], strokes: 9, hanViet: 'Thực', pinyin: 'shí', meaning: 'thức ăn, ăn uống', examples: ['饭', '饮', '饿', '饱', '馆', '饺'], common: true },
  { id: 185, char: '首', variants: [], strokes: 9, hanViet: 'Thủ', pinyin: 'shǒu', meaning: 'cái đầu, đứng đầu', examples: ['首', '道'], common: false },
  { id: 186, char: '香', variants: [], strokes: 9, hanViet: 'Hương', pinyin: 'xiāng', meaning: 'mùi thơm', examples: ['香', '馨'], common: false },

  // 10 nét
  { id: 187, char: '馬', variants: ['马'], strokes: 10, hanViet: 'Mã', pinyin: 'mǎ', meaning: 'con ngựa', examples: ['马', '妈', '吗', '骑', '验'], common: true },
  { id: 188, char: '骨', variants: [], strokes: 10, hanViet: 'Cốt', pinyin: 'gǔ', meaning: 'xương cốt', examples: ['骨', '滑', '体'], common: false },
  { id: 189, char: '高', variants: [], strokes: 10, hanViet: 'Cao', pinyin: 'gāo', meaning: 'cao lớn', examples: ['高', '搞'], common: true },
  { id: 190, char: '髟', variants: [], strokes: 10, hanViet: 'Tiêu', pinyin: 'biāo', meaning: 'tóc dài', examples: ['发', '胡', '松'], common: false },
  { id: 191, char: '鬥', variants: [], strokes: 10, hanViet: 'Đấu', pinyin: 'dòu', meaning: 'chiến đấu, tranh giành', examples: ['闹'], common: false },
  { id: 192, char: '鬯', variants: [], strokes: 10, hanViet: 'Sưởng', pinyin: 'chàng', meaning: 'rượu nếp thơm cúng tế', examples: ['郁'], common: false },
  { id: 193, char: '鬲', variants: [], strokes: 10, hanViet: 'Cách', pinyin: 'lì', meaning: 'cái đỉnh ba chân', examples: ['隔', '融'], common: false },
  { id: 194, char: '鬼', variants: [], strokes: 10, hanViet: 'Quỷ', pinyin: 'guǐ', meaning: 'ma quỷ, linh hồn', examples: ['鬼', '魂', '魔'], common: false },

  // 11 nét
  { id: 195, char: '魚', variants: ['鱼'], strokes: 11, hanViet: 'Ngư', pinyin: 'yú', meaning: 'con cá', examples: ['鱼', '鲜', '鲁'], common: true },
  { id: 196, char: '鳥', variants: ['鸟'], strokes: 11, hanViet: 'Điểu', pinyin: 'niǎo', meaning: 'loài chim', examples: ['鸟', '鸡', '鸭', '鹅', '鸣'], common: true },
  { id: 197, char: '鹵', variants: ['卤'], strokes: 11, hanViet: 'Lỗ', pinyin: 'lǔ', meaning: 'đất mặn, muối', examples: ['盐', '卤'], common: false },
  { id: 198, char: '鹿', variants: [], strokes: 11, hanViet: 'Lộc', pinyin: 'lù', meaning: 'con hươu', examples: ['鹿', '丽'], common: false },
  { id: 199, char: '麥', variants: ['麦'], strokes: 11, hanViet: 'Mạch', pinyin: 'mài', meaning: 'lúa mạch', examples: ['麦', '面'], common: false },
  { id: 200, char: '麻', variants: [], strokes: 11, hanViet: 'Ma', pinyin: 'má', meaning: 'cây gai, tê', examples: ['麻', '磨', '魔'], common: false },

  // 12 nét
  { id: 201, char: '黃', variants: ['黄'], strokes: 12, hanViet: 'Hoàng', pinyin: 'huáng', meaning: 'màu vàng', examples: ['黄', '横'], common: true },
  { id: 202, char: '黍', variants: [], strokes: 12, hanViet: 'Thử', pinyin: 'shǔ', meaning: 'lúa nếp', examples: ['黎', '黏'], common: false },
  { id: 203, char: '黑', variants: [], strokes: 12, hanViet: 'Hắc', pinyin: 'hēi', meaning: 'màu đen', examples: ['黑', '点', '默', '墨'], common: true },
  { id: 204, char: '黹', variants: [], strokes: 12, hanViet: 'Chỉ', pinyin: 'zhǐ', meaning: 'may vá, thêu thùa', examples: ['黼'], common: false },

  // 13 nét
  { id: 205, char: '黽', variants: ['黾'], strokes: 13, hanViet: 'Mãnh', pinyin: 'mǐn', meaning: 'con ếch, cố gắng', examples: ['绳'], common: false },
  { id: 206, char: '鼎', variants: [], strokes: 13, hanViet: 'Đỉnh', pinyin: 'dǐng', meaning: 'cái đỉnh đồng', examples: ['鼎'], common: false },
  { id: 207, char: '鼓', variants: [], strokes: 13, hanViet: 'Cổ', pinyin: 'gǔ', meaning: 'cái trống', examples: ['鼓'], common: false },
  { id: 208, char: '鼠', variants: [], strokes: 13, hanViet: 'Thử', pinyin: 'shǔ', meaning: 'con chuột', examples: ['鼠'], common: false },

  // 14 nét
  { id: 209, char: '鼻', variants: [], strokes: 14, hanViet: 'Tỵ', pinyin: 'bí', meaning: 'cái mũi', examples: ['鼻'], common: false },
  { id: 210, char: '齊', variants: ['齐'], strokes: 14, hanViet: 'Tề', pinyin: 'qí', meaning: 'ngay ngắn, đồng đều', examples: ['齐', '济'], common: false },

  // 15 nét
  { id: 211, char: '齒', variants: ['齿'], strokes: 15, hanViet: 'Xỉ', pinyin: 'chǐ', meaning: 'răng, tuổi tác', examples: ['齿', '龄'], common: false },

  // 16 nét
  { id: 212, char: '龍', variants: ['龙'], strokes: 16, hanViet: 'Long', pinyin: 'lóng', meaning: 'con rồng', examples: ['龙', '笼'], common: true },
  { id: 213, char: '龜', variants: ['龟'], strokes: 16, hanViet: 'Quy', pinyin: 'guī', meaning: 'con rùa', examples: ['龟'], common: false },

  // 17 nét
  { id: 214, char: '龠', variants: [], strokes: 17, hanViet: 'Dược', pinyin: 'yuè', meaning: 'ống sáo trúc', examples: ['钥', '跃'], common: false },
];

/**
 * Tra cứu nhanh bộ thủ theo ký tự (hỗ trợ cả bản chính và biến thể giản thể)
 */
export const RADICAL_BY_CHAR = (() => {
  const map = new Map();
  for (const r of RADICALS) {
    map.set(r.char, r);
    for (const v of r.variants) {
      const clean = v.replace(/\(.*\)/, '');
      if (!map.has(clean)) map.set(clean, r);
    }
  }
  return map;
})();
