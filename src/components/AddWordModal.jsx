import React, { useEffect, useState } from 'react';
import { pinyin } from 'pinyin-pro';
import { X, Sparkles } from 'lucide-react';
import { CHAR_INFO_MAP, extractHanziChars } from '../data/vocabulary';
import { EXPANDED_CATEGORIES } from '../data/expandedVocab';

const LEVEL_OPTIONS = ['HSK 1', 'HSK 2', 'HSK 3', 'HSK 4', 'HSK 5', 'HSK 6', 'Đời sống', 'Thư pháp', 'Tự thêm'];
const CATEGORY_OPTIONS = EXPANDED_CATEGORIES.filter((c) => c !== 'Tất cả');

export default function AddWordModal({ open, initialWord, editingItem, onClose, onSave }) {
  const [word, setWord] = useState('');
  const [py, setPy] = useState('');
  const [hanViet, setHanViet] = useState('');
  const [meaning, setMeaning] = useState('');
  const [level, setLevel] = useState('Tự thêm');
  const [category, setCategory] = useState('Tự thêm');
  const [mnemonic, setMnemonic] = useState('');
  const [exampleZh, setExampleZh] = useState('');
  const [exampleVi, setExampleVi] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setError('');
    if (editingItem) {
      setWord(editingItem.word || '');
      setPy(editingItem.pinyin || '');
      setHanViet(editingItem.hanViet || '');
      setMeaning(editingItem.meaning || '');
      setLevel(editingItem.level || 'Tự thêm');
      setCategory(editingItem.category || 'Tự thêm');
      setMnemonic(editingItem.mnemonic || '');
      setExampleZh(editingItem.example?.zh || '');
      setExampleVi(editingItem.example?.vi || '');
    } else if (initialWord) {
      setWord(initialWord);
      setPy(autoPinyin(initialWord));
      setHanViet(autoHanViet(initialWord));
      setMeaning('');
      setLevel('Tự thêm');
      setCategory('Tự thêm');
      setMnemonic('');
      setExampleZh('');
      setExampleVi('');
    } else {
      setWord('');
      setPy('');
      setHanViet('');
      setMeaning('');
      setLevel('Tự thêm');
      setCategory('Tự thêm');
      setMnemonic('');
      setExampleZh('');
      setExampleVi('');
    }
  }, [open, editingItem, initialWord]);

  if (!open) return null;

  const autoPinyin = (val) => {
    const chars = extractHanziChars(val);
    if (!chars.length) return '';
    try {
      return pinyin(chars.join(''), { toneType: 'symbol' });
    } catch {
      return '';
    }
  };

  const autoHanViet = (val) => {
    const chars = extractHanziChars(val);
    const parts = chars.map((c) => CHAR_INFO_MAP[c]?.hanViet).filter(Boolean);
    return parts.length === chars.length && parts.length > 0 ? parts.join(' ') : '';
  };

  const handleWordChange = (val) => {
    setWord(val);
    const generated = autoPinyin(val);
    if (generated) setPy(generated);
    const hv = autoHanViet(val);
    if (hv && !hanViet) setHanViet(hv);
  };

  const detectedChars = extractHanziChars(word);

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleaned = extractHanziChars(word).join('');
    if (!cleaned) {
      setError('Vui lòng nhập ít nhất 1 chữ Hán hợp lệ (VD: 幸福, 咖啡, 加油).');
      return;
    }
    if (!meaning.trim()) {
      setError('Vui lòng nhập nghĩa tiếng Việt để dễ ôn tập.');
      return;
    }

    const payload = {
      id: editingItem?.id || `v-custom-${Date.now()}`,
      word: cleaned,
      pinyin: py.trim() || autoPinyin(cleaned),
      hanViet: hanViet.trim(),
      meaning: meaning.trim(),
      level,
      category,
      mnemonic: mnemonic.trim(),
      example: exampleZh.trim()
        ? {
            zh: exampleZh.trim(),
            pinyin: autoPinyin(exampleZh.trim()),
            vi: exampleVi.trim(),
          }
        : undefined,
      practiceCount: editingItem?.practiceCount || 0,
      mastered: editingItem?.mastered || false,
      favorite: editingItem?.favorite || false,
      createdAt: editingItem?.createdAt || Date.now(),
    };

    onSave(payload, Boolean(editingItem));
    onClose();
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{editingItem ? 'Chỉnh sửa từ vựng' : 'Thêm từ tiếng Trung mới'}</h2>
          <button type="button" className="btn btn-ghost btn-icon" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {error && (
              <div
                style={{
                  background: 'var(--vermilion-soft)',
                  color: 'var(--vermilion)',
                  padding: '9px 12px',
                  borderRadius: 10,
                  fontSize: 13,
                  fontWeight: 500,
                }}
              >
                {error}
              </div>
            )}

            <div className="form-group">
              <label className="form-label">Chữ / Từ tiếng Trung *</label>
              <input
                type="text"
                className="form-control form-control-hanzi"
                value={word}
                onChange={(e) => handleWordChange(e.target.value)}
                placeholder="VD: 幸福, 咖啡, 加油..."
                autoFocus
              />
              {detectedChars.length > 0 && (
                <div style={{ fontSize: 12, color: 'var(--jade)', display: 'flex', alignItems: 'center', gap: 5 }}>
                  <Sparkles size={13} />
                  Đã nhận diện {detectedChars.length} chữ Hán — tự động phân tích nét viết & tạo Pinyin!
                </div>
              )}
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Pinyin (tự động điền)</label>
                <input
                  type="text"
                  className="form-control"
                  value={py}
                  onChange={(e) => setPy(e.target.value)}
                  placeholder="xìng fú"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Âm Hán Việt (tùy chọn)</label>
                <input
                  type="text"
                  className="form-control"
                  value={hanViet}
                  onChange={(e) => setHanViet(e.target.value)}
                  placeholder="Hạnh phúc"
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Nghĩa tiếng Việt *</label>
              <input
                type="text"
                className="form-control"
                value={meaning}
                onChange={(e) => setMeaning(e.target.value)}
                placeholder="VD: Hạnh phúc / Cà phê / Cố lên"
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Cấp độ</label>
                <select className="form-control" value={level} onChange={(e) => setLevel(e.target.value)}>
                  {LEVEL_OPTIONS.map((lv) => (
                    <option key={lv} value={lv}>
                      {lv}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Chủ đề</label>
                <select className="form-control" value={category} onChange={(e) => setCategory(e.target.value)}>
                  {CATEGORY_OPTIONS.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Mẹo nhớ bộ thủ / ghi chú (tùy chọn)</label>
              <textarea
                rows={2}
                className="form-control"
                value={mnemonic}
                onChange={(e) => setMnemonic(e.target.value)}
                placeholder="VD: Gồm bộ Thị (礻) + bộ Điền (田)..."
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Câu ví dụ tiếng Trung (tùy chọn)</label>
                <input
                  type="text"
                  className="form-control"
                  value={exampleZh}
                  onChange={(e) => setExampleZh(e.target.value)}
                  placeholder="VD: 祝你永远幸福！"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Dịch nghĩa ví dụ</label>
                <input
                  type="text"
                  className="form-control"
                  value={exampleVi}
                  onChange={(e) => setExampleVi(e.target.value)}
                  placeholder="VD: Chúc bạn mãi hạnh phúc!"
                />
              </div>
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn" onClick={onClose}>
              Hủy
            </button>
            <button type="submit" className="btn btn-primary">
              {editingItem ? 'Lưu thay đổi' : 'Lưu vào Kho từ'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
