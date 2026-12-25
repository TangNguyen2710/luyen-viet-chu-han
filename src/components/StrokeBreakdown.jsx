import React, { useMemo } from 'react';
import { classifyStrokeFromMedians } from '../data/strokes';

/**
 * Hiển thị toàn bộ chuỗi phân tách từng nét theo đúng thứ tự bút thuận:
 * - Các nét đã viết trước màu xám đậm
 * - Nét hiện tại màu đỏ chu sa nổi bật + chấm xanh tại điểm đặt bút (khởi bút)
 * - Tự động gọi tên loại nét tiếng Việt (Ngang, Sổ, Phẩy, Mác, Ngang Gập, Sổ Móc...)
 * - Đánh dấu rõ nét nào thuộc Bộ thủ (radStrokes)
 */
export default function StrokeBreakdown({
  charData,
  activeStrokeIndex,
  onSelectStroke,
  showRadicalHighlight,
}) {
  const strokeList = useMemo(() => {
    if (!charData || !Array.isArray(charData.strokes)) return [];
    const radSet = new Set(charData.radStrokes || []);
    return charData.strokes.map((path, idx) => {
      const median = charData.medians?.[idx] || [];
      const info = classifyStrokeFromMedians(median);
      const startPt = median[0] || null;
      return {
        idx,
        path,
        median,
        startPt,
        isRadical: radSet.has(idx),
        ...info,
      };
    });
  }, [charData]);

  if (!charData) {
    return null;
  }

  return (
    <div className="stroke-breakdown-section">
      <div className="section-heading">
        <h3>
          <span>Phân tách thứ tự {strokeList.length} nét</span>
          <span className="pill pill-red">Bấm từng nét để xem hướng viết</span>
        </h3>
        {charData.radStrokes?.length > 0 && (
          <span style={{ fontSize: '12px', color: 'var(--ink-muted)' }}>
            Nhãn <strong style={{ color: 'var(--vermilion)' }}>Bộ</strong> = nét thuộc bộ thủ chính
          </span>
        )}
      </div>

      <div className="stroke-strip">
        {strokeList.map((s) => {
          const isActive = activeStrokeIndex === s.idx;
          return (
            <button
              key={s.idx}
              type="button"
              className={`stroke-step-card ${isActive ? 'active' : ''}`}
              onClick={() => onSelectStroke?.(s.idx)}
              title={`Nét ${s.idx + 1}: ${s.nameVi} (${s.nameZh}) — ${s.direction}`}
            >
              <span className="stroke-step-num">{s.idx + 1}</span>
              {s.isRadical && <span className="stroke-step-rad-tag">Bộ</span>}

              <svg
                viewBox="0 0 1024 1024"
                width="62"
                height="62"
                style={{ display: 'block', marginTop: '6px' }}
              >
                {/* Khung mờ tham chiếu */}
                <line x1="512" y1="0" x2="512" y2="1024" stroke="#ead8d2" strokeWidth="14" strokeDasharray="36 28" />
                <line x1="0" y1="512" x2="1024" y2="512" stroke="#ead8d2" strokeWidth="14" strokeDasharray="36 28" />

                <g transform="scale(1, -1) translate(0, -900)">
                  {/* Các nét chưa viết: mờ nhẹ để thấy bố cục tổng thể */}
                  {charData.strokes.map((p, i) => {
                    if (i <= s.idx) return null;
                    return <path key={`after-${i}`} d={p} fill="#e6ddd0" />;
                  })}

                  {/* Các nét đã viết trước đó */}
                  {charData.strokes.map((p, i) => {
                    if (i >= s.idx) return null;
                    const fillColor =
                      showRadicalHighlight && charData.radStrokes?.includes(i)
                        ? '#a34a43'
                        : '#3e3832';
                    return <path key={`before-${i}`} d={p} fill={fillColor} />;
                  })}

                  {/* Nét hiện tại màu đỏ chu sa nổi bật */}
                  <path d={s.path} fill="#c43a31" />

                  {/* Chấm điểm bắt đầu (khởi bút) */}
                  {s.startPt && (
                    <circle
                      cx={s.startPt[0]}
                      cy={s.startPt[1]}
                      r="46"
                      fill="#2e4c73"
                      stroke="#fff"
                      strokeWidth="16"
                    />
                  )}
                </g>
              </svg>

              <span className="stroke-step-name">
                {s.nameVi} <span className="hanzi" style={{ color: 'var(--vermilion)' }}>{s.symbol}</span>
              </span>
              <span className="stroke-step-dir">{s.direction}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
