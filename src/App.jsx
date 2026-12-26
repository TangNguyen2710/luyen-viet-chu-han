import React, { useEffect, useMemo, useState } from 'react';
import { pinyin } from 'pinyin-pro';
import { PenTool, BookMarked, Grid2X2, Brush, Plus, CheckCircle2, ClipboardCheck } from 'lucide-react';
import { extractHanziChars } from './data/vocabulary';
import { FULL_BUILTIN_VOCABULARY } from './data/expandedVocab';
import WritingStudio from './components/WritingStudio';
import VocabularyLibrary from './components/VocabularyLibrary';
import RadicalsExplorer from './components/RadicalsExplorer';
import StrokesGuide from './components/StrokesGuide';
import PaperReview from './components/PaperReview';
import AddWordModal from './components/AddWordModal';

const STORAGE_KEY = 'macduong_hanzi_vocab_v1';

function loadSavedVocabulary() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return FULL_BUILTIN_VOCABULARY;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return FULL_BUILTIN_VOCABULARY;
    }

    // Giữ nguyên mọi từ tự thêm & tiến độ (favorite, mastered, practiceCount) của người dùng,
    // đồng thời tự động bổ sung toàn bộ kho 750+ từ mở rộng nếu chưa có trong localStorage cũ.
    const savedByWord = new Map();
    const customFirst = [];

    for (const item of parsed) {
      if (!item?.word) continue;
      savedByWord.set(item.word, item);
      if (!FULL_BUILTIN_VOCABULARY.some((b) => b.word === item.word)) {
        customFirst.push(item);
      }
    }

    const mergedBuiltins = FULL_BUILTIN_VOCABULARY.map((b) => {
      const prev = savedByWord.get(b.word);
      if (!prev) return b;
      return {
        ...b,
        ...prev,
        // Luôn lấy nghĩa phong phú hơn nếu bản mở rộng có bổ sung nghĩa mới
        meaning:
          b.meaning && b.meaning.length > (prev.meaning || '').length && prev.builtin !== false
            ? b.meaning
            : prev.meaning || b.meaning,
      };
    });

    return [...customFirst, ...mergedBuiltins];
  } catch {
    return FULL_BUILTIN_VOCABULARY;
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState('studio'); // 'studio' | 'vocab' | 'radicals' | 'strokes'
  const [vocabulary, setVocabulary] = useState(loadSavedVocabulary);
  const [selectedWordId, setSelectedWordId] = useState(() => loadSavedVocabulary()[0]?.id || null);
  const [adhocWord, setAdhocWord] = useState(null); // Khi người dùng tra nhanh chữ ngoài kho
  const [radicalSearch, setRadicalSearch] = useState('');

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [modalInitialWord, setModalInitialWord] = useState('');
  const [editingItem, setEditingItem] = useState(null);

  // Toast
  const [toastMsg, setToastMsg] = useState('');

  const showToast = (msg) => {
    setToastMsg(msg);
  };

  useEffect(() => {
    if (!toastMsg) return;
    const t = setTimeout(() => setToastMsg(''), 2800);
    return () => clearTimeout(t);
  }, [toastMsg]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(vocabulary));
    } catch {
      // ignore storage quota errors
    }
  }, [vocabulary]);

  const currentWord = useMemo(() => {
    if (adhocWord) return adhocWord;
    return vocabulary.find((w) => w.id === selectedWordId) || vocabulary[0] || FULL_BUILTIN_VOCABULARY[0];
  }, [adhocWord, vocabulary, selectedWordId]);

  const handleSelectWordForStudio = (wordItem) => {
    setAdhocWord(null);
    setSelectedWordId(wordItem.id);
    setActiveTab('studio');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleQuickLookup = (hanziString, labelNote = '') => {
    const cleaned = extractHanziChars(hanziString).join('');
    if (!cleaned) return;
    const existing = vocabulary.find((w) => w.word === cleaned);
    if (existing) {
      setAdhocWord(null);
      setSelectedWordId(existing.id);
      setActiveTab('studio');
      showToast(`Đã mở từ "${existing.word}" trong kho từ vựng`);
      return;
    }

    let autoPy = '';
    try {
      autoPy = pinyin(cleaned, { toneType: 'symbol' });
    } catch {
      autoPy = '';
    }

    setAdhocWord({
      id: `adhoc-${cleaned}`,
      word: cleaned,
      pinyin: autoPy,
      meaning: labelNote || 'Chữ tra cứu nhanh (bấm "Lưu vào Kho từ" để lưu lại)',
      level: 'Tra nhanh',
      category: 'Tra nhanh',
      practiceCount: 0,
    });
    setActiveTab('studio');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePracticeFromReview = (reviewItem) => {
    if (!reviewItem?.word) return;
    const cleaned = extractHanziChars(reviewItem.word).join('');
    if (!cleaned) return;
    const existing = vocabulary.find((w) => w.word === cleaned);
    if (existing) {
      setAdhocWord(null);
      setSelectedWordId(existing.id);
      setActiveTab('studio');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    setAdhocWord({
      id: `adhoc-${cleaned}`,
      word: cleaned,
      pinyin: reviewItem.pinyin || pinyin(cleaned, { toneType: 'symbol' }),
      meaning: reviewItem.meaning || 'Từ ôn tập HSK 1–2',
      level: reviewItem.lessonCode || 'HSK 1–2',
      category: reviewItem.lessonTitle || 'Ôn tập HSK',
      practiceCount: 0,
    });
    setActiveTab('studio');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePrevWord = () => {
    if (!vocabulary.length) return;
    setAdhocWord(null);
    const idx = vocabulary.findIndex((w) => w.id === currentWord?.id);
    const prevIdx = idx <= 0 ? vocabulary.length - 1 : idx - 1;
    setSelectedWordId(vocabulary[prevIdx].id);
  };

  const handleNextWord = () => {
    if (!vocabulary.length) return;
    setAdhocWord(null);
    const idx = vocabulary.findIndex((w) => w.id === currentWord?.id);
    const nextIdx = idx < 0 || idx >= vocabulary.length - 1 ? 0 : idx + 1;
    setSelectedWordId(vocabulary[nextIdx].id);
  };

  const handleToggleFavorite = (id) => {
    setVocabulary((prev) =>
      prev.map((w) => (w.id === id ? { ...w, favorite: !w.favorite } : w))
    );
  };

  const handleToggleMastered = (id) => {
    setVocabulary((prev) =>
      prev.map((w) => (w.id === id ? { ...w, mastered: !w.mastered } : w))
    );
  };

  const handleCompletePractice = (id) => {
    if (!id || id.startsWith('adhoc-')) return;
    setVocabulary((prev) =>
      prev.map((w) =>
        w.id === id ? { ...w, practiceCount: (w.practiceCount || 0) + 1 } : w
      )
    );
  };

  const handleOpenAddModal = (prefill = '') => {
    setEditingItem(null);
    setModalInitialWord(typeof prefill === 'string' ? prefill : '');
    setModalOpen(true);
  };

  const handleEditWord = (item) => {
    setEditingItem(item);
    setModalInitialWord('');
    setModalOpen(true);
  };

  const handleSaveWord = (payload, isEdit) => {
    if (isEdit) {
      setVocabulary((prev) => prev.map((w) => (w.id === payload.id ? payload : w)));
      showToast(`Đã cập nhật từ "${payload.word}"`);
    } else {
      setVocabulary((prev) => [payload, ...prev]);
      setAdhocWord(null);
      setSelectedWordId(payload.id);
      showToast(`Đã thêm "${payload.word}" vào Kho từ vựng!`);
    }
  };

  const handleDeleteWord = (id) => {
    const target = vocabulary.find((w) => w.id === id);
    if (!target) return;
    if (!window.confirm(`Xóa từ "${target.word} (${target.meaning})" khỏi kho từ?`)) return;
    setVocabulary((prev) => {
      const next = prev.filter((w) => w.id !== id);
      if (selectedWordId === id) {
        setSelectedWordId(next[0]?.id || null);
      }
      return next;
    });
    showToast(`Đã xóa từ "${target.word}"`);
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(vocabulary, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `kho-tu-chu-han-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Đã tải xuống file sao lưu JSON!');
  };

  const handleImportJson = (rawText) => {
    try {
      const parsed = JSON.parse(rawText);
      if (!Array.isArray(parsed)) throw new Error('Sai định dạng');
      const valid = parsed.filter((item) => item && typeof item.word === 'string' && extractHanziChars(item.word).length > 0);
      if (!valid.length) throw new Error('Không có từ tiếng Trung hợp lệ');

      setVocabulary((prev) => {
        const existingWords = new Set(prev.map((w) => w.word));
        const toAdd = valid
          .filter((item) => !existingWords.has(item.word))
          .map((item, idx) => ({
            id: item.id || `v-import-${Date.now()}-${idx}`,
            word: extractHanziChars(item.word).join(''),
            pinyin: item.pinyin || pinyin(item.word),
            hanViet: item.hanViet || '',
            meaning: item.meaning || 'Từ nhập vào',
            level: item.level || 'Tự thêm',
            category: item.category || 'Tự thêm',
            mnemonic: item.mnemonic || '',
            example: item.example,
            practiceCount: item.practiceCount || 0,
            mastered: Boolean(item.mastered),
            favorite: Boolean(item.favorite),
            createdAt: item.createdAt || Date.now(),
          }));
        showToast(`Đã nhập thành công ${toAdd.length} từ mới!`);
        return [...toAdd, ...prev];
      });
    } catch {
      showToast('File JSON không hợp lệ — vui lòng kiểm tra lại.');
    }
  };

  const handleResetDefaults = () => {
    if (!window.confirm(`Khôi phục lại toàn bộ kho ${FULL_BUILTIN_VOCABULARY.length} từ vựng chuẩn ban đầu? (Các từ tự thêm sẽ bị thay thế)`)) {
      return;
    }
    setVocabulary(FULL_BUILTIN_VOCABULARY);
    setAdhocWord(null);
    setSelectedWordId(FULL_BUILTIN_VOCABULARY[0].id);
    showToast(`Đã khôi phục kho ${FULL_BUILTIN_VOCABULARY.length} từ vựng!`);
  };

  const handleQuickAddDirect = (wordStr, meaningStr) => {
    const cleaned = extractHanziChars(wordStr).join('');
    if (!cleaned) return;
    const existing = vocabulary.find((w) => w.word === cleaned);
    if (existing) {
      showToast(`Từ "${cleaned}" đã có trong Kho từ vựng`);
      return;
    }
    const newItem = {
      id: `v-custom-${Date.now()}`,
      word: cleaned,
      pinyin: pinyin(cleaned, { toneType: 'symbol' }),
      hanViet: '',
      meaning: meaningStr || 'Từ tra cứu trực tuyến',
      level: 'Tự thêm',
      category: 'Tự thêm',
      mnemonic: '',
      practiceCount: 0,
      mastered: false,
      favorite: true,
      builtin: false,
      createdAt: Date.now(),
    };
    setVocabulary((prev) => [newItem, ...prev]);
    showToast(`Đã lưu "${cleaned}" vào Kho từ vựng!`);
  };

  const handleInspectRadical = (radical) => {
    setRadicalSearch(radical.char);
    setActiveTab('radicals');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-inner">
          <div className="brand" onClick={() => setActiveTab('studio')}>
            <div className="seal-stamp">墨</div>
            <div className="brand-text">
              <h1>Mặc Đường · Luyện Viết Chữ Hán</h1>
              <p>Kho từ vựng · 214 Bộ thủ · Bút thuận chuẩn 9.500+ chữ</p>
            </div>
          </div>

          <nav className="nav-tabs" aria-label="Điều hướng chính">
            <button
              type="button"
              className={`nav-tab ${activeTab === 'studio' ? 'active' : ''}`}
              onClick={() => setActiveTab('studio')}
            >
              <PenTool size={15} />
              Luyện viết
            </button>

            <button
              type="button"
              className={`nav-tab ${activeTab === 'review' ? 'active' : ''}`}
              onClick={() => setActiveTab('review')}
            >
              <ClipboardCheck size={15} />
              Ôn tập (Ghi giấy)
            </button>

            <button
              type="button"
              className={`nav-tab ${activeTab === 'vocab' ? 'active' : ''}`}
              onClick={() => setActiveTab('vocab')}
            >
              <BookMarked size={15} />
              Kho từ vựng
              <span className="nav-badge">{vocabulary.length}</span>
            </button>

            <button
              type="button"
              className={`nav-tab ${activeTab === 'radicals' ? 'active' : ''}`}
              onClick={() => {
                setRadicalSearch('');
                setActiveTab('radicals');
              }}
            >
              <Grid2X2 size={15} />
              214 Bộ thủ
            </button>

            <button
              type="button"
              className={`nav-tab ${activeTab === 'strokes' ? 'active' : ''}`}
              onClick={() => setActiveTab('strokes')}
            >
              <Brush size={15} />
              Các nét & Bút thuận
            </button>
          </nav>

          <div className="topbar-actions">
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => handleOpenAddModal('')}
            >
              <Plus size={15} />
              Thêm từ
            </button>
          </div>
        </div>
      </header>

      <main className="main-content">
        {activeTab === 'studio' && (
          <WritingStudio
            currentWord={currentWord}
            isCustomAdhoc={Boolean(adhocWord)}
            onPrevWord={handlePrevWord}
            onNextWord={handleNextWord}
            onToggleFavorite={handleToggleFavorite}
            onToggleMastered={handleToggleMastered}
            onCompletePractice={handleCompletePractice}
            onQuickLookup={handleQuickLookup}
            onSaveAdhocWord={(w) => handleOpenAddModal(w)}
            onInspectRadical={handleInspectRadical}
            recentWords={vocabulary}
            onSelectWord={handleSelectWordForStudio}
          />
        )}

        {activeTab === 'review' && (
          <PaperReview
            vocabulary={vocabulary}
            onPracticeWord={handlePracticeFromReview}
          />
        )}

        {activeTab === 'vocab' && (
          <VocabularyLibrary
            vocabulary={vocabulary}
            onPracticeWord={handleSelectWordForStudio}
            onPracticeAdhoc={(w, note) => handleQuickLookup(w, note)}
            onQuickSaveDirect={handleQuickAddDirect}
            onOpenAddModal={() => handleOpenAddModal('')}
            onEditWord={handleEditWord}
            onDeleteWord={handleDeleteWord}
            onToggleFavorite={handleToggleFavorite}
            onToggleMastered={handleToggleMastered}
            onExportJson={handleExportJson}
            onImportJson={handleImportJson}
            onResetDefaults={handleResetDefaults}
          />
        )}

        {activeTab === 'radicals' && (
          <RadicalsExplorer
            initialSearch={radicalSearch}
            onPracticeChar={(ch, note) => handleQuickLookup(ch, note)}
          />
        )}

        {activeTab === 'strokes' && (
          <StrokesGuide
            onPracticeChar={(ch, note) => handleQuickLookup(ch, note)}
          />
        )}
      </main>

      <footer className="footer">
        Mặc Đường (墨堂) · Luyện viết chữ Hán chuẩn thứ tự bút thuận · Dữ liệu lưu trực tiếp trên trình duyệt của bạn
      </footer>

      <AddWordModal
        open={modalOpen}
        initialWord={modalInitialWord}
        editingItem={editingItem}
        onClose={() => setModalOpen(false)}
        onSave={handleSaveWord}
      />

      {toastMsg && (
        <div className="toast" role="status">
          <CheckCircle2 size={16} color="#6ee7b7" />
          <span>{toastMsg}</span>
        </div>
      )}
    </div>
  );
}
