import React, { useEffect, useMemo, useRef, useState } from 'react';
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
  Sparkles,
  Globe,
} from 'lucide-react';
import { CHAR_INFO_MAP, extractHanziChars } from '../data/vocabulary';
import { EXPANDED_CATEGORIES, EXPANDED_LEVELS } from '../data/expandedVocab';
import { RADICAL_BY_CHAR } from '../data/radicals';
import { speakChinese } from '../utils/hanziLoader';
import {
  composeMultiWordPhrase,
  lookupOnlineViToZh,
  scoreSearchMatch,
} from '../utils/pinyinSearch';

const PAGE_SIZE = 48;

export default function VocabularyLibrary({
  vocabulary,
  onPracticeWord,
  onPracticeAdhoc,
  onQuickSaveDirect,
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
  const [visibleLimit, setVisibleLimit] = useState(PAGE_SIZE);
  const [onlineResult, setOnlineResult] = useState(null);
  const [onlineLoading, setOnlineLoading] = useState(false);
  const fileInputRef = useRef(null);

  // Reset pagination when filter changes
  useEffect(() => {
    setVisibleLimit(PAGE_SIZE);
  }, [query, category, level, statusFilter]);

  const stats = useMemo(() => {
    const total = vocabulary.length;
    const mastered = vocabulary.filter((w) => w.mastered).length;
    const totalChars = new Set(vocabulary.flatMap((w) => extractHanziChars(w.word))).size;
    const totalPractices = vocabulary.reduce((acc, w) => acc + (w.practiceCount || 0), 0);
    return { total, mastered, totalChars, totalPractices };
  }, [vocabulary]);

  const filtered = useMemo(() => {
    const q = query.trim();
    const base = vocabulary.filter((item) => {
      if (category !== 'Tất cả' && item.category !== category) return false;
      if (level !== 'Tất cả' && item.level !== level) return false;
      if (statusFilter === 'favorite' && !item.favorite) return false;
      if (statusFilter === 'mastered' && !item.mastered) return false;
      if (statusFilter === 'learning' && item.mastered) return false;
      return true;
    });

    if (!q) return base;

    const scored = [];
    for (const item of base) {
      const score = scoreSearchMatch(q, {
        word: item.word,
        pinyinText: item.pinyin,
        meaning: item.meaning,
        hanViet: item.hanViet,
        extra: item.category,
      });
      if (score > 0) {
        scored.push({ item, score });
      }
    }
    scored.sort((a, b) => b.score - a.score);
    return scored.map((x) => x.item);
  }, [vocabulary, query, category, level, statusFilter]);

  // Tự động ghép nhiều từ trong kho (VD: "tôi bị cảm" -> 我感冒, "wo ai ni" -> 我爱你)
  const composedPhrase = useMemo(() => {
    const q = query.trim();
    if (!q) return null;
    const res = composeMultiWordPhrase(q, vocabulary);
    if (!res) return null;
    if (filtered.some((w) => w.word === res.word)) return null;
    return res;
  }, [query, vocabulary, filtered]);

  // Tra từ điển Việt -> Trung trực tuyến khi người dùng gõ cụm nhiều từ hoặc từ chưa có trong kho
  useEffect(() => {
    const q = query.trim();
    if (!q || q.length < 2 || /[\u4e00-\u9fff]/.test(q)) {
      setOnlineResult(null);
      setOnlineLoading(false);
      return;
    }
    const ctrl = new AbortController();
    setOnlineLoading(true);
    const timer = setTimeout(() => {
      lookupOnlineViToZh(q, ctrl.signal)
        .then((res) => {
          setOnlineResult(res);
          setOnlineLoading(false);
        })
        .catch(() => {
          if (!ctrl.signal.aborted) setOnlineLoading(false);
        });
    }, 320);

    return () => {
      clearTimeout(timer);
      ctrl.abort();
    };
  }, [query]);

  const visibleItems = useMemo(() => filtered.slice(0, visibleLimit), [filtered, visibleLimit]);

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

  const showSmartBanner =
    query.trim().length >= 2 &&
    (composedPhrase ||
      (onlineResult && !filtered.some((w) => w.word === onlineResult.word)) ||
      (onlineLoading && filtered.length === 0));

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
            <div className="stat-label">Từ vựng trong kho</div>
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
        <div className="search-box" style={{ maxWidth: 480 }}>
          <Search size={17} color="var(--ink-muted)" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm từ đơn hoặc cả cụm nhiều từ (VD: bị cảm, tôi bị cảm, ganmao, woaini)..."
          />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <select
            className="form-control"
            style={{ width: 'auto', padding: '8px 11px', fontSize: 13 }}
            value={level}
            onChange={(e) => setLevel(e.target.value)}
          >
            {EXPANDED_LEVELS.map((lv) => (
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
            <option value="all">Tất cả ({filtered.length})</option>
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
        {EXPANDED_CATEGORIES.map((cat) => (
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

      {/* Khung Ghép cụm nhiều từ & Tra từ điển Việt -> Trung trực tuyến */}
      {showSmartBanner && (
        <div
          className="card card-padded"
          style={{
            marginBottom: 16,
            background: 'linear-gradient(135deg, #fff8f6 0%, #faf3e8 100%)',
            borderColor: 'rgba(196, 58, 49, 0.26)',
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {composedPhrase && (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
                <div>
                  <div style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--vermilion)', textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: 5 }}>
                    <Sparkles size={13} />
                    Ghép cụm nhiều từ tự động từ kho từ
                  </div>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, flexWrap: 'wrap', marginTop: 3 }}>
                    <span className="hanzi" style={{ fontSize: 30, color: 'var(--ink-primary)' }}>
                      {composedPhrase.word}
                    </span>
                    <span style={{ fontSize: 15, fontWeight: 600, color: 'var(--vermilion)' }}>
                      {composedPhrase.pinyin}
                    </span>
                    <span style={{ fontSize: 14, color: 'var(--ink-secondary)' }}>
                      ({composedPhrase.meaning})
                    </span>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={() => speakChinese(composedPhrase.word)}
                  >
                    <Volume2 size={14} />
                    Nghe
                  </button>
                  <button
                    type="button"
                    className="btn btn-soft-red btn-sm"
                    onClick={() => onQuickSaveDirect(composedPhrase.word, query.trim())}
                  >
                    <Plus size={14} />
                    Lưu cụm này
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => onPracticeAdhoc(composedPhrase.word, query.trim())}
                  >
                    <PenTool size={14} />
                    Tập viết ngay
                  </button>
                </div>
              </div>
            )}

            {onlineResult && !filtered.some((w) => w.word === onlineResult.word) && onlineResult.word !== composedPhrase?.word && (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
                <div>
                  <div style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--indigo)', textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: 5 }}>
                    <Globe size={13} />
                    Từ điển Việt → Trung trực tuyến cho “{onlineResult.query}”
                  </div>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, flexWrap: 'wrap', marginTop: 3 }}>
                    <span className="hanzi" style={{ fontSize: 30, color: 'var(--ink-primary)' }}>
                      {onlineResult.word}
                    </span>
                    <span style={{ fontSize: 15, fontWeight: 600, color: 'var(--vermilion)' }}>
                      {onlineResult.pinyin}
                    </span>
                  </div>

                  {onlineResult.alternatives?.length > 0 && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', marginTop: 6 }}>
                      <span style={{ fontSize: 12, color: 'var(--ink-muted)' }}>Từ liên quan:</span>
                      {onlineResult.alternatives.map((alt) => (
                        <button
                          key={alt.word}
                          type="button"
                          className="chip"
                          onClick={() => onPracticeAdhoc(alt.word, onlineResult.query)}
                          title="Bấm để luyện viết từ này"
                        >
                          <span className="hanzi" style={{ fontSize: 15 }}>{alt.word}</span>
                          <span style={{ color: 'var(--vermilion)', fontSize: 11.5 }}>{alt.pinyin}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={() => speakChinese(onlineResult.word)}
                  >
                    <Volume2 size={14} />
                    Nghe
                  </button>
                  <button
                    type="button"
                    className="btn btn-soft-red btn-sm"
                    onClick={() => onQuickSaveDirect(onlineResult.word, onlineResult.query)}
                  >
                    <Plus size={14} />
                    Lưu vào Kho từ
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => onPracticeAdhoc(onlineResult.word, onlineResult.query)}
                  >
                    <PenTool size={14} />
                    Tập viết ngay
                  </button>
                </div>
              </div>
            )}

            {onlineLoading && filtered.length === 0 && !composedPhrase && (
              <div style={{ fontSize: 13.5, color: 'var(--ink-secondary)' }}>
                Đang tra cứu trực tuyến cụm từ “{query.trim()}”...
              </div>
            )}
          </div>
        </div>
      )}

      {/* Danh sách thẻ từ */}
      {filtered.length === 0 ? (
        <div className="card empty-state">
          <div className="empty-state-glyph">墨</div>
          <div style={{ fontSize: 16, fontWeight: 600, color: 'var(--ink-primary)' }}>
            Chưa có sẵn từ này trong danh sách đang lọc
          </div>
          <p style={{ fontSize: 13.5, margin: '6px 0 16px' }}>
            Em có thể bấm <strong>Tập viết ngay</strong> hoặc <strong>Lưu vào Kho từ</strong> ở khung tra cứu Việt → Trung phía trên, hoặc xóa bộ lọc bên dưới.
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
              Tự thêm từ mới
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="vocab-grid">
            {visibleItems.map((item) => {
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

          {visibleLimit < filtered.length && (
            <div style={{ marginTop: 22, textAlign: 'center' }}>
              <button
                type="button"
                className="btn"
                onClick={() => setVisibleLimit((prev) => prev + PAGE_SIZE)}
              >
                Xem thêm ({filtered.length - visibleLimit} từ còn lại)
              </button>
            </div>
          )}
        </>
      )}

      <div style={{ marginTop: 28, textAlign: 'right' }}>
        <button type="button" className="btn btn-ghost btn-sm" onClick={onResetDefaults}>
          <RotateCcw size={14} />
          Khôi phục kho từ chuẩn ban đầu
        </button>
      </div>
    </div>
  );
}
