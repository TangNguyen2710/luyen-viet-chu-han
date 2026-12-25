import React, { useEffect, useMemo, useState } from 'react';
import { Search, Sparkles } from 'lucide-react';
import { RADICALS } from '../data/radicals';
import { matchesSearchQuery } from '../utils/pinyinSearch';

const STROKE_COUNTS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17];

export default function RadicalsExplorer({ initialSearch, onPracticeChar }) {
  const [query, setQuery] = useState(initialSearch || '');
  const [onlyCommon, setOnlyCommon] = useState(!initialSearch);
  const [strokeFilter, setStrokeFilter] = useState(0);

  useEffect(() => {
    if (initialSearch) {
      setQuery(initialSearch);
      setOnlyCommon(false);
      setStrokeFilter(0);
    }
  }, [initialSearch]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return RADICALS.filter((r) => {
      if (onlyCommon && !r.common) return false;
      if (strokeFilter > 0 && r.strokes !== strokeFilter) return false;
      if (!q) return true;
      return matchesSearchQuery(q, {
        word: `${r.char} ${r.variants.join(' ')}`,
        pinyinText: r.pinyin,
        meaning: r.meaning,
        hanViet: r.hanViet,
        extra: `${r.id} ${r.examples.join(' ')}`,
      });
    });
  }, [query, onlyCommon, strokeFilter]);

  return (
    <div>
      <div className="card card-padded" style={{ marginBottom: 18 }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 14,
            flexWrap: 'wrap',
          }}
        >
          <div>
            <h2 style={{ margin: 0, fontSize: 19, display: 'flex', alignItems: 'center', gap: 8 }}>
              <span>Từ điển 214 Bộ thủ Khang Hy</span>
              <span className="pill pill-red">{filtered.length} bộ</span>
            </h2>
            <p style={{ margin: '4px 0 0', fontSize: 13.5, color: 'var(--ink-secondary)' }}>
              Bộ thủ là "gốc rễ" tạo nên ý nghĩa chữ Hán. Bấm vào bất kỳ chữ bộ thủ hoặc chữ ví dụ nào để luyện viết ngay!
            </p>
          </div>

          <div className="segmented">
            <button
              type="button"
              className={onlyCommon ? 'active' : ''}
              onClick={() => setOnlyCommon(true)}
            >
              <Sparkles size={14} />
              Thông dụng nhất ({RADICALS.filter((r) => r.common).length})
            </button>
            <button
              type="button"
              className={!onlyCommon ? 'active' : ''}
              onClick={() => setOnlyCommon(false)}
            >
              Tất cả 214 bộ
            </button>
          </div>
        </div>

        <div className="toolbar" style={{ marginTop: 14, marginBottom: 10 }}>
          <div className="search-box" style={{ maxWidth: 480 }}>
            <Search size={17} color="var(--ink-muted)" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tìm bộ thủ theo chữ (氵), Pinyin không dấu (shui, ren, nv), Hán Việt hoặc nghĩa (nuoc, lua)..."
            />
          </div>
        </div>

        <div className="filter-pills" style={{ marginBottom: 0 }}>
          <span style={{ fontSize: 12.5, color: 'var(--ink-muted)', marginRight: 4 }}>Số nét:</span>
          {STROKE_COUNTS.map((count) => (
            <button
              key={count}
              type="button"
              className={`chip ${strokeFilter === count ? 'active' : ''}`}
              onClick={() => setStrokeFilter(count)}
            >
              {count === 0 ? 'Tất cả' : `${count} nét`}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="card empty-state">
          <div className="empty-state-glyph">部</div>
          <div>Không tìm thấy bộ thủ nào khớp với "{query}".</div>
        </div>
      ) : (
        <div className="radicals-grid">
          {filtered.map((r) => (
            <div key={r.id} className="radical-card">
              <div className="radical-card-head">
                <button
                  type="button"
                  className="radical-char-box"
                  onClick={() => onPracticeChar(r.char, `Bộ ${r.hanViet} (${r.meaning})`)}
                  title={`Bấm để luyện viết bộ ${r.char}`}
                >
                  {r.char}
                </button>

                <div style={{ minWidth: 0, flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                    <strong style={{ fontSize: 15 }}>Bộ {r.hanViet}</strong>
                    <span className="pill" style={{ fontSize: 10.5 }}>#{r.id} · {r.strokes} nét</span>
                  </div>
                  <div style={{ fontSize: 12.5, color: 'var(--vermilion)', fontWeight: 600 }}>
                    {r.pinyin}
                    {r.variants.length > 0 && (
                      <span style={{ color: 'var(--ink-secondary)', fontWeight: 500 }}>
                        {' '}· Biến thể: <span className="hanzi" style={{ fontSize: 15 }}>{r.variants.join(' ')}</span>
                      </span>
                    )}
                  </div>
                  <div style={{ fontSize: 12.5, color: 'var(--ink-secondary)', marginTop: 2 }}>
                    {r.meaning}
                  </div>
                </div>
              </div>

              {r.examples.length > 0 && (
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6, marginTop: 'auto', paddingTop: 6, borderTop: '1px dashed var(--border-soft)' }}>
                  <span style={{ fontSize: 11.5, color: 'var(--ink-muted)' }}>Tập viết:</span>
                  <div className="radical-examples">
                    {r.examples.map((ex) => (
                      <button
                        key={ex}
                        type="button"
                        className="example-char-btn"
                        onClick={() => onPracticeChar(ex, `Ví dụ bộ ${r.hanViet} (${r.char})`)}
                        title={`Luyện viết chữ ${ex}`}
                      >
                        {ex}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
