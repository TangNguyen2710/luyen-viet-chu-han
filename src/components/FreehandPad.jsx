import React, { useRef, useState, useEffect, useCallback } from 'react';
import { Undo2, Trash2 } from 'lucide-react';

const INK_COLORS = [
  { id: 'ink', label: 'Mực đen', value: '#1e1a16' },
  { id: 'vermilion', label: 'Đỏ chu sa', value: '#c43a31' },
  { id: 'indigo', label: 'Xanh lam', value: '#2e4c73' },
];

/**
 * Bảng luyện viết tự do mô phỏng bút lông (HTML5 Canvas)
 * Có nét đậm/nhạt theo tốc độ di bút, chữ mẫu mờ phía dưới, chọn màu mực, cỡ bút, hoàn tác & xóa.
 */
export default function FreehandPad({ char, showOutline }) {
  const canvasRef = useRef(null);
  const drawingRef = useRef(false);
  const lastPtRef = useRef(null);
  const currentStrokeRef = useRef([]);
  const [strokes, setStrokes] = useState([]);
  const [inkColor, setInkColor] = useState('#1e1a16');
  const [brushSize, setBrushSize] = useState(14);

  // Xóa bảng khi đổi chữ
  useEffect(() => {
    setStrokes([]);
  }, [char]);

  const redraw = useCallback((strokeList) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    const targetW = Math.round(rect.width * dpr);
    const targetH = Math.round(rect.height * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }

    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, rect.width, rect.height);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    for (const stroke of strokeList) {
      const pts = stroke.points;
      if (!pts.length) continue;
      ctx.strokeStyle = stroke.color;
      ctx.fillStyle = stroke.color;

      if (pts.length === 1) {
        ctx.beginPath();
        ctx.arc(pts[0].x, pts[0].y, stroke.size * 0.52, 0, Math.PI * 2);
        ctx.fill();
        continue;
      }

      for (let i = 1; i < pts.length; i++) {
        const p0 = pts[i - 1];
        const p1 = pts[i];
        ctx.lineWidth = p1.w || stroke.size;
        ctx.beginPath();
        ctx.moveTo(p0.x, p0.y);
        ctx.lineTo(p1.x, p1.y);
        ctx.stroke();
      }
    }

    ctx.restore();
  }, []);

  useEffect(() => {
    redraw(strokes);
  }, [strokes, redraw]);

  const getPoint = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      t: performance.now(),
    };
  };

  const handlePointerDown = (e) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    drawingRef.current = true;
    const pt = getPoint(e);
    pt.w = brushSize;
    lastPtRef.current = pt;
    currentStrokeRef.current = [pt];

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.fillStyle = inkColor;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, brushSize * 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  const handlePointerMove = (e) => {
    if (!drawingRef.current) return;
    const pt = getPoint(e);
    const prev = lastPtRef.current;
    if (!prev) return;

    const dist = Math.hypot(pt.x - prev.x, pt.y - prev.y);
    if (dist < 1.5) return;

    const dt = Math.max(1, pt.t - prev.t);
    const speed = dist / dt; // px/ms
    // Tốc độ càng nhanh nét càng thanh, nhấn chậm nét đậm hơn (hiệu ứng bút lông)
    const targetW = Math.max(brushSize * 0.45, Math.min(brushSize * 1.15, brushSize * (1.12 - speed * 0.25)));
    pt.w = prev.w * 0.6 + targetW * 0.4;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = inkColor;
    ctx.lineWidth = pt.w;
    ctx.beginPath();
    ctx.moveTo(prev.x, prev.y);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();
    ctx.restore();

    currentStrokeRef.current.push(pt);
    lastPtRef.current = pt;
  };

  const finishStroke = () => {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    if (currentStrokeRef.current.length > 0) {
      setStrokes((prev) => [
        ...prev,
        {
          color: inkColor,
          size: brushSize,
          points: currentStrokeRef.current,
        },
      ]);
    }
    currentStrokeRef.current = [];
    lastPtRef.current = null;
  };

  const handleUndo = () => {
    setStrokes((prev) => prev.slice(0, -1));
  };

  const handleClear = () => {
    setStrokes([]);
  };

  return (
    <>
      {showOutline && <div className="ghost-char-overlay">{char}</div>}
      <canvas
        ref={canvasRef}
        className="freehand-canvas"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishStroke}
        onPointerCancel={finishStroke}
      />

      {/* Thanh công cụ nổi ở cạnh dưới trong chế độ tự do */}
      <div
        style={{
          position: 'absolute',
          bottom: 8,
          left: 8,
          right: 8,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 8,
          background: 'rgba(255, 253, 248, 0.92)',
          backdropFilter: 'blur(6px)',
          border: '1px solid var(--border-soft)',
          borderRadius: 10,
          padding: '5px 9px',
          pointerEvents: 'auto',
        }}
        onPointerDown={(e) => e.stopPropagation()}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          {INK_COLORS.map((c) => (
            <button
              key={c.id}
              type="button"
              className={`color-dot ${inkColor === c.value ? 'active' : ''}`}
              style={{ background: c.value }}
              title={c.label}
              onClick={() => setInkColor(c.value)}
            />
          ))}
          <input
            type="range"
            min="6"
            max="26"
            value={brushSize}
            onChange={(e) => setBrushSize(Number(e.target.value))}
            title={`Cỡ bút: ${brushSize}px`}
            style={{ width: 62, accentColor: 'var(--vermilion)', marginLeft: 4 }}
          />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={handleUndo}
            disabled={strokes.length === 0}
            title="Hoàn tác 1 nét"
            style={{ padding: '4px 7px' }}
          >
            <Undo2 size={15} />
          </button>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={handleClear}
            disabled={strokes.length === 0}
            title="Xóa bảng"
            style={{ padding: '4px 7px' }}
          >
            <Trash2 size={15} />
          </button>
        </div>
      </div>
    </>
  );
}
