// 同济高数上 · 智能刷题学习台（离线+联网实时更新题库、模考、错题收藏、公式速查、AI答疑）
(function () {
  const progress = window.MathProgress;
  const audit = window.MathAudit;
  const STATE_KEY = 'tongji_math_pro_state_v2';
  const AI_KEY = 'tongji_math_pro_ai_v2';
  const ONLINE_BANK_KEY = 'tongji_math_pro_online_bank_v2';
  const THEME_KEY = 'tongji_math_pro_theme_v2';

  const state = {
    view: 'practice',
    category: 'all',
    difficulty: 'all',
    mode: 'choice',
    dynamicEnabled: true,
    liveAiStream: false,
    currentQ: null,
    answered: false,
    stats: { total: 0, correct: 0, streak: 0 },
    wrongBank: [],
    favBank: [],
    notes: {},
    noteTimes: {},
    reviews: {},
    weakMap: {},
    seenIds: [],
    onlineBank: {
      version: window.MathBank.BANK_VERSION,
      lastSync: '',
      sourceUrl: './remote_bank_sample.json',
      questions: []
    },
    recentIds: [],
    history: [],
    historyIndex: -1,
    reviewTab: 'wrong',
    // 模考状态
    exam: {
      questions: [],
      answers: [],
      index: 0,
      secondsLeft: 0
    }
  };

  const $ = id => document.getElementById(id);

  // ==================== 数据持久化 ====================
  function loadAll() {
    try {
      const saved = JSON.parse(localStorage.getItem(STATE_KEY) || '{}');
      if (saved.stats) state.stats = { total: 0, correct: 0, streak: 0, ...saved.stats };
      if (Array.isArray(saved.wrongBank)) state.wrongBank = saved.wrongBank.map(q => normalizeQuestionMath(q));
      if (Array.isArray(saved.favBank)) state.favBank = saved.favBank.map(q => normalizeQuestionMath(q));
      if (saved.notes) state.notes = saved.notes;
      state.noteTimes = saved.noteTimes || {};
      state.reviews = saved.reviews || {};
      if (Array.isArray(saved.seenIds)) state.seenIds = saved.seenIds;
      state.liveAiStream = saved.aiPracticeOptIn === true;
      if (saved.weakMap && typeof saved.weakMap === 'object') {
        const cleanWeak = {};
        Object.keys(saved.weakMap).forEach(k => {
          const v = saved.weakMap[k];
          if (v && typeof v === 'object' && v.category) cleanWeak[k] = v;
        });
        state.weakMap = cleanWeak;
      }
    } catch (_) {}

    try {
      const ob = JSON.parse(localStorage.getItem(ONLINE_BANK_KEY) || '{}');
      if (Array.isArray(ob.questions)) {
        ob.questions = ob.questions.map(q => normalizeQuestionMath(q));
        state.onlineBank = { ...state.onlineBank, ...ob };
      }
    } catch (_) {}

    const theme = localStorage.getItem(THEME_KEY) || 'light';
    applyTheme(theme);

    const ai = getAiConfig();
    $('aiBaseUrl').value = ai.baseUrl || 'https://generativelanguage.googleapis.com/v1beta';
    $('aiModel').value = ai.model || 'gemini-3.8-flash';
    $('aiApiKey').value = ai.apiKey || '';
    $('remoteBankUrl').value = state.onlineBank.sourceUrl || './remote_bank_sample.json';
    if ($('chkLiveAi')) $('chkLiveAi').checked = state.liveAiStream;
  }

  function saveState(opts) {
    try {
      localStorage.setItem(
        STATE_KEY,
        JSON.stringify({
          stats: state.stats,
          wrongBank: state.wrongBank,
          favBank: state.favBank,
          notes: state.notes,
          noteTimes: state.noteTimes,
          reviews: state.reviews,
          seenIds: state.seenIds,
          weakMap: state.weakMap,
          aiPracticeOptIn: state.liveAiStream
        })
      );
    } catch (error) {
      alert('当前浏览器无法保存进度，请先在设置中导出 JSON 备份，再检查本地存储空间。');
      throw error;
    }
    updateCounters();
    if (!(opts && opts.skipSync) && window.SuiteCloudSync) {
      window.SuiteCloudSync.notifyLocalChange();
    }
  }

  function saveOnlineBank(opts) {
    localStorage.setItem(ONLINE_BANK_KEY, JSON.stringify(state.onlineBank));
    updateCounters();
    if (!(opts && opts.skipSync) && window.SuiteCloudSync) {
      window.SuiteCloudSync.notifyLocalChange();
    }
  }

  function getAiConfig() {
    try {
      return JSON.parse(localStorage.getItem(AI_KEY) || '{}');
    } catch (_) {
      return {};
    }
  }

  function getAllStaticPool(includeAI = false) {
    const map = new Map();
    window.MathBank.STATIC_QUESTIONS.forEach(q => map.set(q.id, q));
    (state.onlineBank.questions || []).forEach(q => {
      if (!q?.id || map.has(q.id) || (!includeAI && audit.ungraded({ ...q, isOnline: true }))) return;
      map.set(q.id, { ...q, isOnline: true });
    });
    return Array.from(map.values());
  }

  function updateCounters() {
    const poolSize = getAllStaticPool(true).length;
    $('statTotal').textContent = state.stats.total;
    $('statRate').textContent =
      state.stats.total === 0 ? '--' : Math.round((state.stats.correct / state.stats.total) * 100) + '%';
    $('statStreak').textContent = state.stats.streak;
    $('statBankSize').textContent = `${poolSize} 题+随机`;
    $('wrongBadge').textContent = state.wrongBank.length;
    const mBadge = $('wrongBadgeMobile');
    if (mBadge) {
      mBadge.textContent = state.wrongBank.length;
      mBadge.classList.toggle('hidden', state.wrongBank.length === 0);
    }
    $('revWrongNum').textContent = state.wrongBank.length;
    $('revFavNum').textContent = state.favBank.length;

    $('syncVersion').textContent = state.onlineBank.version || window.MathBank.BANK_VERSION;
    $('syncTotal').textContent = `${poolSize} 题（其中联网新增 ${state.onlineBank.questions.length} 题）`;
    $('syncLastTime').textContent = state.onlineBank.lastSync || '尚未同步';
    $('bankMetaInfo').textContent = `题库 ${poolSize} 题 · 版本 ${state.onlineBank.version}`;
    updateWeakBanner();
    updateLiveStreamBadge();
  }

  // ==================== 防背答案：选项乱序 + 已做去重 + 后台实时 AI 新题流 ====================
  function markQuestionSeen(q) {
    if (!q || !q.id || String(q.id).startsWith('dyn-')) return;
    if (!state.seenIds.includes(q.id)) {
      state.seenIds.push(q.id);
    }
  }

  // 每次加载选择题时随机打乱 A/B/C/D 选项顺序（同步重映射 correctIndex），彻底杜绝死记硬背选项字母
  function shuffleQuestionOptions(q) {
    if (!q || typeof q !== 'object') return q;
    const copy = normalizeQuestionMath({ ...q });
    if (!Array.isArray(copy.options) || copy.options.length < 2) return copy;
    const tagged = copy.options.map((text, i) => ({
      text,
      ok: i === Number(copy.correctIndex)
    }));
    if (!progress.valid(copy)) {
      // 旧存档中的无效选择题仍能查看解析，改用自评避免错误判分。
      copy.isLong = true;
      delete copy.options;
      return copy;
    }
    for (let i = tagged.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [tagged[i], tagged[j]] = [tagged[j], tagged[i]];
    }
    copy.options = tagged.map(t => t.text);
    copy.correctIndex = tagged.findIndex(t => t.ok);
    return copy;
  }

  // 各单元细分命题角度池（让后台实时 AI 轮换全新题型与陷阱，绝不反复出同一种套路题）
  const LIVE_TOPIC_POOL = {
    limit: [
      '泰勒展开求高阶 0/0 极限（含差式抵消如 tan x - sin x、e^x - 1 - x、ln(1+x) - x）',
      '变上限积分结合洛必达法则与等价无穷小求极限',
      '1^∞ 型幂指函数极限 u(x)^{v(x)}',
      '根式差有理化 ∞ - ∞ 型或分式通分极限',
      '已知极限值反求分子或分母中的未知常数 a, b',
      '分段函数或含绝对值/取整函数的左右极限与间断点类型判别',
      '夹逼准则或定积分定义求 n 项和数列极限'
    ],
    derivative: [
      '有理分式或含根式/指数曲线的水平、铅直与斜渐近线总条数（含分子分母约分陷阱）',
      '隐函数方程在指定点处的一阶导数或切线方程',
      '参数方程确定函数的一阶导数与二阶导数 d^2y/dx^2',
      '对数求导法求幂指函数 y = u(x)^{v(x)} 或连乘根式导数',
      '莱布尼茨公式或泰勒系数法求高阶导数 f^{(n)}(0)',
      '罗尔定理、拉格朗日中值定理条件判别或求中值 ξ',
      '函数单调区间、极值点判别或三次/指数复合曲线的凹凸区间与拐点坐标'
    ],
    indefinite: [
      '第一类换元凑微分（含 ln x、arctan x、arcsin x、e^{ax}、三角复合）',
      '分部积分法（x^n ln x、x arctan x、x e^{ax} 或 e^x sin x 循环积分）',
      '有理真分式部分分式裂项积分',
      '根式代换（如含 √x 或 √(e^x - 1)）化有理函数积分',
      '三角函数降幂与奇偶次幂凑微分（sin^3 x cos^2 x、tan^3 x、sec^4 x 等）'
    ],
    definite: [
      '上下限均含 x 的双变限积分复合求导 F\'(x)',
      '对称区间 [-a, a] 奇偶性消项结合半圆几何意义求定积分',
      '区间再现换元 x = π/2 - t 或华里士点火公式综合定积分',
      '定积分分部积分（含 ln x、arctan x 或 x sin x）',
      '无穷区间反常积分或瑕积分收敛性及求值',
      '两条曲线围成平面图形面积或绕 x 轴/绕 y 轴（柱壳法）旋转体体积'
    ],
    ode: [
      '可分离变量微分方程初值问题',
      '齐次微分方程 y\' = φ(y/x) 令 u = y/x 求解',
      '一阶线性非齐次微分方程 y\' + P(x)y = Q(x) 积分因子法初值问题',
      '可降阶二阶微分方程（y\'\' = f(x, y\') 不显含 y 型）',
      '二阶常系数齐次线性方程（相异实根、二重根或共轭复根）初值问题',
      '二阶常系数非齐次线性微分方程特解求解或待定系数形式（含共振重数 k=1,2）'
    ],
    proof: [
      '构造乘积或指数辅助函数 g(x)=e^{kx}f(x) 或 x^n f(x) 用罗尔定理证导数等式',
      '积分中值定理结合罗尔定理或拉格朗日中值定理的双中值证明题',
      '利用单调性或二阶导凹凸性证明经典超越不等式',
      '带拉格朗日余项的二阶泰勒公式在端点展开证明二阶导不等式',
      '变上限积分辅助函数证明定积分不等式或存在零点'
    ],
    application: [
      '平面曲线切线与坐标轴围成图形的面积及绕轴旋转体体积最值问题',
      '容器中液体抽出桶口变力做功微元法应用大题',
      '牛顿冷却定律、药物静脉输液代谢稳态或 RC 电路一阶线性微分方程建模',
      '高空跳伞空气阻力终端速度或火箭运动物理建模大题',
      '游戏开发有效生命值/技能冷却收益曲线或 AI 梯度下降学习率收敛建模'
    ]
  };

  let livePrefetchInFlight = false;
  let livePrefetchLastAt = 0;
  let livePrefetchCooldownUntil = 0;

  function getUnseenAiQuestions(cat = state.category, diff = state.difficulty) {
    const seen = new Set(state.seenIds || []);
    return (state.onlineBank.questions || []).filter(q => {
      if (!q || !audit.ungraded(q) || audit.conflict(q) || seen.has(q.id) || state.recentIds.includes(q.id)) return false;
      if (state.currentQ && q.id === state.currentQ.id) return false;
      if (cat !== 'all' && q.category !== cat) return false;
      if (diff !== 'all' && q.difficulty !== diff) return false;
      return true;
    });
  }

  function updateLiveStreamBadge() {
    const el = $('liveStreamStatus');
    if (!el) return;
    if ($('chkLiveAi')) $('chkLiveAi').checked = state.liveAiStream;
    const cfg = getAiConfig();
    const hasKey = Boolean(cfg.apiKey && cfg.apiKey.trim());
    el.classList.toggle('fetching', livePrefetchInFlight);

    if (livePrefetchInFlight) {
      el.textContent = '⚡ 后台正在实时接入新题...';
      return;
    }
    const unseenAi = getUnseenAiQuestions().length;
    if (state.liveAiStream && hasKey && navigator.onLine) {
      el.textContent = unseenAi > 0 ? `⚡ 实时新题已就绪 ${unseenAi} 题` : '⚡ 实时新题待命（点此补题）';
    } else if (state.liveAiStream && !hasKey) {
      el.textContent = '未刷优先 · 填Key可自动产新题';
    } else {
      el.textContent = '未刷优先 · 选项自动乱序';
    }
  }

  // 后台无感预取实时 AI 新题（做当前题时静默补货到题库，点下一题零等待秒出全新题！）
  async function maybePrefetchLiveAiQuestions(forceManual = false) {
    if (!state.liveAiStream && !forceManual) return;
    if (!navigator.onLine || livePrefetchInFlight) return;
    const cfg = getAiConfig();
    const hasKey = Boolean(cfg.apiKey && cfg.apiKey.trim());
    if (!hasKey) {
      if (forceManual) {
        switchView('sync');
        alert('在「联网与题库」填入你的 Gemini API Key 后，开启「⚡ 实时接入新题」即可在你做题时后台源源不断自动生成全新题目！');
      }
      updateLiveStreamBadge();
      return;
    }
    const now = Date.now();
    if (!forceManual) {
      if (now < livePrefetchCooldownUntil) return;
      if (now - livePrefetchLastAt < 6500) return;
      if (getUnseenAiQuestions().length >= 3) {
        updateLiveStreamBadge();
        return;
      }
    }

    const reqCat = state.category;
    const reqDiff = state.difficulty;
    const isLongCat = reqCat === 'proof' || reqCat === 'application';
    const validCalcCats = ['limit', 'derivative', 'indefinite', 'definite', 'ode'];
    const pickRandom = arr => arr[Math.floor(Math.random() * arr.length)];

    livePrefetchInFlight = true;
    updateLiveStreamBadge();

    try {
      const recentPrompts = getAllStaticPool()
        .slice(0, 8)
        .map(q => String(q.prompt || '').replace(/<[^>]+>/g, '').slice(0, 48))
        .filter(Boolean);

      if (isLongCat) {
        const catName = window.MathBank.CATEGORIES[reqCat].name;
        const seedTopic = pickRandom(LIVE_TOPIC_POOL[reqCat]);
        const targetDiff = reqDiff === 'all' ? '提高' : reqDiff;
        const sys = [
          '你是严谨的同济大学《高等数学》（上册）期末与考研命题组长。',
          '【任务】按指定考点方向，全新原创命制 1 道高质量主观大题（禁止照搬教材烂大街原题，更换全新函数结构、系数或现实建模背景）。',
          '【绝对规则1】必须先在 derivation 中完整严谨推导并核验无误，再写 steps 和 answerLatex（不含 $）。严禁出现“哎呀、算错了、不对”等自言自语！',
          '【绝对规则2】steps 必须包含 3~4 步零跳步采分点（以【采分点1 · ...】【采分点2 · ...】开头），不用 # 或 **；所有 LaTeX 反斜杠双写。',
          '【绝对规则3】prompt、steps、hint、pitfall 中的每一个数学式子、极限、积分、变量与等式都必须用成对的 $...$ 包裹，严禁裸写未加 $ 的 LaTeX 代码！',
          '只输出合法 JSON：{"subType":"具体考点","difficulty":"' + targetDiff + '","prompt":"【大题】完整题干（公式用$包裹）","derivation":"内部严谨演算","steps":["【采分点1 · ...】（公式用$包裹）","【采分点2 · ...】...","【采分点3 · ...】..."],"answerLatex":"核心结论纯LaTeX不含$","hint":"一句切入点（公式用$包裹）","pitfall":"一句易错点（公式用$包裹）"}'
        ].join('\n');
        const raw = await callAI([
          { role: 'system', content: sys },
          {
            role: 'user',
            content: `所属模块：${catName}\n本次指定创新考点：${seedTopic}\n要求难度：${targetDiff}\n近期已出过需避开的题干：\n- ${recentPrompts.slice(0, 5).join('\n- ')}\n\n请命制 1 道全新的高质量大题！`
          }
        ], 0.35);
        const parsed = safeParseMathJSON(raw, false);
        const cleanQ = sanitizeAiQuestion(parsed, reqCat, true);
        state.onlineBank.questions.unshift(cleanQ);
        state.onlineBank.lastSync = new Date().toLocaleString('zh-CN');
        saveOnlineBank();
      } else {
        const cat1 = reqCat === 'all' ? pickRandom(validCalcCats) : reqCat;
        let cat2 = reqCat === 'all' ? pickRandom(validCalcCats) : reqCat;
        if (reqCat === 'all' && cat2 === cat1) cat2 = validCalcCats[(validCalcCats.indexOf(cat1) + 2) % validCalcCats.length];
        const topic1 = pickRandom(LIVE_TOPIC_POOL[cat1]);
        let topic2 = pickRandom(LIVE_TOPIC_POOL[cat2]);
        if (topic2 === topic1) topic2 = LIVE_TOPIC_POOL[cat2][(LIVE_TOPIC_POOL[cat2].indexOf(topic1) + 1) % LIVE_TOPIC_POOL[cat2].length];
        const diff1 = reqDiff === 'all' ? '基础' : reqDiff;
        const diff2 = reqDiff === 'all' ? '提高' : reqDiff;

        const sys = [
          '你是严谨的同济大学《高等数学》（上册）期末与考研命题组长。请严格输出长度为 2 的合法 JSON 数组。',
          '【任务】严格按用户指定的 2 个细分考点，原创命制 2 道全新的 4 选项单选题（必须使用新颖的数字/函数组合，避开已被刷烂的老题，让人无法靠背答案做题！）。',
          '【绝对规则1 · 先算后出选项】每道题必须先写 prompt 和 derivation（完整演算并求导或代回验算 100% 精确），最后才写 steps、answerLatex（不含$）和 options！严禁出现“哎呀、算错了、不对”等草稿话！',
          '【绝对规则2 · 零跳步解析】steps 必须包含 3~4 步同济风格零跳步推导（以【第一步 · ...】【第二步 · ...】【第三步 · ...】开头），不用 # 或 **；所有 LaTeX 反斜杠双写。',
          '【绝对规则3 · 所有公式必须加 $】prompt、steps、hint、pitfall 中的所有数学公式、极限、分式、上下标、变量与等式必须全部用成对的 $...$ 包裹，严禁裸写未加 $ 的 LaTeX 代码！',
          '每项字段顺序：{"category":"limit/derivative/indefinite/definite/ode","subType":"具体考点","difficulty":"基础或提高","prompt":"题干（公式用$包裹）","derivation":"内部完整计算与验算","steps":["【第一步 · ...】（公式用$包裹）","【第二步 · ...】...","【第三步 · ...】..."],"answerLatex":"纯LaTeX不含$","options":["$精确答案$","$高迷惑干扰1$","$干扰2$","$干扰3$"],"correctIndex":0,"hint":"一句提示（公式用$包裹）","pitfall":"一句易错点（公式用$包裹）"}'
        ].join('\n');

        const raw = await callAI([
          { role: 'system', content: sys },
          {
            role: 'user',
            content:
              `第 1 题要求：category="${cat1}"，难度="${diff1}"，命题考点="${topic1}"\n` +
              `第 2 题要求：category="${cat2}"，难度="${diff2}"，命题考点="${topic2}"\n` +
              `请避开以下近期已做题干（不要出函数结构雷同的题）：\n- ${recentPrompts.slice(0, 6).join('\n- ')}`
          }
        ], 0.3);

        const arr = safeParseMathJSON(raw, true);
        if (Array.isArray(arr)) {
          let added = 0;
          arr.forEach((item, idx) => {
            try {
              const cleanQ = sanitizeAiQuestion(item, idx === 0 ? cat1 : cat2, false);
              state.onlineBank.questions.unshift(cleanQ);
              added++;
            } catch (_) {}
          });
          if (added > 0) {
            state.onlineBank.lastSync = new Date().toLocaleString('zh-CN');
            saveOnlineBank();
          }
        }
      }
      livePrefetchLastAt = Date.now();
    } catch (e) {
      // 后台静默失败时自动冷却 45 秒，绝不弹窗打断用户做题（仅在手动点击状态徽章时提示）
      livePrefetchCooldownUntil = Date.now() + 45000;
      if (forceManual) {
        alert('实时补新题暂未成功：' + e.message);
      }
    } finally {
      livePrefetchInFlight = false;
      updateLiveStreamBadge();
    }
  }

  // ==================== 智能薄弱点追踪与富文本数学渲染 ====================
  function recordTopicResult(q, isCorrect, exam = false) {
    const practiceLog = !exam && globalThis.Study;
    if (practiceLog && q) practiceLog.record(q, isCorrect);
    const guessed = practiceLog && ['纯猜','提示','犹豫'].includes(practiceLog.confidence);
    if (!q || !q.category) return;
    const sub = String(q.subType || '基础题型').replace(/（随机.*?）|（联网新题）/g, '').trim() || '核心题型';
    const key = `${q.category}||${sub}`;
    const cur = state.weakMap[key] || { category: q.category, subType: sub, total: 0, wrong: 0, lastAt: 0 };
    const now = Date.now();
    state.weakMap[key] = progress.record(cur, window.SuiteCloudSync?.getDeviceId?.() || 'offline', isCorrect, now);
    if (guessed && isCorrect) addWrong(q);
    if (!isCorrect || state.wrongBank.some(item => item.id === q.id)) {
      state.reviews[q.id] = progress.schedule(state.reviews[q.id], isCorrect && !guessed, now);
    }
  }

  function getTopWeakTopics(limit = 3) {
    const scoreMap = new Map();
    Object.values(state.weakMap || {}).forEach(item => {
      if (item.wrong > 0) {
        const key = `${item.category}||${item.subType}`;
        scoreMap.set(key, { ...item, score: item.wrong * 3 + (item.wrong / Math.max(1, item.total)) * 2 });
      }
    });
    // 同时把错题本里已有的错题纳入薄弱点统计（确保升级后立刻生效）
    (state.wrongBank || []).forEach(q => {
      const sub = String(q.subType || '核心题型').replace(/（随机.*?）|（联网新题）/g, '').trim() || '核心题型';
      const key = `${q.category}||${sub}`;
      const existing = scoreMap.get(key) || { category: q.category, subType: sub, total: 1, wrong: 0, score: 0 };
      existing.wrong = Math.max(existing.wrong, 1);
      existing.score += 2.5;
      scoreMap.set(key, existing);
    });
    return Array.from(scoreMap.values())
      .sort((a, b) => b.score - a.score)
      .slice(0, limit);
  }

  function updateWeakBanner() {
    const textEl = $('weakSummaryText');
    if (!textEl) return;
    const tops = getTopWeakTopics(3);
    if (tops.length === 0) {
      textEl.textContent = '做题或把不会的题加入错题本后，这里会自动识别薄弱考点，支持一键定向出巩固题。';
      return;
    }
    const labels = tops.map(t => {
      const catName = window.MathBank.CATEGORIES[t.category]?.short || '高数';
      return `【${catName}】${t.subType}`;
    });
    textEl.textContent = `当前重点薄弱：${labels.join('、')}`;
  }

  function practiceWeakTopic() {
    const tops = getTopWeakTopics(3);
    if (tops.length === 0) {
      alert('你还没有错题记录，先刷几道题或把不会的题点「+ 错题本」再来攻克吧！');
      return;
    }
    const target = tops[0];
    const pool = getAllStaticPool();
    const curId = state.currentQ?.id;
    // 优先匹配相同细分考点、且不是当前刚做过的题
    let candidates = pool.filter(
      q => q.id !== curId && q.category === target.category && String(q.subType || '').includes(target.subType.slice(0, 4))
    );
    if (candidates.length === 0) {
      candidates = pool.filter(q => q.id !== curId && q.category === target.category);
    }
    switchView('practice');
    if (candidates.length > 0) {
      const fresh = candidates.filter(q => !state.recentIds.includes(q.id));
      const pickList = fresh.length ? fresh : candidates;
      loadQuestion(pickList[Math.floor(Math.random() * pickList.length)]);
    } else {
      loadQuestion(window.MathBank.generateDynamicQuestion(target.category));
    }
  }

  // 修复单反斜杠 LaTeX 在旧 JSON 解析中被吞成控制符（\f \b \t \r）的情况
  function repairLatexEscapes(str) {
    return String(str == null ? '' : str)
      .replace(/\x0c(rac|orall|lat|rown)/g, '\\f$1')
      .replace(/\x08(eta|egin|inom|ar|ig|igl|igr)/g, '\\b$1')
      .replace(/\t(o\b|an\b|anh\b|heta\b|au\b|imes\b|ext\b|extbf\b|riangle\b|ilde\b|op\b)/g, '\\t$1')
      .replace(/\r(ight\b|ightarrow\b|ho\b|angle\b|floor\b|ceil\b)/g, '\\r$1');
  }

  // 自动识别并修复未加 $...$ 包裹的裸露 LaTeX 公式（例如中文解析里直接出现 \lim、\frac、\to、x^2 - 4x = 0 等）
  function normalizeMathText(raw) {
    if (raw == null) return '';
    let s = audit.unwrap(repairLatexEscapes(raw));
    if (!s) return s;

    // 统一将 \[...\] 与 \(...\) 转为 $$...$$ 与 $...$
    s = s
      .replace(/\\\[([\s\S]*?)\\\]/g, (_, m) => '$$' + m + '$$')
      .replace(/\\\(([\s\S]*?)\\\)/g, (_, m) => '$' + m + '$');

    // 拆分已有的 $$...$$、$...$ 及 HTML 标签，绝不破坏已正确包裹的公式
    const tokenRe = /(\$\$[\s\S]*?\$\$|\$[^$\n]+?\$|<\/?[a-zA-Z][^>]*>)/g;
    const parts = s.split(tokenRe);

    const isLikelyMathSpan = cand => {
      const t = cand.trim();
      if (!t || /https?:\/\//i.test(t)) return false;
      if (/\\[a-zA-Z]+/.test(t)) return true;
      if (/\^/.test(t) || /[a-zA-Z0-9)]\s*_\s*(\{[^{}]+\}|[a-zA-Z0-9])/.test(t)) return true;
      if (/[=<>≤≥≠]/.test(t) && /[a-zA-Z0-9]/.test(t)) return true;
      if (
        /\b[fFgGhHyY]\s*'+/.test(t) ||
        /\b[fFgGhH]\s*\([a-zA-Z0-9+\-*/^_,\s]+\)/.test(t) ||
        /\bd[xyuvt]\s*\/\s*d[xyuvt]\b/.test(t)
      ) {
        return true;
      }
      return false;
    };

    const isValidStandaloneTex = str => {
      if (/[\^_]\s*$/.test(str)) return false;
      let depth = 0;
      for (let i = 0; i < str.length; i++) {
        if (str[i] === '\\') {
          i++;
          continue;
        }
        if (str[i] === '{') depth++;
        else if (str[i] === '}') {
          depth--;
          if (depth < 0) return false;
        }
      }
      if (depth !== 0) return false;
      const lefts = (str.match(/\\left\b/g) || []).length;
      const rights = (str.match(/\\right\b/g) || []).length;
      return lefts === rights;
    };

    const countChar = (str, ch) => {
      let c = 0;
      for (let i = 0; i < str.length; i++) if (str[i] === ch) c++;
      return c;
    };

    const candRe = /(?:\\text\{[^{}]*\}|\\[a-zA-Z]+|\\[,;!%{}| ]|[a-zA-Z0-9^_+\-*/=<>|!'(),.\[\]{}:;\s])+/g;

    for (let idx = 0; idx < parts.length; idx++) {
      const seg = parts[idx];
      if (!seg || seg.startsWith('$') || seg.startsWith('<')) continue;
      if (!/[\\^_=<>']|\b[fFgGhHyY]\s*\(/.test(seg)) continue;

      parts[idx] = seg.replace(candRe, match => {
        let start = 0;
        let end = match.length;
        while (start < end && /[\s,.;:?!]/.test(match[start])) start++;
        while (end > start && /[\s,.;:?!]/.test(match[end - 1]) && (end < 2 || match[end - 2] !== '\\')) end--;
        if (start >= end) return match;

        let core = match.slice(start, end);
        let numPrefix = '';
        const leadNum = core.match(/^(\(\d+\)\s*|\d+\.\s+)/);
        if (leadNum) {
          numPrefix = leadNum[1];
          core = core.slice(numPrefix.length);
        }

        let trailSuffix = '';
        while (
          core.endsWith(')') &&
          countChar(core, '(') + countChar(core, '[') < countChar(core, ')') + countChar(core, ']')
        ) {
          trailSuffix = ')' + trailSuffix;
          core = core.slice(0, -1);
        }
        let extraLead = '';
        while (
          core.startsWith('(') &&
          countChar(core, '(') + countChar(core, '[') > countChar(core, ')') + countChar(core, ']')
        ) {
          extraLead += '(';
          core = core.slice(1);
        }

        const coreTrim = core.trim();
        if (!coreTrim || !isLikelyMathSpan(coreTrim) || !isValidStandaloneTex(coreTrim)) {
          return match;
        }
        const firstPos = core.indexOf(coreTrim);
        const leadWs = core.slice(0, firstPos);
        const tailWs = core.slice(firstPos + coreTrim.length);
        // 顺带将多余双层下标花括号 \lim_{{x \to 0}} 精简为标准单层
        const cleanCore = coreTrim.replace(/_\{\{([^{}]+)\}\}/g, '_{$1}').replace(/\^\{\{([^{}]+)\}\}/g, '^{$1}');
        return (
          match.slice(0, start) +
          numPrefix +
          extraLead +
          leadWs +
          '$' +
          cleanCore +
          '$' +
          tailWs +
          trailSuffix +
          match.slice(end)
        );
      });
    }

    return parts.join('');
  }

  function normalizeQuestionMath(q) {
    if (!q || typeof q !== 'object') return q;
    audit.repair(q);
    if (q.prompt) q.prompt = normalizeMathText(q.prompt);
    if (Array.isArray(q.steps)) q.steps = q.steps.map(s => normalizeMathText(s));
    if (q.hint) q.hint = normalizeMathText(q.hint);
    if (q.pitfall) q.pitfall = normalizeMathText(q.pitfall);
    if (Array.isArray(q.options)) q.options = q.options.map(o => normalizeMathText(o));
    if (q.answerLatex) q.answerLatex = cleanAnswerLatex(q.answerLatex);
    return q;
  }

  function formatPromptHtml(text) {
    return normalizeMathText(text)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/&lt;br\s*\/?&gt;/gi, '<br/>')
      .replace(/&lt;(\/?strong)&gt;/gi, '<$1>')
      .replace(/\n/g, '<br/>');
  }

  // 安全渲染 AI 返回的 Markdown + LaTeX（彻底消除界面里难看的 ###、**、*、--- 原始符号与裸露公式源码）
  function renderRichTextWithMath(container, rawText) {
    const mathTokens = [];
    let safe = normalizeMathText(rawText || '');
    // 1. 先保护所有 $$...$$ 和 $...$ 数学公式，避免公式内的 * 或 _ 被当作 Markdown 处理
    safe = safe.replace(/\$\$[\s\S]*?\$\$/g, m => {
      mathTokens.push(m);
      return `@@MATH_${mathTokens.length - 1}@@`;
    });
    safe = safe.replace(/\$[^$\n]+?\$/g, m => {
      mathTokens.push(m);
      return `@@MATH_${mathTokens.length - 1}@@`;
    });

    // 2. HTML 转义防注入
    safe = safe
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

    // 3. 逐行转换为干净的 HTML 结构
    const lines = safe.split(/\r?\n/);
    const out = [];
    let inUl = false;
    let inOl = false;
    const closeLists = () => {
      if (inUl) { out.push('</ul>'); inUl = false; }
      if (inOl) { out.push('</ol>'); inOl = false; }
    };
    const inlineFormat = s =>
      s
        .replace(/\*\*([^*]+?)\*\*/g, '<strong>$1</strong>')
        .replace(/`([^`]+?)`/g, '<code>$1</code>')
        .replace(/(^|\s)\*([^*\s][^*]*?)\*(?=\s|[，。！？；：,.!?]|$)/g, '$1<em>$2</em>')
        .replace(/\*\*/g, '');

    for (let rawLine of lines) {
      const line = rawLine.trim();
      if (!line) {
        closeLists();
        continue;
      }
      if (/^-{3,}$|^\*{3,}$|^_{3,}$/.test(line)) {
        closeLists();
        out.push('<hr/>');
        continue;
      }
      const hMatch = line.match(/^#{1,6}\s*(.+)$/);
      if (hMatch) {
        closeLists();
        out.push(`<h4>${inlineFormat(hMatch[1].replace(/#+$/, '').trim())}</h4>`);
        continue;
      }
      const ulMatch = line.match(/^[\*\-\•]\s+(.+)$/);
      if (ulMatch) {
        if (inOl) { out.push('</ol>'); inOl = false; }
        if (!inUl) { out.push('<ul>'); inUl = true; }
        out.push(`<li>${inlineFormat(ulMatch[1])}</li>`);
        continue;
      }
      const olMatch = line.match(/^\d+[\.\、]\s+(.+)$/);
      if (olMatch) {
        if (inUl) { out.push('</ul>'); inUl = false; }
        if (!inOl) { out.push('<ol>'); inOl = true; }
        out.push(`<li>${inlineFormat(olMatch[1])}</li>`);
        continue;
      }
      closeLists();
      out.push(`<p>${inlineFormat(line)}</p>`);
    }
    closeLists();

    let html = out.join('');
    // 4. 还原所有数学公式并调用 KaTeX 渲染
    html = html.replace(/@@MATH_(\d+)@@/g, (_, idx) => mathTokens[Number(idx)] || '');
    container.innerHTML = html;
    renderMath(container);
  }

  function updateNetBadge() {
    const online = navigator.onLine;
    const el = $('netStatus');
    el.textContent = online ? '● 在线' : '● 离线可用';
    el.classList.toggle('offline', !online);
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem(THEME_KEY, theme);
    $('btnThemeToggle').textContent = theme === 'dark' ? '浅色' : '深色';
  }

  // ==================== 公式渲染 ====================
  const typeset = window.renderMathInElement;
  function renderMath(target) {
    try {
      typeset(target, {
        delimiters: [
          { left: '$$', right: '$$', display: true },
          { left: '\\[', right: '\\]', display: true },
          { left: '$', right: '$', display: false },
          { left: '\\(', right: '\\)', display: false }
        ],
        throwOnError: false,
        maxSize: 15, maxExpand: 500, trust: false
      });
      for (const el of target.querySelectorAll('.katex-error')) {
        el.textContent='此公式无法解析，请换题';
        el.classList.add('formula-warning');
      }
    } catch (error) {
      showMathFailure(error);
    }
  }

  // ==================== 一级视图切换（零套娃） ====================
  function switchView(viewName) {
    state.view = viewName;
    document.querySelectorAll('.main-tab').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.view === viewName);
    });
    document.querySelectorAll('.m-tab').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.view === viewName);
    });
    document.querySelectorAll('.view-panel').forEach(sec => {
      sec.classList.toggle('active', sec.id === `view-${viewName}`);
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (viewName === 'review') renderReviewList();
    if (viewName === 'formulas') renderFormulas();
  }

  // ==================== 刷题引擎 ====================
  function pickNextQuestion() {
    const isLongCat = state.category === 'proof' || state.category === 'application';
    const seen = new Set(state.seenIds || []);

    // 1. 若开启了「⚡ 实时接入新题」且缓冲池中已有未刷过的 AI 全新题，优先穿插奉上（零等待）
    if (state.liveAiStream) {
      const unseenAi = getUnseenAiQuestions();
      if (unseenAi.length > 0 && Math.random() < 0.65) {
        const chosenAi = unseenAi[Math.floor(Math.random() * unseenAi.length)];
        state.recentIds.push(chosenAi.id);
        if (state.recentIds.length > 120) state.recentIds.shift();
        return chosenAi;
      }
    }

    // 2. 筛选当前单元与难度下的本地+联网题池，并优先挑出【从未做过】的新题
    let pool = getAllStaticPool();
    if (state.category !== 'all') pool = pool.filter(q => q.category === state.category);
    if (state.difficulty !== 'all') pool = pool.filter(q => q.difficulty === state.difficulty);

    const unseenStatic = pool.filter(q => !seen.has(q.id) && !state.recentIds.includes(q.id));

    // 3. 动态随机参数新题引擎（现已同时支持「基础」与「提高」难度！静态未刷题越少，动态新题比例越高）
    if (!isLongCat && state.dynamicEnabled) {
      const dynProb = unseenStatic.length === 0 ? 0.82 : unseenStatic.length < 10 ? 0.55 : 0.38;
      if (Math.random() < dynProb) {
        return window.MathBank.generateDynamicQuestion(state.category, state.difficulty);
      }
    }

    if (pool.length === 0) {
      if (isLongCat) {
        pool = getAllStaticPool().filter(q => q.category === state.category);
      } else {
        return window.MathBank.generateDynamicQuestion(state.category, state.difficulty);
      }
    }

    // 4. 严格遵循：未做过的新题 > 非近期题 > 全池兜底
    let candidates = unseenStatic;
    if (candidates.length === 0) {
      const notRecent = pool.filter(q => !state.recentIds.includes(q.id));
      candidates = notRecent.length ? notRecent : pool;
    }
    const chosen = candidates[Math.floor(Math.random() * candidates.length)];

    state.recentIds.push(chosen.id);
    if (state.recentIds.length > Math.max(5, Math.min(180, Math.floor(pool.length * 0.75)))) {
      state.recentIds.shift();
    }
    return chosen;
  }

  function updatePrevButton() {
    const btn = $('btnPrev');
    if (btn) btn.disabled = state.historyIndex <= 0;
  }

  const gradedAttempts = new WeakMap();
  function loadQuestion(q, opts = {}) {
    const recordHistory = opts.recordHistory !== false;
    const rawNext = q || pickNextQuestion();
    // 新抽到的题目每次自动打乱 A/B/C/D 选项顺序（按「← 上一题」回看历史时保持刚才看到的选项顺序不变）
    const nextQ = recordHistory ? shuffleQuestionOptions(rawNext) : rawNext;
    if (recordHistory) {
      if (state.historyIndex < state.history.length - 1) {
        state.history = state.history.slice(0, state.historyIndex + 1);
      }
      const last = state.history[state.history.length - 1];
      if (!last || last.id !== nextQ.id) {
        state.history.push(nextQ);
        if (state.history.length > 50) state.history.shift();
      }
      state.historyIndex = state.history.length - 1;
    }

    state.currentQ = nextQ;
    globalThis.Study?.start(nextQ, 'qPrompt');
    state.answered = false;

    const cur = state.currentQ;
    const catInfo = window.MathBank.CATEGORIES[cur.category] || { short: '高数上' };
    const isLong = Boolean(cur.isLong || !Array.isArray(cur.options) || cur.options.length === 0);
    $('qCatTag').textContent = catInfo.short;
    $('qSubTag').textContent = cur.subType || '核心考点';
    $('qDiffTag').textContent = cur.difficulty || '基础';
    $('qLongTag').classList.toggle('hidden', !isLong);
    $('qDynTag').classList.toggle('hidden', !cur.isDynamic);
    if ($('qVariantTag')) $('qVariantTag').classList.toggle('hidden', !cur.isVariant);
    $('qOnlineTag').classList.toggle('hidden', !(cur.isOnline || cur.isAiGenerated));

    const reference = audit.ungraded(cur);
    $('qOnlineTag').textContent = reference ? 'AI 练习 · 未核验 · 不计分' : cur.correction ? '已勘误' : '联网新题';
    $('solutionBox').querySelector('.std-answer .sec-label').textContent = reference ? 'AI 参考答案（未核验）' : '标准答案';
    $('btnRevealAnswer').textContent = reference ? '查看参考解答（不计分）' : '核对标准解答与采分点';
    $('qPrompt').innerHTML = formatPromptHtml(cur.prompt);
    $('hintContent').textContent = normalizeMathText(cur.hint || '先判断所属题型，再套用公式。');
    $('hintBox').classList.add('hidden');
    $('solutionBox').classList.add('hidden');
    for (const el of $('solutionBox').children) if (el.id!=='selfJudge') el.classList.remove('hidden');
    $('selfJudge').classList.add('hidden');
    $('aiReplyBox').classList.add('hidden');
    $('aiReplyBox').textContent = '';
    $('aiAskInput').value = '';
    $('selfInput').value = '';
    $('noteInput').value = state.notes[cur.id] || '';

    updateFavButton();
    updateWrongButton();
    updatePrevButton();
    renderAnswerInputArea();
    renderMath($('questionCard'));
    if ($('qPrompt').querySelector('.katex-error') || $('optionsArea').querySelector('.katex-error') && state.mode === 'choice' && !isLong) {
      state.answered = true;
      $('optionsArea').classList.add('hidden');
      $('selfArea').classList.add('hidden');
      $('qPrompt').textContent = '这道题的公式无法解析，已暂停判分。请点下一题。';
    } else if (gradedAttempts.has(cur)) {
      state.answered = true;
      $('optionsArea').classList.add('hidden');
      $('selfArea').classList.add('hidden');
      showSolution('neutral',gradedAttempts.get(cur) ? '已作答正确 · 回看不重复计分' : '已作答有误 · 回看不重复计分');
    }
    updateLiveStreamBadge();
    // 用户在看题/做题的同时，后台静默补充实时 AI 新题，保证点「下一题」永远有新鲜未见过的题！
    setTimeout(() => maybePrefetchLiveAiQuestions(false), 180);
  }

  function goPrevQuestion() {
    if (state.historyIndex <= 0) return;
    state.historyIndex -= 1;
    loadQuestion(state.history[state.historyIndex], { recordHistory: false });
  }

  function goNextQuestion() {
    if (state.historyIndex < state.history.length - 1) {
      state.historyIndex += 1;
      loadQuestion(state.history[state.historyIndex], { recordHistory: false });
    } else {
      loadQuestion();
    }
  }

  function updateFavButton() {
    const isFav = state.favBank.some(item => item.id === state.currentQ?.id);
    const btn = $('btnFav');
    btn.textContent = isFav ? '★ 已收藏' : '☆ 收藏';
    btn.classList.toggle('faved', isFav);
  }

  function updateWrongButton() {
    const btn = $('btnToggleWrong');
    if (!btn) return;
    const inWrong = state.wrongBank.some(item => item.id === state.currentQ?.id);
    btn.textContent = inWrong ? '✓ 已在错题本' : '+ 错题本';
    btn.classList.toggle('in-wrong', inWrong);
  }

  function renderAnswerInputArea() {
    const q = state.currentQ;
    if (state.mode === 'choice' && Array.isArray(q.options) && q.options.length > 0) {
      $('optionsArea').classList.remove('hidden');
      $('selfArea').classList.add('hidden');
      $('optionsArea').innerHTML = '';
      const letters = ['A', 'B', 'C', 'D'];
      q.options.forEach((opt, idx) => {
        const btn = document.createElement('button');
        btn.className = 'option-btn';
        btn.innerHTML = `<span class="option-key">${letters[idx]}</span><span class="opt-txt"></span>`;
        btn.querySelector('.opt-txt').textContent = opt;
        btn.addEventListener('click', () => submitChoice(idx));
        $('optionsArea').appendChild(btn);
      });
    } else {
      $('optionsArea').classList.add('hidden');
      $('selfArea').classList.remove('hidden');
    }
  }

  function cleanAnswerLatex(str) {
    return audit.unwrap(repairLatexEscapes(str)).trim().replace(/^\$+|\$+$/g, '').replace(/^\\\[|\\\]$/g, '').replace(/^\\\(|\\\)$/g, '').trim();
  }

  function showReference() {
    const q=state.currentQ;
    markQuestionSeen(q);
    saveState();
    const issue=audit.conflict(q);
    if (issue) {
      $('resultBanner').className='result-banner neutral';
      $('resultBanner').textContent='本题存在矛盾：'+issue+'。已暂停判分，请换题。';
      $('solutionBox').classList.remove('hidden');
      for (const el of $('solutionBox').children) if (el.id!=='resultBanner') el.classList.add('hidden');
      return;
    }
    showSolution('neutral','AI 参考解答未经独立核验，本次不判对错、不计分、不自动加入错题本。');
  }

  function showSolution(type, bannerText) {
    const q = state.currentQ;
    $('resultBanner').className = 'result-banner ' + type;
    $('resultBanner').textContent = bannerText;
    $('answerMath').textContent = `$$${cleanAnswerLatex(q.answerLatex)}$$`;

    const list = $('stepsList');
    list.innerHTML = '';
    (q.steps || []).forEach(s => {
      const li = document.createElement('li');
      li.textContent = normalizeMathText(s);
      list.appendChild(li);
    });
    $('pitfallText').textContent = normalizeMathText(q.pitfall || '检查符号与常数项。');
    $('solutionBox').classList.remove('hidden');
    renderMath($('solutionBox'));
  }

  function addWrong(q) {
    if (!state.wrongBank.some(item => item.id === q.id)) {
      state.wrongBank.unshift(q);
    }
    updateWrongButton();
  }

  function submitChoice(idx) {
    const q = state.currentQ;
    if (state.answered || !q?.options?.[idx] || q.isLong) return;
    state.answered = true;
    if (audit.ungraded(q)) {
      $('optionsArea').querySelectorAll('.option-btn').forEach((btn,i)=>{
        btn.disabled=true;
        btn.classList.toggle('selected',i===idx);
      });
      return showReference();
    }
    const ok = idx === q.correctIndex;
    gradedAttempts.set(q, ok);

    $('optionsArea').querySelectorAll('.option-btn').forEach((btn, i) => {
      btn.disabled = true;
      if (i === q.correctIndex) btn.classList.add('correct');
      else if (i === idx && !ok) btn.classList.add('wrong');
    });

    state.stats.total += 1;
    markQuestionSeen(q);
    recordTopicResult(q, ok);
    if (ok) {
      state.stats.correct += 1;
      state.stats.streakAt = Date.now();
      state.stats.streak += 1;
      showSolution('ok', `✓ 回答正确！当前连胜 ${state.stats.streak} 题`);
    } else {
      state.stats.streakAt = Date.now();
      state.stats.streak = 0;
      addWrong(q);
      showSolution('err', '✗ 答错了，已自动收入错题本，建议看清下方步骤：');
    }
    saveState();
  }

  // ==================== 联网实时更新题库 + AI 引擎 ====================
  async function pullRemoteBank(silent = false) {
    const url = ($('remoteBankUrl').value || './remote_bank_sample.json').trim();
    state.onlineBank.sourceUrl = url;
    $('syncLog').textContent = '正在联网拉取最新题库...';

    // 如果用户是直接双击 index.html（file:// 协议），浏览器会拦截相对路径 fetch
    if (location.protocol === 'file:' && !/^https?:\/\//i.test(url)) {
      const msg = '当前是直接打开本地文件（file://），浏览器禁止读取相对路径题库。请双击桌面「刷题」图标通过 http://127.0.0.1:8765/ 打开，或在「联网与题库」填入 https:// 在线题库地址。';
      $('syncLog').textContent = msg;
      if (!silent && state.view !== 'sync') alert(msg);
      return;
    }

    try {
      const sep = url.includes('?') ? '&' : '?';
      const resp = await fetch(`${url}${sep}_t=${Date.now()}`, { cache: 'no-store' });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const data = await resp.json();
      if (!Array.isArray(data.questions)) throw new Error('题库 JSON 缺少 questions 数组');

      const existingIds = new Set(getAllStaticPool(true).map(q => q.id));
      let added = 0;
      const merged = [...(state.onlineBank.questions || [])];
      data.questions.forEach(q => {
        if (progress.valid(q) && !existingIds.has(q.id)) {
          merged.push(normalizeQuestionMath({ ...q, isOnline: true }));
          existingIds.add(q.id);
          added++;
        }
      });

      state.onlineBank.questions = merged;
      state.onlineBank.version = data.version || `online-${new Date().toISOString().slice(0, 10)}`;
      state.onlineBank.lastSync = new Date().toLocaleString('zh-CN');
      saveOnlineBank();

      const msg = added > 0
        ? `同步成功！新增 ${added} 道最新题目，当前题库版本 ${state.onlineBank.version}。`
        : `已是最新题库（版本 ${state.onlineBank.version}，无重复新增）。`;
      $('syncLog').textContent = msg;
      if (!silent && state.view !== 'sync') alert(msg);
    } catch (err) {
      const msg = `同步失败（${err.message}）。请确认是通过桌面「刷题」打开的 http://127.0.0.1:8765/，或检查在线题库地址是否可访问。`;
      $('syncLog').textContent = msg;
      if (!silent && state.view !== 'sync') alert(msg);
    }
  }

  // 按版本号与免费层可用优先级排序候选 Gemini 文本模型
  function rankGeminiModel(name) {
    const n = name.toLowerCase();
    let score = 0;
    // 优先 flash / flash-lite / hydrogen 这类带免费额度的轻量高配模型
    if (n.includes('flash-lite')) score += 400;
    else if (n.includes('flash')) score += 380;
    else if (n.includes('hydrogen') || n.includes('helium')) score += 350;
    else if (n.includes('pro')) score += 150;
    else score += 100;

    // 正式版优于 preview / exp / latest 别名（避免命中 limit:0 的实验模型）
    if (!/preview|exp|latest|thinking/.test(n)) score += 60;
    if (/exp|latest/.test(n)) score -= 50;

    // 提取主次版本号（如 3.8 -> +38，3.5 -> +35，2.5 -> +25）
    const ver = n.match(/gemini-(\d+)(?:\.(\d+))?/);
    if (ver) {
      score += Number(ver[1]) * 10 + Number(ver[2] || 0);
    }
    return score;
  }

  async function listGeminiCandidates(apiKey) {
    const resp = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(apiKey)}`
    );
    if (!resp.ok) {
      const txt = await resp.text().catch(() => '');
      throw new Error(`无法获取模型列表 (HTTP ${resp.status})：${txt.slice(0, 100)}`);
    }
    const data = await resp.json();
    const list = (data.models || [])
      .filter(m => Array.isArray(m.supportedGenerationMethods) && m.supportedGenerationMethods.includes('generateContent'))
      .map(m => (m.name || '').replace(/^models\//, ''))
      .filter(name =>
        name.startsWith('gemini-') &&
        !/image|tts|audio|embedding|aqa|vision|robotics|computer-use|deep-research|veo|imagen|nano|gemma/i.test(name)
      );
    return Array.from(new Set(list)).sort((a, b) => rankGeminiModel(b) - rankGeminiModel(a));
  }

  // 校验并清洗 AI 生成的题目（同时支持 4 选项选择题和主观证明/应用大题），拦截自相矛盾、算错重算、多余 $ 和 **/# 符号
  function sanitizeAiQuestion(q, fallbackCat, expectLong = false) {
    if (!q || typeof q !== 'object' || !q.prompt) throw new Error('AI 题目缺少题干');
    if (audit.identify(q.prompt)) {
      return normalizeQuestionMath({id:'ai-'+Date.now()+'-'+Math.floor(Math.random()*1e6),
        prompt:q.prompt, difficulty:q.difficulty||'提高', isAiGenerated:true, isOnline:true});
    }
    const issue = audit.conflict(q);
    if (issue) throw Error('已拦截 AI 题目：'+issue);
    if (!Array.isArray(q.steps) || !q.steps.some(s=>String(s).trim())) throw Error('缺少推导步骤');
    const badPattern = /哎呀|算错了|计算有误|选项里没有|好像没有|换一道|不对[。，,.！!]|重新代入|重新核对/;
    const cleanStepText = s =>
      String(s || '')
        .replace(/^#{1,6}\s*/g, '')
        .replace(/\*\*([^*]+?)\*\*/g, '$1')
        .trim();
    const stepsArr = Array.isArray(q.steps) ? q.steps.map(cleanStepText).filter(Boolean) : [];
    const fullCheckText = stepsArr.join(' ') + ' ' + String(q.prompt || '');
    if (badPattern.test(fullCheckText)) {
      throw new Error('AI 演算过程存在自我纠错/矛盾，已自动拦截');
    }

    const ans = cleanAnswerLatex(q.answerLatex);
    if (!ans) throw new Error('AI 题目缺少标准答案');

    const baseObj = normalizeQuestionMath({
      id: `ai-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      category: q.category && window.MathBank.CATEGORIES[q.category] ? q.category : fallbackCat,
      subType: String(q.subType || 'AI 精选计算题').trim(),
      difficulty: q.difficulty === '提高' ? '提高' : '基础',
      prompt: String(q.prompt).replace(/\*\*([^*]+?)\*\*/g, '<strong>$1</strong>').trim(),
      answerLatex: ans,
      hint: String(q.hint || '先识别题型，再套用同济教材公式逐步计算。').replace(/\*\*/g, '').trim(),
      steps: stepsArr.length ? stepsArr : [`【第一步 · 结论】标准答案为 $${ans}$。`],
      pitfall: String(q.pitfall || '计算完成后务必求导或代回原式验算。').replace(/\*\*/g, '').trim(),
      isAiGenerated: true,
      isOnline: true
    });

    if (expectLong) {
      if (audit.malformed(baseObj)) throw Error('题目公式无法解析');
      baseObj.isLong = true;
      return baseObj;
    }

    let opts = Array.isArray(q.options) ? q.options.map(o => String(o || '').trim()).filter(Boolean) : [];
    if (opts.length !== 4) throw new Error('AI 题目选项数量不是 4 个');

    // 重新随机打乱选项并确保正确答案与 answerLatex 完全一致，杜绝 AI 固定选 A 或答案对不上
    let idx = Number(q.correctIndex);
    if (!Number.isInteger(idx) || idx < 0 || idx > 3) throw new Error('正确选项编号无效');
    if (audit.key(opts[idx]) !== audit.key(ans)) throw Error('答案与正确选项不一致');
    const correctDisplay = `$${ans}$`;
    const distractors = opts.filter((_, i) => i !== idx && cleanAnswerLatex(opts[i]) !== ans);
    if (distractors.length < 3) throw new Error('AI 生成的干扰项与正确答案重复');

    const pool = [
      { text: correctDisplay, ok: true },
      ...distractors.slice(0, 3).map(d => {
        const norm = normalizeMathText(d);
        return { text: norm.includes('$') ? norm : `$${norm}$`, ok: false };
      })
    ];
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }

    baseObj.options = pool.map(p => p.text);
    baseObj.correctIndex = pool.findIndex(p => p.ok);
    if (audit.malformed(baseObj)) throw Error("题目公式无法解析");
    if (!progress.valid(baseObj)) throw new Error('AI 题目存在重复或空白选项');
    return baseObj;
  }

  async function invokeGeminiNative(apiKey, model, messages, isProbe = false, temperature = 0.45) {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
    const sysMsg = messages.find(m => m.role === 'system')?.content || '';
    const userText = messages.filter(m => m.role !== 'system').map(m => m.content).join('\n\n');
    const body = {
      contents: [{ role: 'user', parts: [{ text: userText }] }],
      generationConfig: { temperature }
    };
    if (sysMsg) body.systemInstruction = { parts: [{ text: sysMsg }] };

    const resp = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    if (!resp.ok) {
      const raw = await resp.text().catch(() => '');
      const err = new Error(`HTTP ${resp.status}`);
      err.status = resp.status;
      err.raw = raw;
      throw err;
    }
    const data = await resp.json();
    if (isProbe) {
      // 探活只要拿到 HTTP 200 且有 candidates 即确认该模型可用（兼容思考型模型）
      if (Array.isArray(data.candidates) && data.candidates.length > 0) return 'OK';
      throw new Error('探测响应异常');
    }
    const text = data.candidates?.[0]?.content?.parts?.map(p => p.text || '').join('') || '';
    if (!text) throw new Error('模型返回内容为空');
    return text;
  }

  // 真机实测探测：逐个试探候选模型，直到找到真正返回 200 OK（非 404 且非 429 limit:0）的模型
  async function findWorkingGeminiModel(apiKey, preferredModel, onProgress, skipModel = null) {
    const candidates = await listGeminiCandidates(apiKey);
    if (candidates.length === 0) {
      throw new Error('该 API Key 下未查到任何可用的 Gemini 文本模型。');
    }
    const ordered = [];
    if (preferredModel && preferredModel !== skipModel && candidates.includes(preferredModel)) {
      ordered.push(preferredModel);
    }
    candidates.forEach(c => {
      if (c !== skipModel && !ordered.includes(c)) ordered.push(c);
    });

    const tested = [];
    const maxTry = Math.min(ordered.length, 8);
    for (let i = 0; i < maxTry; i++) {
      const m = ordered[i];
      if (onProgress) onProgress(`正在实测 (${i + 1}/${maxTry})：${m} ...`);
      try {
        await invokeGeminiNative(apiKey, m, [{ role: 'user', content: 'Reply OK' }], true);
        return { model: m, tested };
      } catch (e) {
        tested.push(`${m}(${e.status || 'ERR'})`);
        // 400/401/403 属于密钥无效或地区直接封禁，无需再试其他模型
        if (e.status === 400 || e.status === 401 || e.status === 403) {
          throw new Error(`API Key 或地区权限被拒绝 (HTTP ${e.status})，请检查密钥是否正确以及代理节点是否在美国/日本/新加坡。`);
        }
      }
    }
    throw new Error(
      `已实测 ${maxTry} 个 Gemini 模型均不可用（${tested.join('、')}）。\n` +
      `原因：Google 对当前账号免费层或当前代理节点地区限制了配额（429 limit:0）。\n` +
      `解决：① 把代理切到美国/日本/新加坡节点再点「自动检测可用模型」；② 或在 AI Studio 绑定每月 $10 赠金结算账户解除免费层限制。`
    );
  }

  async function callAI(messages, temperature = 0.45) {
    const cfg = getAiConfig();
    const baseUrl = (cfg.baseUrl || 'https://generativelanguage.googleapis.com/v1beta').trim();
    let model = (cfg.model || 'gemini-3.8-flash').trim();
    const apiKey = (cfg.apiKey || '').trim();
    if (!apiKey) {
      switchView('sync');
      throw new Error('请先在「联网与题库」页面填入你的 Google Gemini（或兼容接口）API Key');
    }

    const isGoogle = baseUrl.includes('generativelanguage.googleapis.com');

    // Google Gemini 统一走官方原生接口 + 遇 404/429/503 自动重试并实测切换可用模型
    if (isGoogle) {
      try {
        return await invokeGeminiNative(apiKey, model, messages, false, temperature);
      } catch (e) {
        // 503/500/502/504 属于 Google 服务器瞬间拥挤：先等待 1.2 秒原模型重试一次，再顺位切备用模型
        if (e.status === 503 || e.status === 500 || e.status === 502 || e.status === 504) {
          await new Promise(r => setTimeout(r, 1200));
          try {
            return await invokeGeminiNative(apiKey, model, messages, false, temperature);
          } catch (_) {
            try {
              const { model: backup } = await findWorkingGeminiModel(apiKey, null, null, model);
              return await invokeGeminiNative(apiKey, backup, messages, false, temperature);
            } catch (_) {
              throw new Error('Google 服务器当前访问高峰期拥挤（HTTP 503），属于临时波动，请等 5 秒后再点一次重试。');
            }
          }
        }
        if (e.status === 404 || e.status === 429) {
          const { model: working } = await findWorkingGeminiModel(apiKey, null, null, model);
          model = working;
          localStorage.setItem(AI_KEY, JSON.stringify({ baseUrl, model, apiKey }));
          if ($('aiModel')) $('aiModel').value = model;
          return await invokeGeminiNative(apiKey, model, messages, false, temperature);
        }
        throw new Error(`Gemini 调用失败 (HTTP ${e.status || '网络错误'})：${(e.raw || e.message || '').slice(0, 120)}`);
      }
    }

    // 其他 OpenAI 兼容接口（通义千问 / 自定义等）
    const resp = await fetch(baseUrl.replace(/\/+$/, '') + '/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer ' + apiKey
      },
      body: JSON.stringify({ model, messages, temperature })
    });
    if (!resp.ok) {
      const t = await resp.text().catch(() => '');
      throw new Error(`AI 接口错误 (HTTP ${resp.status})：${t.slice(0, 120)}`);
    }
    const data = await resp.json();
    return data.choices?.[0]?.message?.content || '';
  }

  // 安全解析含 LaTeX 公式的 AI JSON（自动修复 AI 返回单反斜杠如 \lim、\frac、\tan 导致的 JSON.parse 失败）
  function safeParseMathJSON(raw, expectArray = false) {
    let cleaned = String(raw || '').trim();
    cleaned = cleaned.replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/i, '').trim();
    const m = expectArray ? cleaned.match(/\[[\s\S]*\]/) : cleaned.match(/\{[\s\S]*\}/);
    if (!m) throw new Error(expectArray ? 'AI 返回内容中未找到 JSON 数组' : 'AI 返回内容中未找到题目 JSON');
    const jsonText = m[0];
    // 预先保护与 JSON 转义符冲突的常见单反斜杠 LaTeX 命令（\frac, \to, \tan, \beta, \begin, \right, \neq 等），防止 JSON.parse 把它们吞成控制字符
    const preProtected = jsonText.replace(
      /(\\*)\\(frac|forall|flat|frown|to\b|tan\b|tanh\b|theta\b|tau\b|times\b|text\b|textbf\b|textrm\b|triangle\b|tilde\b|top\b|beta\b|begin\b|binom\b|bar\b|big\b|Big\b|bigl\b|bigr\b|right\b|rightarrow\b|rho\b|rangle\b|rfloor\b|rceil\b|neq\b|ne\b|nu\b|nabla\b|not\b|ni\b|natural\b)/g,
      (full, slashes, cmd) => (slashes.length % 2 === 0 ? slashes + '\\\\' + cmd : full)
    );
    try {
      return JSON.parse(preProtected);
    } catch (_) {
      // 修复策略：扫描字符串内部，将所有非合法 JSON 转义的单反斜杠补为双反斜杠
      let fixed = '';
      let inStr = false;
      for (let i = 0; i < preProtected.length; i++) {
        const ch = preProtected[i];
        if (!inStr) {
          if (ch === '"') inStr = true;
          fixed += ch;
        } else {
          if (ch === '"') {
            inStr = false;
            fixed += ch;
          } else if (ch === '\\') {
            const next = preProtected[i + 1] || '';
            const rest = preProtected.slice(i + 1, i + 12);
            if (next === '\\' || next === '"' || next === '/') {
              fixed += '\\' + next;
              i++;
            } else if (next === 'u' && /^[0-9a-fA-F]{4}/.test(preProtected.slice(i + 2, i + 6))) {
              fixed += '\\u';
              i++;
            } else if (next === 'n' && !/^(eq|e\b|u\b|abla|ot\b|i\b|atural)/.test(rest)) {
              fixed += '\\n';
              i++;
            } else {
              fixed += '\\\\';
            }
          } else if (ch === '\n' || ch === '\r') {
            fixed += '\\n';
          } else {
            fixed += ch;
          }
        }
      }
      return JSON.parse(fixed);
    }
  }

  // 本地同考点兜底抽题（离线或未配置 AI Key 时使用）
  function pickLocalSimilarQuestion(cur) {
    const pool = getAllStaticPool();
    const cleanSub = String(cur.subType || '').replace(/（随机.*?）|（联网新题）|（同考点变式）/g, '').trim();
    const kw = cleanSub.slice(0, 4);
    let matches = pool.filter(q => q.id !== cur.id && q.category === cur.category && kw && String(q.subType || '').includes(kw));
    if (matches.length === 0) {
      matches = pool.filter(q => q.id !== cur.id && q.category === cur.category);
    }
    if (matches.length > 0) {
      const fresh = matches.filter(q => !state.recentIds.includes(q.id));
      const list = fresh.length ? fresh : matches;
      return list[Math.floor(Math.random() * list.length)];
    }
    return window.MathBank.generateDynamicQuestion(cur.category);
  }

  // 一键生成与当前题目“完全相同考点、同题型、同难度”的 AI 变式新题（离线/无Key自动兜底本地同型题）
  async function generateSimilarVariantQuestion() {
    const cur = state.currentQ;
    if (!cur) return;
    const btn = $('btnSimilarQ');
    const cfg = getAiConfig();
    const hasAi = navigator.onLine && cfg.apiKey && cfg.apiKey.trim().length > 0;

    // 离线或尚未填 API Key 时，直接走本地题库同考点兜底，确保永远可用
    if (!hasAi) {
      const localSim = pickLocalSimilarQuestion(cur);
      loadQuestion(Study.variant(localSim, cur));
      return;
    }

    const isLong = Boolean(cur.isLong || !Array.isArray(cur.options) || cur.options.length === 0);
    const catInfo = window.MathBank.CATEGORIES[cur.category] || { name: '同济高数上' };
    const cleanSub = String(cur.subType || '核心考点').replace(/（同考点变式）/g, '').trim();

    btn.disabled = true;
    btn.textContent = '变式出题中...';
    try {
      const sys = isLong
        ? [
            '你是严谨的同济大学《高等数学》（上册）命题教授。',
            '【任务】参考下面这道原题，命制一道【考点完全相同、解题套路一致、但更换函数/参数/物理或生活情景】的主观大题（证明题或应用题），绝不照抄原题！',
            '【绝对规则1】必须先在 derivation 中完整演算/证明并核验 100% 严谨无误，再写 steps 和 answerLatex（不含 $）。严禁出现“哎呀、算错了、不对、重算”等草稿自言自语！',
            '【绝对规则2】steps 必须包含 3~4 步零跳步采分点解析（以“【采分点1 · ...】”“【采分点2 · ...】”开头），不用 # 或 ** 符号；所有 LaTeX 反斜杠双写。',
            '【绝对规则3 · 所有公式必须加 $】prompt、steps、hint、pitfall 中的每一个数学式子、极限、分式、变量与等式（如 $x \\to 0$、$\\lim_{x \\to \\infty} \\frac{x^2-4}{x^2-4x} = 1$、$y = 1$）都必须用成对的 $...$ 包裹，严禁在中文里裸写未加 $ 的 LaTeX 代码！',
            '只输出合法 JSON，严格按此字段顺序：',
            '{"subType":"考点（同考点变式）","difficulty":"基础或提高","prompt":"【证明题/应用大题】完整题干（公式用$包裹）","derivation":"内部严谨演算与验算","steps":["【采分点1 · ...】（公式全部用$...$包裹）","【采分点2 · ...】...","【采分点3 · ...】..."],"answerLatex":"核心结论或答案纯LaTeX（不含$）","hint":"一句切入思路提示（公式用$包裹）","pitfall":"一句易错点提醒（公式用$包裹）"}'
          ].join('\n')
        : [
            '你是严谨的同济大学《高等数学》（上册）命题教授。',
            '【任务】参考下面这道原题，命制一道【考点完全相同、解法相同、但更换数字/函数/系数】的 4 选项计算变式题，绝不照抄原题！',
            '【绝对规则1 · 先算后出选项】必须先写 prompt 和 derivation（完整演算并求导/代回原式验算 100% 准确），最后才写 steps、answerLatex（不含$）和 options！严禁先猜选项；严禁在 steps 中出现“哎呀、算错了、不对、选项里没有”等自言自语！',
            '【绝对规则2 · 零跳步保姆级解析】steps 必须包含 3~4 步完整零跳步推导（以“【第一步 · ...】”“【第二步 · ...】”“【第三步 · ...】”开头），不用 # 或 ** 符号；所有 LaTeX 反斜杠双写。',
            '【绝对规则3 · 所有公式必须加 $】prompt、steps、hint、pitfall 中的每一个数学式子、极限、分式、上下标、变量与等式（如 $x^2 - 4x = 0$、$x \\to 0$、$\\lim_{x \\to \\infty} \\frac{1}{x} = 0$、$y = 1$）都必须用成对的 $...$ 包裹，严禁在中文里裸写未加 $ 的 LaTeX 代码！',
            '只输出合法 JSON，严格按此字段顺序：',
            '{"subType":"考点（同考点变式）","difficulty":"基础或提高","prompt":"题干（公式用$包裹）","derivation":"内部精确计算与代回验算","steps":["【第一步 · 判型与思路】（所有公式用$...$包裹）","【第二步 · 关键变形】...","【第三步 · 逐步计算】..."],"answerLatex":"纯LaTeX精确答案（不含$）","options":["$精确答案$","$干扰1$","$干扰2$","$干扰3$"],"correctIndex":0,"hint":"一句思路提示（公式用$包裹）","pitfall":"一句易错点（公式用$包裹）"}'
          ].join('\n');

      let validQ = null;
      let lastErr = null;
      for (let attempt = 0; attempt < 2; attempt++) {
        try {
          const raw = await callAI([
            { role: 'system', content: sys },
            {
              role: 'user',
              content: `原题单元：${catInfo.name}\n原题考点：${cleanSub}\n原题难度：${cur.difficulty || '基础'}\n原题题干：${cur.prompt}\n原题答案：${cur.answerLatex}\n\n请基于以上完全相同的考点，生成一道全新的同考点变式题！`
            }
          ], 0.2);
          const parsed = safeParseMathJSON(raw, false);
          validQ = sanitizeAiQuestion(parsed, cur.category, isLong);
          validQ.subType = cleanSub;
          validQ.difficulty = cur.difficulty || validQ.difficulty;
          validQ.isVariant = true;
          break;
        } catch (err) {
          lastErr = err;
        }
      }
      if (!validQ) throw lastErr || new Error('AI 变式题未通过数学校验，已为你切换本地同考点题');

      state.onlineBank.questions.unshift(validQ);
      state.onlineBank.lastSync = new Date().toLocaleString('zh-CN');
      saveOnlineBank();
      loadQuestion(Study.variant(validQ, cur));
    } catch (e) {
      // 如果 AI 暂时不可用，体面地提示并允许用户决定或直接降级
      alert(`AI 同考点变式生成失败（${e.message}），已自动从本地题库为你抽出一道同考点题！`);
      loadQuestion(Study.variant(pickLocalSimilarQuestion(cur), cur));
    } finally {
      btn.disabled = false;
      btn.textContent = '同考点变式';
    }
  }

  async function generateAiSingle() {
    const cat = state.category === 'all' || state.category === 'proof' || state.category === 'application' ? 'ode' : state.category;
    const catName = window.MathBank.CATEGORIES[cat].name;
    const btn = $('btnAiNew');
    btn.disabled = true;
    btn.textContent = 'AI 演算校验中...';
    try {
      const sys = [
        '你是严谨的同济大学《高等数学》（上册）命题教授。',
        '【绝对规则1 · 先算后出选项】你必须先出题、先在 derivation 中完整演算并代回原式验算无误，最后才根据验算出的精确答案写 answerLatex 和 options！严禁先猜选项再推导；严禁出现“哎呀、算错了、不对、重算”等草稿自言自语！',
        '【绝对规则2 · 零跳步保姆级解析】steps 数组必须包含 3~4 步完整无跳步推导，每步以“【第一步 · 判型/思路】”“【第二步 · 关键变形/套公式】”“【第三步 · 逐步演算】”“【第四步 · 结论】”开头，写清每一步为什么这样做，绝不跳步，也不要使用 # 或 ** 符号！',
        '【绝对规则3 · 所有公式必须加 $】prompt、steps、hint、pitfall 中的每一个数学式子、极限、分式、变量与等式（如 $x \\to 0$、$\\lim_{x \\to 0} \\frac{\\sin x}{x} = 1$）都必须用成对的 $...$ 包裹，严禁裸写未加 $ 的 LaTeX 代码！',
        '只输出合法 JSON，所有 LaTeX 反斜杠双写（如 \\\\frac、\\\\lim、\\\\sin），answerLatex 不要加 $ 符号。',
        '严格按此字段顺序输出：',
        '{"subType":"考点","difficulty":"基础或提高","prompt":"题干（公式用$包裹）","derivation":"内部验算：算出精确解并求导或代回原方程确认100%正确","steps":["【第一步 · 判型与思路】（所有公式用$...$包裹）","【第二步 · 关键变形】...","【第三步 · 逐步计算】..."],"answerLatex":"纯LaTeX精确答案（不含$）","options":["$精确答案$","$干扰1$","$干扰2$","$干扰3$"],"correctIndex":0,"hint":"一句提示（公式用$包裹）","pitfall":"一句易错点（公式用$包裹）"}'
      ].join('\n');

      let validQ = null;
      let lastErr = null;
      for (let attempt = 0; attempt < 2; attempt++) {
        try {
          const raw = await callAI([
            { role: 'system', content: sys },
            { role: 'user', content: `请命制一道同济高数上【${catName}】经典计算题，先在 derivation 中严谨算完并验算，再填 steps、answerLatex 和 options，确保零计算错误。` }
          ], 0.15);
          const parsed = safeParseMathJSON(raw, false);
          validQ = sanitizeAiQuestion(parsed, cat);
          break;
        } catch (err) {
          lastErr = err;
        }
      }
      if (!validQ) throw lastErr || new Error('AI 未能生成通过数学校验的题目，请重试');

      state.onlineBank.questions.unshift(validQ);
      state.onlineBank.lastSync = new Date().toLocaleString('zh-CN');
      saveOnlineBank();
      loadQuestion(validQ);
    } catch (e) {
      alert(e.message);
    } finally {
      btn.disabled = false;
      btn.textContent = 'AI 实时出新题';
    }
  }

  async function batchAiExpandBank() {
    const btn = $('btnAiBatchBank');
    btn.disabled = true;
    $('syncLog').textContent = '正在调用 AI 严谨演算并生成 3 道新题（自动校验防错）...';
    try {
      const sys = [
        '你是严谨的同济《高等数学》上册命题教授。只输出长度为 3 的合法 JSON 数组。',
        '【绝对规则1】每道题必须先写 prompt 和 derivation（完整计算并代回验算），最后再根据算出的精确解写 steps、answerLatex（不含$）和 options！',
        '【绝对规则2】steps 必须包含 3~4 步零跳步同济教材风解析（以【第一步 · ...】【第二步 · ...】【第三步 · ...】开头），写清前因后果，不用 # 或 ** 符号；所有 LaTeX 反斜杠双写。',
        '【绝对规则3】prompt、steps、hint、pitfall 中的所有数学公式、极限、分式、变量与等式必须全部用成对的 $...$ 包裹，严禁裸写未加 $ 的 LaTeX 源码！',
        '每项严格按此字段顺序：{"category":"limit/indefinite/definite/ode","subType":"","difficulty":"基础或提高","prompt":"（公式用$包裹）","derivation":"内部完整计算与代回验算","steps":["【第一步 · ...】（公式用$包裹）","【第二步 · ...】...","【第三步 · ...】..."],"answerLatex":"纯LaTeX不含$","options":["$精确答案$","$干扰1$","$干扰2$","$干扰3$"],"correctIndex":0,"hint":"（公式用$包裹）","pitfall":"（公式用$包裹）"}'
      ].join('\n');
      const raw = await callAI([
        { role: 'system', content: sys },
        { role: 'user', content: '请生成 3 道同济高数上（极限、积分、微分方程）经典计算题，先在 derivation 里精确算完并验算，确保每道题 100% 准确无误。' }
      ], 0.15);
      const arr = safeParseMathJSON(raw, true);
      if (!Array.isArray(arr) || arr.length === 0) throw new Error('AI 未返回有效题目数组');

      let okCount = 0;
      let skipped = 0;
      arr.forEach(item => {
        try {
          const cleanQ = sanitizeAiQuestion(item, 'ode');
          state.onlineBank.questions.unshift(cleanQ);
          okCount++;
        } catch (_) {
          skipped++;
        }
      });
      if (okCount === 0) throw new Error('本批 AI 题目未通过一致性校验，请重新点击生成');
      state.onlineBank.lastSync = new Date().toLocaleString('zh-CN');
      saveOnlineBank();
      $('syncLog').textContent =
        skipped > 0
          ? `校验通过并入库 ${okCount} 道 AI 新题（已自动拦截 ${skipped} 道自相矛盾的草稿题）。`
          : `全部校验通过！成功扩充 ${okCount} 道精确 AI 新题到本地题库。`;
    } catch (e) {
      $('syncLog').textContent = `批量出题失败：${e.message}`;
    } finally {
      btn.disabled = false;
    }
  }

  // 根据用户的错题本与薄弱点，实时让 AI 生成 2 道针对性巩固新题并入库开刷
  async function generateTargetedAiQuestions(triggerBtn) {
    const tops = getTopWeakTopics(3);
    const wrongSamples = (state.wrongBank || []).slice(0, 4).map(q =>
      `【${window.MathBank.CATEGORIES[q.category]?.short || '高数'}·${q.subType || ''}】${q.prompt.slice(0, 60)}`
    );
    if (tops.length === 0 && wrongSamples.length === 0) {
      alert('目前还没有错题记录，先刷几道题或把不会的题点「+ 错题本」，AI 就能精准针对你的薄弱点出题！');
      return;
    }
    const oldText = triggerBtn ? triggerBtn.textContent : '';
    if (triggerBtn) {
      triggerBtn.disabled = true;
      triggerBtn.textContent = 'AI 定向出题中...';
    }
    try {
      const targetDesc = tops.map(t => `【${window.MathBank.CATEGORIES[t.category]?.name || '高数上'} - ${t.subType}】`).join('、');
      const sys = [
        '你是严谨的同济《高等数学》上册私人提分教练。请严格输出长度为 2 的合法 JSON 数组。',
        '【任务】根据学生最近的错题与薄弱考点，命制 2 道同考点、换参数/换场景的巩固练习题（不要照抄原题）。',
        '【绝对规则1】先写 prompt 和 derivation（完整演算并求导/代回验算 100% 准确），最后才写 steps、answerLatex（不含$）和 options！',
        '【绝对规则2】steps 必须采用 3~4 步零跳步保姆级同济风格（以【第一步 · ...】【第二步 · ...】【第三步 · ...】开头），写清为什么这么做，不用 # 或 **；所有 LaTeX 反斜杠双写。',
        '【绝对规则3】prompt、steps、hint、pitfall 中的所有数学公式、极限、分式、变量与等式必须全部用成对的 $...$ 包裹，严禁裸写未加 $ 的 LaTeX 源码！',
        '字段顺序：{"category":"limit/derivative/indefinite/definite/ode","subType":"考点（标明针对薄弱点）","difficulty":"基础或提高","prompt":"（公式用$包裹）","derivation":"内部精确演算与验算","steps":["【第一步 · ...】（公式用$包裹）","【第二步 · ...】...","【第三步 · ...】..."],"answerLatex":"纯LaTeX不含$","options":["$精确答案$","$干扰1$","$干扰2$","$干扰3$"],"correctIndex":0,"hint":"（公式用$包裹）","pitfall":"（公式用$包裹）"}'
      ].join('\n');

      const raw = await callAI([
        { role: 'system', content: sys },
        {
          role: 'user',
          content: `学生当前最薄弱考点：${targetDesc || '综合计算'}\n最近错题示例：\n${wrongSamples.join('\n') || '无'}\n\n请针对上述薄弱点生成 2 道巩固新题，确保每道题零计算错误、步骤详尽无跳步。`
        }
      ], 0.15);

      const arr = safeParseMathJSON(raw, true);
      if (!Array.isArray(arr) || arr.length === 0) throw new Error('AI 未返回有效题目数组');
      const addedList = [];
      const fallbackCat = tops[0]?.category || 'ode';
      arr.forEach(item => {
        try {
          const cleanQ = sanitizeAiQuestion(item, fallbackCat);
          state.onlineBank.questions.unshift(cleanQ);
          addedList.push(cleanQ);
        } catch (_) {}
      });
      if (addedList.length === 0) throw new Error('生成的题目未通过数学校验，请重试一次');
      state.onlineBank.lastSync = new Date().toLocaleString('zh-CN');
      saveOnlineBank();
      switchView('practice');
      loadQuestion(addedList[0]);
      alert(`已根据你的薄弱点实时生成并入库 ${addedList.length} 道巩固新题，现在直接为你展示第 1 道！`);
    } catch (e) {
      alert('定向出题失败：' + e.message);
    } finally {
      if (triggerBtn) {
        triggerBtn.disabled = false;
        triggerBtn.textContent = oldText;
      }
    }
  }

  // ==================== 限时模考 ====================
  function startExam() {
    const cat = $('examCategory').value;
    const count = Number($('examCount').value);
    let pool = getAllStaticPool().filter(q => Array.isArray(q.options) && progress.valid(normalizeQuestionMath({ ...q })));
    if (cat !== 'all') pool = pool.filter(q => q.category === cat);

    // 乱序抽题，优先抽取未做过的新题，不够就用动态随机题补足，并对每题选项重新洗牌
    const seen = new Set(state.seenIds || []);
    const unseenPool = pool.filter(q => !seen.has(q.id)).sort(() => Math.random() - 0.5);
    const seenPool = pool.filter(q => seen.has(q.id)).sort(() => Math.random() - 0.5);
    const chosen = [...unseenPool, ...seenPool].slice(0, count).map(q => shuffleQuestionOptions(q));
    while (chosen.length < count) {
      chosen.push(shuffleQuestionOptions(window.MathBank.generateDynamicQuestion(cat, state.difficulty)));
    }

    state.exam.finished = false;
    state.exam.questions = chosen;
    state.exam.answers = new Array(count).fill(-1);
    state.exam.index = 0;
    state.exam.secondsLeft = count * 120; // 每题 2 分钟

    resumePaper();
  }

  function resumePaper(deadline) {
    $('examSetupCard').classList.add('hidden');
    $('examResultCard').classList.add('hidden');
    $('examRunningCard').classList.remove('hidden');
    renderExamQuestion();
    Study.exam.run(state.exam, state.exam.secondsLeft, finishExam, deadline);
  }

  function renderExamQuestion() {
    Study.exam.save();
    const ex = state.exam;
    const q = ex.questions[ex.index];
    $('examProgressText').textContent = `第 ${ex.index + 1} / ${ex.questions.length} 题（${window.MathBank.CATEGORIES[q.category]?.short || '高数'}）`;
    $('examPrompt').innerHTML = formatPromptHtml(q.prompt);

    const opts = $('examOptions');
    opts.innerHTML = '';
    const letters = ['A', 'B', 'C', 'D'];
    q.options.forEach((opt, i) => {
      const btn = document.createElement('button');
      btn.className = 'option-btn' + (ex.answers[ex.index] === i ? ' selected' : '');
      btn.innerHTML = `<span class="option-key">${letters[i]}</span><span class="opt-txt"></span>`;
      btn.querySelector('.opt-txt').textContent = opt;
      btn.addEventListener('click', () => {
        if (!Study.exam.canAnswer()) return;
        ex.answers[ex.index] = i;
        renderExamQuestion();
      });
      opts.appendChild(btn);
    });

    const dots = $('examDots');
    dots.innerHTML = '';
    ex.questions.forEach((_, i) => {
      const d = document.createElement('button');
      d.className = 'exam-dot' + (ex.answers[i] !== -1 ? ' done' : '') + (i === ex.index ? ' current' : '');
      d.textContent = i + 1;
      d.addEventListener('click', () => {
        ex.index = i;
        renderExamQuestion();
      });
      dots.appendChild(d);
    });

    renderMath($('examRunningCard'));
  }

  function finishExam() {
    if (state.exam.finished) return;
    state.exam.finished = true;
    Study.exam.stop();
    const ex = state.exam;
    let right = 0;
    const breakdown = $('examBreakdown');
    breakdown.innerHTML = '';

    ex.questions.forEach((q, i) => {
      const ok = ex.answers[i] === q.correctIndex;
      const skipped = !(ex.answers[i] >= 0);
      if (!skipped) {
        markQuestionSeen(q);
        recordTopicResult(q, ok, true);
        if (ok) right++;
        else addWrong(q);
      }

      const div = document.createElement('div');
      div.className = 'breakdown-item';
      div.innerHTML = `<div><strong>第 ${i + 1} 题</strong> · ${skipped ? '未作答' : ok ? '<span style="color:var(--success)">✓ 正确</span>' : '<span style="color:var(--danger)">✗ 错误（已入错题本）</span>'}</div>
        <div class="bd-p"></div>
        <div>标准答案：$$${cleanAnswerLatex(q.answerLatex)}$$</div>`;
      div.querySelector('.bd-p').innerHTML = formatPromptHtml(q.prompt);
      breakdown.appendChild(div);
    });

    const score = Math.round((right / ex.questions.length) * 100);
    $('examScoreNum').textContent = score;
    $('examScoreTitle').textContent = score >= 80 ? '表现优秀！继续保持' : score >= 60 ? '顺利及格，错题已归档' : '建议先回错题本巩固薄弱单元';
    $('examScoreSub').textContent = `共 ${ex.questions.length} 题，答对 ${right} 题，未作答 ${ex.answers.filter(v => v < 0).length} 题。`;

    state.stats.total += ex.answers.filter(v => v >= 0).length;
    state.stats.correct += right;
    saveState();

    $('examRunningCard').classList.add('hidden');
    $('examResultCard').classList.remove('hidden');
    renderMath($('examResultCard'));
  }

  // ==================== 错题与收藏列表 ====================
  function dueTime(q) {
    return state.reviews[q.id]?.due || 0;
  }

  function renderSchedule() {
    const now = Date.now();
    const due = state.wrongBank.filter(q => dueTime(q) <= now);
    const next = state.wrongBank.filter(q => dueTime(q) > now).sort((a,b) => dueTime(a) - dueTime(b))[0];
    $('reviewDue').disabled = !due.length;
    $('reviewDue').textContent = '复习到期错题（' + due.length + '）';
    $('reviewNext').textContent = next ? '下次到期 ' + new Date(dueTime(next)).toLocaleString('zh-CN') : '';
    const rates = $('topicRates');
    const topics = Object.values(state.weakMap).filter(t => t.total > 0)
      .sort((a,b) => b.wrong / b.total - a.wrong / a.total);
    rates.textContent = topics.length ? '' : '答题后显示各考点的正确率';
    for (const t of topics) {
      const row = document.createElement('p');
      const correct = t.total - t.wrong;
      row.textContent = [window.MathBank.CATEGORIES[t.category]?.short, t.subType,
        Math.round(100 * correct / t.total) + '%', '(' + correct + '/' + t.total + ')'].join(' · ');
      rates.appendChild(row);
    }
  }

  function renderReviewList() {
    renderSchedule();
    const list = state.reviewTab === 'wrong' ? state.wrongBank : state.favBank;
    const box = $('reviewList');
    box.innerHTML = '';
    if (list.length === 0) {
      box.innerHTML = '<div class="card review-item">当前列表为空，去刷几道题吧！</div>';
      return;
    }

    list.forEach(q => {
      const card = document.createElement('div');
      card.className = 'card review-item';
      card.innerHTML = `
        <div class="q-badges">
          <span class="badge badge-primary">${window.MathBank.CATEGORIES[q.category]?.short || '高数'}</span>
          <span class="badge badge-soft">${q.subType || ''}</span>
        </div>
        <div class="rev-prompt"></div>
        <details><summary>查看标准答案与笔记</summary><div class="rev-answer"></div><div class="rev-note"></div></details>
        <div class="btn-row">
          <button class="btn btn-primary-soft btn-redo">去重刷此题</button>
          <button class="btn btn-ghost btn-del">移除</button>
        </div>`;
      const ref=audit.ungraded(q);
      const issue=ref && audit.conflict(q);
      if(ref) card.querySelector('summary').textContent='查看未核验参考与笔记';
      card.querySelector('.rev-answer').textContent=issue ? '解析有矛盾，已暂停展示。' : '$'+cleanAnswerLatex(q.answerLatex)+'$';
      card.querySelector('.rev-note').textContent = state.notes[q.id] || '';
      card.querySelector('.rev-prompt').innerHTML = formatPromptHtml(q.prompt);
      card.querySelector('.btn-redo').addEventListener('click', () => {
        switchView('practice');
        loadQuestion(q);
      });
      card.querySelector('.btn-del').addEventListener('click', () => {
        if (state.reviewTab === 'wrong') state.wrongBank = state.wrongBank.filter(x => x.id !== q.id);
        else state.favBank = state.favBank.filter(x => x.id !== q.id);
        saveState();
        renderReviewList();
      });
      box.appendChild(card);
    });
    renderMath(box);
  }

  function exportReviewMarkdown() {
    const list = state.reviewTab === 'wrong' ? state.wrongBank : state.favBank;
    if (list.length === 0) return alert('当前列表为空，无需导出。');
    const title = state.reviewTab === 'wrong' ? '同济高数上_错题复盘讲义' : '同济高数上_收藏精选讲义';
    const lines = [`# ${title}`, `导出时间：${new Date().toLocaleString('zh-CN')}`, ''];
    list.forEach((q, idx) => {
      lines.push(`## ${idx + 1}. 【${window.MathBank.CATEGORIES[q.category]?.short || '高数'}】${q.subType || ''}`);
      lines.push(q.prompt, '', `**标准答案**：$${q.answerLatex}$`, '', '**解析**：');
      (q.steps || []).forEach(s => lines.push(`- ${s}`));
      if (q.pitfall) lines.push('', `> 易错点：${q.pitfall}`);
      if (state.notes[q.id]) lines.push('', `> 我的笔记：${state.notes[q.id]}`);
      lines.push('', '---', '');
    });
    downloadFile(`${title}.md`, lines.join('\n'), 'text/markdown;charset=utf-8');
  }

  function downloadFile(name, content, mime) {
    const blob = new Blob([mime.startsWith('text/') ? '\uFEFF' : '', content], { type: mime });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  // ==================== 公式速查 ====================
  let formulasRendered = false;
  function renderFormulas() {
    if (formulasRendered) return;
    formulasRendered = true;
    const grid = $('formulaGrid');
    grid.innerHTML = '';
    window.MathBank.FORMULAS.forEach(block => {
      const card = document.createElement('div');
      card.className = 'card formula-card';
      card.innerHTML = `<h3>${block.title}</h3><ul>${block.items.map(i => `<li>${i}</li>`).join('')}</ul>`;
      grid.appendChild(card);
    });
    renderMath(grid);
  }

  // ==================== 草稿板 ====================
  function initScratchpad() {
    const canvas = $('scratchCanvas');
    const ctx = canvas.getContext('2d');
    let drawing = false;
    let tool = 'pen';

    document.querySelectorAll('.tool-btn[data-tool]').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.tool-btn[data-tool]').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        tool = btn.dataset.tool;
      });
    });
    $('btnClearCanvas').addEventListener('click', () => ctx.clearRect(0, 0, canvas.width, canvas.height));

    const getPos = e => {
      const r = canvas.getBoundingClientRect();
      const cx = e.touches ? e.touches[0].clientX : e.clientX;
      const cy = e.touches ? e.touches[0].clientY : e.clientY;
      return { x: ((cx - r.left) / r.width) * canvas.width, y: ((cy - r.top) / r.height) * canvas.height };
    };
    const start = e => { drawing = true; const p = getPos(e); ctx.beginPath(); ctx.moveTo(p.x, p.y); };
    const move = e => {
      if (!drawing) return;
      e.preventDefault();
      const p = getPos(e);
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.lineWidth = tool === 'eraser' ? 16 : 2.2;
      ctx.strokeStyle = tool === 'eraser' ? '#fffdf7' : '#0f172a';
      ctx.lineTo(p.x, p.y); ctx.stroke();
    };
    const end = () => { drawing = false; };

    canvas.addEventListener('mousedown', start);
    canvas.addEventListener('mousemove', move);
    window.addEventListener('mouseup', end);
    canvas.addEventListener('touchstart', start, { passive: false });
    canvas.addEventListener('touchmove', move, { passive: false });
    canvas.addEventListener('touchend', end);
  }

  // ==================== 绑定全部交互 ====================
  function bindEvents() {
    // 顶部主导航 & 手机底部导航
    $('mainTabs').addEventListener('click', e => {
      const btn = e.target.closest('.main-tab');
      if (btn) switchView(btn.dataset.view);
    });
    const mBar = $('mobileTabbar');
    if (mBar) {
      mBar.addEventListener('click', e => {
        const btn = e.target.closest('.m-tab');
        if (btn) switchView(btn.dataset.view);
      });
    }

    $('btnQuickSync').addEventListener('click', () => pullRemoteBank(false));

    // 独立「+ 添加新题」弹窗
    const addModal = $('addQModal');
    const openAddModal = () => {
      if (!addModal) return;
      if (state.category !== 'all') $('newQCat').value = state.category;
      const isLongCat = $('newQCat').value === 'proof' || $('newQCat').value === 'application';
      $('newQKind').value = isLongCat ? 'long' : 'choice';
      $('newQOptsWrap').classList.toggle('hidden', $('newQKind').value === 'long');
      addModal.classList.remove('hidden');
    };
    const closeAddModal = () => addModal && addModal.classList.add('hidden');

    if ($('btnAddQuestion')) $('btnAddQuestion').addEventListener('click', openAddModal);
    if ($('btnCloseAddQ')) $('btnCloseAddQ').addEventListener('click', closeAddModal);
    if ($('btnCancelAddQ')) $('btnCancelAddQ').addEventListener('click', closeAddModal);
    if (addModal) {
      addModal.addEventListener('click', e => {
        if (e.target === addModal) closeAddModal();
      });
    }
    if ($('newQKind')) {
      $('newQKind').addEventListener('change', () => {
        $('newQOptsWrap').classList.toggle('hidden', $('newQKind').value === 'long');
      });
    }
    if ($('newQCat')) {
      $('newQCat').addEventListener('change', () => {
        const isLongCat = $('newQCat').value === 'proof' || $('newQCat').value === 'application';
        $('newQKind').value = isLongCat ? 'long' : 'choice';
        $('newQOptsWrap').classList.toggle('hidden', $('newQKind').value === 'long');
      });
    }
    if ($('btnSubmitAddQ')) {
      $('btnSubmitAddQ').addEventListener('click', () => {
        const prompt = $('newQPrompt').value.trim();
        if (!prompt) return alert('请先填写题干！');
        const cat = $('newQCat').value;
        const isLong = $('newQKind').value === 'long';
        const diff = $('newQDiff').value;
        const subType = $('newQSub').value.trim() || '自定义录入题';
        const ansRaw = $('newQAns').value.trim();
        const stepsRaw = $('newQSteps').value.trim();
        const pitfall = $('newQPitfall').value.trim() || '仔细核对推导步骤与符号。';

        const q = {
          id: `custom-${Date.now()}`,
          category: cat,
          subType,
          difficulty: diff,
          isLong,
          isOnline: true,
          prompt,
          hint: pitfall,
          steps: stepsRaw ? stepsRaw.split(/\r?\n/).map(s => s.trim()).filter(Boolean) : ['请对照标准答案自行核对关键步骤。'],
          pitfall
        };

        if (!isLong) {
          const fields = [0, 1, 2, 3].map(i => $('newQOpt' + i).value.trim());
          const selected = Number($('newQCorrect').value);
          if (!fields[selected]) return alert('请填写选中的正确选项');
          const opts = fields.filter(Boolean);
          q.options = opts;
          q.correctIndex = fields.slice(0, selected).filter(Boolean).length;
          q.answerLatex = ansRaw || opts[q.correctIndex].replace(/^\$+|\$+$/g, '');
        } else {
          q.answerLatex = ansRaw || '\\text{见下方详细解析}';
        }

        normalizeQuestionMath(q);
        if (!progress.valid(q)) return alert('请填写至少两个不同的选项，并检查正确答案');
        state.onlineBank.questions.unshift(q);
        state.onlineBank.lastSync = new Date().toLocaleString('zh-CN');
        saveOnlineBank();

        // 清空表单、关闭弹窗并立刻跳转刷这道新题
        ['newQSub', 'newQPrompt', 'newQOpt0', 'newQOpt1', 'newQOpt2', 'newQOpt3', 'newQAns', 'newQSteps', 'newQPitfall'].forEach(id => {
          if ($(id)) $(id).value = '';
        });
        closeAddModal();
        switchView('practice');
        loadQuestion(q);
      });
    }
    $('btnScratchToggle').addEventListener('click', () => {
      switchView('practice');
      $('scratchCard').classList.toggle('hidden');
      $('btnScratchToggle').classList.toggle('active');
    });
    $('btnThemeToggle').addEventListener('click', () => {
      const cur = document.documentElement.getAttribute('data-theme');
      applyTheme(cur === 'dark' ? 'light' : 'dark');
    });

    // 单元/难度/模式切换
    $('unitPills').addEventListener('click', e => {
      const btn = e.target.closest('.unit-pill');
      if (!btn) return;
      $('unitPills').querySelectorAll('.unit-pill').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.category = btn.dataset.cat;
      loadQuestion();
    });

    $('diffGroup').addEventListener('click', e => {
      const btn = e.target.closest('.seg-btn');
      if (!btn) return;
      $('diffGroup').querySelectorAll('.seg-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.difficulty = btn.dataset.diff;
      loadQuestion();
    });

    $('modeGroup').addEventListener('click', e => {
      const btn = e.target.closest('.seg-btn');
      if (!btn) return;
      $('modeGroup').querySelectorAll('.seg-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.mode = btn.dataset.mode;
      loadQuestion(state.currentQ, { recordHistory: false });
    });

    $('chkDynamic').addEventListener('change', e => { state.dynamicEnabled = e.target.checked; });
    if ($('chkLiveAi')) {
      $('chkLiveAi').addEventListener('change', e => {
        state.liveAiStream = e.target.checked;
        saveState();
        if (state.liveAiStream) maybePrefetchLiveAiQuestions(false);
        updateLiveStreamBadge();
      });
    }
    if ($('liveStreamStatus')) {
      $('liveStreamStatus').addEventListener('click', () => {
        livePrefetchCooldownUntil = 0;
        maybePrefetchLiveAiQuestions(true);
      });
    }

    // 题目卡片操作
    const btnToggleWrong = $('btnToggleWrong');
    if (btnToggleWrong) {
      btnToggleWrong.addEventListener('click', () => {
        const q = state.currentQ;
        if (!q) return;
        const idx = state.wrongBank.findIndex(x => x.id === q.id);
        if (idx >= 0) state.wrongBank.splice(idx, 1);
        else state.wrongBank.unshift(q);
        saveState();
        updateWrongButton();
      });
    }

    $('btnFav').addEventListener('click', () => {
      const q = state.currentQ;
      const idx = state.favBank.findIndex(x => x.id === q.id);
      if (idx >= 0) state.favBank.splice(idx, 1);
      else state.favBank.unshift(q);
      saveState();
      updateFavButton();
    });

    $('btnHint').addEventListener('click', () => {
      globalThis.Study?.hint();
      $('hintBox').classList.toggle('hidden');
      renderMath($('hintBox'));
    });

    if ($('btnSimilarQ')) $('btnSimilarQ').addEventListener('click', generateSimilarVariantQuestion);
    $('btnAiNew').addEventListener('click', generateAiSingle);

    $('btnRevealAnswer').addEventListener('click', () => {
      if (state.answered) return;
      state.answered = true;
      if (audit.ungraded(state.currentQ)) return showReference();
      showSolution('neutral', '请对照标准答案与分步解析，点击下方自评：');
      $('selfJudge').classList.remove('hidden');
    });

    $('btnMarkRight').addEventListener('click', () => {
      if (audit.ungraded(state.currentQ) || $('selfJudge').classList.contains('hidden')) return;
      state.stats.total += 1;
      state.stats.correct += 1;
      state.stats.streakAt = Date.now();
      state.stats.streak += 1;
      markQuestionSeen(state.currentQ);
      gradedAttempts.set(state.currentQ, true);
      recordTopicResult(state.currentQ, true);
      saveState();
      $('selfJudge').classList.add('hidden');
      $('resultBanner').className = 'result-banner ok';
      $('resultBanner').textContent = '✓ 已记录本次自评';
    });

    $('btnMarkWrong').addEventListener('click', () => {
      if (audit.ungraded(state.currentQ) || $('selfJudge').classList.contains('hidden')) return;
      state.stats.total += 1;
      state.stats.streakAt = Date.now();
      state.stats.streak = 0;
      markQuestionSeen(state.currentQ);
      gradedAttempts.set(state.currentQ, false);
      recordTopicResult(state.currentQ, false);
      addWrong(state.currentQ);
      saveState();
      $('selfJudge').classList.add('hidden');
      $('resultBanner').className = 'result-banner err';
      $('resultBanner').textContent = '已收入错题本！';
    });

    $('btnSaveNote').addEventListener('click', () => {
      if (!state.currentQ) return;
      state.noteTimes[state.currentQ.id] = Date.now();
      state.notes[state.currentQ.id] = $('noteInput').value.trim();
      saveState();
      alert('笔记已保存！');
    });

    async function runAiQuestionAssist(customPrompt) {
      if (!state.currentQ) return;
      const ask = customPrompt || $('aiAskInput').value.trim();
      if (!ask) return;
      $('btnAiAsk').disabled = true;
      if ($('btnAiExplain')) $('btnAiExplain').disabled = true;
      $('aiReplyBox').classList.remove('hidden');
      $('aiReplyBox').textContent = 'AI 正在分析题目，请稍候...';
      try {
        const reply = await callAI([
          {
            role: 'system',
            content: '你是同济《高等数学》上册金牌助教。请用清晰、通俗、零跳步的简体中文分步骤讲解（按 1. 2. 3. 层次分明，不要堆砌多余分隔线或乱用井号），重点讲清“为什么想到这一步”和“易错点”，数学公式用 $...$ 或 $$...$$。'
          },
          {
            role: 'user',
            content: `题目：${state.currentQ.prompt}\n参考答案：${state.currentQ.answerLatex}\n已有解析：${(state.currentQ.steps || []).join('；')}\n\n学生要求：${ask}`
          }
        ]);
        renderRichTextWithMath($('aiReplyBox'), reply);
      } catch (e) {
        $('aiReplyBox').textContent = '请求失败：' + e.message;
      } finally {
        $('btnAiAsk').disabled = false;
        if ($('btnAiExplain')) $('btnAiExplain').disabled = false;
      }
    }

    $('btnAiAsk').addEventListener('click', () => runAiQuestionAssist());
    $('aiAskInput').addEventListener('keydown', e => {
      if (e.key === 'Enter') runAiQuestionAssist();
    });
    if ($('btnAiExplain')) {
      $('btnAiExplain').addEventListener('click', () =>
        runAiQuestionAssist('这道题我不太会，请详细剖析解题思路、核心公式、每一步的推导原因，以及考试中容易踩的坑。')
      );
    }

    if ($('btnPrev')) $('btnPrev').addEventListener('click', goPrevQuestion);
    $('btnSkip').addEventListener('click', () => loadQuestion());
    $('btnNext').addEventListener('click', goNextQuestion);

    // 智能薄弱点与错题定向出题事件
    if ($('btnPracticeWeak')) $('btnPracticeWeak').addEventListener('click', practiceWeakTopic);
    if ($('btnAiWeakAdd')) $('btnAiWeakAdd').addEventListener('click', () => generateTargetedAiQuestions($('btnAiWeakAdd')));
    if ($('btnReviewAiDrill')) $('btnReviewAiDrill').addEventListener('click', () => generateTargetedAiQuestions($('btnReviewAiDrill')));

    // 模考事件
    $('btnStartExam').addEventListener('click', startExam);
    $('btnSubmitExam').addEventListener('click', finishExam);
    $('btnExamPrev').addEventListener('click', () => {
      if (state.exam.index > 0) { state.exam.index--; renderExamQuestion(); }
    });
    $('btnExamNext').addEventListener('click', () => {
      if (state.exam.index < state.exam.questions.length - 1) { state.exam.index++; renderExamQuestion(); }
      else finishExam();
    });
    $('btnRestartExam').addEventListener('click', () => {
      $('examResultCard').classList.add('hidden');
      $('examSetupCard').classList.remove('hidden');
    });

    // 错题收藏事件
    $('reviewTabGroup').addEventListener('click', e => {
      const btn = e.target.closest('.seg-btn');
      if (!btn) return;
      $('reviewTabGroup').querySelectorAll('.seg-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.reviewTab = btn.dataset.list;
      renderReviewList();
    });
    $('reviewDue').addEventListener('click', () => {
      const q = state.wrongBank.filter(q => dueTime(q) <= Date.now()).sort((a,b) => dueTime(a) - dueTime(b))[0];
      if (!q) return renderSchedule();
      switchView('practice');
      loadQuestion(q);
    });
    setInterval(() => { if (state.view === 'review') renderSchedule(); }, 30000);
    $('btnExportMd').addEventListener('click', exportReviewMarkdown);
    $('btnClearList').addEventListener('click', () => {
      if (!confirm('确认清空当前列表吗？')) return;
      if (state.reviewTab === 'wrong') state.wrongBank = [];
      else state.favBank = [];
      saveState();
      renderReviewList();
    });

    // 联网与设置事件
    const presetRow = $('aiPresetRow');
    if (presetRow) {
      presetRow.addEventListener('click', e => {
        const btn = e.target.closest('[data-preset]');
        if (!btn) return;
        const p = btn.dataset.preset;
        if (p === 'gemini') {
          $('aiBaseUrl').value = 'https://generativelanguage.googleapis.com/v1beta';
          $('aiModel').value = 'gemini-3.8-flash';
        } else if (p === 'qwen') {
          $('aiBaseUrl').value = 'https://dashscope.aliyuncs.com/compatible-mode/v1';
          $('aiModel').value = 'qwen-plus';
        } else {
          $('aiBaseUrl').value = '';
          $('aiModel').value = '';
          $('aiBaseUrl').focus();
        }
      });
    }
    $('btnPullBank').addEventListener('click', () => pullRemoteBank(false));
    $('btnAiBatchBank').addEventListener('click', batchAiExpandBank);
    if ($('btnClearAiBank')) {
      $('btnClearAiBank').addEventListener('click', () => {
        const before = state.onlineBank.questions.length;
        state.onlineBank.questions = state.onlineBank.questions.filter(q => !q.isAiGenerated);
        const removed = before - state.onlineBank.questions.length;
        saveOnlineBank();
        $('syncLog').textContent = removed > 0 ? `已清理 ${removed} 道旧 AI 生成题，内置题库与手动录入题均完整保留。` : '当前题库中没有需要清理的 AI 生成题。';
      });
    }
    $('btnSaveAi').addEventListener('click', () => {
      localStorage.setItem(AI_KEY, JSON.stringify({
        baseUrl: $('aiBaseUrl').value.trim(),
        model: $('aiModel').value.trim(),
        apiKey: $('aiApiKey').value.trim()
      }));
      if ($('aiTestLog')) $('aiTestLog').textContent = '配置已保存！';
      updateLiveStreamBadge();
      maybePrefetchLiveAiQuestions(false);
      alert('联网 AI 配置已保存！');
    });
    const btnDetect = $('btnDetectModel');
    if (btnDetect) {
      btnDetect.addEventListener('click', async () => {
        const apiKey = $('aiApiKey').value.trim();
        const baseUrl = $('aiBaseUrl').value.trim() || 'https://generativelanguage.googleapis.com/v1beta';
        const preferred = $('aiModel').value.trim();
        if (!apiKey) return alert('请先粘入你的 Gemini API Key');
        btnDetect.disabled = true;
        if ($('aiTestLog')) $('aiTestLog').textContent = '正在拉取模型列表并逐个实测可用性...';
        try {
          const { model: working } = await findWorkingGeminiModel(apiKey, preferred, msg => {
            if ($('aiTestLog')) $('aiTestLog').textContent = msg;
          });
          $('aiBaseUrl').value = 'https://generativelanguage.googleapis.com/v1beta';
          $('aiModel').value = working;
          localStorage.setItem(AI_KEY, JSON.stringify({
            baseUrl: 'https://generativelanguage.googleapis.com/v1beta',
            model: working,
            apiKey
          }));
          if ($('aiTestLog')) $('aiTestLog').textContent = `实测通过（200 OK）！已锁定当前账号真正可用的模型：${working}`;
        } catch (err) {
          if ($('aiTestLog')) $('aiTestLog').textContent = err.message;
        } finally {
          btnDetect.disabled = false;
        }
      });
    }
    $('btnClearAi').addEventListener('click', () => {
      localStorage.removeItem(AI_KEY);
      $('aiBaseUrl').value = ''; $('aiModel').value = ''; $('aiApiKey').value = '';
      alert('已清空 AI 配置');
    });
    $('btnExportJson').addEventListener('click', () => {
      const payload = {
        studyLog: globalThis.Study?.exportLog(),
        exportedAt: new Date().toISOString(),
        stats: state.stats,
        wrongBank: state.wrongBank,
        favBank: state.favBank,
        notes: state.notes,
        noteTimes: state.noteTimes,
        reviews: state.reviews,
        seenIds: state.seenIds,
        weakMap: state.weakMap,
        onlineBank: state.onlineBank
      };
      downloadFile('同济高数上刷题备份.json', JSON.stringify(payload, null, 2), 'application/json');
    });
    $('inputImportJson').addEventListener('change', e => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const d = JSON.parse(Study.decode(reader.result));
          globalThis.Study?.importLog(d.studyLog);
          if (d.stats) state.stats = d.stats;
          if (Array.isArray(d.wrongBank)) state.wrongBank = d.wrongBank.map(normalizeQuestionMath);
          if (Array.isArray(d.favBank)) state.favBank = d.favBank.map(normalizeQuestionMath);
          if (d.notes) {
            state.notes = d.notes;
            state.noteTimes = d.noteTimes || {};
          }
          if (d.reviews) state.reviews = d.reviews;
          if (Array.isArray(d.seenIds)) state.seenIds = d.seenIds;
          if (d.weakMap) state.weakMap = d.weakMap;
          if (Array.isArray(d.onlineBank?.questions)) state.onlineBank = {...d.onlineBank,questions:d.onlineBank.questions.map(normalizeQuestionMath)};
          saveState(); saveOnlineBank();
          alert('数据导入成功！');
        } catch (_) { alert('JSON 文件格式不正确'); }
      };
      reader.readAsArrayBuffer(file);
    });
    $('btnResetStats').addEventListener('click', () => {
      if (!confirm('确认重置做题统计（已刷数、正确率、连胜）吗？')) return;
      state.stats = { total: 0, correct: 0, streak: 0, streakAt: Date.now() };
      saveState();
    });

    // 快捷键
    document.addEventListener('keydown', e => {
      if (state.view !== 'practice') return;
      if (e.defaultPrevented || e.isComposing || e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
      if (e.key === 'Enter' && e.target.closest('button, a, summary, [contenteditable]')) return;
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) return;
      if (['1', '2', '3', '4'].includes(e.key) && state.mode === 'choice' && !state.answered) {
        submitChoice(Number(e.key) - 1);
      } else if (e.key.toLowerCase() === 'h') {
        globalThis.Study?.hint();
        $('hintBox').classList.toggle('hidden');
        renderMath($('hintBox'));
      } else if (e.key === 'ArrowLeft') {
        goPrevQuestion();
      } else if (e.key === 'Enter' && state.answered) {
        goNextQuestion();
      }
    });

    window.addEventListener('online', updateNetBadge);
    window.addEventListener('offline', updateNetBadge);
  }

  // 公式引擎不可用时，不让未排版的题目参与作答或计分。
  function showMathFailure(error) {
    console.error('公式排版失败', error);
    if ($('mathFailure')) return;
    const panel = document.createElement('main');
    panel.id = 'mathFailure';
    panel.className = 'card';
    panel.setAttribute('role', 'alert');
    panel.textContent = '公式排版暂时不可用。请联网重新加载，保留本机学习记录。';
    const retry = document.createElement('button');
    retry.className = 'btn btn-primary';
    retry.textContent = '重新加载';
    retry.onclick = async () => {
      try { await (await navigator.serviceWorker?.getRegistration())?.update(); } catch {}
      location.reload();
    };
    panel.append(retry);
    const style = document.createElement('style');
    style.textContent = 'body > :not(#mathFailure) { display:none!important } #mathFailure { margin:20px; padding:20px } #mathFailure button { display:block; margin-top:16px }';
    document.head.append(style);
    document.body.append(panel);
  }

  // ==================== 初始化 ====================
  window.addEventListener('DOMContentLoaded', () => {
    if (typeof typeset !== 'function' || !window.katex?.renderToString) return showMathFailure('KaTeX');
    loadAll();
    updateNetBadge();
    updateCounters();
    initScratchpad();
    bindEvents();
    loadQuestion();

    if (window.SuiteCloudSync) {
      window.SuiteCloudSync.register({
        openHub(due) {
          if (!due) return true;
          renderSchedule();
          if ($('reviewDue').disabled) return false;
          $('reviewDue').click();
          return true;
        },
        appId: 'math',
        appName: '同济高数上 · 智能刷题学习台',
        fileName: 'tongji-math-sync.json',
        exportPayload(meta, H) {
          return {
            stats: state.stats,
            _cntTotal: H.prepareLocalCounter(meta, 'total', state.stats.total),
            _cntCorrect: H.prepareLocalCounter(meta, 'correct', state.stats.correct),
            wrongBank: state.wrongBank || [],
            _trWrong: H.prepareLocalListTrack(meta, 'wrong', state.wrongBank || [], q => q && q.id),
            favBank: state.favBank || [],
            _trFav: H.prepareLocalListTrack(meta, 'fav', state.favBank || [], q => q && q.id),
            notes: state.notes || {},
            noteTimes: state.noteTimes,
            reviews: state.reviews,
            seenIds: state.seenIds,
            weakMap: state.weakMap || {},
            onlineBank: state.onlineBank || { questions: [] }
          };
        },
        importAndMerge(remote, meta, H) {
          if (!remote || typeof remote !== 'object') return;
          const rs = remote.stats || {};
          const tot = H.mergeCounter(meta, 'total', state.stats.total, remote._cntTotal, rs.total);
          const cor = Math.min(tot, H.mergeCounter(meta, 'correct', state.stats.correct, remote._cntCorrect, rs.correct));
          state.stats.total = tot;
          state.stats.correct = cor;
          const currentId = state.currentQ?.id;
          const unchanged = $('noteInput').value === (state.notes[currentId] || '');
          progress.merge(state, remote);
          if (unchanged && currentId) $('noteInput').value = state.notes[currentId] || '';
          state.wrongBank = H.mergeTrackedList(meta, 'wrong', state.wrongBank || [], remote.wrongBank || [], remote._trWrong, q => q && q.id)
            .map(q => normalizeQuestionMath(q));
          state.favBank = H.mergeTrackedList(meta, 'fav', state.favBank || [], remote.favBank || [], remote._trFav, q => q && q.id)
            .map(q => normalizeQuestionMath(q));
          if (remote.onlineBank && Array.isArray(remote.onlineBank.questions)) {
            const seen = new Set((state.onlineBank.questions || []).map(q => q && q.id));
            remote.onlineBank.questions.forEach(q => {
              if (q && q.id && !seen.has(q.id)) {
                state.onlineBank.questions.push(normalizeQuestionMath(q));
                seen.add(q.id);
              }
            });
          }
          saveState({ skipSync: true });
          saveOnlineBank({ skipSync: true });
          if (state.view === 'review') renderReviewList();
          updateFavButton();
          updateWrongButton();
        }
      });
    }
    // 联网时静默检查一次在线题库源（若走 HTTP 服务则自动合并最新题）
    if (navigator.onLine && location.protocol.startsWith('http')) {
      pullRemoteBank(true);
    }
    // 注册 PWA 离线缓存 Service Worker（支持 HTTPS 与本地服务）
    if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }
    const savedExam = Study.exam.restore();
    if (savedExam) {
      state.exam = savedExam.paper;
      switchView('exam');
      resumePaper(savedExam.deadline);
    }
    setTimeout(() => renderMath(document.body), 400);
  });
})();

// 交卷或换题时布局会立即移动，避免第二下误点新出现的控件。保留键盘操作和双指缩放。
(() => {
  let last = null;
  document.addEventListener('click', e => {
    if (!e.detail) return;
    if (last && e.timeStamp - last.time < 350 && Math.hypot(e.clientX - last.x, e.clientY - last.y) < 24) {
      e.preventDefault();
      e.stopImmediatePropagation();
      return;
    }
    const button = e.target.closest('button');
    last = button && /^(btnSubmitExam|btnQuitExam|btnSubmitQuiz|btnQuizNext|btnExamNext|btnNextQ|btnNextWord|btnNext|btnStartQuiz|btnStartExam|btnRevealSelf|btnRevealAnswer)$/.test(button.id)
      ? { time: e.timeStamp, x: e.clientX, y: e.clientY } : null;
  }, true);
})();
