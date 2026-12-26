import { pinyin } from 'pinyin-pro';
import { HSK_LESSONS } from './hskCourse.js';
import { INITIAL_VOCABULARY, extractHanziChars } from './vocabulary.js';

/**
 * Hơn 430+ từ vựng HSK 3–4 & đời sống thực tế phân theo chủ đề rõ ràng.
 * Định dạng gọn: [chữ Hán, nghĩa tiếng Việt, chủ đề, cấp độ]
 */
const EXTRA_PRACTICAL_WORDS = [
  // === SỨC KHỎE & Y TẾ (Bệnh tật, triệu chứng, khám chữa) ===
  ['感冒', 'bị cảm, cảm cúm, cảm lạnh', 'Sức khỏe', 'HSK 3'],
  ['着凉', 'bị nhiễm lạnh, cảm lạnh', 'Sức khỏe', 'HSK 4'],
  ['发烧', 'bị sốt, lên cơn sốt', 'Sức khỏe', 'HSK 3'],
  ['头疼', 'đau đầu, nhức đầu', 'Sức khỏe', 'HSK 3'],
  ['头痛', 'đau đầu', 'Sức khỏe', 'HSK 3'],
  ['咳嗽', 'bị ho, ho', 'Sức khỏe', 'HSK 4'],
  ['流鼻涕', 'sổ mũi, chảy nước mũi', 'Sức khỏe', 'Đời sống'],
  ['嗓子疼', 'đau họng, rát họng', 'Sức khỏe', 'Đời sống'],
  ['肚子疼', 'đau bụng', 'Sức khỏe', 'HSK 3'],
  ['胃疼', 'đau dạ dày', 'Sức khỏe', 'Đời sống'],
  ['牙疼', 'đau răng, nhức răng', 'Sức khỏe', 'Đời sống'],
  ['头晕', 'chóng mặt, choáng váng', 'Sức khỏe', 'Đời sống'],
  ['过敏', 'bị dị ứng', 'Sức khỏe', 'HSK 4'],
  ['受伤', 'bị thương', 'Sức khỏe', 'HSK 4'],
  ['吃药', 'uống thuốc', 'Sức khỏe', 'HSK 2'],
  ['打针', 'tiêm thuốc, chích thuốc', 'Sức khỏe', 'HSK 4'],
  ['药店', 'hiệu thuốc, nhà thuốc', 'Sức khỏe', 'HSK 3'],
  ['护士', 'y tá, điều dưỡng', 'Sức khỏe', 'HSK 4'],
  ['体检', 'khám sức khỏe tổng quát', 'Sức khỏe', 'HSK 4'],
  ['身体', 'cơ thể, thân thể, sức khỏe', 'Sức khỏe', 'HSK 2'],
  ['退烧', 'hạ sốt', 'Sức khỏe', 'Đời sống'],
  ['口罩', 'khẩu trang', 'Sức khỏe', 'Đời sống'],
  ['维生素', 'vitamin', 'Sức khỏe', 'Đời sống'],
  ['康复', 'bình phục, hồi phục', 'Sức khỏe', 'HSK 4'],
  ['照顾', 'chăm sóc', 'Sức khỏe', 'HSK 3'],
  ['锻炼', 'tập luyện, rèn luyện sức khỏe', 'Sức khỏe', 'HSK 3'],

  // === GIAO TIẾP & XÃ GIAO ===
  ['加油', 'cố lên, tiếp sức', 'Giao tiếp', 'HSK 3'],
  ['欢迎', 'hoan nghênh, chào mừng', 'Giao tiếp', 'HSK 2'],
  ['恭喜', 'chúc mừng', 'Giao tiếp', 'HSK 4'],
  ['祝贺', 'chúc mừng (trang trọng)', 'Giao tiếp', 'HSK 4'],
  ['抱歉', 'xin lỗi, lấy làm tiếc', 'Giao tiếp', 'HSK 4'],
  ['麻烦', 'làm phiền, phiền phức', 'Giao tiếp', 'HSK 4'],
  ['打扰', 'làm phiền, quấy rầy', 'Giao tiếp', 'HSK 4'],
  ['没问题', 'không vấn đề gì', 'Giao tiếp', 'HSK 2'],
  ['当然', 'đương nhiên, tất nhiên', 'Giao tiếp', 'HSK 3'],
  ['同意', 'đồng ý', 'Giao tiếp', 'HSK 3'],
  ['反对', 'phản đối', 'Giao tiếp', 'HSK 4'],
  ['原谅', 'tha thứ, bỏ qua', 'Giao tiếp', 'HSK 4'],
  ['感谢', 'cảm tạ, biết ơn', 'Giao tiếp', 'HSK 4'],
  ['辛苦', 'vất vả, cực nhọc', 'Giao tiếp', 'HSK 4'],
  ['久仰', 'ngưỡng mộ đã lâu', 'Giao tiếp', 'Đời sống'],
  ['慢走', 'đi thong thả (lời tiễn khách)', 'Giao tiếp', 'Đời sống'],
  ['随便', 'tự nhiên, tùy ý', 'Giao tiếp', 'HSK 4'],
  ['干杯', 'cạn ly, chúc mừng', 'Giao tiếp', 'HSK 4'],
  ['救命', 'cứu với, cứu mạng', 'Giao tiếp', 'Đời sống'],
  ['小心', 'cẩn thận, coi chừng', 'Giao tiếp', 'HSK 3'],

  // === CẢM XÚC & TÍNH CÁCH ===
  ['幸福', 'hạnh phúc', 'Cảm xúc', 'HSK 4'],
  ['开心', 'vui vẻ, mở lòng', 'Cảm xúc', 'HSK 3'],
  ['难过', 'buồn bã, đau lòng', 'Cảm xúc', 'HSK 3'],
  ['伤心', 'đau lòng, tổn thương', 'Cảm xúc', 'HSK 4'],
  ['生气', 'tức giận, giận dỗi', 'Cảm xúc', 'HSK 3'],
  ['担心', 'lo lắng', 'Cảm xúc', 'HSK 3'],
  ['害怕', 'sợ hãi', 'Cảm xúc', 'HSK 3'],
  ['紧张', 'căng thẳng, hồi hộp', 'Cảm xúc', 'HSK 4'],
  ['满意', 'hài lòng, vừa ý', 'Cảm xúc', 'HSK 3'],
  ['失望', 'thất vọng', 'Cảm xúc', 'HSK 4'],
  ['后悔', 'hối hận', 'Cảm xúc', 'HSK 4'],
  ['羡慕', 'ngưỡng mộ, ghen tị', 'Cảm xúc', 'HSK 4'],
  ['骄傲', 'tự hào, kiêu ngạo', 'Cảm xúc', 'HSK 4'],
  ['害羞', 'ngại ngùng, xấu hổ', 'Cảm xúc', 'HSK 4'],
  ['孤单', 'cô đơn', 'Cảm xúc', 'HSK 4'],
  ['无聊', 'nhàm chán', 'Cảm xúc', 'HSK 4'],
  ['感动', 'cảm động', 'Cảm xúc', 'HSK 4'],
  ['兴奋', 'hưng phấn, hào hứng', 'Cảm xúc', 'HSK 4'],
  ['放松', 'thư giãn, thả lỏng', 'Cảm xúc', 'HSK 4'],
  ['安静', 'yên tĩnh', 'Cảm xúc', 'HSK 3'],
  ['热闹', 'náo nhiệt, nhộn nhịp', 'Cảm xúc', 'HSK 3'],
  ['可爱', 'đáng yêu, dễ thương', 'Cảm xúc', 'HSK 3'],
  ['聪明', 'thông minh', 'Cảm xúc', 'HSK 3'],
  ['勇敢', 'dũng cảm', 'Cảm xúc', 'HSK 4'],
  ['诚实', 'thật thà, trung thực', 'Cảm xúc', 'HSK 4'],
  ['善良', 'lương thiện, tốt bụng', 'Cảm xúc', 'HSK 4'],
  ['温柔', 'dịu dàng', 'Cảm xúc', 'Đời sống'],
  ['耐心', 'kiên nhẫn', 'Cảm xúc', 'HSK 4'],
  ['热情', 'nhiệt tình', 'Cảm xúc', 'HSK 3'],
  ['认真', 'nghiêm túc, chăm chỉ', 'Cảm xúc', 'HSK 3'],
  ['仔细', 'cẩn thận, tỉ mỉ', 'Cảm xúc', 'HSK 4'],
  ['礼貌', 'lễ phép, lịch sự', 'Cảm xúc', 'HSK 4'],
  ['幽默', 'hài hước', 'Cảm xúc', 'HSK 4'],
  ['懒', 'lười biếng', 'Cảm xúc', 'HSK 4'],

  // === ẨM THỰC & ĐỒ UỐNG ===
  ['火锅', 'lẩu', 'Ẩm thực', 'Đời sống'],
  ['烤肉', 'thịt nướng', 'Ẩm thực', 'Đời sống'],
  ['牛肉', 'thịt bò', 'Ẩm thực', 'HSK 2'],
  ['猪肉', 'thịt heo, thịt lợn', 'Ẩm thực', 'HSK 3'],
  ['鸡肉', 'thịt gà', 'Ẩm thực', 'HSK 3'],
  ['羊肉', 'thịt dê, thịt cừu', 'Ẩm thực', 'HSK 2'],
  ['海鲜', 'hải sản', 'Ẩm thực', 'Đời sống'],
  ['蔬菜', 'rau củ', 'Ẩm thực', 'HSK 4'],
  ['豆腐', 'đậu phụ', 'Ẩm thực', 'Đời sống'],
  ['炒饭', 'cơm chiên, cơm rang', 'Ẩm thực', 'Đời sống'],
  ['河粉', 'phở', 'Ẩm thực', 'Đời sống'],
  ['春卷', 'nem rán, chả giò, gỏi cuốn', 'Ẩm thực', 'Đời sống'],
  ['汤', 'canh, súp', 'Ẩm thực', 'HSK 4'],
  ['粥', 'cháo', 'Ẩm thực', 'Đời sống'],
  ['果汁', 'nước ép trái cây', 'Ẩm thực', 'HSK 3'],
  ['啤酒', 'bia', 'Ẩm thực', 'HSK 3'],
  ['绿茶', 'trà xanh', 'Ẩm thực', 'HSK 3'],
  ['红茶', 'hồng trà, trà đen', 'Ẩm thực', 'HSK 3'],
  ['豆浆', 'sữa đậu nành', 'Ẩm thực', 'Đời sống'],
  ['冰水', 'nước đá, nước lạnh', 'Ẩm thực', 'Đời sống'],
  ['香蕉', 'quả chuối', 'Ẩm thực', 'HSK 3'],
  ['西瓜', 'dưa hấu', 'Ẩm thực', 'HSK 2'],
  ['葡萄', 'quả nho', 'Ẩm thực', 'HSK 4'],
  ['草莓', 'dâu tây', 'Ẩm thực', 'Đời sống'],
  ['芒果', 'quả xoài', 'Ẩm thực', 'Đời sống'],
  ['橘子', 'quả quýt, cam', 'Ẩm thực', 'Đời sống'],
  ['柠檬', 'quả chanh', 'Ẩm thực', 'Đời sống'],
  ['甜', 'ngọt', 'Ẩm thực', 'HSK 3'],
  ['酸', 'chua', 'Ẩm thực', 'HSK 4'],
  ['辣', 'cay', 'Ẩm thực', 'HSK 4'],
  ['咸', 'mặn', 'Ẩm thực', 'HSK 4'],
  ['苦', 'đắng, cực khổ', 'Ẩm thực', 'HSK 4'],
  ['香', 'thơm', 'Ẩm thực', 'HSK 3'],
  ['新鲜', 'tươi mới', 'Ẩm thực', 'HSK 3'],
  ['饿', 'đói bụng', 'Ẩm thực', 'HSK 3'],
  ['渴', 'khát nước', 'Ẩm thực', 'HSK 3'],
  ['饱', 'no bụng', 'Ẩm thực', 'HSK 3'],
  ['筷子', 'đôi đũa', 'Ẩm thực', 'HSK 3'],
  ['碗', 'cái bát, cái chén', 'Ẩm thực', 'HSK 3'],
  ['盘子', 'cái đĩa', 'Ẩm thực', 'HSK 3'],
  ['勺子', 'cái thìa, cái muỗng', 'Ẩm thực', 'HSK 4'],
  ['菜单', 'thực đơn, menu', 'Ẩm thực', 'HSK 3'],
  ['点菜', 'gọi món', 'Ẩm thực', 'HSK 3'],
  ['买单', 'thanh toán tiền ăn', 'Ẩm thực', 'Đời sống'],
  ['外卖', 'đồ ăn giao tận nơi', 'Ẩm thực', 'Đời sống'],

  // === HỌC TẬP & TRƯỜNG LỚP ===
  ['学校', 'trường học', 'Học tập', 'HSK 1'],
  ['校长', 'hiệu trưởng', 'Học tập', 'HSK 3'],
  ['教授', 'giáo sư', 'Học tập', 'HSK 4'],
  ['专业', 'chuyên ngành', 'Học tập', 'HSK 4'],
  ['作业', 'bài tập về nhà', 'Học tập', 'HSK 3'],
  ['考试', 'thi cử, bài thi', 'Học tập', 'HSK 2'],
  ['成绩', 'thành tích, điểm số', 'Học tập', 'HSK 3'],
  ['毕业', 'tốt nghiệp', 'Học tập', 'HSK 4'],
  ['留学', 'du học', 'Học tập', 'HSK 4'],
  ['图书馆', 'thư viện', 'Học tập', 'HSK 3'],
  ['词典', 'từ điển', 'Học tập', 'HSK 3'],
  ['字典', 'tự điển', 'Học tập', 'HSK 3'],
  ['笔记本', 'vở ghi chép, laptop', 'Học tập', 'HSK 3'],
  ['铅笔', 'bút chì', 'Học tập', 'HSK 2'],
  ['黑板', 'bảng đen', 'Học tập', 'HSK 3'],
  ['练习', 'luyện tập, bài tập', 'Học tập', 'HSK 3'],
  ['复习', 'ôn tập', 'Học tập', 'HSK 3'],
  ['预习', 'chuẩn bị bài trước', 'Học tập', 'HSK 4'],
  ['翻译', 'phiên dịch, dịch thuật', 'Học tập', 'HSK 4'],
  ['语法', 'ngữ pháp', 'Học tập', 'HSK 4'],
  ['发音', 'phát âm', 'Học tập', 'Đời sống'],
  ['声调', 'thanh điệu', 'Học tập', 'Đời sống'],
  ['笔画', 'nét chữ Hán', 'Học tập', 'Đời sống'],
  ['部首', 'bộ thủ', 'Học tập', 'Đời sống'],
  ['书法', 'thư pháp', 'Thư pháp', 'Đời sống'],
  ['毛笔', 'bút lông', 'Thư pháp', 'Đời sống'],
  ['知识', 'kiến thức, tri thức', 'Học tập', 'HSK 4'],
  ['文化', 'văn hóa', 'Học tập', 'HSK 3'],
  ['历史', 'lịch sử', 'Học tập', 'HSK 3'],
  ['数学', 'toán học', 'Học tập', 'HSK 3'],
  ['科学', 'khoa học', 'Học tập', 'HSK 4'],
  ['音乐', 'âm nhạc', 'Học tập', 'HSK 3'],
  ['艺术', 'nghệ thuật', 'Học tập', 'HSK 4'],
  ['清楚', 'rõ ràng', 'Học tập', 'HSK 3'],
  ['简单', 'đơn giản', 'Học tập', 'HSK 3'],
  ['复杂', 'phức tạp', 'Học tập', 'HSK 4'],
  ['容易', 'dễ dàng', 'Học tập', 'HSK 3'],
  ['困难', 'khó khăn', 'Học tập', 'HSK 4'],
  ['提高', 'nâng cao, cải thiện', 'Học tập', 'HSK 3'],
  ['进步', 'tiến bộ', 'Học tập', 'HSK 4'],
  ['聪明', 'thông minh', 'Học tập', 'HSK 3'],

  // === CÔNG VIỆC & SỰ NGHIỆP ===
  ['办公室', 'văn phòng làm việc', 'Công việc', 'HSK 3'],
  ['同事', 'đồng nghiệp', 'Công việc', 'HSK 3'],
  ['老板', 'ông chủ, sếp', 'Công việc', 'Đời sống'],
  ['经理', 'giám đốc, quản lý', 'Công việc', 'HSK 3'],
  ['员工', 'nhân viên', 'Công việc', 'Đời sống'],
  ['开会', 'họp, mở cuộc họp', 'Công việc', 'HSK 3'],
  ['会议', 'hội nghị, cuộc họp', 'Công việc', 'HSK 3'],
  ['加班', 'tăng ca, làm thêm giờ', 'Công việc', 'HSK 4'],
  ['请假', 'xin nghỉ phép', 'Công việc', 'HSK 3'],
  ['工资', 'tiền lương', 'Công việc', 'HSK 4'],
  ['奖金', 'tiền thưởng', 'Công việc', 'HSK 4'],
  ['面试', 'phỏng vấn', 'Công việc', 'HSK 4'],
  ['简历', 'hồ sơ xin việc (CV)', 'Công việc', 'Đời sống'],
  ['经验', 'kinh nghiệm', 'Công việc', 'HSK 4'],
  ['机会', 'cơ hội', 'Công việc', 'HSK 3'],
  ['计划', 'kế hoạch', 'Công việc', 'HSK 4'],
  ['目标', 'mục tiêu', 'Công việc', 'HSK 4'],
  ['任务', 'nhiệm vụ', 'Công việc', 'HSK 4'],
  ['责任', 'trách nhiệm', 'Công việc', 'HSK 4'],
  ['成功', 'thành công', 'Công việc', 'HSK 4'],
  ['失败', 'thất bại', 'Công việc', 'HSK 4'],
  ['合作', 'hợp tác', 'Công việc', 'HSK 4'],
  ['发展', 'phát triển', 'Công việc', 'HSK 4'],
  ['职业', 'nghề nghiệp', 'Công việc', 'HSK 4'],
  ['律师', 'luật sư', 'Công việc', 'HSK 4'],
  ['记者', 'phóng viên, nhà báo', 'Công việc', 'HSK 4'],
  ['警察', 'cảnh sát, công an', 'Công việc', 'HSK 4'],
  ['司机', 'tài xế, lái xe', 'Công việc', 'HSK 3'],
  ['厨师', 'đầu bếp', 'Công việc', 'Đời sống'],
  ['工程师', 'kỹ sư', 'Công việc', 'Đời sống'],

  // === GIA ĐÌNH & QUAN HỆ ===
  ['父母', 'bố mẹ, cha mẹ', 'Gia đình', 'HSK 4'],
  ['亲戚', 'họ hàng, thân thích', 'Gia đình', 'HSK 4'],
  ['叔叔', 'chú, cậu', 'Gia đình', 'HSK 3'],
  ['阿姨', 'cô, dì', 'Gia đình', 'HSK 3'],
  ['舅舅', 'cậu (anh/em mẹ)', 'Gia đình', 'Đời sống'],
  ['姑姑', 'cô (chị/em bố)', 'Gia đình', 'Đời sống'],
  ['外公', 'ông ngoại', 'Gia đình', 'Đời sống'],
  ['外婆', 'bà ngoại', 'Gia đình', 'Đời sống'],
  ['孙子', 'cháu nội trai', 'Gia đình', 'HSK 4'],
  ['结婚', 'kết hôn, cưới', 'Gia đình', 'HSK 3'],
  ['爱情', 'tình yêu', 'Gia đình', 'HSK 4'],
  ['约会', 'hẹn hò', 'Gia đình', 'HSK 4'],
  ['分手', 'chia tay', 'Gia đình', 'Đời sống'],
  ['邻居', 'hàng xóm', 'Gia đình', 'HSK 3'],
  ['客人', 'khách', 'Gia đình', 'HSK 3'],
  ['主人', 'chủ nhà', 'Gia đình', 'Đời sống'],
  ['关系', 'mối quan hệ', 'Gia đình', 'HSK 3'],
  ['关心', 'quan tâm', 'Gia đình', 'HSK 3'],
  ['尊重', 'tôn trọng', 'Gia đình', 'HSK 4'],

  // === MUA SẮM, TIỀN BẠC & QUẦN ÁO ===
  ['银行', 'ngân hàng', 'Đời sống', 'HSK 3'],
  ['现金', 'tiền mặt', 'Đời sống', 'HSK 4'],
  ['信用卡', 'thẻ tín dụng', 'Đời sống', 'HSK 3'],
  ['微信', 'WeChat', 'Đời sống', 'Đời sống'],
  ['打折', 'giảm giá, khuyến mãi', 'Đời sống', 'HSK 4'],
  ['免费', 'miễn phí', 'Đời sống', 'HSK 4'],
  ['价格', 'giá cả', 'Đời sống', 'HSK 4'],
  ['质量', 'chất lượng', 'Đời sống', 'HSK 4'],
  ['购物', 'mua sắm', 'Đời sống', 'HSK 4'],
  ['收据', 'hóa đơn, biên lai', 'Đời sống', 'Đời sống'],
  ['衬衫', 'áo sơ mi', 'Đời sống', 'HSK 3'],
  ['外套', 'áo khoác', 'Đời sống', 'Đời sống'],
  ['毛衣', 'áo len', 'Đời sống', 'Đời sống'],
  ['裙子', 'váy, đầm', 'Đời sống', 'HSK 3'],
  ['鞋子', 'giày dép', 'Đời sống', 'HSK 3'],
  ['运动鞋', 'giày thể thao', 'Đời sống', 'Đời sống'],
  ['袜子', 'tất, vớ', 'Đời sống', 'HSK 4'],
  ['帽子', 'mũ, nón', 'Đời sống', 'HSK 3'],
  ['眼镜', 'kính mắt', 'Đời sống', 'HSK 3'],
  ['雨伞', 'ô, dù che mưa', 'Đời sống', 'HSK 3'],
  ['钱包', 'ví tiền', 'Đời sống', 'Đời sống'],
  ['钥匙', 'chìa khóa', 'Đời sống', 'HSK 4'],
  ['黄色', 'màu vàng', 'Đời sống', 'HSK 3'],
  ['蓝色', 'màu xanh dương', 'Đời sống', 'HSK 3'],
  ['紫色', 'màu tím', 'Đời sống', 'Đời sống'],
  ['粉色', 'màu hồng', 'Đời sống', 'Đời sống'],
  ['灰色', 'màu xám', 'Đời sống', 'Đời sống'],

  // === NHÀ CỬA & ĐỒ DÙNG ===
  ['房子', 'ngôi nhà, căn nhà', 'Đời sống', 'HSK 3'],
  ['公寓', 'chung cư, căn hộ', 'Đời sống', 'Đời sống'],
  ['客厅', 'phòng khách', 'Đời sống', 'HSK 4'],
  ['卧室', 'phòng ngủ', 'Đời sống', 'HSK 4'],
  ['厨房', 'nhà bếp', 'Đời sống', 'HSK 3'],
  ['洗手间', 'nhà vệ sinh', 'Đời sống', 'HSK 3'],
  ['阳台', 'ban công', 'Đời sống', 'Đời sống'],
  ['窗户', 'cửa sổ', 'Đời sống', 'HSK 4'],
  ['电梯', 'thang máy', 'Đời sống', 'HSK 3'],
  ['楼梯', 'cầu thang bộ', 'Đời sống', 'Đời sống'],
  ['空调', 'điều hòa, máy lạnh', 'Đời sống', 'HSK 3'],
  ['冰箱', 'tủ lạnh', 'Đời sống', 'HSK 3'],
  ['洗衣机', 'máy giặt', 'Đời sống', 'HSK 4'],
  ['沙发', 'ghế sofa', 'Đời sống', 'HSK 4'],
  ['镜子', 'cái gương', 'Đời sống', 'HSK 4'],
  ['牙刷', 'bàn chải đánh răng', 'Đời sống', 'HSK 4'],
  ['牙膏', 'kem đánh răng', 'Đời sống', 'HSK 4'],
  ['毛巾', 'khăn mặt, khăn tắm', 'Đời sống', 'HSK 4'],
  ['肥皂', 'xà phòng', 'Đời sống', 'Đời sống'],
  ['垃圾', 'rác', 'Đời sống', 'HSK 4'],
  ['打扫', 'quét dọn, dọn dẹp', 'Đời sống', 'HSK 3'],
  ['整理', 'sắp xếp, chỉnh lý', 'Đời sống', 'HSK 4'],
  ['干净', 'sạch sẽ', 'Đời sống', 'HSK 3'],

  // === ĐI LẠI, DU LỊCH & QUỐC GIA ===
  ['越南', 'Việt Nam', 'Du lịch', 'Đời sống'],
  ['河内', 'Hà Nội', 'Du lịch', 'Đời sống'],
  ['胡志明市', 'TP. Hồ Chí Minh', 'Du lịch', 'Đời sống'],
  ['上海', 'Thượng Hải', 'Du lịch', 'Đời sống'],
  ['日本', 'Nhật Bản', 'Du lịch', 'Đời sống'],
  ['韩国', 'Hàn Quốc', 'Du lịch', 'Đời sống'],
  ['美国', 'Mỹ, Hoa Kỳ', 'Du lịch', 'Đời sống'],
  ['英国', 'nước Anh', 'Du lịch', 'Đời sống'],
  ['地铁', 'tàu điện ngầm', 'Du lịch', 'HSK 3'],
  ['高铁', 'tàu cao tốc', 'Du lịch', 'Đời sống'],
  ['摩托车', 'xe máy, mô tô', 'Du lịch', 'Đời sống'],
  ['自行车', 'xe đạp', 'Du lịch', 'HSK 3'],
  ['船', 'thuyền, tàu thủy', 'Du lịch', 'HSK 3'],
  ['护照', 'hộ chiếu', 'Du lịch', 'HSK 3'],
  ['签证', 'thị thực (visa)', 'Du lịch', 'HSK 4'],
  ['行李箱', 'vali hành lý', 'Du lịch', 'HSK 3'],
  ['地图', 'bản đồ', 'Du lịch', 'HSK 3'],
  ['导游', 'hướng dẫn viên du lịch', 'Du lịch', 'HSK 4'],
  ['风景', 'phong cảnh', 'Du lịch', 'HSK 4'],
  ['拍照', 'chụp ảnh', 'Du lịch', 'Đời sống'],
  ['照片', 'bức ảnh', 'Du lịch', 'HSK 3'],
  ['出发', 'xuất phát, khởi hành', 'Du lịch', 'HSK 4'],
  ['到达', 'đến nơi', 'Du lịch', 'Đời sống'],
  ['迷路', 'lạc đường', 'Du lịch', 'HSK 4'],
  ['堵车', 'tắc đường, kẹt xe', 'Du lịch', 'HSK 4'],
  ['安全', 'an toàn', 'Du lịch', 'HSK 4'],
  ['危险', 'nguy hiểm', 'Du lịch', 'HSK 4'],
  ['交通', 'giao thông', 'Du lịch', 'HSK 4'],
  ['公园', 'công viên', 'Du lịch', 'HSK 3'],
  ['街道', 'đường phố', 'Du lịch', 'HSK 3'],
  ['城市', 'thành phố', 'Du lịch', 'HSK 3'],
  ['农村', 'nông thôn', 'Du lịch', 'HSK 4'],
  ['世界', 'thế giới', 'Du lịch', 'HSK 3'],

  // === THỜI GIAN & LỄ TẾT ===
  ['周末', 'cuối tuần', 'Thời gian', 'HSK 3'],
  ['假期', 'kỳ nghỉ', 'Thời gian', 'HSK 4'],
  ['春节', 'Tết Nguyên Đán', 'Thời gian', 'HSK 3'],
  ['中秋节', 'Tết Trung Thu', 'Thời gian', 'Đời sống'],
  ['节日', 'ngày lễ', 'Thời gian', 'HSK 3'],
  ['春天', 'mùa xuân', 'Thời gian', 'HSK 3'],
  ['夏天', 'mùa hè', 'Thời gian', 'HSK 3'],
  ['秋天', 'mùa thu', 'Thời gian', 'HSK 3'],
  ['冬天', 'mùa đông', 'Thời gian', 'HSK 3'],
  ['刚才', 'vừa nãy', 'Thời gian', 'HSK 3'],
  ['马上', 'ngay lập tức', 'Thời gian', 'HSK 3'],
  ['将来', 'tương lai, sau này', 'Thời gian', 'HSK 4'],
  ['永远', 'mãi mãi, vĩnh viễn', 'Thời gian', 'HSK 4'],
  ['经常', 'thường xuyên', 'Thời gian', 'HSK 3'],
  ['平时', 'bình thường, ngày thường', 'Thời gian', 'HSK 4'],
  ['偶尔', 'thỉnh thoảng, đôi khi', 'Thời gian', 'HSK 4'],
  ['按时', 'đúng giờ, đúng hạn', 'Thời gian', 'HSK 4'],
  ['迟到', 'đến muộn, đi trễ', 'Thời gian', 'HSK 3'],

  // === THIÊN NHIÊN & ĐỘNG VẬT ===
  ['太阳', 'mặt trời', 'Thiên nhiên', 'HSK 3'],
  ['月亮', 'mặt trăng', 'Thiên nhiên', 'HSK 3'],
  ['星星', 'ngôi sao', 'Thiên nhiên', 'Đời sống'],
  ['天空', 'bầu trời', 'Thiên nhiên', 'Đời sống'],
  ['云', 'mây', 'Thiên nhiên', 'HSK 3'],
  ['刮风', 'gió thổi, nổi gió', 'Thiên nhiên', 'HSK 3'],
  ['晴天', 'ngày nắng, trời quang', 'Thiên nhiên', 'HSK 2'],
  ['阴天', 'trời âm u, nhiều mây', 'Thiên nhiên', 'HSK 2'],
  ['暖和', 'ấm áp', 'Thiên nhiên', 'HSK 4'],
  ['凉快', 'mát mẻ', 'Thiên nhiên', 'HSK 4'],
  ['大海', 'biển cả', 'Thiên nhiên', 'Đời sống'],
  ['河', 'dòng sông', 'Thiên nhiên', 'HSK 3'],
  ['湖', 'hồ nước', 'Thiên nhiên', 'Đời sống'],
  ['森林', 'khu rừng', 'Thiên nhiên', 'HSK 4'],
  ['树', 'cái cây', 'Thiên nhiên', 'HSK 3'],
  ['草', 'cỏ', 'Thiên nhiên', 'HSK 3'],
  ['空气', 'không khí', 'Thiên nhiên', 'HSK 4'],
  ['环境', 'môi trường', 'Thiên nhiên', 'HSK 3'],
  ['保护', 'bảo vệ', 'Thiên nhiên', 'HSK 4'],
  ['动物', 'động vật', 'Thiên nhiên', 'HSK 3'],
  ['熊猫', 'gấu trúc', 'Thiên nhiên', 'HSK 3'],
  ['老虎', 'con hổ', 'Thiên nhiên', 'HSK 4'],
  ['兔子', 'con thỏ', 'Thiên nhiên', 'Đời sống'],
  ['鸟', 'con chim', 'Thiên nhiên', 'HSK 3'],
  ['马', 'con ngựa', 'Thiên nhiên', 'HSK 3'],

  // === CÔNG NGHỆ, GIẢI TRÍ & ĐỜI SỐNG ===
  ['网络', 'mạng internet', 'Đời sống', 'HSK 4'],
  ['密码', 'mật khẩu', 'Đời sống', 'HSK 4'],
  ['充电', 'sạc pin', 'Đời sống', 'Đời sống'],
  ['发短信', 'nhắn tin', 'Đời sống', 'HSK 4'],
  ['电子邮件', 'thư điện tử (email)', 'Đời sống', 'HSK 3'],
  ['新闻', 'tin tức, thời sự', 'Đời sống', 'HSK 3'],
  ['游戏', 'trò chơi, game', 'Đời sống', 'HSK 3'],
  ['唱歌', 'ca hát', 'Đời sống', 'HSK 2'],
  ['跳舞', 'nhảy múa', 'Đời sống', 'HSK 2'],
  ['散步', 'đi dạo', 'Đời sống', 'HSK 4'],
  ['聊天', 'trò chuyện, tán gẫu', 'Đời sống', 'HSK 3'],
  ['习惯', 'thói quen, quen với', 'Đời sống', 'HSK 3'],
  ['生活', 'cuộc sống, sinh hoạt', 'Đời sống', 'HSK 4'],
  ['改变', 'thay đổi', 'Đời sống', 'HSK 4'],
  ['决定', 'quyết định', 'Đời sống', 'HSK 3'],
  ['选择', 'lựa chọn', 'Đời sống', 'HSK 3'],
  ['解决', 'giải quyết', 'Đời sống', 'HSK 3'],
  ['办法', 'cách làm, biện pháp', 'Đời sống', 'HSK 3'],
  ['方法', 'phương pháp', 'Đời sống', 'HSK 4'],
  ['原因', 'nguyên nhân', 'Đời sống', 'HSK 4'],
  ['结果', 'kết quả', 'Đời sống', 'HSK 4'],
  ['重要', 'quan trọng', 'Đời sống', 'HSK 3'],
  ['特别', 'đặc biệt', 'Đời sống', 'HSK 3'],
  ['普通', 'bình thường, phổ thông', 'Đời sống', 'HSK 3'],
  ['真正', 'thực sự, chân chính', 'Đời sống', 'HSK 4'],
];

function guessCategoryForHskLesson(lessonTitle) {
  const t = lessonTitle.toLowerCase();
  if (t.includes('chào') || t.includes('giới thiệu') || t.includes('mời khách')) return 'Giao tiếp';
  if (t.includes('gia đình') || t.includes('thăm nhà') || t.includes('quan hệ')) return 'Gia đình';
  if (t.includes('ngày') || t.includes('giờ') || t.includes('khoảng cách')) return 'Thời gian';
  if (t.includes('đi lại') || t.includes('sân bay') || t.includes('phương tiện') || t.includes('du lịch')) return 'Du lịch';
  if (t.includes('học') || t.includes('đại học')) return 'Học tập';
  if (t.includes('mua sắm') || t.includes('quần áo')) return 'Đời sống';
  if (t.includes('thời tiết') || t.includes('sức khỏe')) return 'Sức khỏe';
  if (t.includes('gọi món')) return 'Ẩm thực';
  if (t.includes('sinh nhật') || t.includes('tương phản')) return 'Cảm xúc';
  if (t.includes('làm việc')) return 'Công việc';
  return 'Đời sống';
}

function safeAutoPinyin(word) {
  try {
    return pinyin(word, { toneType: 'symbol' });
  } catch {
    return '';
  }
}

/**
 * Xây dựng bộ Kho từ vựng mặc định đầy đủ (~750+ từ không trùng lặp):
 * 1. Giữ nguyên 48 từ mẫu có sẵn mẹo nhớ & câu ví dụ chi tiết ở đầu.
 * 2. Gộp toàn bộ từ vựng HSK 1 & HSK 2 từ 24 bài giáo trình.
 * 3. Gộp hơn 330+ từ HSK 3–4 & từ vựng thực tế hàng ngày (Sức khỏe, Ẩm thực, Cảm xúc, Công việc, Du lịch...).
 */
export const FULL_BUILTIN_VOCABULARY = (() => {
  const map = new Map();
  let orderCounter = 1;

  // 1. Từ mẫu chi tiết ban đầu
  for (const item of INITIAL_VOCABULARY) {
    map.set(item.word, {
      ...item,
      builtin: true,
    });
    orderCounter += 1;
  }

  // 2. Từ vựng 24 bài HSK 1 & HSK 2
  for (const lesson of HSK_LESSONS) {
    const cat = guessCategoryForHskLesson(lesson.title);
    for (const w of lesson.words) {
      const cleanWord = extractHanziChars(w.word).join('');
      if (!cleanWord) continue;
      if (map.has(cleanWord)) {
        // Nếu đã có nhưng nghĩa mới bổ sung thêm sắc thái khác, ghép nhẹ để tìm kiếm phong phú hơn
        const existing = map.get(cleanWord);
        if (w.meaning && !existing.meaning.toLowerCase().includes(w.meaning.toLowerCase())) {
          existing.meaning = `${existing.meaning}; ${w.meaning}`;
        }
        continue;
      }
      map.set(cleanWord, {
        id: `v-hsk-${lesson.id}-${orderCounter++}`,
        word: cleanWord,
        pinyin: w.pinyin || safeAutoPinyin(cleanWord),
        hanViet: '',
        meaning: w.meaning,
        level: lesson.book,
        category: cat,
        mnemonic: `Từ vựng thuộc ${lesson.code}: ${lesson.title}.`,
        practiceCount: 0,
        mastered: false,
        favorite: false,
        builtin: true,
        createdAt: 1700000000000 + orderCounter,
      });
    }
  }

  // 3. Từ vựng thực tế HSK 3–4 & Đời sống
  for (const [rawWord, meaning, category, level] of EXTRA_PRACTICAL_WORDS) {
    const cleanWord = extractHanziChars(rawWord).join('');
    if (!cleanWord) continue;
    if (map.has(cleanWord)) {
      const existing = map.get(cleanWord);
      if (meaning && !existing.meaning.toLowerCase().includes(meaning.toLowerCase())) {
        existing.meaning = `${existing.meaning}; ${meaning}`;
      }
      continue;
    }
    map.set(cleanWord, {
      id: `v-extra-${orderCounter++}`,
      word: cleanWord,
      pinyin: safeAutoPinyin(cleanWord),
      hanViet: '',
      meaning,
      level,
      category,
      mnemonic: '',
      practiceCount: 0,
      mastered: false,
      favorite: false,
      builtin: true,
      createdAt: 1700001000000 + orderCounter,
    });
  }

  return Array.from(map.values());
})();

export const EXPANDED_CATEGORIES = [
  'Tất cả',
  'Giao tiếp',
  'Sức khỏe',
  'Ẩm thực',
  'Học tập',
  'Gia đình',
  'Cảm xúc',
  'Công việc',
  'Du lịch',
  'Thời gian',
  'Thiên nhiên',
  'Đời sống',
  'Số đếm',
  'Thư pháp',
  'Tự thêm',
];

export const EXPANDED_LEVELS = [
  'Tất cả',
  'HSK 1',
  'HSK 2',
  'HSK 3',
  'HSK 4',
  'Đời sống',
  'Thư pháp',
  'Tự thêm',
];
