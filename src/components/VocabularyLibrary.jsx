import React, { useMemo, useRef, useState } from 'react';
import {
  Search,
  Plus,
  Volume2,
  Star,
  CheckCircle2,
  PenTool,
  Pencil,
  Trash2,
  Download,
  Upload,
  BookOpen,
  Award,
  Flame,
  RotateCcw,
} from 'lucide-react';
import { CATEGORIES, CHAR_INFO_MAP, LEVELS, extractHanziChars } from '../data/vocabulary';
import { RADICAL_BY_CHAR } from '../data/radicals';
import { speakChinese } from '../utils/hanziLoader';
import { matchesSearchQuery } from '../utils/pinyinSearch';

export default function VocabularyLibrary({
  vocabulary,
  onPracticeWord,
  onOpenAddModal,
  onEditWord,
  onDeleteWord,
  onToggleFavorite,
  onToggleMastered,
  onExportJson,
  onImportJson,
  onResetDefaults,
}) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('Tất cả');
  const [level, setLevel] = useState('Tất cả');
  const [statusFilter, setStatusFilter] = useState('all'); // 'all' | 'favorite' | 'mastered' | 'learning'
  const fileInputRef = useRef(null);

  const stats = useMemo(() => {
    const total = vocabulary.length;
    const mastered = vocabulary.filter((w) => w.mastered).length;
    const totalChars = new Set(vocabulary.flatMap((w) => extractHanziChars(w.word))).size;
    const totalPractices = vocabulary.reduce((acc, w) => acc + (w.practiceCount || 0), 0);
    return { total, mastered, totalChars, totalPractices };
  }, [vocabulary]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return vocabulary.filter((item) => {
      if (category !== 'Tất cả' && item.category !== category) return false;
      if (level !== 'Tất cả' && item.level !== level) return false;
      if (statusFilter === 'favorite' && !item.favorite) return false;
      if (statusFilter === 'mastered' && !item.mastered) return false;
      if (statusFilter === 'learning' && item.mastered) return false;

      if (!q) return true;
      return matchesSearchQuery(q, {
        word: item.word,
        pinyinText: item.pinyin,
        meaning: item.meaning,
        hanViet: item.hanViet,
        extra: item.category,
      });
    });
  }, [vocabulary, query, category, level, statusFilter]);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      onImportJson(String(ev.target?.result || ''));
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div>
      {/* Thống kê tổng quan */}
      <div className="stats-row">
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'var(--vermilion-soft)', color: 'var(--vermilion)' }}>
            <BookOpen size={22} />
          </div>
          <div>
            <div className="stat-num">{stats.total}</div>
            <div className="stat-label">Từ vựng đã lưu</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'var(--indigo-soft)', color: 'var(--indigo)' }}>
            <span className="hanzi" style={{ fontSize: 22, fontWeight: 700 }}>字</span>
          </div>
          <div>
            <div className="stat-num">{stats.totalChars}</div>
            <div className="stat-label">Chữ Hán riêng biệt</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'var(--jade-soft)', color: 'var(--jade)' }}>
            <Award size={22} />
          </div>
          <div>
            <div className="stat-num">
              {stats.mastered} / {stats.total}
            </div>
            <div className="stat-label">Từ đã viết thuần thục</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'var(--amber-soft)', color: 'var(--amber)' }}>
            <Flame size={22} />
          </div>
          <div>
            <div className="stat-num">{stats.totalPractices}</div>
            <div className="stat-label">Tổng lượt hoàn thành</div>
          </div>
        </div>
      </div>

      {/* Thanh tìm kiếm & hành động */}
      <div className="toolbar">
        <div className="search-box">
          <Search size={17} color="var(--ink-muted)" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm bằng chữ Hán, Pinyin không dấu (nihao, ni hao, xuexi) hoặc tiếng Việt..."
          />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <select
            className="form-control"
            style={{ width: 'auto', padding: '8px 11px', fontSize: 13 }}
            value={level}
            onChange={(e) => setLevel(e.target.value)}
          >
            {LEVELS.map((lv) => (
              <option key={lv} value={lv}>
                {lv === 'Tất cả' ? 'Mọi cấp độ' : lv}
              </option>
            ))}
          </select>

          <select
            className="form-control"
            style={{ width: 'auto', padding: '8px 11px', fontSize: 13 }}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">Tất cả trạng thái</option>
            <option value="favorite">★ Yêu thích</option>
            <option value="learning">Đang luyện</option>
            <option value="mastered">✓ Đã thuộc</option>
          </select>

          <button type="button" className="btn btn-sm" onClick={onExportJson} title="Tải xuống bản sao lưu JSON">
            <Download size={15} />
            Xuất JSON
          </button>

          <button
            type="button"
            className="btn btn-sm"
            onClick={() => fileInputRef.current?.click()}
            title="Nhập danh sách từ từ file JSON"
          >
            <Upload size={15} />
            Nhập JSON
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            style={{ display: 'none' }}
            onChange={handleFileChange}
          />

          <button type="button" className="btn btn-primary btn-sm" onClick={onOpenAddModal}>
            <Plus size={16} />
            Thêm từ mới
          </button>
        </div>
      </div>

      {/* Bộ lọc Chủ đề */}
      <div className="filter-pills">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            className={`chip ${category === cat ? 'active' : ''}`}
            onClick={() => setCategory(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Danh sách thẻ từ */}
      {filtered.length === 0 ? (
        <div className="card empty-state">
          <div className="empty-state-glyph">墨</div>
          <div style={{ fontSize: 16, fontWeight: 600, color: 'var(--ink-primary)' }}>
            Không tìm thấy từ vựng phù hợp
          </div>
          <p style={{ fontSize: 13.5, margin: '6px 0 16px' }}>
            Bạn có thể xóa bộ lọc hoặc bấm nút bên dưới để thêm ngay từ tiếng Trung mới vào kho.
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 10, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => {
                setQuery('');
                setCategory('Tất cả');
                setLevel('Tất cả');
                setStatusFilter('all');
              }}
            >
              <RotateCcw size={14} />
              Xóa bộ lọc
            </button>
            <button type="button" className="btn btn-primary btn-sm" onClick={onOpenAddModal}>
              <Plus size={15} />
              Thêm từ mới
            </button>
          </div>
        </div>
      ) : (
        <div className="vocab-grid">
          {filtered.map((item) => {
            const itemChars = extractHanziChars(item.word);
            return (
              <div key={item.id} className="vocab-card">
                <div className="vocab-card-top">
                  <div>
                    <div
                      className="vocab-word"
                      onClick={() => onPracticeWord(item)}
                      title="Bấm để luyện viết từ này"
                    >
                      {item.word}
                    </div>
                    <div className="vocab-py">{item.pinyin}</div>
                  </div>

                  <div style={{ display: 'flex', gap: 4 }}>
                    <button
                      type="button"
                      className="btn btn-ghost btn-icon"
                      style={{ width: 32, height: 32 }}
                      onClick={() => speakChinese(item.word)}
                      title="Nghe phát âm"
                    >
                      <Volume2 size={16} />
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost btn-icon"
                      style={{
                        width: 32,
                        height: 32,
                        color: item.favorite ? 'var(--vermilion)' : 'var(--ink-muted)',
                      }}
                      onClick={() => onToggleFavorite(item.id)}
                      title="Yêu thích"
                    >
                      <Star size={16} fill={item.favorite ? 'currentColor' : 'none'} />
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost btn-icon"
                      style={{
                        width: 32,
                        height: 32,
                        color: item.mastered ? 'var(--jade)' : 'var(--ink-muted)',
                      }}
                      onClick={() => onToggleMastered(item.id)}
                      title={item.mastered ? 'Đã thuộc' : 'Đánh dấu đã thuộc'}
                    >
                      <CheckCircle2 size={16} />
                    </button>
                  </div>
                </div>

                <div>
                  <div className="vocab-meaning">{item.meaning}</div>
                  {item.hanViet && <div className="vocab-hv">Hán Việt: {item.hanViet}</div>}
                </div>

                {/* Bộ thủ từng chữ trong từ */}
                <div className="vocab-radicals-mini">
                  {itemChars.slice(0, 4).map((c, idx) => {
                    const info = CHAR_INFO_MAP[c];
                    const rad = info?.radical
                      ? RADICAL_BY_CHAR.get(info.radical)
                      : RADICAL_BY_CHAR.get(c);
                    return (
                      <span key={`${c}-${idx}`} className="vocab-rad-chip">
                        <strong className="hanzi" style={{ color: 'var(--vermilion)' }}>{c}</strong>
                        {rad
                          ? ` · bộ ${rad.char} (${rad.hanViet})`
                          : info?.radical
                          ? ` · bộ ${info.radical}`
                          : ''}
                      </span>
                    );
                  })}
                </div>

                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  <span className="pill pill-indigo">{item.level}</span>
                  <span className="pill">{item.category}</span>
                  {item.practiceCount > 0 && (
                    <span className="pill pill-jade">Luyện {item.practiceCount} lượt</span>
                  )}
                </div>

                <div className="vocab-card-footer">
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => onPracticeWord(item)}
                  >
                    <PenTool size={14} />
                    Tập viết ngay
                  </button>

                  <div style={{ display: 'flex', gap: 4 }}>
                    <button
                      type="button"
                      className="btn btn-ghost btn-icon"
                      style={{ width: 32, height: 32 }}
                      onClick={() => onEditWord(item)}
                      title="Chỉnh sửa"
                    >
                      <Pencil size={15} />
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost btn-icon"
                      style={{ width: 32, height: 32, color: 'var(--vermilion)' }}
                      onClick={() => onDeleteWord(item.id)}
                      title="Xóa từ này"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div style={{ marginTop: 28, textAlign: 'right' }}>
        <button type="button" className="btn btn-ghost btn-sm" onClick={onResetDefaults}>
          <RotateCcw size={14} />
          Khôi phục bộ từ mẫu ban đầu
        </button>
      </div>
    </div>
  );
}
