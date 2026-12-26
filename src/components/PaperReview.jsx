import React, { useEffect, useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  RotateCcw,
  Shuffle,
  ListOrdered,
  Volume2,
  PenTool,
  Play,
  Pause,
  CheckCircle2,
  XCircle,
  BookOpen,
  Layers,
  List,
  SquareStack,
  Sparkles,
} from 'lucide-react';
import { HSK_LESSONS } from '../data/hskCourse';
import { extractHanziChars } from '../data/vocabulary';
import { speakChinese } from '../utils/hanziLoader';

function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export default function PaperReview({ vocabulary, onPracticeWord }) {
  // Nguồn từ: 'hsk1' | 'hsk2' | 'all-hsk' | 'my-vocab'
  const [source, setSource] = useState('hsk1');
  // Các bài được chọn (mặc định chọn Bài 01 HSK 1 để vào là ôn ngay)
  const [selectedLessonIds, setSelectedLessonIds] = useState(['hsk1-01']);
  // Chế độ hiển thị: 'card' (Từng từ một) | 'list' (Danh sách toàn bài để chép 1 mạch)
  const [viewMode, setViewMode] = useState('card');
  // Thứ tự: false = đúng thứ tự bài (mặc định), true = xáo trộn
  const [shuffled, setShuffled] = useState(false);
  const [shuffleSeed, setShuffleSeed] = useState(0);

  // Tùy chọn hỗ trợ (tắt mặc định để chỉ hiện thuần tiếng Việt)
  const [showCharCountHint, setShowCharCountHint] = useState(false);
  const [autoSpeak, setAutoSpeak] = useState(false);
  const [autoSeconds, setAutoSeconds] = useState(0); // 0 = tắt, 5, 8, 12, 15
  const [isAutoPlaying, setIsAutoPlaying] = useState(false);
  const [countdown, setCountdown] = useState(0);

  // Trạng thái thẻ hiện tại (chế độ Từng từ một)
  const [currentIndex, setCurrentIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [finished, setFinished] = useState(false);

  // Đánh dấu nhớ / quên trong buổi ôn
  const [marks, setMarks] = useState({}); // { [itemId]: 'known' | 'forgot' }
  const [onlyForgotMode, setOnlyForgotMode] = useState(false);

  // Trạng thái ẩn/hiện đáp án ở chế độ Danh sách
  const [revealAllList, setRevealAllList] = useState(false);
  const [revealedListIds, setRevealedListIds] = useState({});

  const visibleLessons = useMemo(() => {
    if (source === 'hsk1') return HSK_LESSONS.filter((l) => l.book === 'HSK 1');
    if (source === 'hsk2') return HSK_LESSONS.filter((l) => l.book === 'HSK 2');
    if (source === 'all-hsk') return HSK_LESSONS;
    return [];
  }, [source]);

  // Khi chuyển nguồn từ
  const handleChangeSource = (nextSource) => {
    setSource(nextSource);
    setOnlyForgotMode(false);
    setFinished(false);
    setCurrentIndex(0);
    setRevealed(false);
    setMarks({});
    setRevealAllList(false);
    setRevealedListIds({});
    setIsAutoPlaying(false);

    if (nextSource === 'hsk1') {
      setSelectedLessonIds(['hsk1-01']);
    } else if (nextSource === 'hsk2') {
      setSelectedLessonIds(['hsk2-01']);
    } else if (nextSource === 'all-hsk') {
      setSelectedLessonIds(HSK_LESSONS.map((l) => l.id));
    }
  };

  // Chọn 1 bài (bấm thường chọn đúng bài đó; giữ nút "Chọn nhiều" hoặc bấm checkbox)
  const [multiSelect, setMultiSelect] = useState(false);

  const handleClickLesson = (lessonId) => {
    setOnlyForgotMode(false);
    setFinished(false);
    setCurrentIndex(0);
    setRevealed(false);
    setMarks({});
    setRevealAllList(false);
    setRevealedListIds({});
    setIsAutoPlaying(false);

    if (!multiSelect) {
      setSelectedLessonIds([lessonId]);
      return;
    }
    setSelectedLessonIds((prev) => {
      if (prev.includes(lessonId)) {
        return prev.length > 1 ? prev.filter((id) => id !== lessonId) : prev;
      }
      return [...prev, lessonId];
    });
  };

  const handleSelectAllVisibleLessons = () => {
    setOnlyForgotMode(false);
    setFinished(false);
    setCurrentIndex(0);
    setRevealed(false);
    setMarks({});
    setRevealAllList(false);
    setRevealedListIds({});
    setIsAutoPlaying(false);
    setSelectedLessonIds(visibleLessons.map((l) => l.id));
  };

  // Danh sách từ gốc theo nguồn & bài đã chọn
  const baseWords = useMemo(() => {
    if (source === 'my-vocab') {
      return vocabulary.map((v, idx) => ({
        id: v.id,
        word: v.word,
        pinyin: v.pinyin,
        meaning: v.meaning,
        lessonCode: v.level || 'Kho cá nhân',
        lessonTitle: v.category || '',
        orderInLesson: idx + 1,
        extended: false,
      }));
    }

    const idSet = new Set(selectedLessonIds);
    const ordered = [];
    for (const lesson of visibleLessons) {
      if (!idSet.has(lesson.id)) continue;
      lesson.words.forEach((w, idx) => {
        ordered.push({
          ...w,
          id: `${lesson.id}-${idx + 1}`,
          lessonId: lesson.id,
          lessonCode: lesson.code,
          lessonTitle: lesson.title,
          orderInLesson: idx + 1,
        });
      });
    }
    return ordered;
  }, [source, vocabulary, visibleLessons, selectedLessonIds]);

  // Danh sách đang ôn (có áp dụng lọc "chỉ từ quên" và xáo trộn nếu bật)
  const activeWords = useMemo(() => {
    let list = onlyForgotMode
      ? baseWords.filter((w) => marks[w.id] === 'forgot')
      : baseWords;
    if (shuffled) {
      list = shuffleArray(list);
    }
    return list;
  }, [baseWords, onlyForgotMode, shuffled, shuffleSeed]);

  const safeIndex = Math.min(currentIndex, Math.max(0, activeWords.length - 1));
  const currentItem = activeWords[safeIndex] || null;

  // Đọc phát âm tự động nếu người dùng bật chế độ nghe - chép chính tả
  useEffect(() => {
    if (viewMode === 'card' && autoSpeak && currentItem && !finished) {
      speakChinese(currentItem.word);
    }
  }, [viewMode, autoSpeak, currentItem?.id, safeIndex, finished]);

  // Hẹn giờ tự động chuyển từ (cho phép rảnh tay cầm bút viết vào giấy)
  useEffect(() => {
    if (viewMode !== 'card' || !isAutoPlaying || autoSeconds <= 0 || finished || !activeWords.length) {
      return;
    }
    setCountdown(autoSeconds);
    const interval = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          // Chuyển sang từ tiếp theo hoặc kết thúc
          setRevealed(false);
          setCurrentIndex((idx) => {
            if (idx + 1 >= activeWords.length) {
              setFinished(true);
              setIsAutoPlaying(false);
              return idx;
            }
            return idx + 1;
          });
          return autoSeconds;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [viewMode, isAutoPlaying, autoSeconds, finished, activeWords.length]);

  // Phím tắt tiện tay khi ôn từng từ
  useEffect(() => {
    if (viewMode !== 'card' || finished || !activeWords.length) return;
    const onKeyDown = (e) => {
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target?.tagName)) return;
      if (e.key === 'ArrowRight' || e.key === ' ') {
        e.preventDefault();
        handleNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handlePrev();
      } else if (e.key === 'h' || e.key === 'H' || e.key === 'Enter') {
        e.preventDefault();
        setRevealed((r) => !r);
      } else if (e.key === '1' && currentItem) {
        setMarks((m) => ({ ...m, [currentItem.id]: 'known' }));
      } else if (e.key === '2' && currentItem) {
        setMarks((m) => ({ ...m, [currentItem.id]: 'forgot' }));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [viewMode, finished, activeWords.length, safeIndex, currentItem]);

  const handlePrev = () => {
    setRevealed(false);
    setFinished(false);
    setCurrentIndex((i) => Math.max(0, i - 1));
    if (isAutoPlaying && autoSeconds > 0) setCountdown(autoSeconds);
  };

  const handleNext = () => {
    setRevealed(false);
    if (safeIndex + 1 >= activeWords.length) {
      setFinished(true);
      setIsAutoPlaying(false);
      return;
    }
    setCurrentIndex((i) => i + 1);
    if (isAutoPlaying && autoSeconds > 0) setCountdown(autoSeconds);
  };

  const handleRestart = (forgotOnly = false) => {
    setOnlyForgotMode(forgotOnly);
    setCurrentIndex(0);
    setRevealed(false);
    setFinished(false);
    setIsAutoPlaying(false);
    if (!forgotOnly) {
      setMarks({});
    }
  };

  const handleToggleAutoTimer = (sec) => {
    setAutoSeconds(sec);
    if (sec === 0) {
      setIsAutoPlaying(false);
      setCountdown(0);
    } else {
      setCountdown(sec);
      setIsAutoPlaying(true);
    }
  };

  const knownCount = useMemo(
    () => activeWords.filter((w) => marks[w.id] === 'known').length,
    [activeWords, marks]
  );
  const forgotCount = useMemo(
    () => activeWords.filter((w) => marks[w.id] === 'forgot').length,
    [activeWords, marks]
  );

  const toggleRowReveal = (id) => {
    setRevealedListIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="review-page">
      {/* Khung chọn bài & chế độ ôn tập */}
      <div className="card card-padded" style={{ marginBottom: 18 }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            gap: 14,
            flexWrap: 'wrap',
          }}
        >
          <div>
            <h2 style={{ margin: 0, fontSize: 19, display: 'flex', alignItems: 'center', gap: 8 }}>
              <BookOpen size={20} color="var(--vermilion)" />
              <span>Ôn tập ghi giấy · Nhìn tiếng Việt viết chữ Hán</span>
              <span className="pill pill-red">{activeWords.length} từ</span>
            </h2>
            <p style={{ margin: '4px 0 0', fontSize: 13.5, color: 'var(--ink-secondary)' }}>
              Chỉ hiện nghĩa tiếng Việt theo đúng thứ tự giáo trình HSK 1–2 (24 bài · 480 mục từ) để em tự nhớ và viết ra giấy, viết xong mới bật đáp án dò lại.
            </p>
          </div>

          {/* Chọn chế độ hiển thị */}
          <div className="segmented">
            <button
              type="button"
              className={viewMode === 'card' ? 'active' : ''}
              onClick={() => setViewMode('card')}
            >
              <SquareStack size={14} />
              Từng từ một
            </button>
            <button
              type="button"
              className={viewMode === 'list' ? 'active' : ''}
              onClick={() => {
                setViewMode('list');
                setIsAutoPlaying(false);
              }}
            >
              <List size={14} />
              Danh sách toàn bài
            </button>
          </div>
        </div>

        {/* Chọn quyển / nguồn từ */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            marginTop: 14,
            flexWrap: 'wrap',
          }}
        >
          <div className="segmented">
            <button
              type="button"
              className={source === 'hsk1' ? 'active' : ''}
              onClick={() => handleChangeSource('hsk1')}
            >
              HSK 1 (Bài 01–15)
            </button>
            <button
              type="button"
              className={source === 'hsk2' ? 'active' : ''}
              onClick={() => handleChangeSource('hsk2')}
            >
              HSK 2 (Bài 01–09)
            </button>
            <button
              type="button"
              className={source === 'all-hsk' ? 'active' : ''}
              onClick={() => handleChangeSource('all-hsk')}
            >
              Toàn bộ HSK 1+2
            </button>
            <button
              type="button"
              className={source === 'my-vocab' ? 'active' : ''}
              onClick={() => handleChangeSource('my-vocab')}
            >
              Kho từ cá nhân ({vocabulary.length})
            </button>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <button
              type="button"
              className={`btn btn-sm ${!shuffled ? 'btn-soft-red' : ''}`}
              onClick={() => {
                setShuffled(false);
                setCurrentIndex(0);
                setRevealed(false);
                setFinished(false);
              }}
              title="Hiện đúng theo thứ tự từ trong giáo trình"
            >
              <ListOrdered size={14} />
              Đúng thứ tự
            </button>
            <button
              type="button"
              className={`btn btn-sm ${shuffled ? 'btn-soft-red' : ''}`}
              onClick={() => {
                setShuffled(true);
                setShuffleSeed((s) => s + 1);
                setCurrentIndex(0);
                setRevealed(false);
                setFinished(false);
              }}
              title="Trộn ngẫu nhiên thứ tự từ"
            >
              <Shuffle size={14} />
              Trộn ngẫu nhiên
            </button>
          </div>
        </div>

        {/* Bộ chọn bài học trong HSK 1 / HSK 2 */}
        {source !== 'my-vocab' && (
          <div className="lesson-picker-wrap">
            <div className="lesson-picker-bar">
              <span style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--ink-secondary)' }}>
                Chọn bài ôn tập ({selectedLessonIds.length}/{visibleLessons.length} bài):
              </span>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                <label className="toggle-label" style={{ fontSize: 12.5 }}>
                  <input
                    type="checkbox"
                    checked={multiSelect}
                    onChange={(e) => setMultiSelect(e.target.checked)}
                  />
                  Chọn gộp nhiều bài
                </label>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={handleSelectAllVisibleLessons}
                >
                  <Layers size={13} />
                  Chọn cả quyển ({visibleLessons.reduce((a, l) => a + l.words.length, 0)} từ)
                </button>
              </div>
            </div>

            <div className="lesson-chips-grid">
              {visibleLessons.map((lesson) => {
                const isSelected = selectedLessonIds.includes(lesson.id);
                return (
                  <button
                    key={lesson.id}
                    type="button"
                    className={`lesson-chip ${isSelected ? 'active' : ''}`}
                    onClick={() => handleClickLesson(lesson.id)}
                    title={`${lesson.code}: ${lesson.title} (${lesson.words.length} từ)`}
                  >
                    <span className="lesson-chip-code">
                      {source === 'all-hsk' ? lesson.code : `Bài ${String(lesson.lessonNum).padStart(2, '0')}`}
                    </span>
                    <span className="lesson-chip-title">{lesson.title}</span>
                    <span className="lesson-chip-count">{lesson.words.length}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* NỘI DUNG CHÍNH: CHẾ ĐỘ 1 — TỪNG TỪ MỘT ĐỂ GHI VÀO GIẤY */}
      {viewMode === 'card' && (
        <div>
          {activeWords.length === 0 ? (
            <div className="card empty-state">
              <div className="empty-state-glyph">纸</div>
              <div>Chưa có từ nào trong danh sách ôn tập.</div>
            </div>
          ) : finished ? (
            /* Bảng tổng kết & dò đáp án cuối buổi */
            <div className="card card-padded">
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 12,
                  flexWrap: 'wrap',
                  marginBottom: 16,
                }}
              >
                <div>
                  <h2 style={{ margin: 0, fontSize: 20, display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Sparkles size={20} color="var(--jade)" />
                    Hoàn thành lượt ôn {activeWords.length} từ!
                  </h2>
                  <p style={{ margin: '4px 0 0', fontSize: 13.5, color: 'var(--ink-secondary)' }}>
                    Dưới đây là toàn bộ đáp án theo đúng thứ tự vừa hiện để em đối chiếu lại với tờ giấy của mình. Bấm vào bất kỳ từ nào để luyện viết nét!
                  </p>
                </div>

                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {forgotCount > 0 && (
                    <button
                      type="button"
                      className="btn btn-soft-red btn-sm"
                      onClick={() => handleRestart(true)}
                    >
                      <RotateCcw size={14} />
                      Ôn lại {forgotCount} từ đã quên
                    </button>
                  )}
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => handleRestart(false)}
                  >
                    <RotateCcw size={14} />
                    Ôn lại từ đầu
                  </button>
                </div>
              </div>

              {(knownCount > 0 || forgotCount > 0) && (
                <div style={{ display: 'flex', gap: 8, marginBottom: 14, flexWrap: 'wrap' }}>
                  <span className="pill pill-jade">✓ Đã nhớ: {knownCount}</span>
                  <span className="pill pill-red">✗ Cần ôn lại: {forgotCount}</span>
                  <span className="pill">Chưa đánh dấu: {activeWords.length - knownCount - forgotCount}</span>
                </div>
              )}

              <div className="answer-key-table-wrap">
                <table className="answer-key-table">
                  <thead>
                    <tr>
                      <th style={{ width: 52 }}>STT</th>
                      <th>Nghĩa tiếng Việt</th>
                      <th>Đáp án chữ Hán</th>
                      <th>Pinyin</th>
                      <th style={{ width: 130, textAlign: 'right' }}>Luyện nét</th>
                    </tr>
                  </thead>
                  <tbody>
                    {activeWords.map((item, idx) => {
                      const mark = marks[item.id];
                      return (
                        <tr
                          key={`${item.id}-${idx}`}
                          className={mark === 'forgot' ? 'row-forgot' : mark === 'known' ? 'row-known' : ''}
                        >
                          <td style={{ fontWeight: 700, color: 'var(--ink-muted)' }}>
                            {String(idx + 1).padStart(2, '0')}
                          </td>
                          <td>
                            <span style={{ fontWeight: 600 }}>{item.meaning}</span>
                            {item.extended && <span className="pill" style={{ marginLeft: 6 }}>* mở rộng</span>}
                          </td>
                          <td>
                            <span className="hanzi" style={{ fontSize: 23, color: 'var(--ink-primary)' }}>
                              {item.word}
                            </span>
                          </td>
                          <td style={{ color: 'var(--vermilion)', fontWeight: 600 }}>{item.pinyin}</td>
                          <td style={{ textAlign: 'right' }}>
                            <div style={{ display: 'inline-flex', gap: 4 }}>
                              <button
                                type="button"
                                className="btn btn-ghost btn-icon"
                                style={{ width: 30, height: 30 }}
                                onClick={() => speakChinese(item.word)}
                                title="Nghe phát âm"
                              >
                                <Volume2 size={15} />
                              </button>
                              <button
                                type="button"
                                className="btn btn-sm"
                                onClick={() => onPracticeWord(item)}
                                title="Mở trong Studio luyện viết nét"
                              >
                                <PenTool size={13} />
                                Luyện viết
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            /* Thẻ lớn chỉ hiện nghĩa tiếng Việt */
            <div className="card review-card-stage">
              {/* Thanh tiến độ */}
              <div className="review-progress-track">
                <div
                  className="review-progress-fill"
                  style={{ width: `${((safeIndex + 1) / activeWords.length) * 100}%` }}
                />
              </div>

              <div className="review-card-top">
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <span className="review-counter-badge">
                    {String(safeIndex + 1).padStart(2, '0')} / {String(activeWords.length).padStart(2, '0')}
                  </span>
                  <span className="pill pill-indigo">{currentItem.lessonCode}</span>
                  {currentItem.lessonTitle && (
                    <span style={{ fontSize: 12.5, color: 'var(--ink-muted)' }}>
                      {currentItem.lessonTitle}
                    </span>
                  )}
                  {currentItem.extended && <span className="pill pill-amber">* Từ mở rộng</span>}
                </div>

                {/* Hẹn giờ tự động chuyển từ cho rảnh tay ghi giấy */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                  <span style={{ fontSize: 12, color: 'var(--ink-muted)' }}>Tự chuyển:</span>
                  <select
                    className="form-control"
                    style={{ width: 'auto', padding: '5px 8px', fontSize: 12.5 }}
                    value={autoSeconds}
                    onChange={(e) => handleToggleAutoTimer(Number(e.target.value))}
                  >
                    <option value={0}>Tắt (tự bấm)</option>
                    <option value={5}>Mỗi 5 giây</option>
                    <option value={8}>Mỗi 8 giây</option>
                    <option value={12}>Mỗi 12 giây</option>
                    <option value={15}>Mỗi 15 giây</option>
                  </select>
                  {autoSeconds > 0 && (
                    <button
                      type="button"
                      className={`btn btn-sm ${isAutoPlaying ? 'btn-soft-red' : 'btn-primary'}`}
                      onClick={() => setIsAutoPlaying((p) => !p)}
                    >
                      {isAutoPlaying ? <Pause size={14} /> : <Play size={14} />}
                      {isAutoPlaying ? `${countdown}s` : 'Tiếp tục'}
                    </button>
                  )}
                </div>
              </div>

              {/* PHẦN TRUNG TÂM: CHỈ HIỆN NGHĨA TIẾNG VIỆT */}
              <div className="review-prompt-body">
                <div className="review-prompt-label">Viết chữ Hán tương ứng ra giấy</div>
                <div className="review-vi-word">{currentItem.meaning}</div>

                {showCharCountHint && (
                  <div style={{ marginTop: 10 }}>
                    <span className="pill">
                      Gợi ý: {extractHanziChars(currentItem.word).length} chữ Hán
                    </span>
                  </div>
                )}

                {/* Khu vực đáp án (ẩn mặc định, chỉ hiện khi bấm Xem đáp án) */}
                {revealed ? (
                  <div className="review-answer-box">
                    <div className="review-answer-hanzi hanzi">{currentItem.word}</div>
                    <div className="review-answer-pinyin">{currentItem.pinyin}</div>
                    <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 12, flexWrap: 'wrap' }}>
                      <button
                        type="button"
                        className="btn btn-sm"
                        onClick={() => speakChinese(currentItem.word)}
                      >
                        <Volume2 size={14} />
                        Nghe phát âm
                      </button>
                      <button
                        type="button"
                        className="btn btn-soft-red btn-sm"
                        onClick={() => onPracticeWord(currentItem)}
                      >
                        <PenTool size={14} />
                        Xem nét & tập viết chữ này
                      </button>
                    </div>
                  </div>
                ) : (
                  <div style={{ marginTop: 22 }}>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() => setRevealed(true)}
                    >
                      <Eye size={15} />
                      Xem đáp án (phím H)
                    </button>
                  </div>
                )}
              </div>

              {/* Thanh điều khiển chính */}
              <div className="review-controls-footer">
                <button
                  type="button"
                  className="btn"
                  onClick={handlePrev}
                  disabled={safeIndex === 0}
                >
                  <ChevronLeft size={16} />
                  Từ trước
                </button>

                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
                  <button
                    type="button"
                    className={`btn btn-sm ${marks[currentItem.id] === 'known' ? 'btn-jade' : ''}`}
                    onClick={() =>
                      setMarks((m) => ({
                        ...m,
                        [currentItem.id]: m[currentItem.id] === 'known' ? undefined : 'known',
                      }))
                    }
                    title="Đánh dấu đã nhớ (phím 1)"
                  >
                    <CheckCircle2 size={15} />
                    Đã nhớ
                  </button>

                  <button
                    type="button"
                    className={`btn btn-sm ${marks[currentItem.id] === 'forgot' ? 'btn-soft-red' : ''}`}
                    onClick={() =>
                      setMarks((m) => ({
                        ...m,
                        [currentItem.id]: m[currentItem.id] === 'forgot' ? undefined : 'forgot',
                      }))
                    }
                    title="Đánh dấu quên để ôn lại cuối buổi (phím 2)"
                  >
                    <XCircle size={15} />
                    Quên / sai
                  </button>

                  {revealed && (
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() => setRevealed(false)}
                    >
                      <EyeOff size={15} />
                      Ẩn đáp án
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={handleNext}
                >
                  {safeIndex + 1 >= activeWords.length ? 'Xong & Xem bảng đáp án' : 'Từ tiếp theo'}
                  <ChevronRight size={16} />
                </button>
              </div>

              {/* Tùy chọn phụ & phím tắt */}
              <div className="review-sub-options">
                <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
                  <label className="toggle-label">
                    <input
                      type="checkbox"
                      checked={showCharCountHint}
                      onChange={(e) => setShowCharCountHint(e.target.checked)}
                    />
                    Hiện gợi ý số chữ Hán
                  </label>
                  <label className="toggle-label">
                    <input
                      type="checkbox"
                      checked={autoSpeak}
                      onChange={(e) => setAutoSpeak(e.target.checked)}
                    />
                    Tự đọc tiếng Trung (nghe – chép chính tả)
                  </label>
                </div>

                <div style={{ fontSize: 12, color: 'var(--ink-muted)' }}>
                  Phím tắt: <code>Space</code> / <code>→</code> sang từ mới · <code>←</code> quay lại · <code>H</code> xem đáp án
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* NỘI DUNG CHÍNH: CHẾ ĐỘ 2 — DANH SÁCH TOÀN BÀI CHỈ HIỆN TIẾNG VIỆT */}
      {viewMode === 'list' && (
        <div className="card card-padded">
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
              marginBottom: 14,
              flexWrap: 'wrap',
            }}
          >
            <div>
              <strong style={{ fontSize: 15.5 }}>
                Đề chép giấy theo thứ tự ({activeWords.length} từ)
              </strong>
              <div style={{ fontSize: 12.5, color: 'var(--ink-muted)' }}>
                Cột Chữ Hán & Pinyin đang được che kín. Em chép lần lượt từ 01 đến hết ra giấy rồi bấm nút bên phải để dò đáp án.
              </div>
            </div>

            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <label className="toggle-label" style={{ fontSize: 12.5, marginRight: 6 }}>
                <input
                  type="checkbox"
                  checked={showCharCountHint}
                  onChange={(e) => setShowCharCountHint(e.target.checked)}
                />
                Hiện số chữ
              </label>
              <button
                type="button"
                className={`btn btn-sm ${revealAllList ? 'btn-soft-red' : 'btn-primary'}`}
                onClick={() => {
                  setRevealAllList((r) => !r);
                  setRevealedListIds({});
                }}
              >
                {revealAllList ? <EyeOff size={15} /> : <Eye size={15} />}
                {revealAllList ? 'Che lại tất cả đáp án' : 'Hiện tất cả đáp án để dò bài'}
              </button>
            </div>
          </div>

          <div className="answer-key-table-wrap">
            <table className="answer-key-table">
              <thead>
                <tr>
                  <th style={{ width: 52 }}>STT</th>
                  <th>Nghĩa tiếng Việt (nhìn để viết ra giấy)</th>
                  <th style={{ width: 260 }}>Đáp án (bấm để lật từng dòng)</th>
                </tr>
              </thead>
              <tbody>
                {activeWords.map((item, idx) => {
                  const isShown = revealAllList || Boolean(revealedListIds[item.id]);
                  const charCount = extractHanziChars(item.word).length;
                  return (
                    <tr key={`${item.id}-${idx}`}>
                      <td style={{ fontWeight: 700, color: 'var(--ink-muted)' }}>
                        {String(idx + 1).padStart(2, '0')}
                      </td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                          <span style={{ fontSize: 16, fontWeight: 600, color: 'var(--ink-primary)' }}>
                            {item.meaning}
                          </span>
                          {showCharCountHint && (
                            <span className="pill">{charCount} chữ</span>
                          )}
                          {item.extended && <span className="pill pill-amber">*</span>}
                          {selectedLessonIds.length > 1 && (
                            <span style={{ fontSize: 11.5, color: 'var(--ink-muted)' }}>
                              ({item.lessonCode})
                            </span>
                          )}
                        </div>
                      </td>
                      <td>
                        {isShown ? (
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                            <div
                              style={{ cursor: 'pointer' }}
                              onClick={() => !revealAllList && toggleRowReveal(item.id)}
                              title={!revealAllList ? 'Bấm để che lại' : undefined}
                            >
                              <span className="hanzi" style={{ fontSize: 22, marginRight: 8 }}>
                                {item.word}
                              </span>
                              <span style={{ fontSize: 13, color: 'var(--vermilion)', fontWeight: 600 }}>
                                {item.pinyin}
                              </span>
                            </div>
                            <div style={{ display: 'inline-flex', gap: 4 }}>
                              <button
                                type="button"
                                className="btn btn-ghost btn-icon"
                                style={{ width: 28, height: 28 }}
                                onClick={() => speakChinese(item.word)}
                                title="Nghe phát âm"
                              >
                                <Volume2 size={14} />
                              </button>
                              <button
                                type="button"
                                className="btn btn-ghost btn-icon"
                                style={{ width: 28, height: 28, color: 'var(--vermilion)' }}
                                onClick={() => onPracticeWord(item)}
                                title="Tập viết nét chữ này"
                              >
                                <PenTool size={14} />
                              </button>
                            </div>
                          </div>
                        ) : (
                          <button
                            type="button"
                            className="reveal-mask-btn"
                            onClick={() => toggleRowReveal(item.id)}
                          >
                            <Eye size={13} />
                            Bấm xem đáp án
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
