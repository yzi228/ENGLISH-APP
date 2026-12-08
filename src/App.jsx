import { useState, useEffect, useCallback, useRef } from 'react';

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

// 創意功能 4：每日詞彙扭蛋機稀有池
const GACHA_POOL = [
  { rarity: 'SSR 🌟', word: 'petrichor', phonetic: '/ˈpɛtrɪkɔːr/', partOfSpeech: 'noun', zh: '雨後泥土散發的清新芬芳', definition: 'A pleasant smell that frequently accompanies the first rain after a long period of warm, dry weather.', example: 'I love the fresh petrichor after a summer storm.', tag: '稀有扭蛋' },
  { rarity: 'SSR 🌟', word: 'epiphany', phonetic: '/ɪˈpɪfəni/', partOfSpeech: 'noun', zh: '頓悟；靈光一現的時刻', definition: 'A moment of sudden and great revelation or realization.', example: 'She had an epiphany while walking in the park.', tag: '稀有扭蛋' },
  { rarity: 'SSR 🌟', word: 'wanderlust', phonetic: '/ˈwɒndəlʌst/', partOfSpeech: 'noun', zh: '對旅行的強烈渴望；流浪癖', definition: 'A strong desire to travel and explore the world.', example: 'His wanderlust took him to over thirty countries.', tag: '稀有扭蛋' },
  { rarity: 'SR ✨', word: 'luminescence', phonetic: '/ˌluːmɪˈnɛsns/', partOfSpeech: 'noun', zh: '冷光；生物發光（如螢火蟲）', definition: 'The emission of light not caused by heat.', example: 'The luminescence of fireflies lit up the dark forest.', tag: '稀有扭蛋' },
  { rarity: 'SR ✨', word: 'solitude', phonetic: '/ˈsɒlɪtjuːd/', partOfSpeech: 'noun', zh: '享受獨處的寧靜；清靜', definition: 'The state or situation of being alone peacefully.', example: 'He enjoyed the peace and solitude of the mountains.', tag: '稀有扭蛋' },
  { rarity: 'SR ✨', word: 'euphoria', phonetic: '/juːˈfɔːriə/', partOfSpeech: 'noun', zh: '極度興奮；狂喜的感覺', definition: 'A feeling or state of intense excitement and happiness.', example: 'The team was in a state of euphoria after winning the championship.', tag: '稀有扭蛋' },
  { rarity: 'R 🍀', word: 'versatile', phonetic: '/ˈvɜːrsətaɪl/', partOfSpeech: 'adjective', zh: '多才多藝的；多用途的', definition: 'Able to adapt or be adapted to many different functions or activities.', example: 'Eggs are a very versatile ingredient in cooking.', tag: '稀有扭蛋' },
  { rarity: 'R 🍀', word: 'tenacious', phonetic: '/təˈneɪʃəs/', partOfSpeech: 'adjective', zh: '頑強的；堅持不懈的', definition: 'Tending to keep a firm hold of something; clinging or adhering closely.', example: 'She is a tenacious defender on the basketball court.', tag: '稀有扭蛋' },
];

// 創意功能 1：RPG 魔王關卡設定
const BOSS_LIST = [
  { id: 1, name: '史萊姆單字學徒', emoji: '🟢', maxHp: 60, title: '見習詞彙獵人', desc: '適合暖身的小怪，答對 3 題即可擊敗！' },
  { id: 2, name: '文法迷宮石像鬼', emoji: '🗿', maxHp: 100, title: '文法破壁者', desc: '防禦力較高，善用連勝爆擊快速破防！' },
  { id: 3, name: '段考烈焰終極巨龍', emoji: '🐉', maxHp: 160, title: '傳說級詞彙屠龍者', desc: '終極大魔王！考驗你的真實單字實力！' },
];

const STATUS_META = {
  unfamiliar: { label: '🔴 還不熟', tree: '🌱', treeName: '萌芽種子', bg: '#fee2e2', color: '#b91c1c' },
  learning: { label: '🟡 學習中', tree: '🌿', treeName: '茁壯樹苗', bg: '#fef3c7', color: '#b45309' },
  mastered: { label: '🟢 已精通', tree: '🌳', treeName: '開花大樹', bg: '#dcfce7', color: '#15803d' },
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
  // 導覽分頁：'search' | 'vocab' | 'practice' | 'rpg' | 'chain'
  const [activeTab, setActiveTab] = useState('search');
  const [query, setQuery] = useState('');
  const [wordData, setWordData] = useState(null);
  const [zhTranslation, setZhTranslation] = useState('');
  const [searchedFromZh, setSearchedFromZh] = useState('');
  const [selectedTagOnSave, setSelectedTagOnSave] = useState('一般單字');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // 每日學習任務與稱號
  const [dailyStats, setDailyStats] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('my_daily_stats') || 'null');
      const today = getTodayStr();
      if (!saved) return { date: today, count: 0, goal: 10, streakDays: 0, lastCompletedDate: '', titles: [] };
      if (saved.date !== today) {
        const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
        const keepStreak = saved.lastCompletedDate === yesterday || saved.lastCompletedDate === today;
        return {
          date: today,
          count: 0,
          goal: saved.goal || 10,
          streakDays: keepStreak ? saved.streakDays : 0,
          lastCompletedDate: saved.lastCompletedDate || '',
          titles: saved.titles || [],
        };
      }
      return { titles: [], ...saved };
    } catch {
      return { date: getTodayStr(), count: 0, goal: 10, streakDays: 0, lastCompletedDate: '', titles: [] };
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
      return JSON.parse(localStorage.getItem('my_recent_searches') || '[]');
    } catch {
      return [];
    }
  });

  // 生字本狀態
  const [savedWords, setSavedWords] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('my_english_vocab') || '[]');
    } catch {
      return [];
    }
  });
  const [vocabFilter, setVocabFilter] = useState('all');
  const [tagFilter, setTagFilter] = useState('ALL');
  const [editingWord, setEditingWord] = useState(null);
  const [editForm, setEditForm] = useState({ zh: '', tag: '', note: '', example: '' });

  // 創意功能 4：詞彙扭蛋機狀態
  const [gachaTokens, setGachaTokens] = useState(3);
  const [gachaSpinning, setGachaSpinning] = useState(false);
  const [gachaPrize, setGachaPrize] = useState(null);

  // 練習區模式：'choice' | 'spelling' | 'listening' | 'cloze' | 'flashcards' | 'speaking'
  const [quizMode, setQuizMode] = useState('choice');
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

  // 翻轉字卡狀態
  const [isFlipped, setIsFlipped] = useState(false);

  // 創意功能 2：AI 口說發音教練狀態
  const [isListeningMic, setIsListeningMic] = useState(false);
  const [spokenText, setSpokenText] = useState('');
  const [speechScore, setSpeechScore] = useState(null);

  // 創意功能 1：單字 RPG 打怪獸狀態
  const [bossIdx, setBossIdx] = useState(0);
  const [bossHp, setBossHp] = useState(BOSS_LIST[0].maxHp);
  const [playerHearts, setPlayerHearts] = useState(5);
  const [rpgCombo, setRpgCombo] = useState(0);
  const [rpgQuestion, setRpgQuestion] = useState(null);
  const [rpgOptions, setRpgOptions] = useState([]);
  const [rpgLog, setRpgLog] = useState('遭遇野生單字魔物！答對題目發動攻擊！');
  const [rpgState, setRpgState] = useState('fighting'); // 'fighting' | 'victory' | 'defeat'

  // 創意功能 5：單字接龍限時生存戰狀態
  const [chainActive, setChainActive] = useState(false);
  const [chainHistory, setChainHistory] = useState([]);
  const [chainInput, setChainInput] = useState('');
  const [chainTimeLeft, setChainTimeLeft] = useState(20);
  const [chainChecking, setChainChecking] = useState(false);
  const [chainMsg, setChainMsg] = useState('');
  const [chainBest, setChainBest] = useState(() => Number(localStorage.getItem('my_chain_best') || 0));
  const chainTimerRef = useRef(null);

  useEffect(() => {
    localStorage.setItem('my_english_vocab', JSON.stringify(savedWords));
  }, [savedWords]);

  useEffect(() => {
    localStorage.setItem('my_recent_searches', JSON.stringify(recentSearches));
  }, [recentSearches]);

  const speakText = (text, rate = 1.0) => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    utterance.rate = rate;
    window.speechSynthesis.speak(utterance);
  };

  const allTags = Array.from(
    new Set(['一般單字', '必考精選', '段考範圍', '全民英檢', '稀有扭蛋', ...savedWords.map((w) => w.tag).filter(Boolean)])
  );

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
        if (!zhToEnRes.ok) throw new Error('中文翻譯服務暫時無法連線！');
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
        if (originalZh) throw new Error(`「${originalZh}」翻譯為 "${targetEnglishWord}"，但字典中找不到此詞條。`);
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
      setError(err.message || '查詢發生錯誤');
    } finally {
      setLoading(false);
    }
  };

  // 扭蛋機抽獎
  const spinGacha = () => {
    if (gachaTokens <= 0 || gachaSpinning) return;
    setGachaTokens((t) => t - 1);
    setGachaSpinning(true);
    setGachaPrize(null);

    setTimeout(() => {
      const prize = GACHA_POOL[Math.floor(Math.random() * GACHA_POOL.length)];
      setGachaPrize(prize);
      setGachaSpinning(false);
      speakText(prize.word);
      recordStudyProgress(1);
    }, 650);
  };

  const saveGachaPrize = (prize) => {
    if (savedWords.some((w) => w.word === prize.word)) return;
    setSavedWords([
      {
        word: prize.word,
        phonetic: prize.phonetic,
        partOfSpeech: prize.partOfSpeech,
        zh: prize.zh,
        definition: prize.definition,
        example: prize.example,
        status: 'learning',
        tag: prize.tag,
        note: `抽中 ${prize.rarity} 扭蛋單字！`,
      },
      ...savedWords,
    ]);
  };

  const toggleSaveWord = (entry) => {
    const exists = savedWords.some((item) => item.word === entry.word);
    if (exists) {
      setSavedWords(savedWords.filter((item) => item.word !== entry.word));
    } else {
      const firstMeaning = entry.meanings?.[0];
      const firstDef = firstMeaning?.definitions?.[0]?.definition || 'No definition';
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

  // 設定測驗選項
  const setupQuestionOptions = (target) => {
    const allChoicesPool = [...savedWords, ...STARTER_DECK, ...GACHA_POOL].filter(
      (item, index, self) => index === self.findIndex((t) => t.word === item.word)
    );
    const distractors = shuffleArray(allChoicesPool.filter((item) => item.word !== target.word)).slice(0, 3);
    setOptions(shuffleArray([target, ...distractors]));
    setSelectedOption(null);
    setSpellingInput('');
    setSpellingResult(null);
    setIsFlipped(false);
    setSpokenText('');
    setSpeechScore(null);
  };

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
      setScore((s) => s + 15);
      setStreak((st) => st + 1);
    } else {
      setStreak(0);
      if (!wrongWords.some((w) => w.word === currentQuestion.word)) {
        setWrongWords((prev) => [...prev, currentQuestion]);
      }
    }
    speakText(currentQuestion.word);
  };

  // 創意功能 2：AI 口說發音辨識評分
  const startSpeechPractice = (targetWord) => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert('你的瀏覽器不支援語音辨識（建議使用最新版 Chrome 或 Edge 瀏覽器）。');
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    setIsListeningMic(true);
    setSpokenText('');
    setSpeechScore(null);

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript.trim().toLowerCase().replace(/[.,!?]/g, '');
      const target = targetWord.toLowerCase();
      setSpokenText(transcript);

      if (transcript === target) {
        setSpeechScore(100);
        setScore((s) => s + 20);
        recordStudyProgress(1);
      } else if (transcript.includes(target) || target.includes(transcript)) {
        setSpeechScore(80);
        recordStudyProgress(1);
      } else {
        // 計算字母相似度
        let matches = 0;
        for (let i = 0; i < Math.min(transcript.length, target.length); i++) {
          if (transcript[i] === target[i]) matches++;
        }
        const pct = Math.max(25, Math.round((matches / Math.max(transcript.length, target.length)) * 100));
        setSpeechScore(pct);
      }
    };

    recognition.onerror = () => {
      setIsListeningMic(false);
      alert('沒有偵測到聲音，請確認麥克風已開啟再試一次！');
    };

    recognition.onend = () => {
      setIsListeningMic(false);
    };

    recognition.start();
  };

  // 創意功能 1：RPG 打怪獸邏輯
  const spawnRpgTurn = useCallback(() => {
    const pool = [...savedWords, ...STARTER_DECK].filter(
      (item, idx, self) => idx === self.findIndex((t) => t.word === item.word)
    );
    const target = pool[Math.floor(Math.random() * pool.length)];
    const distractors = shuffleArray(pool.filter((w) => w.word !== target.word)).slice(0, 3);
    setRpgQuestion(target);
    setRpgOptions(shuffleArray([target, ...distractors]));
  }, [savedWords]);

  const startRpgBattle = (newBossIndex = bossIdx) => {
    const boss = BOSS_LIST[newBossIndex];
    setBossIdx(newBossIndex);
    setBossHp(boss.maxHp);
    setPlayerHearts(5);
    setRpgCombo(0);
    setRpgState('fighting');
    setRpgLog(`⚔️ 遭遇【${boss.name}】！快選擇正確意思發動攻擊！`);
    spawnRpgTurn();
  };

  const handleRpgAttack = (opt) => {
    if (rpgState !== 'fighting' || !rpgQuestion) return;
    recordStudyProgress(1);
    const boss = BOSS_LIST[bossIdx];

    if (opt.word === rpgQuestion.word) {
      speakText(rpgQuestion.word);
      const nextCombo = rpgCombo + 1;
      const isCrit = nextCombo >= 3;
      const dmg = isCrit ? 40 : 20;
      const newHp = Math.max(0, bossHp - dmg);
      setRpgCombo(nextCombo);
      setBossHp(newHp);

      if (newHp === 0) {
        setRpgState('victory');
        setRpgLog(`🎉 致命一擊造成 ${dmg} 點傷害！成功擊敗【${boss.name}】，獲得稱號「${boss.title}」！`);
        setDailyStats((prev) => ({
          ...prev,
          titles: prev.titles?.includes(boss.title) ? prev.titles : [...(prev.titles || []), boss.title],
        }));
      } else {
        setRpgLog(
          isCrit
            ? `💥 連勝爆擊！對魔王造成 ${dmg} 點雙倍傷害！`
            : `⚔️ 攻擊命中！對魔王造成 ${dmg} 點傷害！`
        );
        spawnRpgTurn();
      }
    } else {
      setRpgCombo(0);
      const newHearts = playerHearts - 1;
      setPlayerHearts(newHearts);
      if (newHearts <= 0) {
        setRpgState('defeat');
        setRpgLog(`💀 體力耗盡！正確答案是「${rpgQuestion.word}（${rpgQuestion.zh}）」，重整旗鼓再挑戰吧！`);
      } else {
        setRpgLog(`🛡️ 答錯了（正解：${rpgQuestion.zh}），被魔王反擊扣除 1 顆愛心！`);
        spawnRpgTurn();
      }
    }
  };

  // 創意功能 5：單字接龍限時生存戰邏輯
  const startWordChain = () => {
    const startWords = ['apple', 'dream', 'earth', 'magic', 'ocean', 'power', 'smart', 'tiger'];
    const first = startWords[Math.floor(Math.random() * startWords.length)];
    setChainHistory([first]);
    setChainInput('');
    setChainTimeLeft(20);
    setChainActive(true);
    setChainMsg(`接龍開始！請輸入以「${first.slice(-1).toUpperCase()}」開頭的英文單字！`);
    speakText(first);
  };

  useEffect(() => {
    if (!chainActive) {
      clearInterval(chainTimerRef.current);
      return;
    }
    chainTimerRef.current = setInterval(() => {
      setChainTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(chainTimerRef.current);
          setChainActive(false);
          setChainMsg('⏰ 時間到！遊戲結束！');
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(chainTimerRef.current);
  }, [chainActive]);

  const handleChainSubmit = async (e) => {
    e.preventDefault();
    if (!chainActive || chainChecking || !chainInput.trim()) return;
    const word = chainInput.trim().toLowerCase();
    const lastWord = chainHistory[chainHistory.length - 1];
    const requiredLetter = lastWord.slice(-1).toLowerCase();

    if (!/^[a-z]+$/.test(word)) {
      setChainMsg('⚠️ 請只輸入純英文字母喔！');
      return;
    }
    if (word[0] !== requiredLetter) {
      setChainMsg(`❌ 必須以「${requiredLetter.toUpperCase()}」開頭才行！`);
      return;
    }
    if (word.length < 2) {
      setChainMsg('⚠️ 單字至少要有 2 個字母！');
      return;
    }
    if (chainHistory.includes(word)) {
      setChainMsg(`⚠️「${word}」已經用過囉，換一個字！`);
      return;
    }

    setChainChecking(true);
    try {
      const res = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word)}`);
      if (!res.ok) {
        setChainMsg(`❌ 字典裡查不到「${word}」，請確認拼字！`);
      } else {
        const nextHistory = [...chainHistory, word];
        setChainHistory(nextHistory);
        setChainInput('');
        setChainTimeLeft((t) => Math.min(30, t + 5));
        setChainMsg(`✅ 漂亮！「${word}」驗證通過（+5 秒），請接「${word.slice(-1).toUpperCase()}」開頭！`);
        speakText(word);
        recordStudyProgress(1);

        const streakCount = nextHistory.length - 1;
        if (streakCount > chainBest) {
          setChainBest(streakCount);
          localStorage.setItem('my_chain_best', String(streakCount));
        }
      }
    } catch {
      setChainMsg('⚠️ 網路連線不穩，請再按一次送出');
    } finally {
      setChainChecking(false);
    }
  };

  const renderClozeSentence = (item) => {
    if (!item.example) return `（請根據字義拼寫：${item.definition}）`;
    const regex = new RegExp(`\\b${item.word}\\w*\\b`, 'gi');
    if (regex.test(item.example)) return item.example.replace(regex, ' ________ ');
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
        {/* 頂部狀態列 */}
        <div style={{ ...styles.topUtilityBar, backgroundColor: theme.cardBg, borderColor: theme.border }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap', flex: 1 }}>
            <span style={styles.streakPill}>
              🔥 連續學習 <strong>{dailyStats.streakDays}</strong> 天
            </span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1, minWidth: '180px' }}>
              <span style={{ fontSize: '13px', color: theme.textSub, whiteSpace: 'nowrap' }}>
                今日任務：{dailyStats.count} / {dailyStats.goal}
              </span>
              <div style={styles.progressTrack}>
                <div style={{ ...styles.progressFill, width: `${goalPct}%`, backgroundColor: goalPct >= 100 ? '#10b981' : '#2563eb' }} />
              </div>
              {goalPct >= 100 && <span style={{ fontSize: '12px', color: '#10b981', fontWeight: '700' }}>✅ 達標</span>}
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

        {/* 標題與五大導覽分頁 */}
        <header style={styles.header}>
          <div style={styles.titleRow}>
            <span style={{ fontSize: '34px' }}>🚀</span>
            <h1 style={{ ...styles.title, color: theme.textMain }}>我的英文單字創意學習網</h1>
          </div>
          <p style={{ ...styles.subtitle, color: theme.textSub }}>
            中英雙向查詢 • 詞彙森林 • AI 口說評分 • RPG 討伐魔王 • 接龍生存戰
          </p>

          <nav style={styles.nav}>
            <button
              style={activeTab === 'search' ? styles.navBtnActive : { ...styles.navBtn, backgroundColor: theme.cardBg, color: theme.textSub, borderColor: theme.border }}
              onClick={() => setActiveTab('search')}
            >
              🔍 查詢＆扭蛋
            </button>
            <button
              style={activeTab === 'vocab' ? styles.navBtnActive : { ...styles.navBtn, backgroundColor: theme.cardBg, color: theme.textSub, borderColor: theme.border }}
              onClick={() => setActiveTab('vocab')}
            >
              🌳 森林生字本 ({savedWords.length})
            </button>
            <button
              style={activeTab === 'practice' ? styles.navBtnActive : { ...styles.navBtn, backgroundColor: theme.cardBg, color: theme.textSub, borderColor: theme.border }}
              onClick={() => {
                setActiveTab('practice');
                startNewQuizRound();
              }}
            >
              🏆 測驗與口說
            </button>
            <button
              style={activeTab === 'rpg' ? styles.navBtnActive : { ...styles.navBtn, backgroundColor: theme.cardBg, color: theme.textSub, borderColor: theme.border }}
              onClick={() => {
                setActiveTab('rpg');
                if (!rpgQuestion) startRpgBattle(bossIdx);
              }}
            >
              ⚔️ RPG 打怪獸
            </button>
            <button
              style={activeTab === 'chain' ? styles.navBtnActive : { ...styles.navBtn, backgroundColor: theme.cardBg, color: theme.textSub, borderColor: theme.border }}
              onClick={() => setActiveTab('chain')}
            >
              ⛓️ 單字接龍戰
            </button>
          </nav>
        </header>

        {/* 分頁一：中英雙向查詢 + 創意功能 4（每日詞彙扭蛋機） */}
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
                    {zhTranslation && <div style={styles.zhBadge}>中文意思：{zhTranslation}</div>}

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

            {/* 創意功能 4：每日詞彙扭蛋機 */}
            <div style={{ ...styles.gachaCard, backgroundColor: theme.cardBg, borderColor: theme.border }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                <div>
                  <h3 style={{ margin: 0, fontSize: '20px', color: theme.textMain }}>🎲 每日神秘詞彙扭蛋機</h3>
                  <p style={{ margin: '4px 0 0', fontSize: '13px', color: theme.textSub }}>
                    轉出課本外的稀有高階英文單字！剩餘代幣：<strong>{gachaTokens}</strong> 枚
                  </p>
                </div>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    onClick={spinGacha}
                    disabled={gachaTokens <= 0 || gachaSpinning}
                    style={{
                      ...styles.gachaBtn,
                      opacity: gachaTokens <= 0 ? 0.5 : 1,
                    }}
                  >
                    {gachaSpinning ? '🌀 扭蛋轉動中...' : '🎰 轉一顆扭蛋！'}
                  </button>
                  {gachaTokens === 0 && (
                    <button onClick={() => setGachaTokens(3)} style={styles.toolBtn}>
                      🪙 補充 3 枚代幣
                    </button>
                  )}
                </div>
              </div>

              {gachaPrize && (
                <div style={{ ...styles.gachaPrizeBox, backgroundColor: theme.pageBg, borderColor: theme.border }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                    <div>
                      <span style={styles.rarityBadge}>{gachaPrize.rarity}</span>
                      <strong style={{ fontSize: '24px', marginLeft: '10px', color: theme.textMain }}>{gachaPrize.word}</strong>
                      <span style={{ marginLeft: '8px', color: '#2563eb', fontSize: '14px' }}>{gachaPrize.phonetic}</span>
                    </div>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button onClick={() => speakText(gachaPrize.word)} style={styles.audioBtn}>🔊 聽發音</button>
                      <button
                        onClick={() => saveGachaPrize(gachaPrize)}
                        style={savedWords.some((w) => w.word === gachaPrize.word) ? styles.savedBtn : styles.saveBtn}
                      >
                        {savedWords.some((w) => w.word === gachaPrize.word) ? '★ 已收入圖鑑' : '☆ 收進生字本'}
                      </button>
                    </div>
                  </div>
                  <div style={{ marginTop: '8px', color: '#0284c7', fontWeight: '700' }}>{gachaPrize.zh}</div>
                  <div style={{ marginTop: '4px', fontSize: '14px', color: theme.textSub }}>例句："{gachaPrize.example}"</div>
                </div>
              )}
            </div>
          </main>
        )}

        {/* 分頁二：創意功能 3（詞彙生態森林）+ 生字本 */}
        {activeTab === 'vocab' && (
          <main>
            <div style={styles.toolbar}>
              <button onClick={importStarterDeck} style={styles.starterBtn}>✨ 一鍵匯入 10 個必考單字</button>
              <div style={{ display: 'flex', gap: '8px' }}>
                {savedWords.length > 0 && <button onClick={exportVocab} style={styles.toolBtn}>💾 下載備份</button>}
                <label style={styles.toolBtn}>
                  📂 還原備份
                  <input type="file" accept=".json" onChange={importVocab} style={{ display: 'none' }} />
                </label>
              </div>
            </div>

            {/* 創意功能 3：視覺化詞彙生態森林 */}
            {savedWords.length > 0 && (
              <div style={{ ...styles.forestCard, backgroundColor: darkMode ? '#064e3b' : '#ecfdf5', borderColor: '#6ee7b7' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px', flexWrap: 'wrap', gap: '8px' }}>
                  <strong style={{ color: darkMode ? '#a7f3d0' : '#065f46', fontSize: '16px' }}>
                    🌲 我的詞彙生態森林（點擊小樹可聽發音並澆水升級！）
                  </strong>
                  <span style={{ fontSize: '12px', color: darkMode ? '#6ee7b7' : '#047857' }}>
                    🌱 種子：{savedWords.filter((w) => w.status === 'unfamiliar').length} ｜ 🌿 樹苗：{savedWords.filter((w) => (w.status || 'learning') === 'learning').length} ｜ 🌳 大樹：{savedWords.filter((w) => w.status === 'mastered').length}
                  </span>
                </div>
                <div style={styles.forestGrid}>
                  {savedWords.map((item) => {
                    const st = STATUS_META[item.status || 'learning'];
                    return (
                      <button
                        key={item.word}
                        onClick={() => {
                          speakText(item.word);
                          cycleWordStatus(item.word);
                        }}
                        title={`${item.word} (${item.zh}) - 點擊澆水切換成長階段`}
                        style={{
                          ...styles.treePlot,
                          backgroundColor: theme.cardBg,
                          borderColor: theme.border,
                        }}
                      >
                        <span style={{ fontSize: '26px' }}>{st.tree}</span>
                        <span style={{ fontSize: '12px', fontWeight: '700', color: theme.textMain, marginTop: '2px' }}>
                          {item.word}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {savedWords.length > 0 && (
              <>
                <div style={{ display: 'flex', gap: '8px', marginBottom: '10px', flexWrap: 'wrap' }}>
                  {[
                    { key: 'all', label: `全部 (${savedWords.length})` },
                    { key: 'unfamiliar', label: `🌱 還不熟 (${savedWords.filter((w) => w.status === 'unfamiliar').length})` },
                    { key: 'learning', label: `🌿 學習中 (${savedWords.filter((w) => (w.status || 'learning') === 'learning').length})` },
                    { key: 'mastered', label: `🌳 已精通 (${savedWords.filter((w) => w.status === 'mastered').length})` },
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
                你的詞彙森林還是空的喔！按上方的「✨ 一鍵匯入 10 個必考單字」，立刻種下第一批單字樹苗！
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
                          {st.tree} {st.treeName} ↻
                        </button>
                      </div>

                      {isEditing ? (
                        <div style={{ marginTop: '12px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                          <input type="text" value={editForm.zh} onChange={(e) => setEditForm({ ...editForm, zh: e.target.value })} placeholder="中文意思" style={{ ...styles.editInput, backgroundColor: theme.pageBg, color: theme.textMain, borderColor: theme.border }} />
                          <input type="text" value={editForm.tag} onChange={(e) => setEditForm({ ...editForm, tag: e.target.value })} placeholder="分類標籤" style={{ ...styles.editInput, backgroundColor: theme.pageBg, color: theme.textMain, borderColor: theme.border }} />
                          <input type="text" value={editForm.example} onChange={(e) => setEditForm({ ...editForm, example: e.target.value })} placeholder="英文例句" style={{ ...styles.editInput, backgroundColor: theme.pageBg, color: theme.textMain, borderColor: theme.border }} />
                          <textarea rows={2} value={editForm.note} onChange={(e) => setEditForm({ ...editForm, note: e.target.value })} placeholder="個人記憶口訣筆記..." style={{ ...styles.editInput, backgroundColor: theme.pageBg, color: theme.textMain, borderColor: theme.border, fontFamily: 'inherit' }} />
                          <button onClick={() => saveEditWord(item.word)} style={styles.saveEditBtn}>✅ 儲存修改</button>
                        </div>
                      ) : (
                        <>
                          {item.zh && <div style={{ marginTop: '8px', color: '#0284c7', fontWeight: '700', fontSize: '15px' }}>{item.zh}</div>}
                          <p style={{ margin: '6px 0 0', color: theme.textSub, fontSize: '14px', lineHeight: '1.5' }}>{item.definition}</p>
                          {item.note && <div style={styles.noteBox}>💡 筆記：{item.note}</div>}
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </main>
        )}

        {/* 分頁三：測驗、翻轉字卡與創意功能 2（AI 口說發音教練） */}
        {activeTab === 'practice' && (
          <main>
            <div style={styles.quizTopBar}>
              <div style={styles.modeSwitch}>
                <button onClick={() => { setQuizMode('choice'); startNewQuizRound(null, quizSource, 'choice', quizTag); }} style={quizMode === 'choice' ? styles.modeBtnActive : styles.modeBtn}>📝 四選一</button>
                <button onClick={() => { setQuizMode('spelling'); startNewQuizRound(null, quizSource, 'spelling', quizTag); }} style={quizMode === 'spelling' ? styles.modeBtnActive : styles.modeBtn}>⌨️ 拼字</button>
                <button onClick={() => { setQuizMode('listening'); startNewQuizRound(null, quizSource, 'listening', quizTag); }} style={quizMode === 'listening' ? styles.modeBtnActive : styles.modeBtn}>🎧 聽寫</button>
                <button onClick={() => { setQuizMode('cloze'); startNewQuizRound(null, quizSource, 'cloze', quizTag); }} style={quizMode === 'cloze' ? styles.modeBtnActive : styles.modeBtn}>🧩 克漏字</button>
                <button onClick={() => { setQuizMode('flashcards'); startNewQuizRound(null, quizSource, 'flashcards', quizTag); }} style={quizMode === 'flashcards' ? styles.modeBtnActive : styles.modeBtn}>🃏 翻轉字卡</button>
                <button onClick={() => { setQuizMode('speaking'); startNewQuizRound(null, quizSource, 'speaking', quizTag); }} style={quizMode === 'speaking' ? styles.modeBtnActive : styles.modeBtn}>🎤 AI 口說評分</button>
              </div>
              <div style={styles.scoreBadge}>
                得分：<strong>{score}</strong> ｜ 🔥 連勝：<strong>{streak}</strong>
              </div>
            </div>

            {isRoundFinished ? (
              <div style={{ ...styles.quizCard, backgroundColor: theme.cardBg }}>
                <div style={{ fontSize: '48px', marginBottom: '12px' }}>🎉</div>
                <h2 style={{ fontSize: '28px', color: theme.textMain, margin: '0 0 8px' }}>本輪 {quizQueue.length} 個單字全部完成！</h2>
                <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', flexWrap: 'wrap', marginTop: '20px' }}>
                  {wrongWords.length > 0 && (
                    <button onClick={() => startNewQuizRound(wrongWords)} style={styles.retryWrongBtn}>
                      🎯 只針對錯題再練 ({wrongWords.length} 字)
                    </button>
                  )}
                  <button onClick={() => startNewQuizRound()} style={styles.nextBtn}>🔄 重新洗牌再來一輪</button>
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
                      {allTags.map((t) => <option key={t} value={t}>{t}</option>)}
                    </select>
                    <button onClick={() => { setQuizSource('all'); startNewQuizRound(null, 'all', quizMode, quizTag); }} style={{ padding: '3px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', backgroundColor: quizSource === 'all' ? '#2563eb' : 'transparent', color: quizSource === 'all' ? '#ffffff' : theme.textSub, fontSize: '12px', cursor: 'pointer' }}>全部</button>
                    <button onClick={() => { setQuizSource('unfamiliar'); startNewQuizRound(null, 'unfamiliar', quizMode, quizTag); }} style={{ padding: '3px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', backgroundColor: quizSource === 'unfamiliar' ? '#2563eb' : 'transparent', color: quizSource === 'unfamiliar' ? '#ffffff' : theme.textSub, fontSize: '12px', cursor: 'pointer' }}>只考未熟</button>
                  </div>
                  <span style={styles.progressPill}>進度：第 {currentIdx + 1} / {quizQueue.length} 題</span>
                </div>

                {/* 四選一 */}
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
                            <div style={{ fontWeight: '700', fontSize: '16px', marginBottom: '4px' }}>{opt.zh || opt.definition}</div>
                            <div style={{ fontSize: '13px', opacity: 0.85 }}>{opt.definition}</div>
                          </button>
                        );
                      })}
                    </div>
                  </>
                )}

                {/* 看義拼字 */}
                {quizMode === 'spelling' && (
                  <>
                    <div style={{ margin: '16px 0' }}>
                      <span style={styles.posBadge}>{currentQuestion.partOfSpeech}</span>
                      <h3 style={{ fontSize: '24px', color: theme.textMain, margin: '12px 0 6px' }}>{currentQuestion.zh}</h3>
                      <p style={{ color: theme.textSub, fontSize: '16px', maxWidth: '520px', margin: '0 auto 16px' }}>{currentQuestion.definition}</p>
                      <button onClick={() => speakText(currentQuestion.word)} style={styles.audioBtn}>🔊 聽發音提示</button>
                    </div>
                    <form onSubmit={handleSpellingSubmit} style={{ maxWidth: '400px', margin: '20px auto' }}>
                      <input type="text" value={spellingInput} onChange={(e) => setSpellingInput(e.target.value)} placeholder="輸入英文單字拼法..." style={{ ...styles.spellingInput, backgroundColor: theme.pageBg, color: theme.textMain, borderColor: theme.border }} disabled={!!spellingResult} />
                      {!spellingResult && <button type="submit" style={{ ...styles.searchBtn, width: '100%', marginTop: '10px' }}>送出答案</button>}
                    </form>
                  </>
                )}

                {/* 聽力聽寫 */}
                {quizMode === 'listening' && (
                  <>
                    <div style={{ margin: '18px 0' }}>
                      <div style={{ fontSize: '42px', marginBottom: '8px' }}>🎧</div>
                      <h3 style={{ fontSize: '22px', color: theme.textMain, margin: '0 0 14px' }}>請仔細聽發音，拼出你聽到的英文單字</h3>
                      <div style={{ display: 'flex', justifyContent: 'center', gap: '10px' }}>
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

                {/* 例句克漏字 */}
                {quizMode === 'cloze' && (
                  <>
                    <div style={{ margin: '18px 0' }}>
                      <span style={styles.posBadge}>{currentQuestion.partOfSpeech}</span>
                      <div style={{ fontSize: '15px', color: '#0284c7', fontWeight: '700', marginTop: '10px' }}>
                        中文提示：{currentQuestion.zh}（字首：{currentQuestion.word[0]}___ ，共 {currentQuestion.word.length} 字母）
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

                {/* 翻轉字卡 */}
                {quizMode === 'flashcards' && (
                  <div>
                    <div
                      onClick={() => setIsFlipped(!isFlipped)}
                      style={{
                        ...styles.flashcardBox,
                        backgroundColor: isFlipped ? (darkMode ? '#1e3a8a' : '#eff6ff') : theme.pageBg,
                        borderColor: isFlipped ? '#3b82f6' : theme.border,
                      }}
                    >
                      <div style={{ fontSize: '12px', color: theme.textSub, alignSelf: 'flex-end' }}>點擊卡片翻面 🔄</div>
                      {!isFlipped ? (
                        <div style={{ margin: 'auto 0' }}>
                          <h2 style={{ fontSize: '42px', margin: '0 0 8px', color: theme.textMain }}>{currentQuestion.word}</h2>
                          <div style={{ color: '#2563eb', fontSize: '18px', marginBottom: '16px' }}>{currentQuestion.phonetic}</div>
                          <button onClick={(e) => { e.stopPropagation(); speakText(currentQuestion.word); }} style={styles.audioBtn}>🔊 聽發音</button>
                        </div>
                      ) : (
                        <div style={{ margin: 'auto 0', maxWidth: '520px' }}>
                          <span style={styles.posBadge}>{currentQuestion.partOfSpeech}</span>
                          <h3 style={{ fontSize: '26px', margin: '12px 0 8px', color: '#0284c7' }}>{currentQuestion.zh}</h3>
                          <p style={{ fontSize: '15px', color: theme.textMain }}>{currentQuestion.definition}</p>
                          {currentQuestion.example && <p style={{ fontSize: '13px', color: theme.textSub, fontStyle: 'italic' }}>"{currentQuestion.example}"</p>}
                          {currentQuestion.note && <div style={styles.noteBox}>💡 {currentQuestion.note}</div>}
                        </div>
                      )}
                    </div>
                    <div style={{ marginTop: '20px' }}>
                      <button onClick={() => { recordStudyProgress(1); handleNextQuestion(); }} style={styles.nextBtn}>下一張字卡 ➔</button>
                    </div>
                  </div>
                )}

                {/* 創意功能 2：AI 口說發音教練 */}
                {quizMode === 'speaking' && (
                  <div style={{ padding: '12px 0' }}>
                    <h2 style={{ fontSize: '40px', margin: '8px 0', color: theme.textMain }}>{currentQuestion.word}</h2>
                    <div style={{ color: '#2563eb', fontSize: '17px', marginBottom: '6px' }}>{currentQuestion.phonetic}</div>
                    <div style={{ color: theme.textSub, fontSize: '15px', marginBottom: '20px' }}>{currentQuestion.zh}</div>

                    <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', flexWrap: 'wrap', marginBottom: '20px' }}>
                      <button onClick={() => speakText(currentQuestion.word, 0.95)} style={styles.audioBtn}>
                        🔊 先聽標準示範
                      </button>
                      <button
                        onClick={() => startSpeechPractice(currentQuestion.word)}
                        disabled={isListeningMic}
                        style={{
                          ...styles.micBtn,
                          backgroundColor: isListeningMic ? '#dc2626' : '#10b981',
                        }}
                      >
                        {isListeningMic ? '🎙️ 正在聆聽你的聲音...' : '🎤 按下開始唸出單字'}
                      </button>
                    </div>

                    {speechScore !== null && (
                      <div style={{ ...styles.speechResultBox, backgroundColor: theme.pageBg, borderColor: theme.border }}>
                        <div style={{ fontSize: '14px', color: theme.textSub }}>
                          AI 聽到的發音：<strong>"{spokenText}"</strong>
                        </div>
                        <div style={{ fontSize: '26px', fontWeight: '800', marginTop: '6px', color: speechScore >= 80 ? '#16a34a' : '#d97706' }}>
                          發音準確度：{speechScore} 分 {speechScore === 100 ? '🏆 完美母語級！' : speechScore >= 80 ? '👏 非常標準！' : '💪 再試一次會更棒！'}
                        </div>
                      </div>
                    )}

                    <div style={{ marginTop: '20px' }}>
                      <button onClick={handleNextQuestion} style={styles.nextBtn}>練習下一個單字 ➔</button>
                    </div>
                  </div>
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

        {/* 分頁四：創意功能 1（⚔️ 單字 RPG 打怪獸） */}
        {activeTab === 'rpg' && (
          <main>
            {/* 關卡選擇與已獲得稱號 */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '10px' }}>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                {BOSS_LIST.map((b, idx) => (
                  <button
                    key={b.id}
                    onClick={() => startRpgBattle(idx)}
                    style={bossIdx === idx ? styles.modeBtnActive : styles.modeBtn}
                  >
                    {b.emoji} 關卡 {b.id}：{b.name}
                  </button>
                ))}
              </div>
              {dailyStats.titles?.length > 0 && (
                <span style={styles.titleEarnedPill}>🏅 稱號：{dailyStats.titles[dailyStats.titles.length - 1]}</span>
              )}
            </div>

            <div style={{ ...styles.rpgArena, backgroundColor: theme.cardBg, borderColor: theme.border }}>
              {/* 魔王狀態區 */}
              <div style={styles.bossBox}>
                <div style={{ fontSize: '64px', lineHeight: 1 }}>{BOSS_LIST[bossIdx].emoji}</div>
                <h2 style={{ margin: '10px 0 4px', fontSize: '24px', color: theme.textMain }}>{BOSS_LIST[bossIdx].name}</h2>
                <p style={{ margin: '0 0 12px', fontSize: '13px', color: theme.textSub }}>{BOSS_LIST[bossIdx].desc}</p>

                <div style={{ maxWidth: '360px', margin: '0 auto' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', fontWeight: '700', marginBottom: '4px' }}>
                    <span style={{ color: '#dc2626' }}>BOSS HP</span>
                    <span>{bossHp} / {BOSS_LIST[bossIdx].maxHp}</span>
                  </div>
                  <div style={styles.hpTrack}>
                    <div style={{ ...styles.hpFill, width: `${(bossHp / BOSS_LIST[bossIdx].maxHp) * 100}%` }} />
                  </div>
                </div>
              </div>

              {/* 勇者狀態與戰鬥訊息 */}
              <div style={styles.playerStatusRow}>
                <div>勇者體力：{'❤️'.repeat(playerHearts)}{'🖤'.repeat(Math.max(0, 5 - playerHearts))}</div>
                <div>連擊能量：{rpgCombo >= 3 ? `🔥 ${rpgCombo} 連擊（爆擊準備就緒！）` : `⚡ ${rpgCombo} 連擊`}</div>
              </div>

              <div style={styles.battleLogBox}>{rpgLog}</div>

              {rpgState === 'fighting' && rpgQuestion ? (
                <div>
                  <div style={{ margin: '16px 0' }}>
                    <span style={{ fontSize: '13px', color: theme.textSub }}>快選出這個單字的正確中文意思來發動攻擊：</span>
                    <h3 style={{ fontSize: '34px', margin: '6px 0', color: theme.textMain }}>{rpgQuestion.word}</h3>
                    <button onClick={() => speakText(rpgQuestion.word)} style={styles.audioBtn}>🔊 聽發音</button>
                  </div>

                  <div style={styles.optionsGrid}>
                    {rpgOptions.map((opt) => (
                      <button
                        key={opt.word}
                        onClick={() => handleRpgAttack(opt)}
                        style={{ ...styles.optionBtn, backgroundColor: theme.pageBg, color: theme.textMain, borderColor: theme.border }}
                      >
                        <strong>{opt.zh}</strong>
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div style={{ marginTop: '20px' }}>
                  <button onClick={() => startRpgBattle(bossIdx)} style={styles.nextBtn}>
                    {rpgState === 'victory' ? '⚔️ 再次挑戰此魔王' : '🔄 復活重新挑戰'}
                  </button>
                </div>
              )}
            </div>
          </main>
        )}

        {/* 分頁五：創意功能 5（⛓️ 單字接龍限時生存戰） */}
        {activeTab === 'chain' && (
          <main>
            <div style={{ ...styles.quizCard, backgroundColor: theme.cardBg }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '10px' }}>
                <span style={styles.scoreBadge}>🏆 歷史最高連擊：<strong>{chainBest}</strong> 詞</span>
                <span style={{
                  padding: '6px 16px',
                  borderRadius: '999px',
                  fontWeight: '800',
                  fontSize: '16px',
                  backgroundColor: chainTimeLeft <= 5 && chainActive ? '#fee2e2' : '#e0f2fe',
                  color: chainTimeLeft <= 5 && chainActive ? '#dc2626' : '#0369a1',
                }}>
                  ⏱️ 剩餘時間：{chainTimeLeft} 秒
                </span>
              </div>

              <h2 style={{ fontSize: '26px', margin: '0 0 8px', color: theme.textMain }}>⛓️ 單字接龍限時生存戰</h2>
              <p style={{ color: theme.textSub, fontSize: '14px', marginBottom: '20px' }}>
                以上一個單字的「最後一個字母」作為開頭，輸入正確英文單字！每接成功一詞加 5 秒！
              </p>

              {!chainActive ? (
                <div>
                  {chainMsg && <div style={{ fontSize: '18px', fontWeight: '700', color: '#d97706', marginBottom: '16px' }}>{chainMsg}</div>}
                  {chainHistory.length > 1 && (
                    <div style={{ marginBottom: '20px', fontSize: '16px' }}>
                      本次共成功接龍 <strong>{chainHistory.length - 1}</strong> 個單字！
                    </div>
                  )}
                  <button onClick={startWordChain} style={styles.nextBtn}>
                    🚀 {chainHistory.length > 0 ? '再玩一局接龍' : '開始接龍挑戰'}
                  </button>
                </div>
              ) : (
                <div>
                  {chainHistory.length > 0 && (
                    <div style={{ margin: '16px 0' }}>
                      <div style={{ fontSize: '13px', color: theme.textSub }}>目前接龍單字：</div>
                      <div style={{ fontSize: '38px', fontWeight: '800', color: theme.textMain, letterSpacing: '1px' }}>
                        {chainHistory[chainHistory.length - 1].slice(0, -1)}
                        <span style={{ color: '#ef4444', textDecoration: 'underline' }}>
                          {chainHistory[chainHistory.length - 1].slice(-1).toUpperCase()}
                        </span>
                      </div>
                    </div>
                  )}

                  <form onSubmit={handleChainSubmit} style={{ maxWidth: '420px', margin: '16px auto', display: 'flex', gap: '8px' }}>
                    <input
                      type="text"
                      value={chainInput}
                      onChange={(e) => setChainInput(e.target.value)}
                      placeholder={`輸入 ${chainHistory[chainHistory.length - 1]?.slice(-1).toUpperCase()} 開頭的單字...`}
                      style={{ ...styles.spellingInput, backgroundColor: theme.pageBg, color: theme.textMain, borderColor: theme.border }}
                      autoFocus
                    />
                    <button type="submit" disabled={chainChecking} style={styles.searchBtn}>
                      {chainChecking ? '驗證中' : '接龍'}
                    </button>
                  </form>

                  {chainMsg && (
                    <div style={{ marginTop: '12px', fontWeight: '700', fontSize: '15px', color: '#0284c7' }}>
                      {chainMsg}
                    </div>
                  )}

                  {/* 接龍軌跡 */}
                  <div style={{ marginTop: '24px', display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: '6px' }}>
                    {chainHistory.map((w, i) => (
                      <span key={i} style={{ ...styles.sampleChip, backgroundColor: theme.chipBg, color: theme.chipText }}>
                        {w} {i < chainHistory.length - 1 ? '➔' : ''}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </main>
        )}
      </div>
    </div>
  );
}

const styles = {
  page: { minHeight: '100vh', padding: '20px 16px 40px', fontFamily: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif', transition: 'background-color 0.2s, color 0.2s' },
  container: { maxWidth: '880px', margin: '0 auto' },
  topUtilityBar: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 16px', borderRadius: '14px', border: '1px solid #e2e8f0', marginBottom: '20px', gap: '12px', flexWrap: 'wrap' },
  streakPill: { backgroundColor: '#fff7ed', color: '#c2410c', border: '1px solid #fed7aa', padding: '4px 12px', borderRadius: '999px', fontSize: '13px' },
  progressTrack: { flex: 1, height: '8px', backgroundColor: '#e2e8f0', borderRadius: '999px', overflow: 'hidden', maxWidth: '180px' },
  progressFill: { height: '100%', transition: 'width 0.3s ease' },
  header: { textAlign: 'center', marginBottom: '26px' },
  titleRow: { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px' },
  title: { fontSize: '30px', fontWeight: '800', margin: 0 },
  subtitle: { marginTop: '8px', fontSize: '14px' },
  nav: { display: 'flex', justifyContent: 'center', gap: '8px', marginTop: '18px', flexWrap: 'wrap' },
  navBtn: { padding: '9px 15px', borderRadius: '999px', border: '1px solid #cbd5e1', fontSize: '14px', fontWeight: '600', cursor: 'pointer' },
  navBtnActive: { padding: '9px 15px', borderRadius: '999px', border: '1px solid #2563eb', backgroundColor: '#2563eb', color: '#ffffff', fontSize: '14px', fontWeight: '600', cursor: 'pointer', boxShadow: '0 4px 12px rgba(37, 99, 235, 0.25)' },
  searchBox: { display: 'flex', gap: '10px', padding: '8px', borderRadius: '14px', boxShadow: '0 4px 20px rgba(15, 23, 42, 0.06)' },
  input: { flex: 1, border: 'none', outline: 'none', fontSize: '17px', padding: '10px 14px' },
  searchBtn: { backgroundColor: '#2563eb', color: '#ffffff', border: 'none', borderRadius: '10px', padding: '10px 22px', fontSize: '15px', fontWeight: '600', cursor: 'pointer', whiteSpace: 'nowrap' },
  sampleRow: { display: 'flex', alignItems: 'center', gap: '8px', marginTop: '14px', flexWrap: 'wrap' },
  sampleChip: { border: 'none', borderRadius: '999px', padding: '4px 12px', fontSize: '13px', cursor: 'pointer' },
  errorBox: { marginTop: '20px', padding: '14px 18px', backgroundColor: '#fef2f2', border: '1px solid #fecaca', borderRadius: '12px', color: '#b91c1c' },
  card: { marginTop: '24px', borderRadius: '16px', padding: '28px', boxShadow: '0 10px 25px rgba(15, 23, 42, 0.06)' },
  zhSearchBanner: { backgroundColor: '#eff6ff', color: '#1e40af', padding: '8px 14px', borderRadius: '8px', fontSize: '13px', marginBottom: '16px', border: '1px solid #bfdbfe' },
  wordHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '1px solid #e2e8f0', paddingBottom: '18px', flexWrap: 'wrap', gap: '12px' },
  wordTitle: { fontSize: '34px', margin: 0 },
  phonetic: { color: '#2563eb', fontSize: '16px', fontWeight: '500' },
  zhBadge: { marginTop: '8px', display: 'inline-block', backgroundColor: '#ecfdf5', color: '#047857', border: '1px solid #a7f3d0', padding: '4px 12px', borderRadius: '8px', fontSize: '15px', fontWeight: '700' },
  dictLinkCam: { textDecoration: 'none', backgroundColor: '#fee2e2', color: '#991b1b', padding: '5px 12px', borderRadius: '8px', fontSize: '13px', fontWeight: '700', border: '1px solid #fca5a5' },
  dictLinkOx: { textDecoration: 'none', backgroundColor: '#e0e7ff', color: '#3730a3', padding: '5px 12px', borderRadius: '8px', fontSize: '13px', fontWeight: '700', border: '1px solid #a5b4fc' },
  dictLinkMw: { textDecoration: 'none', backgroundColor: '#ccfbf1', color: '#115e59', padding: '5px 12px', borderRadius: '8px', fontSize: '13px', fontWeight: '700', border: '1px solid #5eead4' },
  actionGroup: { display: 'flex', gap: '8px', flexWrap: 'wrap' },
  audioBtn: { backgroundColor: '#eff6ff', color: '#1d4ed8', border: '1px solid #bfdbfe', borderRadius: '10px', padding: '8px 14px', fontSize: '14px', fontWeight: '600', cursor: 'pointer' },
  audioBtnSlow: { backgroundColor: '#f8fafc', color: '#475569', border: '1px solid #cbd5e1', borderRadius: '10px', padding: '8px 12px', fontSize: '14px', cursor: 'pointer' },
  saveBtn: { backgroundColor: '#fefce8', color: '#a16207', border: '1px solid #fde047', borderRadius: '10px', padding: '8px 14px', fontSize: '14px', fontWeight: '600', cursor: 'pointer' },
  savedBtn: { backgroundColor: '#eab308', color: '#ffffff', border: '1px solid #ca8a04', borderRadius: '10px', padding: '8px 14px', fontSize: '14px', fontWeight: '600', cursor: 'pointer' },
  meaningBlock: { marginTop: '20px' },
  posBadge: { display: 'inline-block', backgroundColor: '#e0e7ff', color: '#3730a3', padding: '3px 10px', borderRadius: '6px', fontSize: '12px', fontWeight: '700' },
  tagBadge: { display: 'inline-block', backgroundColor: '#f3e8ff', color: '#6b21a8', padding: '3px 8px', borderRadius: '6px', fontSize: '12px', fontWeight: '600' },
  defList: { marginTop: '10px', paddingLeft: '20px' },
  defItem: { marginBottom: '12px', lineHeight: '1.6' },
  defText: { fontSize: '16px' },
  exampleBox: { marginTop: '4px', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '8px' },
  miniAudioBtn: { background: 'none', border: 'none', cursor: 'pointer', fontSize: '16px' },
  gachaCard: { marginTop: '28px', borderRadius: '16px', padding: '22px', border: '2px dashed #c084fc' },
  gachaBtn: { backgroundColor: '#9333ea', color: '#ffffff', border: 'none', borderRadius: '10px', padding: '10px 18px', fontSize: '15px', fontWeight: '700', cursor: 'pointer' },
  gachaPrizeBox: { marginTop: '16px', padding: '16px', borderRadius: '12px', border: '1px solid #e2e8f0' },
  rarityBadge: { backgroundColor: '#fef08a', color: '#854d0e', padding: '3px 10px', borderRadius: '999px', fontSize: '13px', fontWeight: '800' },
  forestCard: { padding: '18px', borderRadius: '16px', border: '1px solid #6ee7b7', marginBottom: '18px' },
  forestGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(95px, 1fr))', gap: '8px' },
  treePlot: { display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '10px 6px', borderRadius: '10px', border: '1px solid #e2e8f0', cursor: 'pointer' },
  toolbar: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '10px' },
  starterBtn: { backgroundColor: '#8b5cf6', color: '#ffffff', border: 'none', borderRadius: '10px', padding: '8px 16px', fontSize: '14px', fontWeight: '600', cursor: 'pointer' },
  toolBtn: { backgroundColor: '#ffffff', color: '#334155', border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', fontSize: '13px', fontWeight: '600', cursor: 'pointer' },
  emptyBox: { padding: '40px 20px', borderRadius: '16px', textAlign: 'center', fontSize: '16px' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '16px' },
  vocabCard: { padding: '20px', borderRadius: '14px', boxShadow: '0 4px 12px rgba(15, 23, 42, 0.05)' },
  editBtn: { backgroundColor: '#e0f2fe', color: '#0369a1', border: 'none', borderRadius: '6px', padding: '4px 8px', fontSize: '12px', fontWeight: '600', cursor: 'pointer' },
  deleteBtn: { backgroundColor: '#fee2e2', color: '#b91c1c', border: 'none', borderRadius: '6px', padding: '4px 8px', fontSize: '12px', cursor: 'pointer' },
  editInput: { width: '100%', boxSizing: 'border-box', padding: '7px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px' },
  saveEditBtn: { backgroundColor: '#10b981', color: '#ffffff', border: 'none', borderRadius: '8px', padding: '7px 12px', fontSize: '13px', fontWeight: '700', cursor: 'pointer' },
  noteBox: { marginTop: '8px', backgroundColor: '#fefce8', color: '#854d0e', padding: '6px 10px', borderRadius: '8px', fontSize: '13px', border: '1px solid #fef08a' },
  flashcardBox: { minHeight: '270px', borderRadius: '20px', border: '2px solid #e2e8f0', padding: '24px', display: 'flex', flexDirection: 'column', alignItems: 'center', cursor: 'pointer', userSelect: 'none' },
  quizTopBar: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '10px' },
  modeSwitch: { display: 'flex', gap: '6px', flexWrap: 'wrap' },
  modeBtn: { padding: '6px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', backgroundColor: '#ffffff', color: '#475569', fontSize: '13px', cursor: 'pointer' },
  modeBtnActive: { padding: '6px 12px', borderRadius: '8px', border: '1px solid #0f172a', backgroundColor: '#0f172a', color: '#ffffff', fontSize: '13px', fontWeight: '600', cursor: 'pointer' },
  scoreBadge: { backgroundColor: '#fef3c7', color: '#92400e', padding: '6px 14px', borderRadius: '999px', fontSize: '14px' },
  progressHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '13px', marginBottom: '12px', borderBottom: '1px solid #f1f5f9', paddingBottom: '10px', flexWrap: 'wrap', gap: '8px' },
  progressPill: { backgroundColor: '#e0f2fe', color: '#0369a1', padding: '3px 10px', borderRadius: '999px', fontWeight: '700' },
  quizCard: { padding: '28px 24px', borderRadius: '16px', textAlign: 'center', boxShadow: '0 10px 25px rgba(15, 23, 42, 0.06)' },
  clozeSentenceBox: { margin: '16px auto', padding: '18px 20px', borderRadius: '12px', border: '1px solid #e2e8f0', fontSize: '19px', fontWeight: '600', lineHeight: '1.6', maxWidth: '580px' },
  optionsGrid: { display: 'grid', gridTemplateColumns: '1fr', gap: '12px', maxWidth: '540px', margin: '0 auto', textAlign: 'left' },
  optionBtn: { padding: '14px 18px', borderRadius: '12px', border: '2px solid #e2e8f0', cursor: 'pointer' },
  optionCorrect: { padding: '14px 18px', borderRadius: '12px', border: '2px solid #16a34a', backgroundColor: '#dcfce7', color: '#14532d' },
  optionWrong: { padding: '14px 18px', borderRadius: '12px', border: '2px solid #dc2626', backgroundColor: '#fee2e2', color: '#7f1d1d' },
  spellingInput: { width: '100%', boxSizing: 'border-box', padding: '12px 16px', fontSize: '18px', textAlign: 'center', borderRadius: '10px', border: '2px solid #cbd5e1', outline: 'none' },
  micBtn: { color: '#ffffff', border: 'none', borderRadius: '10px', padding: '10px 18px', fontSize: '15px', fontWeight: '700', cursor: 'pointer' },
  speechResultBox: { maxWidth: '460px', margin: '16px auto', padding: '16px', borderRadius: '12px', border: '1px solid #e2e8f0' },
  nextBtn: { backgroundColor: '#2563eb', color: '#ffffff', border: 'none', borderRadius: '10px', padding: '12px 28px', fontSize: '16px', fontWeight: '600', cursor: 'pointer' },
  retryWrongBtn: { backgroundColor: '#f59e0b', color: '#ffffff', border: 'none', borderRadius: '10px', padding: '12px 24px', fontSize: '16px', fontWeight: '600', cursor: 'pointer' },
  rpgArena: { padding: '24px', borderRadius: '18px', border: '1px solid #e2e8f0', textAlign: 'center', boxShadow: '0 10px 25px rgba(15, 23, 42, 0.06)' },
  bossBox: { paddingBottom: '16px' },
  hpTrack: { height: '14px', backgroundColor: '#fee2e2', borderRadius: '999px', overflow: 'hidden', border: '1px solid #fca5a5' },
  hpFill: { height: '100%', backgroundColor: '#dc2626', transition: 'width 0.3s ease' },
  playerStatusRow: { display: 'flex', justifyContent: 'space-around', alignItems: 'center', padding: '10px', backgroundColor: 'rgba(148, 163, 184, 0.12)', borderRadius: '10px', fontSize: '14px', fontWeight: '700', flexWrap: 'wrap', gap: '8px' },
  battleLogBox: { margin: '14px auto', padding: '10px 16px', backgroundColor: '#1e293b', color: '#f8fafc', borderRadius: '10px', fontSize: '14px', fontWeight: '600', maxWidth: '540px' },
  titleEarnedPill: { backgroundColor: '#fef08a', color: '#854d0e', padding: '5px 12px', borderRadius: '999px', fontSize: '13px', fontWeight: '700' },
};
