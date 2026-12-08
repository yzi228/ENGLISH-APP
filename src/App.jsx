import { useState, useEffect, useCallback } from 'react';

const SAMPLE_WORDS = ['resilient', 'serendipity', 'eloquent', '蘋果', '機會'];

const STARTER_DECK = [
  { word: 'resilient', phonetic: '/rɪˈzɪljənt/', partOfSpeech: 'adjective', zh: '有韌性的；能迅速恢復的', definition: 'Able to withstand or recover quickly from difficult conditions.', example: 'She is a resilient girl who never gives up.', status: 'learning', tag: '必考精選', note: '字根 re(向後)+sili(跳) → 彈回來 → 有韌性的' },
  { word: 'serendipity', phonetic: '/ˌsɛrənˈdɪpɪti/', partOfSpeech: 'noun', zh: '意外發現珍奇事物的運氣；機緣巧合', definition: 'The occurrence of events by chance in a happy or beneficial way.', example: 'Finding that rare book was pure serendipity.', status: 'learning', tag: '必考精選', note: '' },
  { word: 'eloquent', phonetic: '/ˈɛləkwənt/', partOfSpeech: 'adjective', zh: '雄辯的；有口才的', definition: 'Fluent or persuasive in speaking or writing.', example: 'He gave an eloquent speech at the graduation ceremony.', status: 'learning', tag: '必考精選', note: 'e(出)+loqu(說) → 說得很流利 → 雄辯的' },
  { word: 'ephemeral', phonetic: '/ɪˈfɛmərəl/', partOfSpeech: 'adjective', zh: '短暫的；朝生暮死的', definition: 'Lasting for a very short time.', example: 'Fame in the digital age can be ephemeral.', status: 'learning', tag: '必考精選', note: '' },
  { word: 'ubiquitous', phonetic: '/juːˈbɪkwɪtəs/', partOfSpeech: 'adjective', zh: '無所不在的；普遍存在的', definition: 'Present, appearing, or found everywhere.', example: 'Smartphones have become ubiquitous in daily life.', status: 'learning', tag: '必考精選', note: '' },
  { word: 'pragmatic', phonetic: '/præɡˈmætɪk/', partOfSpeech: 'adjective', zh: '務實的；實用主義的', definition: 'Dealing with things sensibly and realistically.', example: 'We need a pragmatic approach to solve this problem.', status: 'learning', tag: '必考精選', note: '' },
  { word: 'ambiguous', phonetic: '/æmˈbɪɡjuəs/', partOfSpeech: 'adjective', zh: '模稜兩可的；含糊不清的', definition: 'Open to more than one interpretation; not having one obvious meaning.', example: 'His reply was somewhat ambiguous.', status: 'learning', tag: '必考精選', note: 'ambi(兩者) → 兩邊都可以解釋 → 模稜兩可' },
  { word: 'meticulous', phonetic: '/məˈtɪkjʊləs/', partOfSpeech: 'adjective', zh: '一絲不苟的；極其細心的', definition: 'Showing great attention to detail; very careful and precise.', example: 'She is meticulous about keeping records.', status: 'learning', tag: '必考精選', note: '' },
  { word: 'catalyst', phonetic: '/ˈkætəlɪst/', partOfSpeech: 'noun', zh: '催化劑；促成因素', definition: 'A person or thing that precipitates an event.', example: 'The new policy acted as a catalyst for change.', status: 'learning', tag: '必考精選', note: '' },
  { word: 'inevitable', phonetic: '/ɪnˈɛvɪtəbl/', partOfSpeech: 'adjective', zh: '不可避免的；必然發生的', definition: 'Certain to happen; unavoidable.', example: 'Change is an inevitable part of life.', status: 'learning', tag: '必考精選', note: 'in(不)+evitable(可避免) → 不可避免的' },
];

const STATUS_META = {
  unfamiliar: { label: '🔴 還不熟', bg: '#fee2e2', color: '#b91c1c' },
  learning: { label: '🟡 學習中', bg: '#fef3c7', color: '#b45309' },
  mastered: { label: '🟢 已精通', bg: '#dcfce7', color: '#15803d' },
};

function shuffleArray(array) {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function containsChinese(text) {
  return /[\u4e00-\u9fa5]/.test(text);
}

function getTodayStr() {
  return new Date().toISOString().slice(0, 10);
}

export default function App() {
  const [darkMode, setDarkMode] = useState(false);
  const [activeTab, setActiveTab] = useState('search'); // 'search' | 'vocab' | 'flashcards' | 'quiz'
  const [query, setQuery] = useState('');
  const [wordData, setWordData] = useState(null);
  const [zhTranslation, setZhTranslation] = useState('');
  const [searchedFromZh, setSearchedFromZh] = useState('');
  const [selectedTagOnSave, setSelectedTagOnSave] = useState('一般單字');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // 1. 每日學習任務與連勝日曆狀態
  const [dailyStats, setDailyStats] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('my_daily_stats') || 'null');
      const today = getTodayStr();
      if (!saved) return { date: today, count: 0, goal: 10, streakDays: 0, lastCompletedDate: '' };
      if (saved.date !== today) {
        const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
        const keepStreak = saved.lastCompletedDate === yesterday || saved.lastCompletedDate === today;
        return {
          date: today,
          count: 0,
          goal: saved.goal || 10,
          streakDays: keepStreak ? saved.streakDays : 0,
          lastCompletedDate: saved.lastCompletedDate || '',
        };
      }
      return saved;
    } catch {
      return { date: getTodayStr(), count: 0, goal: 10, streakDays: 0, lastCompletedDate: '' };
    }
  });

  useEffect(() => {
    localStorage.setItem('my_daily_stats', JSON.stringify(dailyStats));
  }, [dailyStats]);

  const recordStudyProgress = useCallback((points = 1) => {
    setDailyStats((prev) => {
      const today = getTodayStr();
      const currentCount = prev.date === today ? prev.count : 0;
      const newCount = currentCount + points;
      const reachedGoal = newCount >= prev.goal;
      const alreadyCompletedToday = prev.lastCompletedDate === today;
      return {
        ...prev,
        date: today,
        count: newCount,
        streakDays: reachedGoal && !alreadyCompletedToday ? prev.streakDays + 1 : prev.streakDays,
        lastCompletedDate: reachedGoal ? today : prev.lastCompletedDate,
      };
    });
  }, []);

  // 最近查詢
  const [recentSearches, setRecentSearches] = useState(() => {
    try {
      const saved = localStorage.getItem('my_recent_searches');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // 生字本狀態
  const [savedWords, setSavedWords] = useState(() => {
    try {
      const saved = localStorage.getItem('my_english_vocab');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [vocabFilter, setVocabFilter] = useState('all');
  const [tagFilter, setTagFilter] = useState('ALL');

  // 3. 生字本手動編輯狀態
  const [editingWord, setEditingWord] = useState(null);
  const [editForm, setEditForm] = useState({ zh: '', tag: '', note: '', example: '' });

  // 5. 翻轉字卡狀態
  const [cardIndex, setCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [flashcardTag, setFlashcardTag] = useState('ALL');

  // 測驗狀態（含 2. 例句克漏字）
  const [quizMode, setQuizMode] = useState('choice'); // 'choice' | 'spelling' | 'listening' | 'cloze'
  const [quizSource, setQuizSource] = useState('all');
  const [quizTag, setQuizTag] = useState('ALL');
  const [quizQueue, setQuizQueue] = useState([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [wrongWords, setWrongWords] = useState([]);
  const [isRoundFinished, setIsRoundFinished] = useState(false);
  const [options, setOptions] = useState([]);
  const [selectedOption, setSelectedOption] = useState(null);
  const [spellingInput, setSpellingInput] = useState('');
  const [spellingResult, setSpellingResult] = useState(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);

  useEffect(() => {
    localStorage.setItem('my_english_vocab', JSON.stringify(savedWords));
  }, [savedWords]);

  useEffect(() => {
    localStorage.setItem('my_recent_searches', JSON.stringify(recentSearches));
  }, [recentSearches]);

  const speakText = (text, rate = 1.0) => {
    if (!('speechSynthesis' in window)) {
      alert('你的瀏覽器不支援語音朗讀功能');
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    utterance.rate = rate;
    window.speechSynthesis.speak(utterance);
  };

  // 取得所有分類標籤
  const allTags = Array.from(
    new Set(['一般單字', '必考精選', '段考範圍', '全民英檢', ...savedWords.map((w) => w.tag).filter(Boolean)])
  );

  // 翻轉字卡清單
  const flashcardDeck = (savedWords.length > 0 ? savedWords : STARTER_DECK).filter(
    (w) => flashcardTag === 'ALL' || (w.tag || '一般單字') === flashcardTag
  );

  // 支援鍵盤操作翻轉字卡（空白鍵翻面、左右鍵切換）
  useEffect(() => {
    if (activeTab !== 'flashcards' || flashcardDeck.length === 0) return;
    const onKeyDown = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      if (e.code === 'Space') {
        e.preventDefault();
        setIsFlipped((f) => !f);
      } else if (e.code === 'ArrowRight') {
        setIsFlipped(false);
        setCardIndex((prev) => (prev + 1) % flashcardDeck.length);
        recordStudyProgress(1);
      } else if (e.code === 'ArrowLeft') {
        setIsFlipped(false);
        setCardIndex((prev) => (prev - 1 + flashcardDeck.length) % flashcardDeck.length);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeTab, flashcardDeck.length, recordStudyProgress]);

  // 中英雙向查詢
  const handleSearch = async (targetInput) => {
    const rawInput = (typeof targetInput === 'string' ? targetInput : query).trim();
    if (!rawInput) return;

    setQuery(rawInput);
    setLoading(true);
    setError('');
    setWordData(null);
    setZhTranslation('');
    setSearchedFromZh('');

    try {
      let targetEnglishWord = rawInput.toLowerCase();
      let originalZh = '';

      if (containsChinese(rawInput)) {
        originalZh = rawInput;
        const zhToEnRes = await fetch(
          `https://api.mymemory.translated.net/get?q=${encodeURIComponent(rawInput)}&langpair=zh-TW|en`
        );
        if (!zhToEnRes.ok) throw new Error('中文翻譯服務暫時無法連線，請稍後再試！');
        const zhToEnJson = await zhToEnRes.json();
        const translatedEn = zhToEnJson?.responseData?.translatedText || '';
        targetEnglishWord = translatedEn.replace(/[.,!?;:'"()]/g, '').trim().toLowerCase();

        if (!targetEnglishWord || containsChinese(targetEnglishWord)) {
          throw new Error(`無法將「${rawInput}」翻譯成對應的英文單字，請試著換個說法！`);
        }
        setSearchedFromZh(originalZh);
      }

      const [dictRes, transRes] = await Promise.all([
        fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(targetEnglishWord)}`),
        originalZh
          ? Promise.resolve(null)
          : fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(targetEnglishWord)}&langpair=en|zh-TW`).catch(() => null),
      ]);

      if (!dictRes.ok) {
        if (originalZh) {
          throw new Error(`「${originalZh}」翻譯為 "${targetEnglishWord}"，但字典中找不到此詞條的詳細解釋。`);
        }
        throw new Error('找不到這個單字，請檢查拼字是否正確！');
      }

      const dictJson = await dictRes.json();
      setWordData(dictJson[0]);
      recordStudyProgress(1);

      setRecentSearches((prev) => [targetEnglishWord, ...prev.filter((w) => w !== targetEnglishWord)].slice(0, 8));

      if (originalZh) {
        setZhTranslation(originalZh);
      } else if (transRes && transRes.ok) {
        const transJson = await transRes.json();
        const translated = transJson?.responseData?.translatedText;
        if (translated && translated.toLowerCase() !== targetEnglishWord) {
          setZhTranslation(translated);
        }
      }
    } catch (err) {
      setError(err.message || '查詢發生錯誤，請稍後再試');
    } finally {
      setLoading(false);
    }
  };

  const toggleSaveWord = (entry) => {
    const exists = savedWords.some((item) => item.word === entry.word);
    if (exists) {
      setSavedWords(savedWords.filter((item) => item.word !== entry.word));
    } else {
      const firstMeaning = entry.meanings?.[0];
      const firstDef = firstMeaning?.definitions?.[0]?.definition || 'No definition';
      // 盡量從所有詞性裡找出一句有包含該單字的例句（方便克漏字出題）
      let foundExample = '';
      for (const m of entry.meanings || []) {
        for (const d of m.definitions || []) {
          if (d.example) {
            foundExample = d.example;
            break;
          }
        }
        if (foundExample) break;
      }

      setSavedWords([
        {
          word: entry.word,
          phonetic: entry.phonetic || entry.phonetics?.find((p) => p.text)?.text || '',
          partOfSpeech: firstMeaning?.partOfSpeech || '',
          zh: zhTranslation || '（自訂收藏單字）',
          definition: firstDef,
          example: foundExample,
          status: 'learning',
          tag: selectedTagOnSave || '一般單字',
          note: '',
        },
        ...savedWords,
      ]);
    }
  };

  const startEditWord = (item) => {
    setEditingWord(item.word);
    setEditForm({
      zh: item.zh || '',
      tag: item.tag || '一般單字',
      note: item.note || '',
      example: item.example || '',
    });
  };

  const saveEditWord = (word) => {
    setSavedWords((prev) =>
      prev.map((item) =>
        item.word === word
          ? {
              ...item,
              zh: editForm.zh.trim() || item.zh,
              tag: editForm.tag.trim() || '一般單字',
              note: editForm.note.trim(),
              example: editForm.example.trim(),
            }
          : item
      )
    );
    setEditingWord(null);
  };

  const cycleWordStatus = (word) => {
    const order = ['unfamiliar', 'learning', 'mastered'];
    setSavedWords((prev) =>
      prev.map((item) => {
        if (item.word !== word) return item;
        const current = item.status || 'learning';
        const nextStatus = order[(order.indexOf(current) + 1) % order.length];
        return { ...item, status: nextStatus };
      })
    );
  };

  const importStarterDeck = () => {
    const existingSet = new Set(savedWords.map((w) => w.word));
    const newItems = STARTER_DECK.filter((w) => !existingSet.has(w.word));
    if (newItems.length === 0) {
      alert('精選單字庫的 10 個單字都已經在你的生字本裡囉！');
      return;
    }
    setSavedWords([...newItems, ...savedWords]);
    alert(`成功匯入 ${newItems.length} 個必考精選單字！`);
  };

  const exportVocab = () => {
    const blob = new Blob([JSON.stringify(savedWords, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `english-vocab-backup-${getTodayStr()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const importVocab = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target.result);
        if (Array.isArray(parsed)) {
          const existingSet = new Set(savedWords.map((w) => w.word));
          const merged = [
            ...savedWords,
            ...parsed
              .filter((item) => item.word && !existingSet.has(item.word))
              .map((item) => ({ status: 'learning', tag: '一般單字', note: '', ...item })),
          ];
          setSavedWords(merged);
          alert('生字本匯入成功！');
        }
      } catch {
        alert('檔案格式不正確，請選擇之前匯出的 .json 備份檔');
      }
    };
    reader.readAsText(file);
  };

  const setupQuestionOptions = (target) => {
    const allChoicesPool = [...savedWords, ...STARTER_DECK].filter(
      (item, index, self) => index === self.findIndex((t) => t.word === item.word)
    );
    const distractors = shuffleArray(allChoicesPool.filter((item) => item.word !== target.word)).slice(0, 3);
    const mixedOptions = shuffleArray([target, ...distractors]);

    setOptions(mixedOptions);
    setSelectedOption(null);
    setSpellingInput('');
    setSpellingResult(null);
  };

  // 開始不重複洗牌測驗
  const startNewQuizRound = (
    customPool = null,
    sourceOverride = quizSource,
    modeOverride = quizMode,
    tagOverride = quizTag
  ) => {
    let basePool;
    if (customPool && customPool.length > 0) {
      basePool = customPool;
    } else {
      let pool = savedWords.length > 0 ? savedWords : STARTER_DECK;
      if (tagOverride !== 'ALL') {
        const tagged = pool.filter((w) => (w.tag || '一般單字') === tagOverride);
        if (tagged.length > 0) pool = tagged;
      }
      if (sourceOverride === 'unfamiliar') {
        const weak = pool.filter((w) => (w.status || 'learning') !== 'mastered');
        if (weak.length > 0) pool = weak;
      }
      basePool = pool;
    }

    const shuffled = shuffleArray(basePool);
    setQuizQueue(shuffled);
    setCurrentIdx(0);
    setWrongWords([]);
    setIsRoundFinished(false);
    setupQuestionOptions(shuffled[0]);

    if (modeOverride === 'listening' && shuffled[0]) {
      setTimeout(() => speakText(shuffled[0].word, 0.95), 250);
    }
  };

  const handleNextQuestion = () => {
    const nextIdx = currentIdx + 1;
    if (nextIdx >= quizQueue.length) {
      setIsRoundFinished(true);
    } else {
      setCurrentIdx(nextIdx);
      setupQuestionOptions(quizQueue[nextIdx]);
      if (quizMode === 'listening') {
        setTimeout(() => speakText(quizQueue[nextIdx].word, 0.95), 200);
      }
    }
  };

  const currentQuestion = quizQueue[currentIdx] || null;

  const handleChoiceSelect = (option) => {
    if (selectedOption || !currentQuestion) return;
    setSelectedOption(option.word);
    recordStudyProgress(1);
    if (option.word === currentQuestion.word) {
      setScore((s) => s + 10);
      setStreak((st) => st + 1);
      speakText(currentQuestion.word);
    } else {
      setStreak(0);
      if (!wrongWords.some((w) => w.word === currentQuestion.word)) {
        setWrongWords((prev) => [...prev, currentQuestion]);
      }
    }
  };

  const handleSpellingSubmit = (e) => {
    e.preventDefault();
    if (!spellingInput.trim() || spellingResult || !currentQuestion) return;
    const isCorrect = spellingInput.trim().toLowerCase() === currentQuestion.word.toLowerCase();
    setSpellingResult(isCorrect ? 'correct' : 'wrong');
    recordStudyProgress(1);
    if (isCorrect) {
      setScore((s) => s + (quizMode === 'listening' || quizMode === 'cloze' ? 20 : 15));
      setStreak((st) => st + 1);
    } else {
      setStreak(0);
      if (!wrongWords.some((w) => w.word === currentQuestion.word)) {
        setWrongWords((prev) => [...prev, currentQuestion]);
      }
    }
    speakText(currentQuestion.word);
  };

  // 產生克漏字例句挖空字串
  const renderClozeSentence = (item) => {
    if (!item.example) {
      return `（此單字暫無例句，請根據字義拼寫：${item.definition}）`;
    }
    const regex = new RegExp(`\\b${item.word}\\w*\\b`, 'gi');
    if (regex.test(item.example)) {
      return item.example.replace(regex, ' ________ ');
    }
    return `${item.example}（目標單字：________ ）`;
  };

  const isSaved = wordData && savedWords.some((item) => item.word === wordData.word);

  const filteredVocab = savedWords.filter((item) => {
    const matchStatus = vocabFilter === 'all' || (item.status || 'learning') === vocabFilter;
    const matchTag = tagFilter === 'ALL' || (item.tag || '一般單字') === tagFilter;
    return matchStatus && matchTag;
  });

  const theme = {
    pageBg: darkMode ? '#0f172a' : '#f1f5f9',
    cardBg: darkMode ? '#1e293b' : '#ffffff',
    textMain: darkMode ? '#f8fafc' : '#0f172a',
    textSub: darkMode ? '#94a3b8' : '#64748b',
    border: darkMode ? '#334155' : '#e2e8f0',
    chipBg: darkMode ? '#334155' : '#e2e8f0',
    chipText: darkMode ? '#e2e8f0' : '#334155',
  };

  const goalPct = Math.min(100, Math.round((dailyStats.count / dailyStats.goal) * 100));

  return (
    <div style={{ ...styles.page, backgroundColor: theme.pageBg, color: theme.textMain }}>
      <div style={styles.container}>
        {/* 頂部狀態列：1. 每日學習任務 + 深色切換 */}
        <div style={{ ...styles.topUtilityBar, backgroundColor: theme.cardBg, borderColor: theme.border }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap', flex: 1 }}>
            <span style={styles.streakPill}>
              🔥 連續學習 <strong>{dailyStats.streakDays}</strong> 天
            </span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1, minWidth: '180px' }}>
              <span style={{ fontSize: '13px', color: theme.textSub, whiteSpace: 'nowrap' }}>
                今日進度：{dailyStats.count} / {dailyStats.goal}
              </span>
              <div style={styles.progressTrack}>
                <div style={{ ...styles.progressFill, width: `${goalPct}%`, backgroundColor: goalPct >= 100 ? '#10b981' : '#2563eb' }} />
              </div>
              {goalPct >= 100 && <span style={{ fontSize: '13px', color: '#10b981', fontWeight: '700' }}>✅ 已達標！</span>}
            </div>
          </div>

          <button
            onClick={() => setDarkMode(!darkMode)}
            style={{
              backgroundColor: theme.pageBg,
              color: theme.textMain,
              border: `1px solid ${theme.border}`,
              borderRadius: '999px',
              padding: '5px 12px',
              fontSize: '12px',
              fontWeight: '600',
              cursor: 'pointer',
            }}
          >
            {darkMode ? '☀️ 淺色' : '🌙 護眼'}
          </button>
        </div>

        {/* 標題與四大導覽分頁 */}
        <header style={styles.header}>
          <div style={styles.titleRow}>
            <span style={{ fontSize: '34px' }}>📚</span>
            <h1 style={{ ...styles.title, color: theme.textMain }}>我的英文單字學習網</h1>
          </div>
          <p style={{ ...styles.subtitle, color: theme.textSub }}>
            中英雙向查詢 • 分類筆記生字本 • 3D 翻轉字卡 • 四合一互動測驗
          </p>

          <nav style={styles.nav}>
            <button
              style={activeTab === 'search' ? styles.navBtnActive : { ...styles.navBtn, backgroundColor: theme.cardBg, color: theme.textSub, borderColor: theme.border }}
              onClick={() => setActiveTab('search')}
            >
              🔍 中英查詢
            </button>
            <button
              style={activeTab === 'vocab' ? styles.navBtnActive : { ...styles.navBtn, backgroundColor: theme.cardBg, color: theme.textSub, borderColor: theme.border }}
              onClick={() => setActiveTab('vocab')}
            >
              ⭐ 生字本 ({savedWords.length})
            </button>
            <button
              style={activeTab === 'flashcards' ? styles.navBtnActive : { ...styles.navBtn, backgroundColor: theme.cardBg, color: theme.textSub, borderColor: theme.border }}
              onClick={() => {
                setActiveTab('flashcards');
                setCardIndex(0);
                setIsFlipped(false);
              }}
            >
              🃏 翻轉字卡
            </button>
            <button
              style={activeTab === 'quiz' ? styles.navBtnActive : { ...styles.navBtn, backgroundColor: theme.cardBg, color: theme.textSub, borderColor: theme.border }}
              onClick={() => {
                setActiveTab('quiz');
                startNewQuizRound();
              }}
            >
              🏆 互動測驗
            </button>
          </nav>
        </header>

        {/* 分頁一：中英雙向查詢 */}
        {activeTab === 'search' && (
          <main>
            <form onSubmit={(e) => { e.preventDefault(); handleSearch(); }} style={{ ...styles.searchBox, backgroundColor: theme.cardBg }}>
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="輸入英文或中文 (例如: resilient、蘋果、機會)..."
                style={{ ...styles.input, backgroundColor: 'transparent', color: theme.textMain }}
              />
              <button type="submit" style={styles.searchBtn} disabled={loading}>
                {loading ? '查詢中...' : '搜尋'}
              </button>
            </form>

            <div style={styles.sampleRow}>
              <span style={{ color: theme.textSub, fontSize: '14px' }}>精選推薦：</span>
              {SAMPLE_WORDS.map((w) => (
                <button key={w} onClick={() => handleSearch(w)} style={{ ...styles.sampleChip, backgroundColor: theme.chipBg, color: theme.chipText }}>
                  {w}
                </button>
              ))}
            </div>

            {recentSearches.length > 0 && (
              <div style={{ ...styles.sampleRow, marginTop: '8px' }}>
                <span style={{ color: theme.textSub, fontSize: '13px' }}>🕒 最近查詢：</span>
                {recentSearches.map((w) => (
                  <button key={w} onClick={() => handleSearch(w)} style={{ ...styles.sampleChip, backgroundColor: 'transparent', border: `1px solid ${theme.border}`, color: theme.textSub }}>
                    {w}
                  </button>
                ))}
              </div>
            )}

            {error && <div style={styles.errorBox}>⚠️ {error}</div>}

            {wordData && (
              <div style={{ ...styles.card, backgroundColor: theme.cardBg }}>
                {searchedFromZh && (
                  <div style={styles.zhSearchBanner}>
                    🔄 已自動將中文「<strong>{searchedFromZh}</strong>」轉換為對應英文單字
                  </div>
                )}

                <div style={{ ...styles.wordHeader, borderBottomColor: theme.border }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: '12px', flexWrap: 'wrap' }}>
                      <h2 style={{ ...styles.wordTitle, color: theme.textMain }}>{wordData.word}</h2>
                      <span style={styles.phonetic}>
                        {wordData.phonetic || wordData.phonetics?.find((p) => p.text)?.text || ''}
                      </span>
                    </div>
                    {zhTranslation && (
                      <div style={styles.zhBadge}>中文意思：{zhTranslation}</div>
                    )}

                    <div style={{ marginTop: '12px', display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                      <a href={`https://dictionary.cambridge.org/zht/dictionary/english-chinese-traditional/${wordData.word}`} target="_blank" rel="noreferrer" style={styles.dictLinkCam}>📕 劍橋字典</a>
                      <a href={`https://www.oxfordlearnersdictionaries.com/definition/english/${wordData.word}`} target="_blank" rel="noreferrer" style={styles.dictLinkOx}>📘 牛津字典</a>
                      <a href={`https://www.merriam-webster.com/dictionary/${wordData.word}`} target="_blank" rel="noreferrer" style={styles.dictLinkMw}>📗 韋氏字典</a>
                    </div>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '8px' }}>
                    <div style={styles.actionGroup}>
                      <button onClick={() => speakText(wordData.word, 1.0)} style={styles.audioBtn}>🔊 標準發音</button>
                      <button onClick={() => speakText(wordData.word, 0.65)} style={styles.audioBtnSlow}>🐢 慢速</button>
                      <button onClick={() => toggleSaveWord(wordData)} style={isSaved ? styles.savedBtn : styles.saveBtn}>
                        {isSaved ? '★ 已收藏' : '☆ 加入生字本'}
                      </button>
                    </div>
                    {!isSaved && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: theme.textSub }}>
                        <span>收藏分類：</span>
                        <select
                          value={selectedTagOnSave}
                          onChange={(e) => setSelectedTagOnSave(e.target.value)}
                          style={{ padding: '3px 8px', borderRadius: '6px', border: `1px solid ${theme.border}`, backgroundColor: theme.pageBg, color: theme.textMain }}
                        >
                          {allTags.map((t) => (
                            <option key={t} value={t}>{t}</option>
                          ))}
                        </select>
                      </div>
                    )}
                  </div>
                </div>

                {wordData.meanings?.map((meaning, idx) => (
                  <div key={idx} style={styles.meaningBlock}>
                    <span style={styles.posBadge}>{meaning.partOfSpeech}</span>
                    <ul style={styles.defList}>
                      {meaning.definitions.slice(0, 3).map((def, dIdx) => (
                        <li key={dIdx} style={{ ...styles.defItem, color: theme.textMain }}>
                          <div style={styles.defText}>{def.definition}</div>
                          {def.example && (
                            <div style={{ ...styles.exampleBox, color: theme.textSub }}>
                              <span>例句："{def.example}"</span>
                              <button onClick={() => speakText(def.example, 0.95)} style={styles.miniAudioBtn} title="朗讀例句">🔊</button>
                            </div>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            )}
          </main>
        )}

        {/* 分頁二：我的生字本（含分類標籤 + 手動編輯筆記） */}
        {activeTab === 'vocab' && (
          <main>
            <div style={styles.toolbar}>
              <button onClick={importStarterDeck} style={styles.starterBtn}>✨ 一鍵匯入 10 個必考單字</button>
              <div style={{ display: 'flex', gap: '8px' }}>
                {savedWords.length > 0 && (
                  <button onClick={exportVocab} style={styles.toolBtn}>💾 下載備份</button>
                )}
                <label style={styles.toolBtn}>
                  📂 還原備份
                  <input type="file" accept=".json" onChange={importVocab} style={{ display: 'none' }} />
                </label>
              </div>
            </div>

            {savedWords.length > 0 && (
              <>
                {/* 熟練度篩選 */}
                <div style={{ display: 'flex', gap: '8px', marginBottom: '10px', flexWrap: 'wrap' }}>
                  {[
                    { key: 'all', label: `全部 (${savedWords.length})` },
                    { key: 'unfamiliar', label: `🔴 還不熟 (${savedWords.filter((w) => w.status === 'unfamiliar').length})` },
                    { key: 'learning', label: `🟡 學習中 (${savedWords.filter((w) => (w.status || 'learning') === 'learning').length})` },
                    { key: 'mastered', label: `🟢 已精通 (${savedWords.filter((w) => w.status === 'mastered').length})` },
                  ].map((f) => (
                    <button
                      key={f.key}
                      onClick={() => setVocabFilter(f.key)}
                      style={{
                        padding: '5px 12px',
                        borderRadius: '999px',
                        border: vocabFilter === f.key ? '1px solid #2563eb' : `1px solid ${theme.border}`,
                        backgroundColor: vocabFilter === f.key ? '#2563eb' : theme.cardBg,
                        color: vocabFilter === f.key ? '#ffffff' : theme.textSub,
                        fontSize: '13px',
                        fontWeight: '600',
                        cursor: 'pointer',
                      }}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>

                {/* 分類標籤篩選 */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '16px', flexWrap: 'wrap' }}>
                  <span style={{ fontSize: '13px', color: theme.textSub }}>🏷️ 分類：</span>
                  {['ALL', ...allTags].map((t) => (
                    <button
                      key={t}
                      onClick={() => setTagFilter(t)}
                      style={{
                        padding: '3px 10px',
                        borderRadius: '6px',
                        border: `1px solid ${tagFilter === t ? '#8b5cf6' : theme.border}`,
                        backgroundColor: tagFilter === t ? '#8b5cf6' : theme.cardBg,
                        color: tagFilter === t ? '#ffffff' : theme.textSub,
                        fontSize: '12px',
                        cursor: 'pointer',
                      }}
                    >
                      {t === 'ALL' ? '全部分類' : t}
                    </button>
                  ))}
                </div>
              </>
            )}

            {savedWords.length === 0 ? (
              <div style={{ ...styles.emptyBox, backgroundColor: theme.cardBg, color: theme.textSub }}>
                目前生字本還是空的喔！你可以按上方的「✨ 一鍵匯入 10 個必考單字」，或去「中英查詢」搜尋收藏。
              </div>
            ) : (
              <div style={styles.grid}>
                {filteredVocab.map((item) => {
                  const st = STATUS_META[item.status || 'learning'];
                  const isEditing = editingWord === item.word;
                  return (
                    <div key={item.word} style={{ ...styles.vocabCard, backgroundColor: theme.cardBg }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                          <strong style={{ fontSize: '20px', color: theme.textMain }}>{item.word}</strong>
                          <span style={{ marginLeft: '8px', color: theme.textSub, fontSize: '14px' }}>{item.phonetic}</span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <button onClick={() => speakText(item.word)} style={styles.miniAudioBtn} title="發音">🔊</button>
                          <button onClick={() => (isEditing ? setEditingWord(null) : startEditWord(item))} style={styles.editBtn}>
                            {isEditing ? '取消' : '✏️ 編輯'}
                          </button>
                          <button onClick={() => setSavedWords(savedWords.filter((w) => w.word !== item.word))} style={styles.deleteBtn}>移除</button>
                        </div>
                      </div>

                      <div style={{ marginTop: '8px', display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                        <span style={styles.posBadge}>{item.partOfSpeech}</span>
                        <span style={styles.tagBadge}>🏷️ {item.tag || '一般單字'}</span>
                        <button
                          onClick={() => cycleWordStatus(item.word)}
                          title="點擊切換熟練度"
                          style={{
                            backgroundColor: st.bg,
                            color: st.color,
                            border: 'none',
                            borderRadius: '6px',
                            padding: '3px 8px',
                            fontSize: '12px',
                            fontWeight: '700',
                            cursor: 'pointer',
                          }}
                        >
                          {st.label} ↻
                        </button>
                      </div>

                      {isEditing ? (
                        <div style={{ marginTop: '12px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                          <input
                            type="text"
                            value={editForm.zh}
                            onChange={(e) => setEditForm({ ...editForm, zh: e.target.value })}
                            placeholder="中文意思（可補充多個解釋）"
                            style={{ ...styles.editInput, backgroundColor: theme.pageBg, color: theme.textMain, borderColor: theme.border }}
                          />
                          <input
                            type="text"
                            value={editForm.tag}
                            onChange={(e) => setEditForm({ ...editForm, tag: e.target.value })}
                            placeholder="分類標籤（例如：段考範圍、全民英檢）"
                            style={{ ...styles.editInput, backgroundColor: theme.pageBg, color: theme.textMain, borderColor: theme.border }}
                          />
                          <input
                            type="text"
                            value={editForm.example}
                            onChange={(e) => setEditForm({ ...editForm, example: e.target.value })}
                            placeholder="英文例句（克漏字測驗會用到）"
                            style={{ ...styles.editInput, backgroundColor: theme.pageBg, color: theme.textMain, borderColor: theme.border }}
                          />
                          <textarea
                            rows={2}
                            value={editForm.note}
                            onChange={(e) => setEditForm({ ...editForm, note: e.target.value })}
                            placeholder="個人記憶口訣 / 詞根筆記..."
                            style={{ ...styles.editInput, backgroundColor: theme.pageBg, color: theme.textMain, borderColor: theme.border, fontFamily: 'inherit' }}
                          />
                          <button onClick={() => saveEditWord(item.word)} style={styles.saveEditBtn}>
                            ✅ 儲存修改
                          </button>
                        </div>
                      ) : (
                        <>
                          {item.zh && (
                            <div style={{ marginTop: '8px', color: '#0284c7', fontWeight: '700', fontSize: '15px' }}>{item.zh}</div>
                          )}
                          <p style={{ margin: '6px 0 0', color: theme.textSub, fontSize: '14px', lineHeight: '1.5' }}>
                            {item.definition}
                          </p>
                          {item.note && (
                            <div style={styles.noteBox}>
                              💡 筆記：{item.note}
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </main>
        )}

        {/* 分頁三：5. 翻轉字卡（Flashcards） */}
        {activeTab === 'flashcards' && (
          <main>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '10px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '14px', color: theme.textSub }}>字卡分類：</span>
                <select
                  value={flashcardTag}
                  onChange={(e) => {
                    setFlashcardTag(e.target.value);
                    setCardIndex(0);
                    setIsFlipped(false);
                  }}
                  style={{ padding: '6px 12px', borderRadius: '8px', border: `1px solid ${theme.border}`, backgroundColor: theme.cardBg, color: theme.textMain }}
                >
                  <option value="ALL">全部單字 ({savedWords.length > 0 ? savedWords.length : STARTER_DECK.length})</option>
                  {allTags.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>
              <span style={{ fontSize: '13px', color: theme.textSub }}>
                快捷鍵：空白鍵翻面 ｜ ← → 切換上下張
              </span>
            </div>

            {flashcardDeck.length === 0 ? (
              <div style={{ ...styles.emptyBox, backgroundColor: theme.cardBg, color: theme.textSub }}>
                這個分類裡目前沒有單字喔！請切換其他分類或先去新增單字。
              </div>
            ) : (
              (() => {
                const safeIdx = cardIndex % flashcardDeck.length;
                const card = flashcardDeck[safeIdx];
                return (
                  <div style={{ textAlign: 'center' }}>
                    <div
                      onClick={() => setIsFlipped(!isFlipped)}
                      style={{
                        ...styles.flashcardBox,
                        backgroundColor: isFlipped ? (darkMode ? '#1e3a8a' : '#eff6ff') : theme.cardBg,
                        borderColor: isFlipped ? '#3b82f6' : theme.border,
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', fontSize: '13px', color: theme.textSub }}>
                        <span>🏷️ {card.tag || '一般單字'}</span>
                        <span>第 {safeIdx + 1} / {flashcardDeck.length} 張（點擊翻面）</span>
                      </div>

                      {!isFlipped ? (
                        <div style={{ margin: 'auto 0' }}>
                          <h2 style={{ fontSize: '44px', margin: '0 0 8px', color: theme.textMain }}>{card.word}</h2>
                          <div style={{ color: '#2563eb', fontSize: '18px', marginBottom: '16px' }}>{card.phonetic}</div>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              speakText(card.word);
                            }}
                            style={styles.audioBtn}
                          >
                            🔊 聽發音
                          </button>
                        </div>
                      ) : (
                        <div style={{ margin: 'auto 0', maxWidth: '560px' }}>
                          <span style={styles.posBadge}>{card.partOfSpeech}</span>
                          <h3 style={{ fontSize: '28px', margin: '12px 0 8px', color: '#0284c7' }}>{card.zh}</h3>
                          <p style={{ fontSize: '16px', color: theme.textMain, lineHeight: '1.5' }}>{card.definition}</p>
                          {card.example && (
                            <p style={{ fontSize: '14px', color: theme.textSub, fontStyle: 'italic', marginTop: '10px' }}>
                              "{card.example}"
                            </p>
                          )}
                          {card.note && (
                            <div style={{ ...styles.noteBox, marginTop: '12px' }}>💡 筆記：{card.note}</div>
                          )}
                        </div>
                      )}
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'center', gap: '16px', marginTop: '20px' }}>
                      <button
                        onClick={() => {
                          setIsFlipped(false);
                          setCardIndex((prev) => (prev - 1 + flashcardDeck.length) % flashcardDeck.length);
                        }}
                        style={{ ...styles.navBtn, backgroundColor: theme.cardBg, color: theme.textMain, borderColor: theme.border }}
                      >
                        ⬅️ 上一張
                      </button>
                      <button
                        onClick={() => setIsFlipped(!isFlipped)}
                        style={styles.starterBtn}
                      >
                        🔄 翻轉字卡
                      </button>
                      <button
                        onClick={() => {
                          setIsFlipped(false);
                          setCardIndex((prev) => (prev + 1) % flashcardDeck.length);
                          recordStudyProgress(1);
                        }}
                        style={styles.nextBtn}
                      >
                        下一張 ➡️
                      </button>
                    </div>
                  </div>
                );
              })()
            )}
          </main>
        )}

        {/* 分頁四：互動測驗（四選一 / 看義拼字 / 聽力聽寫 / 2. 例句克漏字） */}
        {activeTab === 'quiz' && (
          <main>
            <div style={styles.quizTopBar}>
              <div style={styles.modeSwitch}>
                <button onClick={() => { setQuizMode('choice'); startNewQuizRound(null, quizSource, 'choice', quizTag); }} style={quizMode === 'choice' ? styles.modeBtnActive : styles.modeBtn}>📝 四選一</button>
                <button onClick={() => { setQuizMode('spelling'); startNewQuizRound(null, quizSource, 'spelling', quizTag); }} style={quizMode === 'spelling' ? styles.modeBtnActive : styles.modeBtn}>⌨️ 看義拼字</button>
                <button onClick={() => { setQuizMode('listening'); startNewQuizRound(null, quizSource, 'listening', quizTag); }} style={quizMode === 'listening' ? styles.modeBtnActive : styles.modeBtn}>🎧 聽力聽寫</button>
                <button onClick={() => { setQuizMode('cloze'); startNewQuizRound(null, quizSource, 'cloze', quizTag); }} style={quizMode === 'cloze' ? styles.modeBtnActive : styles.modeBtn}>🧩 例句克漏字</button>
              </div>
              <div style={styles.scoreBadge}>
                得分：<strong>{score}</strong> ｜ 🔥 連勝：<strong>{streak}</strong>
              </div>
            </div>

            {isRoundFinished ? (
              <div style={{ ...styles.quizCard, backgroundColor: theme.cardBg }}>
                <div style={{ fontSize: '48px', marginBottom: '12px' }}>🎉</div>
                <h2 style={{ fontSize: '28px', color: theme.textMain, margin: '0 0 8px' }}>本輪 {quizQueue.length} 個單字全部測驗完成！</h2>
                <p style={{ color: theme.textSub, fontSize: '16px', marginBottom: '24px' }}>
                  答對題數：{quizQueue.length - wrongWords.length} / {quizQueue.length} 題
                  {wrongWords.length > 0 ? `（有 ${wrongWords.length} 題答錯）` : '（全部滿分通過！）'}
                </p>

                <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', flexWrap: 'wrap' }}>
                  {wrongWords.length > 0 && (
                    <button onClick={() => startNewQuizRound(wrongWords)} style={styles.retryWrongBtn}>
                      🎯 只針對錯題再測驗 ({wrongWords.length} 字)
                    </button>
                  )}
                  <button onClick={() => startNewQuizRound()} style={styles.nextBtn}>
                    🔄 重新洗牌再來一輪
                  </button>
                </div>
              </div>
            ) : currentQuestion && (
              <div style={{ ...styles.quizCard, backgroundColor: theme.cardBg }}>
                <div style={{ ...styles.progressHeader, borderBottomColor: theme.border }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                    <select
                      value={quizTag}
                      onChange={(e) => {
                        setQuizTag(e.target.value);
                        startNewQuizRound(null, quizSource, quizMode, e.target.value);
                      }}
                      style={{ padding: '3px 8px', borderRadius: '6px', border: `1px solid ${theme.border}`, backgroundColor: theme.pageBg, color: theme.textMain, fontSize: '12px' }}
                    >
                      <option value="ALL">🏷️ 全部分類</option>
                      {allTags.map((t) => (
                        <option key={t} value={t}>{t}</option>
                      ))}
                    </select>
                    <button onClick={() => { setQuizSource('all'); startNewQuizRound(null, 'all', quizMode, quizTag); }} style={{ padding: '3px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', backgroundColor: quizSource === 'all' ? '#2563eb' : 'transparent', color: quizSource === 'all' ? '#ffffff' : theme.textSub, fontSize: '12px', cursor: 'pointer' }}>全部</button>
                    <button onClick={() => { setQuizSource('unfamiliar'); startNewQuizRound(null, 'unfamiliar', quizMode, quizTag); }} style={{ padding: '3px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', backgroundColor: quizSource === 'unfamiliar' ? '#2563eb' : 'transparent', color: quizSource === 'unfamiliar' ? '#ffffff' : theme.textSub, fontSize: '12px', cursor: 'pointer' }}>只考未熟</button>
                  </div>
                  <span style={styles.progressPill}>進度：第 {currentIdx + 1} / {quizQueue.length} 題</span>
                </div>

                {/* 模式 A：四選一 */}
                {quizMode === 'choice' && (
                  <>
                    <h2 style={{ fontSize: '38px', margin: '14px 0', color: theme.textMain }}>{currentQuestion.word}</h2>
                    <button onClick={() => speakText(currentQuestion.word)} style={{ ...styles.audioBtn, marginBottom: '24px' }}>🔊 聽發音</button>

                    <div style={styles.optionsGrid}>
                      {options.map((opt) => {
                        let btnStyle = { ...styles.optionBtn, backgroundColor: theme.cardBg, color: theme.textMain, borderColor: theme.border };
                        if (selectedOption) {
                          if (opt.word === currentQuestion.word) btnStyle = styles.optionCorrect;
                          else if (opt.word === selectedOption) btnStyle = styles.optionWrong;
                        }
                        return (
                          <button key={opt.word} onClick={() => handleChoiceSelect(opt)} style={btnStyle}>
                            <div style={{ fontWeight: '700', fontSize: '16px', marginBottom: '4px' }}>
                              {opt.zh && opt.zh !== '（自訂收藏單字）' ? opt.zh : opt.definition}
                            </div>
                            {opt.zh && opt.zh !== '（自訂收藏單字）' && (
                              <div style={{ fontSize: '13px', opacity: 0.85 }}>{opt.definition}</div>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </>
                )}

                {/* 模式 B：看中文拼字 */}
                {quizMode === 'spelling' && (
                  <>
                    <div style={{ margin: '16px 0' }}>
                      <span style={styles.posBadge}>{currentQuestion.partOfSpeech}</span>
                      <h3 style={{ fontSize: '24px', color: theme.textMain, margin: '12px 0 6px' }}>
                        {currentQuestion.zh && currentQuestion.zh !== '（自訂收藏單字）' ? currentQuestion.zh : '請根據英文解釋拼出單字'}
                      </h3>
                      <p style={{ color: theme.textSub, fontSize: '16px', maxWidth: '520px', margin: '0 auto 16px' }}>{currentQuestion.definition}</p>
                      <button onClick={() => speakText(currentQuestion.word)} style={styles.audioBtn}>🔊 聽發音提示</button>
                    </div>

                    <form onSubmit={handleSpellingSubmit} style={{ maxWidth: '400px', margin: '20px auto' }}>
                      <input type="text" value={spellingInput} onChange={(e) => setSpellingInput(e.target.value)} placeholder="輸入英文單字拼法..." style={{ ...styles.spellingInput, backgroundColor: theme.pageBg, color: theme.textMain, borderColor: theme.border }} disabled={!!spellingResult} />
                      {!spellingResult && <button type="submit" style={{ ...styles.searchBtn, width: '100%', marginTop: '10px' }}>送出答案</button>}
                    </form>
                  </>
                )}

                {/* 模式 C：聽力聽寫 */}
                {quizMode === 'listening' && (
                  <>
                    <div style={{ margin: '18px 0' }}>
                      <div style={{ fontSize: '42px', marginBottom: '8px' }}>🎧</div>
                      <h3 style={{ fontSize: '22px', color: theme.textMain, margin: '0 0 14px' }}>請仔細聽發音，拼出你聽到的英文單字</h3>
                      <div style={{ display: 'flex', justifyContent: 'center', gap: '10px', flexWrap: 'wrap' }}>
                        <button onClick={() => speakText(currentQuestion.word, 1.0)} style={styles.audioBtn}>🔊 正常語速</button>
                        <button onClick={() => speakText(currentQuestion.word, 0.6)} style={styles.audioBtnSlow}>🐢 慢速發音</button>
                      </div>
                    </div>

                    <form onSubmit={handleSpellingSubmit} style={{ maxWidth: '400px', margin: '20px auto' }}>
                      <input type="text" value={spellingInput} onChange={(e) => setSpellingInput(e.target.value)} placeholder="聽完後輸入單字拼法..." style={{ ...styles.spellingInput, backgroundColor: theme.pageBg, color: theme.textMain, borderColor: theme.border }} disabled={!!spellingResult} />
                      {!spellingResult && <button type="submit" style={{ ...styles.searchBtn, width: '100%', marginTop: '10px' }}>確認送出</button>}
                    </form>
                  </>
                )}

                {/* 模式 D：2. 例句克漏字填空 */}
                {quizMode === 'cloze' && (
                  <>
                    <div style={{ margin: '18px 0' }}>
                      <span style={styles.posBadge}>{currentQuestion.partOfSpeech}</span>
                      <div style={{ fontSize: '15px', color: '#0284c7', fontWeight: '700', marginTop: '10px' }}>
                        中文提示：{currentQuestion.zh}（字首提示：{currentQuestion.word[0]}___ ，共 {currentQuestion.word.length} 個字母）
                      </div>
                      <div style={{ ...styles.clozeSentenceBox, backgroundColor: theme.pageBg, borderColor: theme.border, color: theme.textMain }}>
                        "{renderClozeSentence(currentQuestion)}"
                      </div>
                      <button onClick={() => speakText(currentQuestion.word)} style={styles.audioBtn}>🔊 聽單字發音提示</button>
                    </div>

                    <form onSubmit={handleSpellingSubmit} style={{ maxWidth: '400px', margin: '20px auto' }}>
                      <input type="text" value={spellingInput} onChange={(e) => setSpellingInput(e.target.value)} placeholder="填入空格中的正確英文單字..." style={{ ...styles.spellingInput, backgroundColor: theme.pageBg, color: theme.textMain, borderColor: theme.border }} disabled={!!spellingResult} />
                      {!spellingResult && <button type="submit" style={{ ...styles.searchBtn, width: '100%', marginTop: '10px' }}>送出填空答案</button>}
                    </form>
                  </>
                )}

                {(quizMode === 'spelling' || quizMode === 'listening' || quizMode === 'cloze') && spellingResult && (
                  <div style={{ marginTop: '14px' }}>
                    {spellingResult === 'correct' ? (
                      <div style={{ color: '#15803d', fontWeight: '700', fontSize: '18px' }}>🎉 完全正確！單字是 {currentQuestion.word}（{currentQuestion.zh}）</div>
                    ) : (
                      <div style={{ color: '#b91c1c', fontWeight: '700', fontSize: '18px' }}>❌ 答錯囉！正確拼法是：<span style={{ textDecoration: 'underline' }}>{currentQuestion.word}</span>（{currentQuestion.zh}）</div>
                    )}
                  </div>
                )}

                {(selectedOption || spellingResult) && (
                  <div style={{ marginTop: '24px' }}>
                    <button onClick={handleNextQuestion} style={styles.nextBtn}>
                      {currentIdx + 1 >= quizQueue.length ? '查看本輪結算 🏆' : '下一題 ➔'}
                    </button>
                  </div>
                )}
              </div>
            )}
          </main>
        )}
      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: '100vh',
    padding: '20px 16px 40px',
    fontFamily: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
    transition: 'background-color 0.2s, color 0.2s',
  },
  container: {
    maxWidth: '860px',
    margin: '0 auto',
  },
  topUtilityBar: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '10px 16px',
    borderRadius: '14px',
    border: '1px solid #e2e8f0',
    marginBottom: '20px',
    gap: '12px',
    flexWrap: 'wrap',
  },
  streakPill: {
    backgroundColor: '#fff7ed',
    color: '#c2410c',
    border: '1px solid #fed7aa',
    padding: '4px 12px',
    borderRadius: '999px',
    fontSize: '13px',
  },
  progressTrack: {
    flex: 1,
    height: '8px',
    backgroundColor: '#e2e8f0',
    borderRadius: '999px',
    overflow: 'hidden',
    maxWidth: '180px',
  },
  progressFill: {
    height: '100%',
    transition: 'width 0.3s ease',
  },
  header: {
    textAlign: 'center',
    marginBottom: '26px',
  },
  titleRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '12px',
  },
  title: {
    fontSize: '30px',
    fontWeight: '800',
    margin: 0,
  },
  subtitle: {
    marginTop: '8px',
    fontSize: '14px',
  },
  nav: {
    display: 'flex',
    justifyContent: 'center',
    gap: '8px',
    marginTop: '18px',
    flexWrap: 'wrap',
  },
  navBtn: {
    padding: '9px 16px',
    borderRadius: '999px',
    border: '1px solid #cbd5e1',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
  },
  navBtnActive: {
    padding: '9px 16px',
    borderRadius: '999px',
    border: '1px solid #2563eb',
    backgroundColor: '#2563eb',
    color: '#ffffff',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
    boxShadow: '0 4px 12px rgba(37, 99, 235, 0.25)',
  },
  searchBox: {
    display: 'flex',
    gap: '10px',
    padding: '8px',
    borderRadius: '14px',
    boxShadow: '0 4px 20px rgba(15, 23, 42, 0.06)',
  },
  input: {
    flex: 1,
    border: 'none',
    outline: 'none',
    fontSize: '17px',
    padding: '10px 14px',
  },
  searchBtn: {
    backgroundColor: '#2563eb',
    color: '#ffffff',
    border: 'none',
    borderRadius: '10px',
    padding: '10px 24px',
    fontSize: '16px',
    fontWeight: '600',
    cursor: 'pointer',
  },
  sampleRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    marginTop: '14px',
    flexWrap: 'wrap',
  },
  sampleChip: {
    border: 'none',
    borderRadius: '999px',
    padding: '4px 12px',
    fontSize: '13px',
    cursor: 'pointer',
  },
  errorBox: {
    marginTop: '20px',
    padding: '14px 18px',
    backgroundColor: '#fef2f2',
    border: '1px solid #fecaca',
    borderRadius: '12px',
    color: '#b91c1c',
  },
  card: {
    marginTop: '24px',
    borderRadius: '16px',
    padding: '28px',
    boxShadow: '0 10px 25px rgba(15, 23, 42, 0.06)',
  },
  zhSearchBanner: {
    backgroundColor: '#eff6ff',
    color: '#1e40af',
    padding: '8px 14px',
    borderRadius: '8px',
    fontSize: '13px',
    marginBottom: '16px',
    border: '1px solid #bfdbfe',
  },
  wordHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    borderBottom: '1px solid #e2e8f0',
    paddingBottom: '18px',
    flexWrap: 'wrap',
    gap: '12px',
  },
  wordTitle: {
    fontSize: '34px',
    margin: 0,
  },
  phonetic: {
    color: '#2563eb',
    fontSize: '16px',
    fontWeight: '500',
  },
  zhBadge: {
    marginTop: '8px',
    display: 'inline-block',
    backgroundColor: '#ecfdf5',
    color: '#047857',
    border: '1px solid #a7f3d0',
    padding: '4px 12px',
    borderRadius: '8px',
    fontSize: '15px',
    fontWeight: '700',
  },
  dictLinkCam: {
    textDecoration: 'none',
    backgroundColor: '#fee2e2',
    color: '#991b1b',
    padding: '5px 12px',
    borderRadius: '8px',
    fontSize: '13px',
    fontWeight: '700',
    border: '1px solid #fca5a5',
  },
  dictLinkOx: {
    textDecoration: 'none',
    backgroundColor: '#e0e7ff',
    color: '#3730a3',
    padding: '5px 12px',
    borderRadius: '8px',
    fontSize: '13px',
    fontWeight: '700',
    border: '1px solid #a5b4fc',
  },
  dictLinkMw: {
    textDecoration: 'none',
    backgroundColor: '#ccfbf1',
    color: '#115e59',
    padding: '5px 12px',
    borderRadius: '8px',
    fontSize: '13px',
    fontWeight: '700',
    border: '1px solid #5eead4',
  },
  actionGroup: {
    display: 'flex',
    gap: '8px',
    flexWrap: 'wrap',
  },
  audioBtn: {
    backgroundColor: '#eff6ff',
    color: '#1d4ed8',
    border: '1px solid #bfdbfe',
    borderRadius: '10px',
    padding: '8px 14px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
  },
  audioBtnSlow: {
    backgroundColor: '#f8fafc',
    color: '#475569',
    border: '1px solid #cbd5e1',
    borderRadius: '10px',
    padding: '8px 12px',
    fontSize: '14px',
    cursor: 'pointer',
  },
  saveBtn: {
    backgroundColor: '#fefce8',
    color: '#a16207',
    border: '1px solid #fde047',
    borderRadius: '10px',
    padding: '8px 14px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
  },
  savedBtn: {
    backgroundColor: '#eab308',
    color: '#ffffff',
    border: '1px solid #ca8a04',
    borderRadius: '10px',
    padding: '8px 14px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
  },
  meaningBlock: {
    marginTop: '20px',
  },
  posBadge: {
    display: 'inline-block',
    backgroundColor: '#e0e7ff',
    color: '#3730a3',
    padding: '3px 10px',
    borderRadius: '6px',
    fontSize: '12px',
    fontWeight: '700',
  },
  tagBadge: {
    display: 'inline-block',
    backgroundColor: '#f3e8ff',
    color: '#6b21a8',
    padding: '3px 8px',
    borderRadius: '6px',
    fontSize: '12px',
    fontWeight: '600',
  },
  defList: {
    marginTop: '10px',
    paddingLeft: '20px',
  },
  defItem: {
    marginBottom: '12px',
    lineHeight: '1.6',
  },
  defText: {
    fontSize: '16px',
  },
  exampleBox: {
    marginTop: '4px',
    fontSize: '14px',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  miniAudioBtn: {
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    fontSize: '16px',
  },
  toolbar: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '16px',
    flexWrap: 'wrap',
    gap: '10px',
  },
  starterBtn: {
    backgroundColor: '#8b5cf6',
    color: '#ffffff',
    border: 'none',
    borderRadius: '10px',
    padding: '8px 16px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
  },
  toolBtn: {
    backgroundColor: '#ffffff',
    color: '#334155',
    border: '1px solid #cbd5e1',
    borderRadius: '8px',
    padding: '6px 12px',
    fontSize: '13px',
    fontWeight: '600',
    cursor: 'pointer',
  },
  emptyBox: {
    padding: '40px 20px',
    borderRadius: '16px',
    textAlign: 'center',
    fontSize: '16px',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))',
    gap: '16px',
  },
  vocabCard: {
    padding: '20px',
    borderRadius: '14px',
    boxShadow: '0 4px 12px rgba(15, 23, 42, 0.05)',
  },
  editBtn: {
    backgroundColor: '#e0f2fe',
    color: '#0369a1',
    border: 'none',
    borderRadius: '6px',
    padding: '4px 8px',
    fontSize: '12px',
    fontWeight: '600',
    cursor: 'pointer',
  },
  deleteBtn: {
    backgroundColor: '#fee2e2',
    color: '#b91c1c',
    border: 'none',
    borderRadius: '6px',
    padding: '4px 8px',
    fontSize: '12px',
    cursor: 'pointer',
  },
  editInput: {
    width: '100%',
    boxSizing: 'border-box',
    padding: '7px 10px',
    borderRadius: '8px',
    border: '1px solid #cbd5e1',
    fontSize: '13px',
  },
  saveEditBtn: {
    backgroundColor: '#10b981',
    color: '#ffffff',
    border: 'none',
    borderRadius: '8px',
    padding: '7px 12px',
    fontSize: '13px',
    fontWeight: '700',
    cursor: 'pointer',
  },
  noteBox: {
    marginTop: '8px',
    backgroundColor: '#fefce8',
    color: '#854d0e',
    padding: '6px 10px',
    borderRadius: '8px',
    fontSize: '13px',
    border: '1px solid #fef08a',
  },
  flashcardBox: {
    minHeight: '290px',
    borderRadius: '20px',
    border: '2px solid #e2e8f0',
    padding: '24px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    cursor: 'pointer',
    boxShadow: '0 12px 30px rgba(15, 23, 42, 0.08)',
    transition: 'all 0.2s ease',
    userSelect: 'none',
  },
  quizTopBar: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '16px',
    flexWrap: 'wrap',
    gap: '10px',
  },
  modeSwitch: {
    display: 'flex',
    gap: '6px',
    flexWrap: 'wrap',
  },
  modeBtn: {
    padding: '6px 12px',
    borderRadius: '8px',
    border: '1px solid #cbd5e1',
    backgroundColor: '#ffffff',
    color: '#475569',
    fontSize: '13px',
    cursor: 'pointer',
  },
  modeBtnActive: {
    padding: '6px 12px',
    borderRadius: '8px',
    border: '1px solid #0f172a',
    backgroundColor: '#0f172a',
    color: '#ffffff',
    fontSize: '13px',
    fontWeight: '600',
    cursor: 'pointer',
  },
  scoreBadge: {
    backgroundColor: '#fef3c7',
    color: '#92400e',
    padding: '6px 14px',
    borderRadius: '999px',
    fontSize: '14px',
  },
  progressHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    fontSize: '13px',
    marginBottom: '12px',
    borderBottom: '1px solid #f1f5f9',
    paddingBottom: '10px',
    flexWrap: 'wrap',
    gap: '8px',
  },
  progressPill: {
    backgroundColor: '#e0f2fe',
    color: '#0369a1',
    padding: '3px 10px',
    borderRadius: '999px',
    fontWeight: '700',
  },
  quizCard: {
    padding: '28px 24px',
    borderRadius: '16px',
    textAlign: 'center',
    boxShadow: '0 10px 25px rgba(15, 23, 42, 0.06)',
  },
  clozeSentenceBox: {
    margin: '16px auto',
    padding: '18px 20px',
    borderRadius: '12px',
    border: '1px solid #e2e8f0',
    fontSize: '19px',
    fontWeight: '600',
    lineHeight: '1.6',
    maxWidth: '580px',
  },
  optionsGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr',
    gap: '12px',
    maxWidth: '540px',
    margin: '0 auto',
    textAlign: 'left',
  },
  optionBtn: {
    padding: '14px 18px',
    borderRadius: '12px',
    border: '2px solid #e2e8f0',
    cursor: 'pointer',
    transition: 'all 0.15s',
  },
  optionCorrect: {
    padding: '14px 18px',
    borderRadius: '12px',
    border: '2px solid #16a34a',
    backgroundColor: '#dcfce7',
    color: '#14532d',
    cursor: 'default',
  },
  optionWrong: {
    padding: '14px 18px',
    borderRadius: '12px',
    border: '2px solid #dc2626',
    backgroundColor: '#fee2e2',
    color: '#7f1d1d',
    cursor: 'default',
  },
  spellingInput: {
    width: '100%',
    boxSizing: 'border-box',
    padding: '12px 16px',
    fontSize: '18px',
    textAlign: 'center',
    borderRadius: '10px',
    border: '2px solid #cbd5e1',
    outline: 'none',
  },
  nextBtn: {
    backgroundColor: '#2563eb',
    color: '#ffffff',
    border: 'none',
    borderRadius: '10px',
    padding: '12px 28px',
    fontSize: '16px',
    fontWeight: '600',
    cursor: 'pointer',
  },
  retryWrongBtn: {
    backgroundColor: '#f59e0b',
    color: '#ffffff',
    border: 'none',
    borderRadius: '10px',
    padding: '12px 24px',
    fontSize: '16px',
    fontWeight: '600',
    cursor: 'pointer',
  },
};
