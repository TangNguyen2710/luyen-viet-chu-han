import React, { useEffect, useMemo, useRef, useState } from 'react';
import HanziWriter from 'hanzi-writer';
import { pinyin } from 'pinyin-pro';
import {
  Play,
  RotateCcw,
  Volume2,
  Star,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Eye,
  PenTool,
  Feather,
  Search,
  Plus,
  Lightbulb,
  Repeat,
  SkipForward,
  AlertCircle,
  BookOpen,
} from 'lucide-react';
import { loadCharData, speakChinese } from '../utils/hanziLoader';
import { CHAR_INFO_MAP, extractHanziChars } from '../data/vocabulary';
import { RADICAL_BY_CHAR } from '../data/radicals';
import { classifyStrokeFromMedians } from '../data/strokes';
import {
  composeMultiWordPhrase,
  lookupOnlineViToZh,
  scoreSearchMatch,
  searchCharsByPinyin,
} from '../utils/pinyinSearch';
import StrokeBreakdown from './StrokeBreakdown';
import FreehandPad from './FreehandPad';

function GridBackground({ gridType }) {
  if (gridType === 'none') return null;
  return (
    <svg className="mizi-grid-svg" viewBox="0 0 100 100" preserveAspectRatio="none">
      {/* Đường chữ thập chính giữa (Điền tự cách 田) */}
      <line x1="50" y1="0" x2="50" y2="100" stroke="#e4c8bf" strokeWidth="0.6" strokeDasharray="2.5 2" />
      <line x1="0" y1="50" x2="100" y2="50" stroke="#e4c8bf" strokeWidth="0.6" strokeDasharray="2.5 2" />
      {/* Hai đường chéo (Mễ tự cách 米) */}
      {gridType === 'mizi' && (
        <>
          <line x1="0" y1="0" x2="100" y2="100" stroke="#ecd6ce" strokeWidth="0.45" strokeDasharray="2.2 2.2" />
          <line x1="100" y1="0" x2="0" y2="100" stroke="#ecd6ce" strokeWidth="0.45" strokeDasharray="2.2 2.2" />
        </>
      )}
    </svg>
  );
}

export default function WritingStudio({
  currentWord,
  isCustomAdhoc,
  onPrevWord,
  onNextWord,
  onToggleFavorite,
  onToggleMastered,
  onCompletePractice,
  onQuickLookup,
  onSaveAdhocWord,
  onInspectRadical,
  recentWords,
  onSelectWord,
}) {
  const chars = useMemo(() => extractHanziChars(currentWord?.word || '永'), [currentWord?.word]);
  const [charIdx, setCharIdx] = useState(0);
  const activeChar = chars[charIdx] || chars[0] || '永';

  const [mode, setMode] = useState('quiz'); // 'quiz' | 'animate' | 'freehand'
  const [gridType, setGridType] = useState('mizi'); // 'mizi' | 'tian' | 'none'
  const [showOutline, setShowOutline] = useState(true);
  const [showRadicalHighlight, setShowRadicalHighlight] = useState(true);
  const [speed, setSpeed] = useState(1);
  const [isLooping, setIsLooping] = useState(false);

  const [charData, setCharData] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [loading, setLoading] = useState(true);
  const [activeStrokeIdx, setActiveStrokeIdx] = useState(-1);

  // Quiz state
  const [quizProgress, setQuizProgress] = useState({
    done: false,
    strokeNum: 0,
    totalStrokes: 0,
    mistakes: 0,
    lastFeedback: '',
  });

  // Quick lookup bar input + live Pinyin / Multi-word / Online Vi->Zh suggestions
  const [quickInput, setQuickInput] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [onlineResult, setOnlineResult] = useState(null);
  const [onlineLoading, setOnlineLoading] = useState(false);
  const lookupRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (ev) => {
      if (lookupRef.current && !lookupRef.current.contains(ev.target)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const vocabMatches = useMemo(() => {
    const q = quickInput.trim();
    if (!q || !recentWords?.length) return [];
    const scored = [];
    for (const w of recentWords) {
      const s = scoreSearchMatch(q, {
        word: w.word,
        pinyinText: w.pinyin,
        meaning: w.meaning,
        hanViet: w.hanViet,
        extra: w.category,
      });
      if (s > 0) scored.push({ item: w, score: s });
    }
    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, 7).map((x) => x.item);
  }, [quickInput, recentWords]);

  const composedPhrase = useMemo(() => {
    const q = quickInput.trim();
    if (!q || !recentWords?.length) return null;
    const res = composeMultiWordPhrase(q, recentWords);
    if (!res) return null;
    if (vocabMatches.some((w) => w.word === res.word)) return null;
    return res;
  }, [quickInput, recentWords, vocabMatches]);

  const pinyinCharMatches = useMemo(() => {
    const q = quickInput.trim();
    if (!q) return [];
    return searchCharsByPinyin(q, 14);
  }, [quickInput]);

  // Tra từ điển Việt -> Trung trực tuyến cho mọi từ hoặc câu nhiều từ tiếng Việt
  useEffect(() => {
    const q = quickInput.trim();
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
    }, 300);

    return () => {
      clearTimeout(timer);
      ctrl.abort();
    };
  }, [quickInput]);

  const writerContainerRef = useRef(null);
  const writerRef = useRef(null);

  // Reset character index when switching words
  useEffect(() => {
    setCharIdx(0);
    setActiveStrokeIdx(-1);
    setIsLooping(false);
  }, [currentWord?.id, currentWord?.word]);

  // Load raw stroke data for breakdown strip & stroke classifier
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setLoadError('');
    setActiveStrokeIdx(-1);

    loadCharData(activeChar)
      .then((data) => {
        if (cancelled) return;
        setCharData(data);
        setLoading(false);
        setQuizProgress({
          done: false,
          strokeNum: 0,
          totalStrokes: data.strokes?.length || 0,
          mistakes: 0,
          lastFeedback: '',
        });
      })
      .catch((err) => {
        if (cancelled) return;
        setCharData(null);
        setLoadError(err.message || `Chưa có dữ liệu nét cho chữ "${activeChar}"`);
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [activeChar]);

  // Initialize HanziWriter for 'quiz' and 'animate' modes
  useEffect(() => {
    if (mode === 'freehand') {
      writerRef.current = null;
      return;
    }
    const container = writerContainerRef.current;
    if (!container || !charData) return;

    container.innerHTML = '';
    setIsLooping(false);

    const writer = HanziWriter.create(container, activeChar, {
      width: 340,
      height: 340,
      padding: 18,
      showOutline,
      showCharacter: mode === 'animate',
      strokeAnimationSpeed: speed,
      delayBetweenStrokes: Math.round(320 / speed),
      delayBetweenLoops: 1200,
      strokeColor: '#1e1a16',
      radicalColor: showRadicalHighlight ? '#c43a31' : '#1e1a16',
      outlineColor: '#dfd4c3',
      drawingColor: '#1e1a16',
      drawingWidth: 22,
      highlightColor: '#c43a31',
      highlightCompleteColor: '#286a52',
      showHintAfterMisses: 2,
      highlightOnComplete: true,
      charDataLoader: () => Promise.resolve(charData),
    });

    writerRef.current = writer;

    if (mode === 'quiz') {
      const total = charData.strokes?.length || 0;
      setQuizProgress({
        done: false,
        strokeNum: 0,
        totalStrokes: total,
        mistakes: 0,
        lastFeedback: 'Kéo bút vẽ nét số 1 theo đúng chiều!',
      });
      setActiveStrokeIdx(0);

      writer.quiz({
        onMistake(strokeData) {
          setQuizProgress((prev) => ({
            ...prev,
            mistakes: prev.mistakes + 1,
            lastFeedback:
              strokeData.mistakesOnStroke >= 2
                ? 'Hơi lệch hướng rồi — hãy nhìn nét đỏ gợi ý nhé!'
                : 'Thử lại nhé! Chú ý đúng hướng và thứ tự nét.',
          }));
        },
        onCorrectStroke(strokeData) {
          const next = strokeData.strokeNum + 1;
          setActiveStrokeIdx(next < total ? next : strokeData.strokeNum);
          setQuizProgress((prev) => ({
            ...prev,
            strokeNum: next,
            lastFeedback:
              next < total
                ? `Chuẩn rồi! Tiếp tục nét số ${next + 1}.`
                : 'Tuyệt vời! Bạn đã hoàn thành toàn bộ các nét!',
          }));
        },
        onComplete(summaryData) {
          setQuizProgress((prev) => ({
            ...prev,
            done: true,
            strokeNum: total,
            mistakes: summaryData.totalMistakes,
            lastFeedback:
              summaryData.totalMistakes === 0
                ? 'Hoàn hảo 100%! Không sai nét nào!'
                : `Hoàn thành! Tổng lỗi: ${summaryData.totalMistakes} nét.`,
          }));
          onCompletePractice?.(currentWord?.id);
        },
      });
    } else if (mode === 'animate') {
      // Auto-play once gently when entering animate mode
      writer.animateCharacter({
        onComplete: () => {
          setActiveStrokeIdx(-1);
        },
      });
    }

    return () => {
      try {
        writer.cancelQuiz();
      } catch {
        // ignore
      }
      container.innerHTML = '';
      writerRef.current = null;
    };
  }, [activeChar, charData, mode, showOutline, showRadicalHighlight, speed]);

  // Actions for Animate & Quiz modes
  const handlePlayAnimation = () => {
    const writer = writerRef.current;
    if (!writer) return;
    setIsLooping(false);
    setActiveStrokeIdx(-1);
    writer.animateCharacter();
  };

  const handleToggleLoop = () => {
    const writer = writerRef.current;
    if (!writer) return;
    if (isLooping) {
      writer.pauseAnimation();
      setIsLooping(false);
    } else {
      setIsLooping(true);
      writer.loopCharacterAnimation();
    }
  };

  const handleAnimateSingleStroke = (idx) => {
    setActiveStrokeIdx(idx);
    if (mode === 'freehand') {
      setMode('animate');
      return;
    }
    const writer = writerRef.current;
    if (!writer) return;
    setIsLooping(false);
    if (mode === 'animate') {
      writer.animateStroke(idx);
    } else if (mode === 'quiz') {
      writer.highlightStroke(idx);
    }
  };

  const handleStepNextStroke = () => {
    if (!charData?.strokes?.length) return;
    const nextIdx = activeStrokeIdx + 1 >= charData.strokes.length ? 0 : activeStrokeIdx + 1;
    handleAnimateSingleStroke(nextIdx);
  };

  const handleRestartQuiz = () => {
    const writer = writerRef.current;
    if (!writer || !charData) return;
    const total = charData.strokes.length;
    setActiveStrokeIdx(0);
    setQuizProgress({
      done: false,
      strokeNum: 0,
      totalStrokes: total,
      mistakes: 0,
      lastFeedback: 'Bắt đầu lại — kéo bút vẽ nét số 1!',
    });
    writer.quiz({
      onMistake(strokeData) {
        setQuizProgress((prev) => ({
          ...prev,
          mistakes: prev.mistakes + 1,
          lastFeedback:
            strokeData.mistakesOnStroke >= 2
              ? 'Hơi lệch hướng rồi — hãy xem nét đỏ gợi ý nhé!'
              : 'Thử lại nhé! Chú ý đúng hướng và thứ tự nét.',
        }));
      },
      onCorrectStroke(strokeData) {
        const next = strokeData.strokeNum + 1;
        setActiveStrokeIdx(next < total ? next : strokeData.strokeNum);
        setQuizProgress((prev) => ({
          ...prev,
          strokeNum: next,
          lastFeedback:
            next < total
              ? `Chuẩn rồi! Tiếp tục nét số ${next + 1}.`
              : 'Tuyệt vời! Bạn đã hoàn thành toàn bộ các nét!',
        }));
      },
      onComplete(summaryData) {
        setQuizProgress((prev) => ({
          ...prev,
          done: true,
          strokeNum: total,
          mistakes: summaryData.totalMistakes,
          lastFeedback:
            summaryData.totalMistakes === 0
              ? 'Hoàn hảo 100%! Không sai nét nào!'
              : `Hoàn thành! Tổng lỗi: ${summaryData.totalMistakes} nét.`,
        }));
        onCompletePractice?.(currentWord?.id);
      },
    });
  };

  const handleShowQuizHint = () => {
    const writer = writerRef.current;
    if (!writer || quizProgress.done) return;
    writer.highlightStroke(quizProgress.strokeNum);
  };

  // Character metadata & radical lookup
  const charPinyin = useMemo(() => {
    try {
      return pinyin(activeChar, { toneType: 'symbol' });
    } catch {
      return '';
    }
  }, [activeChar]);

  const charDetails = CHAR_INFO_MAP[activeChar] || null;
  const matchedRadical = useMemo(() => {
    if (charDetails?.radical && RADICAL_BY_CHAR.has(charDetails.radical)) {
      return RADICAL_BY_CHAR.get(charDetails.radical);
    }
    if (RADICAL_BY_CHAR.has(activeChar)) {
      return RADICAL_BY_CHAR.get(activeChar);
    }
    return null;
  }, [activeChar, charDetails]);

  const nextStrokeHint = useMemo(() => {
    if (!charData?.medians?.length || mode !== 'quiz' || quizProgress.done) return null;
    const med = charData.medians[quizProgress.strokeNum];
    if (!med) return null;
    return classifyStrokeFromMedians(med);
  }, [charData, mode, quizProgress.done, quizProgress.strokeNum]);

  const handleQuickSubmit = (e) => {
    e.preventDefault();
    const cleaned = extractHanziChars(quickInput).join('');
    if (cleaned) {
      onQuickLookup(cleaned);
      setQuickInput('');
      setShowSuggestions(false);
      return;
    }
    if (vocabMatches.length > 0) {
      onSelectWord(vocabMatches[0]);
      setQuickInput('');
      setShowSuggestions(false);
      return;
    }
    if (composedPhrase) {
      onQuickLookup(composedPhrase.word, composedPhrase.meaning);
      setQuickInput('');
      setShowSuggestions(false);
      return;
    }
    if (onlineResult?.word) {
      onQuickLookup(onlineResult.word, onlineResult.query);
      setQuickInput('');
      setShowSuggestions(false);
      return;
    }
    if (pinyinCharMatches.length > 0) {
      const first = pinyinCharMatches[0];
      onQuickLookup(
        first.char,
        first.meaning ? `${first.meaning}${first.hanViet ? ` (${first.hanViet})` : ''}` : `Âm Pinyin: ${first.pinyin}`
      );
      setQuickInput('');
      setShowSuggestions(false);
    }
  };

  return (
    <div>
      {/* Thanh tra nhanh bằng Chữ Hán, Pinyin không dấu hoặc nghĩa tiếng Việt */}
      <form className="quick-lookup" onSubmit={handleQuickSubmit} ref={lookupRef}>
        <div className="quick-lookup-input-wrap">
          <Search size={18} color="var(--ink-muted)" />
          <input
            type="text"
            value={quickInput}
            onFocus={() => setShowSuggestions(true)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') setShowSuggestions(false);
            }}
            onChange={(e) => {
              setQuickInput(e.target.value);
              setShowSuggestions(true);
            }}
            placeholder="Tìm từ hoặc cả câu tiếng Việt (VD: bị cảm, tôi muốn uống trà sữa), Pinyin (ganmao, woaini) hoặc chữ Hán..."
          />

          {showSuggestions &&
            quickInput.trim() &&
            (vocabMatches.length > 0 ||
              composedPhrase ||
              onlineResult ||
              onlineLoading ||
              pinyinCharMatches.length > 0) && (
              <div className="quick-lookup-dropdown">
                {vocabMatches.length > 0 && (
                  <div className="suggestion-section">
                    <div className="suggestion-section-title">Trong kho từ vựng ({vocabMatches.length} kết quả khớp nhất)</div>
                    {vocabMatches.map((w) => (
                      <button
                        key={w.id}
                        type="button"
                        className="suggestion-word-row"
                        onClick={() => {
                          onSelectWord(w);
                          setQuickInput('');
                          setShowSuggestions(false);
                        }}
                      >
                        <span className="hanzi suggestion-word-hanzi">{w.word}</span>
                        <span className="suggestion-word-py">{w.pinyin}</span>
                        <span className="suggestion-word-meaning">{w.meaning}</span>
                      </button>
                    ))}
                  </div>
                )}

                {composedPhrase && (
                  <div className="suggestion-section">
                    <div className="suggestion-section-title">Ghép cụm nhiều từ tự động</div>
                    <button
                      type="button"
                      className="suggestion-word-row"
                      onClick={() => {
                        onQuickLookup(composedPhrase.word, composedPhrase.meaning);
                        setQuickInput('');
                        setShowSuggestions(false);
                      }}
                    >
                      <span className="hanzi suggestion-word-hanzi">{composedPhrase.word}</span>
                      <span className="suggestion-word-py">{composedPhrase.pinyin}</span>
                      <span className="suggestion-word-meaning">{composedPhrase.meaning}</span>
                    </button>
                  </div>
                )}

                {(onlineResult || onlineLoading) && (
                  <div className="suggestion-section">
                    <div className="suggestion-section-title">
                      Tra nhanh Việt → Trung trực tuyến {onlineLoading ? '(đang dịch...)' : ''}
                    </div>
                    {onlineResult && (
                      <>
                        <button
                          type="button"
                          className="suggestion-word-row"
                          onClick={() => {
                            onQuickLookup(onlineResult.word, onlineResult.query);
                            setQuickInput('');
                            setShowSuggestions(false);
                          }}
                        >
                          <span className="hanzi suggestion-word-hanzi">{onlineResult.word}</span>
                          <span className="suggestion-word-py">{onlineResult.pinyin}</span>
                          <span className="suggestion-word-meaning">“{onlineResult.query}” — bấm để luyện viết cả cụm</span>
                        </button>
                        {onlineResult.alternatives?.length > 0 && (
                          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', padding: '4px 8px' }}>
                            {onlineResult.alternatives.map((alt) => (
                              <button
                                key={alt.word}
                                type="button"
                                className="chip"
                                onClick={() => {
                                  onQuickLookup(alt.word, onlineResult.query);
                                  setQuickInput('');
                                  setShowSuggestions(false);
                                }}
                              >
                                <span className="hanzi" style={{ fontSize: 15 }}>{alt.word}</span>
                                <span style={{ color: 'var(--vermilion)', fontSize: 11.5 }}>{alt.pinyin}</span>
                              </button>
                            ))}
                          </div>
                        )}
                      </>
                    )}
                  </div>
                )}

                {pinyinCharMatches.length > 0 && (
                  <div className="suggestion-section">
                    <div className="suggestion-section-title">Chữ Hán đơn theo âm Pinyin</div>
                    <div className="suggestion-char-grid">
                      {pinyinCharMatches.map((item) => (
                        <button
                          key={item.char}
                          type="button"
                          className="suggestion-char-btn"
                          onClick={() => {
                            onQuickLookup(
                              item.char,
                              item.meaning
                                ? `${item.meaning}${item.hanViet ? ` · Hán Việt: ${item.hanViet}` : ''}`
                                : `Tra theo Pinyin: ${item.pinyin}`
                            );
                            setQuickInput('');
                            setShowSuggestions(false);
                          }}
                          title={`${item.char} (${item.pinyin})${item.meaning ? ` — ${item.meaning}` : ''}`}
                        >
                          <span className="hanzi" style={{ fontSize: 22, lineHeight: 1.1 }}>{item.char}</span>
                          <span style={{ fontSize: 10.5, color: 'var(--vermilion)', fontWeight: 600 }}>{item.pinyin}</span>
                          {item.hanViet && (
                            <span style={{ fontSize: 9.5, color: 'var(--ink-muted)' }}>{item.hanViet}</span>
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
        </div>
        <button type="submit" className="btn btn-primary btn-sm">
          Tập viết ngay
        </button>

        {recentWords?.length > 0 && (
          <div className="quick-chips">
            <span style={{ fontSize: 12, color: 'var(--ink-muted)' }}>Gợi ý:</span>
            {recentWords.slice(0, 5).map((w) => (
              <button
                key={w.id}
                type="button"
                className={`chip ${currentWord?.id === w.id ? 'active' : ''}`}
                onClick={() => onSelectWord(w)}
              >
                <span className="hanzi" style={{ fontSize: 14 }}>{w.word}</span>
              </button>
            ))}
          </div>
        )}
      </form>

      <div className="studio-layout">
        {/* CỘT TRÁI: BẢNG LUYỆN VIẾT CHÍNH + PHÂN TÁCH TỪNG NÉT */}
        <div className="card">
          {/* Header từ đang luyện */}
          <div className="word-banner">
            <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
              <div className="word-chars-row">
                {chars.map((c, idx) => {
                  let py = '';
                  try {
                    py = pinyin(c, { toneType: 'symbol' });
                  } catch {
                    py = '';
                  }
                  return (
                    <button
                      key={`${c}-${idx}`}
                      type="button"
                      className={`char-tile ${idx === charIdx ? 'active' : ''}`}
                      onClick={() => setCharIdx(idx)}
                      title={`Chọn chữ ${c} để luyện viết`}
                    >
                      <span className="char-tile-hanzi">{c}</span>
                      <span className="char-tile-py">{py}</span>
                    </button>
                  );
                })}
              </div>

              <div className="word-meta">
                <div className="word-meta-title">
                  {currentWord.meaning || 'Từ tra cứu nhanh'}
                </div>
                <div className="word-meta-sub">
                  <span>{currentWord.pinyin || pinyin(currentWord.word)}</span>
                  {currentWord.hanViet && <span>· {currentWord.hanViet}</span>}
                  {currentWord.level && <span className="pill pill-indigo">{currentWord.level}</span>}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => speakChinese(currentWord.word)}
                title="Nghe phát âm cả từ"
              >
                <Volume2 size={15} />
                Nghe
              </button>

              {isCustomAdhoc ? (
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => onSaveAdhocWord(currentWord.word)}
                >
                  <Plus size={15} />
                  Lưu vào Kho từ
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    className={`btn btn-sm btn-icon ${currentWord.favorite ? 'btn-soft-red' : ''}`}
                    onClick={() => onToggleFavorite(currentWord.id)}
                    title={currentWord.favorite ? 'Bỏ yêu thích' : 'Đánh dấu yêu thích'}
                  >
                    <Star size={16} fill={currentWord.favorite ? 'currentColor' : 'none'} />
                  </button>
                  <button
                    type="button"
                    className={`btn btn-sm ${currentWord.mastered ? 'btn-jade' : ''}`}
                    onClick={() => onToggleMastered(currentWord.id)}
                    title="Đánh dấu đã thuộc chữ này"
                  >
                    <CheckCircle2 size={15} />
                    {currentWord.mastered ? 'Đã thuộc' : 'Chưa thuộc'}
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm btn-icon"
                    onClick={onPrevWord}
                    title="Từ trước"
                  >
                    <ChevronLeft size={16} />
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm btn-icon"
                    onClick={onNextWord}
                    title="Từ tiếp theo"
                  >
                    <ChevronRight size={16} />
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Chọn chế độ luyện tập */}
          <div className="mode-bar">
            <div className="segmented">
              <button
                type="button"
                className={mode === 'quiz' ? 'active' : ''}
                onClick={() => setMode('quiz')}
              >
                <PenTool size={14} />
                Tập viết chấm nét
              </button>
              <button
                type="button"
                className={mode === 'animate' ? 'active' : ''}
                onClick={() => setMode('animate')}
              >
                <Eye size={14} />
                Xem nét mẫu
              </button>
              <button
                type="button"
                className={mode === 'freehand' ? 'active' : ''}
                onClick={() => setMode('freehand')}
              >
                <Feather size={14} />
                Tự do bút lông
              </button>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ fontSize: 12, color: 'var(--ink-muted)' }}>Ô kẻ:</span>
              <select
                className="form-control"
                style={{ width: 'auto', padding: '5px 10px', fontSize: 12.5 }}
                value={gridType}
                onChange={(e) => setGridType(e.target.value)}
              >
                <option value="mizi">Mễ tự cách (米)</option>
                <option value="tian">Điền tự cách (田)</option>
                <option value="none">Giấy trơn</option>
              </select>
            </div>
          </div>

          {/* Sân khấu ô luyện viết */}
          <div className="canvas-stage">
            {/* Thanh trạng thái chấm nét ở chế độ Quiz */}
            {mode === 'quiz' && charData && (
              <div
                className={`quiz-status-bar ${
                  quizProgress.done ? 'success' : quizProgress.mistakes > 0 ? 'warning' : ''
                }`}
              >
                <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  <strong>
                    {quizProgress.done
                      ? quizProgress.lastFeedback
                      : `Nét ${Math.min(quizProgress.strokeNum + 1, quizProgress.totalStrokes)} / ${quizProgress.totalStrokes}${
                          nextStrokeHint ? ` · ${nextStrokeHint.nameVi} (${nextStrokeHint.symbol})` : ''
                        }`}
                  </strong>
                  <span style={{ fontSize: 12, opacity: 0.9 }}>
                    {quizProgress.done
                      ? `Tổng số lần luyện từ này: ${(currentWord.practiceCount || 0)}`
                      : nextStrokeHint
                      ? `Hướng bút: ${nextStrokeHint.direction}`
                      : quizProgress.lastFeedback}
                  </span>
                </div>
                <span className="pill" style={{ background: '#fff' }}>
                  Lỗi: {quizProgress.mistakes}
                </span>
              </div>
            )}

            {/* Khung ô Mễ Tự Cách */}
            <div className="mizi-frame">
              <GridBackground gridType={gridType} />

              {loading && (
                <div className="writer-mount" style={{ color: 'var(--ink-muted)', fontSize: 13.5 }}>
                  Đang tải dữ liệu nét chữ...
                </div>
              )}

              {!loading && loadError && mode !== 'freehand' && (
                <div
                  className="writer-mount"
                  style={{ padding: 24, textAlign: 'center', color: 'var(--ink-secondary)' }}
                >
                  <div>
                    <AlertCircle size={28} color="var(--vermilion)" style={{ marginBottom: 8 }} />
                    <div style={{ fontSize: 14, fontWeight: 600 }}>{loadError}</div>
                    <div style={{ fontSize: 12.5, color: 'var(--ink-muted)', marginTop: 4 }}>
                      Bạn vẫn có thể chuyển sang chế độ "Tự do bút lông" để đồ theo chữ mẫu.
                    </div>
                  </div>
                </div>
              )}

              {!loading && !loadError && mode !== 'freehand' && (
                <div ref={writerContainerRef} className="writer-mount" />
              )}

              {mode === 'freehand' && (
                <FreehandPad char={activeChar} showOutline={showOutline} />
              )}
            </div>

            {/* Nút điều khiển dưới khung viết */}
            <div className="canvas-controls">
              {mode === 'quiz' && (
                <>
                  <button type="button" className="btn btn-soft-red btn-sm" onClick={handleShowQuizHint} disabled={quizProgress.done || !charData}>
                    <Lightbulb size={15} />
                    Gợi ý nét tiếp theo
                  </button>
                  <button type="button" className="btn btn-sm" onClick={handleRestartQuiz} disabled={!charData}>
                    <RotateCcw size={15} />
                    Viết lại
                  </button>
                  {quizProgress.done && charIdx < chars.length - 1 && (
                    <button
                      type="button"
                      className="btn btn-jade btn-sm"
                      onClick={() => setCharIdx((i) => i + 1)}
                    >
                      Sang chữ "{chars[charIdx + 1]}"
                      <ChevronRight size={15} />
                    </button>
                  )}
                </>
              )}

              {mode === 'animate' && (
                <>
                  <button type="button" className="btn btn-primary btn-sm" onClick={handlePlayAnimation} disabled={!charData}>
                    <Play size={15} />
                    Chạy mẫu
                  </button>
                  <button
                    type="button"
                    className={`btn btn-sm ${isLooping ? 'btn-soft-red' : ''}`}
                    onClick={handleToggleLoop}
                    disabled={!charData}
                  >
                    <Repeat size={15} />
                    {isLooping ? 'Dừng lặp' : 'Lặp liên tục'}
                  </button>
                  <button type="button" className="btn btn-sm" onClick={handleStepNextStroke} disabled={!charData}>
                    <SkipForward size={15} />
                    Từng nét ({activeStrokeIdx >= 0 ? activeStrokeIdx + 1 : 0}/{charData?.strokes?.length || 0})
                  </button>
                  <select
                    className="form-control"
                    style={{ width: 'auto', padding: '5px 10px', fontSize: 12.5 }}
                    value={speed}
                    onChange={(e) => setSpeed(Number(e.target.value))}
                    title="Tốc độ viết mẫu"
                  >
                    <option value={0.55}>Tốc độ: Chậm</option>
                    <option value={1}>Tốc độ: Chuẩn</option>
                    <option value={1.75}>Tốc độ: Nhanh</option>
                  </select>
                </>
              )}

              {mode === 'freehand' && (
                <span style={{ fontSize: 13, color: 'var(--ink-secondary)' }}>
                  Dùng chuột, trackpad hoặc bút cảm ứng để luyện viết tự do theo nét bút lông.
                </span>
              )}
            </div>

            {/* Tùy chọn hiển thị khung mờ & tô đỏ bộ thủ */}
            <div className="canvas-options-row">
              <label className="toggle-label">
                <input
                  type="checkbox"
                  checked={showOutline}
                  onChange={(e) => setShowOutline(e.target.checked)}
                />
                Hiện khung chữ mờ
              </label>

              {mode !== 'freehand' && (
                <label className="toggle-label">
                  <input
                    type="checkbox"
                    checked={showRadicalHighlight}
                    onChange={(e) => setShowRadicalHighlight(e.target.checked)}
                  />
                  Tô đỏ nét Bộ thủ
                </label>
              )}
            </div>
          </div>

          {/* Dải phân tách từng nét theo đúng thứ tự bút thuận */}
          <StrokeBreakdown
            charData={charData}
            activeStrokeIndex={activeStrokeIdx}
            onSelectStroke={handleAnimateSingleStroke}
            showRadicalHighlight={showRadicalHighlight}
          />
        </div>

        {/* CỘT PHẢI: PHÂN TÍCH BỘ THỦ, CẤU TRÚC CHỮ & MẸO NHỚ */}
        <div className="info-panel">
          <div className="card char-hero-card">
            <div className="char-hero-top">
              <div className="char-big-box">{activeChar}</div>
              <div className="char-hero-details">
                <div className="char-pinyin-row">
                  <span className="char-pinyin">{charPinyin || '—'}</span>
                  {charDetails?.hanViet && (
                    <span className="char-hanviet">Hán Việt: {charDetails.hanViet}</span>
                  )}
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm btn-icon"
                    style={{ width: 30, height: 30 }}
                    onClick={() => speakChinese(activeChar)}
                    title={`Nghe phát âm chữ ${activeChar}`}
                  >
                    <Volume2 size={16} />
                  </button>
                </div>

                <div className="char-meaning-big">
                  {charDetails?.meaning || currentWord.meaning || 'Chữ Hán đang luyện'}
                </div>

                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  <span className="pill">
                    {charData?.strokes?.length ? `${charData.strokes.length} nét` : 'Đang tải nét...'}
                  </span>
                  {charDetails?.structure && (
                    <span className="pill pill-indigo">{charDetails.structure}</span>
                  )}
                  {charData?.radStrokes?.length > 0 && (
                    <span className="pill pill-red">
                      Bộ thủ: {charData.radStrokes.length} nét
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Khung Bộ thủ & Thành phần cấu tạo */}
            <div className="radical-highlight-box">
              <div className="radical-header">
                <div className="radical-glyph-pill">
                  <div className="radical-glyph">
                    {charDetails?.radical || matchedRadical?.char || activeChar}
                  </div>
                  <div>
                    <div style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--vermilion)', textTransform: 'uppercase' }}>
                      Bộ thủ chính
                    </div>
                    <div style={{ fontSize: 15, fontWeight: 700 }}>
                      {matchedRadical
                        ? `Bộ ${matchedRadical.hanViet} (${matchedRadical.pinyin})`
                        : charDetails?.radical
                        ? `Bộ ${charDetails.radical}`
                        : 'Chữ độc thể / Tra trong 214 bộ'}
                    </div>
                    {matchedRadical && (
                      <div style={{ fontSize: 12.5, color: 'var(--ink-secondary)' }}>
                        Nghĩa: {matchedRadical.meaning} · {matchedRadical.strokes} nét
                      </div>
                    )}
                  </div>
                </div>

                {matchedRadical && (
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={() => onInspectRadical(matchedRadical)}
                  >
                    <BookOpen size={14} />
                    Xem bộ
                  </button>
                )}
              </div>

              {charDetails?.components?.length > 0 && (
                <div>
                  <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--ink-muted)', marginTop: 8 }}>
                    Phân tách các bộ / nét cấu thành chữ "{activeChar}":
                  </div>
                  <div className="components-list">
                    {charDetails.components.map((comp, i) => (
                      <span key={i} className="component-tag">
                        {comp}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Thông số nhanh */}
            <div className="info-grid">
              <div className="info-box">
                <div className="info-box-label">Số lần đã luyện</div>
                <div className="info-box-val">{currentWord.practiceCount || 0} lượt</div>
              </div>
              <div className="info-box">
                <div className="info-box-label">Chủ đề</div>
                <div className="info-box-val">{currentWord.category || 'Tự thêm'}</div>
              </div>
            </div>
          </div>

          {/* Mẹo ghi nhớ & Câu ví dụ */}
          <div className="card mnemonic-box">
            <div style={{ display: 'flex', alignItems: 'center', gap: 7, fontWeight: 700, fontSize: 14.5 }}>
              <Sparkles size={16} color="var(--vermilion)" />
              Mẹo ghi nhớ mặt chữ & Bút thuận
            </div>
            <p className="mnemonic-text">
              {currentWord.mnemonic ||
                'Quan sát kỹ bộ thủ tô đỏ để nắm ý nghĩa gốc của chữ, sau đó tuân thủ nguyên tắc: Ngang trước sổ sau, Phẩy trước mác sau, Trái trước phải sau, Trên trước dưới sau.'}
            </p>

            {currentWord.example?.zh && (
              <div className="example-box">
                <div className="example-zh">
                  <span>{currentWord.example.zh}</span>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm btn-icon"
                    style={{ width: 28, height: 28 }}
                    onClick={() => speakChinese(currentWord.example.zh)}
                    title="Nghe đọc câu ví dụ"
                  >
                    <Volume2 size={15} />
                  </button>
                </div>
                {currentWord.example.pinyin && (
                  <div className="example-py">{currentWord.example.pinyin}</div>
                )}
                {currentWord.example.vi && (
                  <div className="example-vi">{currentWord.example.vi}</div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
