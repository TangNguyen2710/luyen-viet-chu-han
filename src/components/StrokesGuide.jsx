import React, { useState } from 'react';
import { Compass, Sparkles } from 'lucide-react';
import { BASIC_STROKES, STROKE_ORDER_RULES } from '../data/strokes';

export default function StrokesGuide({ onPracticeChar }) {
  const [filterCat, setFilterCat] = useState('Tất cả');

  const visibleStrokes = BASIC_STROKES.filter((s) =>
    filterCat === 'Tất cả' ? true : s.category === filterCat
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      {/* Phần 1: Các nét cơ bản & biến thể */}
      <div>
        <div
          className="card card-padded"
          style={{
            marginBottom: 16,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 14,
            flexWrap: 'wrap',
          }}
        >
          <div>
            <h2 style={{ margin: 0, fontSize: 19, display: 'flex', alignItems: 'center', gap: 8 }}>
              <Sparkles size={19} color="var(--vermilion)" />
              Các nét cơ bản & nét biến thể trong chữ Hán
            </h2>
            <p style={{ margin: '4px 0 0', fontSize: 13.5, color: 'var(--ink-secondary)' }}>
              Mọi chữ Hán dù phức tạp đến đâu đều được tạo từ những nét này. Chấm xanh là <strong>điểm đặt bút (khởi bút)</strong>. Bấm vào chữ ví dụ để luyện viết ngay!
            </p>
          </div>

          <div className="segmented">
            {['Tất cả', 'Cơ bản', 'Biến thể'].map((cat) => (
              <button
                key={cat}
                type="button"
                className={filterCat === cat ? 'active' : ''}
                onClick={() => setFilterCat(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="strokes-grid">
          {visibleStrokes.map((s) => (
            <div key={s.id} className="stroke-guide-card">
              <div className="stroke-guide-top">
                <div className="stroke-svg-box">
                  <svg viewBox="0 0 100 100" width="100%" height="100%">
                    {/* Lưới Mễ tự cách thu nhỏ */}
                    <line x1="50" y1="0" x2="50" y2="100" stroke="#ebd7d0" strokeWidth="1" strokeDasharray="3 3" />
                    <line x1="0" y1="50" x2="100" y2="50" stroke="#ebd7d0" strokeWidth="1" strokeDasharray="3 3" />
                    <line x1="0" y1="0" x2="100" y2="100" stroke="#f2e4df" strokeWidth="0.8" strokeDasharray="3 3" />
                    <line x1="100" y1="0" x2="0" y2="100" stroke="#f2e4df" strokeWidth="0.8" strokeDasharray="3 3" />

                    {/* Đường nét mờ nền */}
                    <path
                      d={s.svgPath}
                      fill="none"
                      stroke="#e5d9c9"
                      strokeWidth="9"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    {/* Đường nét chạy động */}
                    <path
                      d={s.svgPath}
                      fill="none"
                      stroke="#1e1a16"
                      strokeWidth="7.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="animated-stroke-path"
                    />
                    {/* Điểm khởi bút */}
                    <circle
                      cx={s.startPoint[0]}
                      cy={s.startPoint[1]}
                      r="5.5"
                      fill="#c43a31"
                      stroke="#fff"
                      strokeWidth="2"
                    />
                  </svg>
                </div>

                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                    <strong style={{ fontSize: 15.5 }}>{s.nameVi}</strong>
                    <span className="pill pill-red">{s.category}</span>
                  </div>
                  <div style={{ fontSize: 13.5, color: 'var(--vermilion)', fontWeight: 600, marginTop: 2 }}>
                    <span className="hanzi" style={{ fontSize: 16 }}>{s.nameZh}</span> ({s.pinyin}) ·{' '}
                    <span className="hanzi" style={{ fontSize: 17 }}>{s.symbol}</span>
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--ink-muted)', marginTop: 3 }}>
                    {s.direction}
                  </div>
                </div>
              </div>

              <div style={{ fontSize: 12.8, color: 'var(--ink-secondary)', lineHeight: 1.55 }}>
                {s.tip}
              </div>

              <div
                style={{
                  marginTop: 'auto',
                  paddingTop: 8,
                  borderTop: '1px dashed var(--border-soft)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 6,
                }}
              >
                <span style={{ fontSize: 11.5, color: 'var(--ink-muted)' }}>Chữ ví dụ:</span>
                <div className="radical-examples">
                  {s.examples.map((ex) => (
                    <button
                      key={ex}
                      type="button"
                      className="example-char-btn"
                      onClick={() => onPracticeChar(ex, `Luyện ${s.nameVi} (${s.nameZh})`)}
                      title={`Bấm để luyện viết chữ ${ex}`}
                    >
                      {ex}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Phần 2: 7 Quy tắc vàng về Bút thuận */}
      <div className="card card-padded">
        <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
          <Compass size={20} color="var(--vermilion)" />
          <h2 style={{ margin: 0, fontSize: 19 }}>7 Quy tắc vàng về thứ tự nét (Bút thuận · 笔顺)</h2>
        </div>
        <p style={{ margin: '5px 0 0', fontSize: 13.5, color: 'var(--ink-secondary)' }}>
          Viết đúng bút thuận giúp chữ cân đối, tốc độ viết nhanh hơn và nhớ mặt chữ lâu hơn gấp nhiều lần.
        </p>

        <div className="rules-grid">
          {STROKE_ORDER_RULES.map((rule) => (
            <div key={rule.id} className="rule-card">
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span className="rule-num">{rule.id}</span>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 15 }}>{rule.title}</div>
                  <div style={{ fontSize: 12.5, color: 'var(--vermilion)', fontWeight: 600 }}>
                    <span className="hanzi" style={{ fontSize: 14.5 }}>{rule.zh}</span> · {rule.pinyin}
                  </div>
                </div>
              </div>

              <div style={{ fontSize: 13, color: 'var(--ink-secondary)', lineHeight: 1.55 }}>
                {rule.desc}
              </div>

              <div
                style={{
                  marginTop: 'auto',
                  paddingTop: 8,
                  borderTop: '1px dashed var(--border-soft)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <span style={{ fontSize: 11.5, color: 'var(--ink-muted)' }}>Bấm luyện thử:</span>
                <div className="radical-examples">
                  {rule.examples.map((ex) => (
                    <button
                      key={ex}
                      type="button"
                      className="example-char-btn"
                      onClick={() => onPracticeChar(ex, `Quy tắc ${rule.id}: ${rule.title}`)}
                    >
                      {ex}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
