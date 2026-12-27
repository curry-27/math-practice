// 同济高数上 · 智能刷题学习台（离线+联网实时更新题库、模考、错题收藏、公式速查、AI答疑）
(function () {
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
    currentQ: null,
    answered: false,
    stats: { total: 0, correct: 0, streak: 0 },
    wrongBank: [],
    favBank: [],
    notes: {},
    weakMap: {},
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
      timerId: null,
      secondsLeft: 0
    }
  };

  const $ = id => document.getElementById(id);

  // ==================== 数据持久化 ====================
  function loadAll() {
    try {
      const saved = JSON.parse(localStorage.getItem(STATE_KEY) || '{}');
      if (saved.stats) state.stats = { total: 0, correct: 0, streak: 0, ...saved.stats };
      if (Array.isArray(saved.wrongBank)) state.wrongBank = saved.wrongBank;
      if (Array.isArray(saved.favBank)) state.favBank = saved.favBank;
      if (saved.notes) state.notes = saved.notes;
      if (saved.weakMap && typeof saved.weakMap === 'object') state.weakMap = saved.weakMap;
    } catch (_) {}

    try {
      const ob = JSON.parse(localStorage.getItem(ONLINE_BANK_KEY) || '{}');
      if (Array.isArray(ob.questions)) {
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
  }

  function saveState(opts) {
    localStorage.setItem(
      STATE_KEY,
      JSON.stringify({
        stats: state.stats,
        wrongBank: state.wrongBank,
        favBank: state.favBank,
        notes: state.notes,
        weakMap: state.weakMap
      })
    );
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

  function getAllStaticPool() {
    const map = new Map();
    window.MathBank.STATIC_QUESTIONS.forEach(q => map.set(q.id, q));
    (state.onlineBank.questions || []).forEach(q => map.set(q.id, { ...q, isOnline: true }));
    return Array.from(map.values());
  }

  function updateCounters() {
    const poolSize = getAllStaticPool().length;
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
  }

  // ==================== 智能薄弱点追踪与富文本数学渲染 ====================
  function recordTopicResult(q, isCorrect) {
    if (!q || !q.category) return;
    const sub = String(q.subType || '基础题型').replace(/（随机.*?）|（联网新题）/g, '').trim() || '核心题型';
    const key = `${q.category}||${sub}`;
    const cur = state.weakMap[key] || { category: q.category, subType: sub, total: 0, wrong: 0, lastAt: 0 };
    cur.total += 1;
    if (!isCorrect) cur.wrong += 1;
    cur.lastAt = Date.now();
    state.weakMap[key] = cur;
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

  // 安全渲染 AI 返回的 Markdown + LaTeX（彻底消除界面里难看的 ###、**、*、--- 原始符号）
  function renderRichTextWithMath(container, rawText) {
    const mathTokens = [];
    let safe = String(rawText || '');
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
  function renderMath(target) {
    if (typeof window.renderMathInElement === 'function') {
      window.renderMathInElement(target, {
        delimiters: [
          { left: '$$', right: '$$', display: true },
          { left: '$', right: '$', display: false }
        ],
        throwOnError: false
      });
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
    if (!isLongCat && state.dynamicEnabled && state.difficulty !== '提高' && Math.random() < 0.35) {
      return window.MathBank.generateDynamicQuestion(state.category);
    }

    let pool = getAllStaticPool();
    if (state.category !== 'all') pool = pool.filter(q => q.category === state.category);
    if (state.difficulty !== 'all') pool = pool.filter(q => q.difficulty === state.difficulty);
    if (pool.length === 0) {
      if (isLongCat) {
        pool = getAllStaticPool().filter(q => q.category === state.category);
      } else {
        return window.MathBank.generateDynamicQuestion(state.category);
      }
    }

    const fresh = pool.filter(q => !state.recentIds.includes(q.id));
    const candidates = fresh.length ? fresh : pool;
    const chosen = candidates[Math.floor(Math.random() * candidates.length)];

    state.recentIds.push(chosen.id);
    if (state.recentIds.length > Math.max(3, Math.floor(pool.length * 0.6))) state.recentIds.shift();
    return chosen;
  }

  function updatePrevButton() {
    const btn = $('btnPrev');
    if (btn) btn.disabled = state.historyIndex <= 0;
  }

  function loadQuestion(q, opts = {}) {
    const recordHistory = opts.recordHistory !== false;
    const nextQ = q || pickNextQuestion();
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

    $('qPrompt').innerHTML = cur.prompt.replace(/\n/g, '<br/>');
    $('hintContent').textContent = cur.hint || '先判断所属题型，再套用公式。';
    $('hintBox').classList.add('hidden');
    $('solutionBox').classList.add('hidden');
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
    return String(str || '').trim().replace(/^\$+|\$+$/g, '').trim();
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
      li.textContent = s;
      list.appendChild(li);
    });
    $('pitfallText').textContent = q.pitfall || '检查符号与常数项。';
    $('solutionBox').classList.remove('hidden');
    renderMath($('solutionBox'));
  }

  function addWrong(q) {
    if (!state.wrongBank.some(item => item.id === q.id)) {
      state.wrongBank.unshift(q);
      if (state.wrongBank.length > 100) state.wrongBank.pop();
    }
    updateWrongButton();
  }

  function submitChoice(idx) {
    if (state.answered) return;
    state.answered = true;
    const q = state.currentQ;
    const ok = idx === q.correctIndex;

    $('optionsArea').querySelectorAll('.option-btn').forEach((btn, i) => {
      btn.disabled = true;
      if (i === q.correctIndex) btn.classList.add('correct');
      else if (i === idx && !ok) btn.classList.add('wrong');
    });

    state.stats.total += 1;
    recordTopicResult(q, ok);
    if (ok) {
      state.stats.correct += 1;
      state.stats.streak += 1;
      showSolution('ok', `✓ 回答正确！当前连胜 ${state.stats.streak} 题`);
    } else {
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

      const existingIds = new Set(getAllStaticPool().map(q => q.id));
      let added = 0;
      const merged = [...(state.onlineBank.questions || [])];
      data.questions.forEach(q => {
        if (q.id && q.prompt && !existingIds.has(q.id)) {
          merged.push({ ...q, isOnline: true });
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

    const baseObj = {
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
    };

    if (expectLong) {
      baseObj.isLong = true;
      return baseObj;
    }

    let opts = Array.isArray(q.options) ? q.options.map(o => String(o || '').trim()).filter(Boolean) : [];
    if (opts.length !== 4) throw new Error('AI 题目选项数量不是 4 个');

    // 重新随机打乱选项并确保正确答案与 answerLatex 完全一致，杜绝 AI 固定选 A 或答案对不上
    let idx = Number(q.correctIndex);
    if (!Number.isInteger(idx) || idx < 0 || idx > 3) idx = 0;
    const correctDisplay = `$${ans}$`;
    const distractors = opts.filter((_, i) => i !== idx && cleanAnswerLatex(opts[i]) !== ans);
    if (distractors.length < 3) throw new Error('AI 生成的干扰项与正确答案重复');

    const pool = [
      { text: correctDisplay, ok: true },
      ...distractors.slice(0, 3).map(d => ({ text: d.includes('$') ? d : `$${d}$`, ok: false }))
    ];
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }

    baseObj.options = pool.map(p => p.text);
    baseObj.correctIndex = pool.findIndex(p => p.ok);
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
    try {
      return JSON.parse(jsonText);
    } catch (_) {
      // 修复策略：扫描字符串内部，将非合法 JSON 转义以及常见 LaTeX 冲突命令（\frac, \tan, \to, \text, \right, \rho, \beta, \begin）的单反斜杠补为双反斜杠
      let fixed = '';
      let inStr = false;
      for (let i = 0; i < jsonText.length; i++) {
        const ch = jsonText[i];
        if (!inStr) {
          if (ch === '"') inStr = true;
          fixed += ch;
        } else {
          if (ch === '"') {
            inStr = false;
            fixed += ch;
          } else if (ch === '\\') {
            const next = jsonText[i + 1] || '';
            const rest = jsonText.slice(i + 1, i + 10);
            if (next === '\\' || next === '"' || next === '/') {
              fixed += '\\' + next;
              i++;
            } else if (next === 'u' && /^[0-9a-fA-F]{4}/.test(jsonText.slice(i + 2, i + 6))) {
              fixed += '\\u';
              i++;
            } else if (next === 'n' && !/^(eq|e\b|u\b|abla)/.test(rest)) {
              fixed += '\\n';
              i++;
            } else {
              // 其余如 \lim, \sin, \frac, \tan, \to, \text, \right, \beta, \begin 等全部视为 LaTeX 反斜杠进行转义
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

    // 离线或尚未填 API Key 时，直接走本地 325 题库同考点兜底，确保永远可用
    if (!hasAi) {
      const localSim = pickLocalSimilarQuestion(cur);
      loadQuestion(localSim);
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
            '只输出合法 JSON，严格按此字段顺序：',
            '{"subType":"考点（同考点变式）","difficulty":"基础或提高","prompt":"【证明题/应用大题】完整题干（公式用$包裹）","derivation":"内部严谨演算与验算","steps":["【采分点1 · ...】...","【采分点2 · ...】...","【采分点3 · ...】..."],"answerLatex":"核心结论或答案纯LaTeX（不含$）","hint":"一句切入思路提示","pitfall":"一句易错点提醒"}'
          ].join('\n')
        : [
            '你是严谨的同济大学《高等数学》（上册）命题教授。',
            '【任务】参考下面这道原题，命制一道【考点完全相同、解法相同、但更换数字/函数/系数】的 4 选项计算变式题，绝不照抄原题！',
            '【绝对规则1 · 先算后出选项】必须先写 prompt 和 derivation（完整演算并求导/代回原式验算 100% 准确），最后才写 steps、answerLatex（不含$）和 options！严禁先猜选项；严禁在 steps 中出现“哎呀、算错了、不对、选项里没有”等自言自语！',
            '【绝对规则2 · 零跳步保姆级解析】steps 必须包含 3~4 步完整零跳步推导（以“【第一步 · ...】”“【第二步 · ...】”“【第三步 · ...】”开头），不用 # 或 ** 符号；所有 LaTeX 反斜杠双写。',
            '只输出合法 JSON，严格按此字段顺序：',
            '{"subType":"考点（同考点变式）","difficulty":"基础或提高","prompt":"题干（公式用$包裹）","derivation":"内部精确计算与代回验算","steps":["【第一步 · 判型与思路】...","【第二步 · 关键变形】...","【第三步 · 逐步计算】..."],"answerLatex":"纯LaTeX精确答案（不含$）","options":["$精确答案$","$干扰1$","$干扰2$","$干扰3$"],"correctIndex":0,"hint":"一句思路提示","pitfall":"一句易错点"}'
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
      loadQuestion(validQ);
    } catch (e) {
      // 如果 AI 暂时不可用，体面地提示并允许用户决定或直接降级
      alert(`AI 同考点变式生成失败（${e.message}），已自动从本地题库为你抽出一道同考点题！`);
      loadQuestion(pickLocalSimilarQuestion(cur));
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
        '只输出合法 JSON，所有 LaTeX 反斜杠双写（如 \\\\frac、\\\\lim、\\\\sin），answerLatex 不要加 $ 符号。',
        '严格按此字段顺序输出：',
        '{"subType":"考点","difficulty":"基础或提高","prompt":"题干（公式用$包裹）","derivation":"内部验算：算出精确解并求导或代回原方程确认100%正确","steps":["【第一步 · 判型与思路】...","【第二步 · 关键变形】...","【第三步 · 逐步计算】..."],"answerLatex":"纯LaTeX精确答案（不含$）","options":["$精确答案$","$干扰1$","$干扰2$","$干扰3$"],"correctIndex":0,"hint":"一句提示","pitfall":"一句易错点"}'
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
        '每项严格按此字段顺序：{"category":"limit/indefinite/definite/ode","subType":"","difficulty":"基础或提高","prompt":"","derivation":"内部完整计算与代回验算","steps":["【第一步 · ...】...","【第二步 · ...】...","【第三步 · ...】..."],"answerLatex":"纯LaTeX不含$","options":["$精确答案$","$干扰1$","$干扰2$","$干扰3$"],"correctIndex":0,"hint":"","pitfall":""}'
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
        '字段顺序：{"category":"limit/derivative/indefinite/definite/ode","subType":"考点（标明针对薄弱点）","difficulty":"基础或提高","prompt":"","derivation":"内部精确演算与验算","steps":["【第一步 · ...】...","【第二步 · ...】...","【第三步 · ...】..."],"answerLatex":"纯LaTeX不含$","options":["$精确答案$","$干扰1$","$干扰2$","$干扰3$"],"correctIndex":0,"hint":"","pitfall":""}'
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
    let pool = getAllStaticPool().filter(q => Array.isArray(q.options) && q.options.length >= 2);
    if (cat !== 'all') pool = pool.filter(q => q.category === cat);

    // 乱序抽题，不够就用动态随机题补足
    const shuffled = [...pool].sort(() => Math.random() - 0.5);
    const chosen = shuffled.slice(0, count);
    while (chosen.length < count) {
      chosen.push(window.MathBank.generateDynamicQuestion(cat));
    }

    state.exam.questions = chosen;
    state.exam.answers = new Array(count).fill(-1);
    state.exam.index = 0;
    state.exam.secondsLeft = count * 120; // 每题 2 分钟

    $('examSetupCard').classList.add('hidden');
    $('examResultCard').classList.add('hidden');
    $('examRunningCard').classList.remove('hidden');

    if (state.exam.timerId) clearInterval(state.exam.timerId);
    state.exam.timerId = setInterval(() => {
      state.exam.secondsLeft--;
      const m = String(Math.floor(state.exam.secondsLeft / 60)).padStart(2, '0');
      const s = String(state.exam.secondsLeft % 60).padStart(2, '0');
      $('examTimer').textContent = `${m}:${s}`;
      if (state.exam.secondsLeft <= 0) finishExam();
    }, 1000);

    renderExamQuestion();
  }

  function renderExamQuestion() {
    const ex = state.exam;
    const q = ex.questions[ex.index];
    $('examProgressText').textContent = `第 ${ex.index + 1} / ${ex.questions.length} 题（${window.MathBank.CATEGORIES[q.category]?.short || '高数'}）`;
    $('examPrompt').textContent = q.prompt;

    const opts = $('examOptions');
    opts.innerHTML = '';
    const letters = ['A', 'B', 'C', 'D'];
    q.options.forEach((opt, i) => {
      const btn = document.createElement('button');
      btn.className = 'option-btn' + (ex.answers[ex.index] === i ? ' selected' : '');
      btn.innerHTML = `<span class="option-key">${letters[i]}</span><span class="opt-txt"></span>`;
      btn.querySelector('.opt-txt').textContent = opt;
      btn.addEventListener('click', () => {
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
    if (state.exam.timerId) clearInterval(state.exam.timerId);
    const ex = state.exam;
    let right = 0;
    const breakdown = $('examBreakdown');
    breakdown.innerHTML = '';

    ex.questions.forEach((q, i) => {
      const ok = ex.answers[i] === q.correctIndex;
      recordTopicResult(q, ok);
      if (ok) right++;
      else addWrong(q);

      const div = document.createElement('div');
      div.className = 'breakdown-item';
      div.innerHTML = `<div><strong>第 ${i + 1} 题</strong> · ${ok ? '<span style="color:var(--success)">✓ 正确</span>' : '<span style="color:var(--danger)">✗ 错误（已入错题本）</span>'}</div>
        <div class="bd-p"></div>
        <div>标准答案：$$${q.answerLatex}$$</div>`;
      div.querySelector('.bd-p').textContent = q.prompt;
      breakdown.appendChild(div);
    });

    const score = Math.round((right / ex.questions.length) * 100);
    $('examScoreNum').textContent = score;
    $('examScoreTitle').textContent = score >= 80 ? '表现优秀！继续保持' : score >= 60 ? '顺利及格，错题已归档' : '建议先回错题本巩固薄弱单元';
    $('examScoreSub').textContent = `共 ${ex.questions.length} 题，答对 ${right} 题，答错 ${ex.questions.length - right} 题。`;

    state.stats.total += ex.questions.length;
    state.stats.correct += right;
    saveState();

    $('examRunningCard').classList.add('hidden');
    $('examResultCard').classList.remove('hidden');
    renderMath($('examResultCard'));
  }

  // ==================== 错题与收藏列表 ====================
  function renderReviewList() {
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
      const note = state.notes[q.id] ? `<div class="callout callout-info">笔记：${state.notes[q.id]}</div>` : '';
      card.innerHTML = `
        <div class="q-badges">
          <span class="badge badge-primary">${window.MathBank.CATEGORIES[q.category]?.short || '高数'}</span>
          <span class="badge badge-soft">${q.subType || ''}</span>
        </div>
        <div class="rev-prompt"></div>
        <div><strong>标准答案：</strong>$${q.answerLatex}$</div>
        ${note}
        <div class="btn-row">
          <button class="btn btn-primary-soft btn-redo">去重刷此题</button>
          <button class="btn btn-ghost btn-del">移除</button>
        </div>`;
      card.querySelector('.rev-prompt').textContent = q.prompt;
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
    const blob = new Blob([content], { type: mime });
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
          const opts = [0, 1, 2, 3].map(i => $(`newQOpt${i}`).value.trim()).filter(Boolean);
          if (opts.length < 2) return alert('选择题请至少填写 2 个选项（或将题型切换为“主观大题”）。');
          q.options = opts;
          q.correctIndex = Math.min(Number($('newQCorrect').value) || 0, opts.length - 1);
          q.answerLatex = ansRaw || opts[q.correctIndex].replace(/^\$+|\$+$/g, '');
        } else {
          q.answerLatex = ansRaw || '\\text{见下方详细解析}';
        }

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
      $('hintBox').classList.toggle('hidden');
      renderMath($('hintBox'));
    });

    if ($('btnSimilarQ')) $('btnSimilarQ').addEventListener('click', generateSimilarVariantQuestion);
    $('btnAiNew').addEventListener('click', generateAiSingle);

    $('btnRevealAnswer').addEventListener('click', () => {
      if (state.answered) return;
      state.answered = true;
      showSolution('neutral', '请对照标准答案与分步解析，点击下方自评：');
      $('selfJudge').classList.remove('hidden');
    });

    $('btnMarkRight').addEventListener('click', () => {
      state.stats.total += 1;
      state.stats.correct += 1;
      state.stats.streak += 1;
      recordTopicResult(state.currentQ, true);
      saveState();
      $('selfJudge').classList.add('hidden');
      $('resultBanner').className = 'result-banner ok';
      $('resultBanner').textContent = '✓ 已记录掌握！';
    });

    $('btnMarkWrong').addEventListener('click', () => {
      state.stats.total += 1;
      state.stats.streak = 0;
      recordTopicResult(state.currentQ, false);
      addWrong(state.currentQ);
      saveState();
      $('selfJudge').classList.add('hidden');
      $('resultBanner').className = 'result-banner err';
      $('resultBanner').textContent = '已收入错题本！';
    });

    $('btnSaveNote').addEventListener('click', () => {
      if (!state.currentQ) return;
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
        $('syncLog').textContent = removed > 0 ? `已清理 ${removed} 道旧 AI 生成题，内置 325 题与手动录入题均完整保留。` : '当前题库中没有需要清理的 AI 生成题。';
      });
    }
    $('btnSaveAi').addEventListener('click', () => {
      localStorage.setItem(AI_KEY, JSON.stringify({
        baseUrl: $('aiBaseUrl').value.trim(),
        model: $('aiModel').value.trim(),
        apiKey: $('aiApiKey').value.trim()
      }));
      if ($('aiTestLog')) $('aiTestLog').textContent = '配置已保存！';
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
        exportedAt: new Date().toISOString(),
        stats: state.stats,
        wrongBank: state.wrongBank,
        favBank: state.favBank,
        notes: state.notes,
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
          const d = JSON.parse(reader.result);
          if (d.stats) state.stats = d.stats;
          if (Array.isArray(d.wrongBank)) state.wrongBank = d.wrongBank;
          if (Array.isArray(d.favBank)) state.favBank = d.favBank;
          if (d.notes) state.notes = d.notes;
          if (d.weakMap) state.weakMap = d.weakMap;
          if (d.onlineBank) state.onlineBank = d.onlineBank;
          saveState(); saveOnlineBank();
          alert('数据导入成功！');
        } catch (_) { alert('JSON 文件格式不正确'); }
      };
      reader.readAsText(file);
    });
    $('btnResetStats').addEventListener('click', () => {
      if (!confirm('确认重置做题统计（已刷数、正确率、连胜）吗？')) return;
      state.stats = { total: 0, correct: 0, streak: 0 };
      saveState();
    });

    // 快捷键
    document.addEventListener('keydown', e => {
      if (state.view !== 'practice') return;
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) return;
      if (['1', '2', '3', '4'].includes(e.key) && state.mode === 'choice' && !state.answered) {
        submitChoice(Number(e.key) - 1);
      } else if (e.key.toLowerCase() === 'h') {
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

  // ==================== 初始化 ====================
  window.addEventListener('DOMContentLoaded', () => {
    loadAll();
    updateNetBadge();
    updateCounters();
    initScratchpad();
    bindEvents();
    loadQuestion();

    if (window.SuiteCloudSync) {
      window.SuiteCloudSync.register({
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
            weakMap: state.weakMap || {},
            onlineBank: state.onlineBank || { questions: [] }
          };
        },
        importAndMerge(remote, meta, H) {
          if (!remote || typeof remote !== 'object') return;
          const rs = remote.stats || {};
          const tot = H.mergeCounter(meta, 'total', state.stats.total, remote._cntTotal, rs.total);
          const cor = Math.min(tot, H.mergeCounter(meta, 'correct', state.stats.correct, remote._cntCorrect, rs.correct));
          state.stats = {
            total: tot,
            correct: cor,
            streak: Math.max(state.stats.streak || 0, rs.streak || 0)
          };
          state.wrongBank = H.mergeTrackedList(meta, 'wrong', state.wrongBank || [], remote.wrongBank || [], remote._trWrong, q => q && q.id).slice(0, 150);
          state.favBank = H.mergeTrackedList(meta, 'fav', state.favBank || [], remote.favBank || [], remote._trFav, q => q && q.id).slice(0, 150);
          state.notes = Object.assign({}, remote.notes || {}, state.notes || {});
          if (remote.weakMap && typeof remote.weakMap === 'object') {
            Object.keys(remote.weakMap).forEach(k => {
              state.weakMap[k] = Math.max(Number(state.weakMap[k]) || 0, Number(remote.weakMap[k]) || 0);
            });
          }
          if (remote.onlineBank && Array.isArray(remote.onlineBank.questions)) {
            const seen = new Set((state.onlineBank.questions || []).map(q => q && q.id));
            remote.onlineBank.questions.forEach(q => {
              if (q && q.id && !seen.has(q.id)) {
                state.onlineBank.questions.push(q);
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
    setTimeout(() => renderMath(document.body), 400);
  });
})();
