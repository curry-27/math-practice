// 同济版《高等数学》上册 · 大容量扩展题库（第三篇：165+ 道确定性精确题库，使静态总题库突破 320+ 题）
(function () {
  if (!window.MathBank) return;

  function gcd(a, b) {
    a = Math.abs(a); b = Math.abs(b);
    while (b) { const t = b; b = a % b; a = t; }
    return a || 1;
  }

  function frac(num, den) {
    if (den < 0) { num = -num; den = -den; }
    const g = gcd(num, den);
    num /= g; den /= g;
    if (den === 1) return `${num}`;
    return num < 0 ? `-\\frac{${-num}}{${den}}` : `\\frac{${num}}{${den}}`;
  }

  // 确定性旋转正确答案位置（保证 A/B/C/D 均匀分布且刷新不乱序）
  function makeOpts(seed, correct, d1, d2, d3) {
    const raw = [correct, d1, d2, d3];
    const uniq = [];
    for (const x of raw) {
      if (!uniq.includes(x)) uniq.push(x);
    }
    let pad = 7;
    while (uniq.length < 4) {
      const candidate = `$${pad++}$`;
      if (!uniq.includes(candidate)) uniq.push(candidate);
    }
    const shift = seed % 4;
    const rotated = [];
    for (let i = 0; i < 4; i++) {
      rotated.push(uniq[(i - shift + 4) % 4]);
    }
    return { options: rotated, correctIndex: shift };
  }

  const EXTRA_PART3 = [];
  let seq = 1;

  // ==================== 一、第1章 极限（+30题） ====================
  // 1) lim_{x->0} (1 - cos(ax)) / (b x^2) = a^2 / (2b)
  [[2, 1], [3, 2], [4, 3], [5, 2], [6, 5]].forEach(([a, b], idx) => {
    const ans = frac(a * a, 2 * b);
    const { options, correctIndex } = makeOpts(seq++, `$${ans}$`, `$${frac(a, 2 * b)}$`, `$${frac(a * a, b)}$`, `$${frac(a, b)}$`);
    EXTRA_PART3.push({
      id: `ext-lim-cos-${idx + 1}`, category: 'limit', subType: '等价无穷小（1-cos ax）', difficulty: '基础',
      prompt: `计算极限：$$\\lim_{x \\to 0} \\frac{1 - \\cos ${a}x}{${b === 1 ? '' : b}x^2}$$`,
      options, correctIndex, answerLatex: ans,
      hint: `利用 $1 - \\cos(${a}x) \\sim \\frac{1}{2}(${a}x)^2 = ${frac(a * a, 2)}x^2$。`,
      steps: [
        `【第一步 · 识别题型】当 $x \\to 0$ 时，分子 $1-\\cos(${a}x) \\to 0$，分母 $${b === 1 ? '' : b}x^2 \\to 0$，属于 $\\frac{0}{0}$ 型未定式。`,
        `【第二步 · 等价无穷小替换】把 $${a}x$ 看成整体 $u$，由常用等价无穷小 $1 - \\cos u \\sim \\frac{1}{2}u^2$ 得：$$1 - \\cos(${a}x) \\sim \\frac{1}{2}(${a}x)^2 = ${frac(a * a, 2)}x^2$$`,
        `【第三步 · 约分求极限】代入原式约去 $x^2$：$$\\lim_{x \\to 0} \\frac{${frac(a * a, 2)}x^2}{${b === 1 ? '' : b}x^2} = ${ans}$$`
      ],
      pitfall: '系数 $a$ 在平方里面，别忘算 $a^2$！'
    });
  });

  // 2) lim_{x->0} (e^{ax} - 1 - ax) / (b x^2) = a^2 / (2b)
  [[2, 1], [3, 1], [2, 3], [4, 5], [3, 4]].forEach(([a, b], idx) => {
    const ans = frac(a * a, 2 * b);
    const { options, correctIndex } = makeOpts(seq++, `$${ans}$`, `$${frac(a, b)}$`, `$${frac(a * a, b)}$`, `$0$`);
    EXTRA_PART3.push({
      id: `ext-lim-exp-${idx + 1}`, category: 'limit', subType: '泰勒展开 / 洛必达（指数差）', difficulty: '提高',
      prompt: `计算极限：$$\\lim_{x \\to 0} \\frac{e^{${a}x} - 1 - ${a}x}{${b === 1 ? '' : b}x^2}$$`,
      options, correctIndex, answerLatex: ans,
      hint: `展开 $e^{${a}x} = 1 + ${a}x + \\frac{1}{2}(${a}x)^2 + o(x^2)$。`,
      steps: [
        `【第一步 · 判型】当 $x \\to 0$ 时分子分母均趋于 $0$（$\\frac{0}{0}$ 型），且分子存在加减抵消，不能直接对 $e^{${a}x}-1$ 单独做等价替换。`,
        `【第二步 · 泰勒展开】将 $e^u = 1 + u + \\frac{1}{2}u^2 + o(u^2)$ 代入 $u = ${a}x$：$$e^{${a}x} = 1 + ${a}x + \\frac{1}{2}(${a}x)^2 + o(x^2) = 1 + ${a}x + ${frac(a * a, 2)}x^2 + o(x^2)$$`,
        `【第三步 · 化简求极限】减去 $1 + ${a}x$ 后分子剩 $${frac(a * a, 2)}x^2 + o(x^2)$，除以分母 $${b === 1 ? '' : b}x^2$ 得极限为 $${ans}$。`
      ],
      pitfall: '用泰勒展开直接取二次项最稳，别漏除 $2!$。'
    });
  });

  // 3) lim_{x->inf} (1 + a/x)^{bx} = e^{ab}
  [[3, 2], [-3, 4], [5, 2], [-4, 3], [2, 5]].forEach(([a, b], idx) => {
    const exp = a * b;
    const ans = `e^{${exp}}`;
    const s = a > 0 ? `+ \\frac{${a}}{x}` : `- \\frac{${-a}}{x}`;
    const { options, correctIndex } = makeOpts(seq++, `$${ans}$`, `$e^{${-exp}}$`, `$e^{${a + b}}$`, `$1$`);
    EXTRA_PART3.push({
      id: `ext-lim-e-${idx + 1}`, category: 'limit', subType: '第二重要极限（1^∞型）', difficulty: '基础',
      prompt: `计算极限：$$\\lim_{x \\to \\infty} \\left(1 ${s}\\right)^{${b}x}$$`,
      options, correctIndex, answerLatex: ans,
      hint: `指数部分极限 $= \\lim_{x\\to\\infty} (${b}x)\\cdot\\left(\\frac{${a}}{x}\\right) = ${exp}$。`,
      steps: [
        `【第一步 · 判型】当 $x \\to \\infty$ 时，底数 $1 ${s} \\to 1$，指数 $${b}x \\to \\infty$，属于 $1^\\infty$ 型未定式。`,
        `【第二步 · 凑第二重要极限】套用 $\\lim_{u\\to\\infty}\\left(1+\\frac{1}{u}\\right)^u = e$，把指数凑成 $\\frac{x}{${a}}$ 再乘回 $\\frac{${a}\\cdot ${b}x}{x}$：$$\\left(1 ${s}\\right)^{${b}x} = \\left[\\left(1 ${s}\\right)^{\\frac{x}{${a}}}\\right]^{${exp}}$$`,
        `【第三步 · 得结果】中括号内极限为 $e$，外层指数为常数 $${exp}$，故原极限 $= ${ans}$。`
      ],
      pitfall: '正负号直接跟随括号内常数。'
    });
  });

  // 4) lim_{x->+inf} (sqrt(x^2 + ax) - x) = a/2
  [4, 6, 8, 5, 3].forEach((a, idx) => {
    const ans = frac(a, 2);
    const { options, correctIndex } = makeOpts(seq++, `$${ans}$`, `$${a}$`, `$0$`, `$+\\infty$`);
    EXTRA_PART3.push({
      id: `ext-lim-rad-${idx + 1}`, category: 'limit', subType: '分子有理化求极限', difficulty: '基础',
      prompt: `计算极限：$$\\lim_{x \\to +\\infty} \\left(\\sqrt{x^2 + ${a}x} - x\\right)$$`,
      options, correctIndex, answerLatex: ans,
      hint: `分子有理化得 $\\frac{${a}x}{\\sqrt{x^2+${a}x}+x}$。`,
      steps: [
        `【第一步 · 判型与有理化】当 $x \\to +\\infty$ 时为 $\\infty - \\infty$ 型，分子分母同乘共轭根式 $\\sqrt{x^2+${a}x}+x$：$$\\sqrt{x^2+${a}x}-x = \\frac{(x^2+${a}x)-x^2}{\\sqrt{x^2+${a}x}+x} = \\frac{${a}x}{\\sqrt{x^2+${a}x}+x}$$`,
        `【第二步 · 同除最高次幂 $x$】因为 $x \\to +\\infty$（$x>0$），$\\frac{\\sqrt{x^2+${a}x}}{x} = \\sqrt{1+\\frac{${a}}{x}}$，故原式化为：$$\\lim_{x\\to+\\infty}\\frac{${a}}{\\sqrt{1+\\frac{${a}}{x}}+1}$$`,
        `【第三步 · 取极限】当 $x\\to+\\infty$ 时 $\\frac{${a}}{x}\\to 0$，得 $\\frac{${a}}{\\sqrt{1+0}+1} = ${ans}$。`
      ],
      pitfall: '通用结论：$\\lim_{x\\to+\\infty}(\\sqrt{x^2+ax+b}-x) = \\frac{a}{2}$。'
    });
  });

  // 5) lim_{x->0} (ln(1+ax)) / (tan(bx)) = a/b
  [[4, 3], [5, 2], [7, 3], [2, 9], [6, 5]].forEach(([a, b], idx) => {
    const ans = frac(a, b);
    const { options, correctIndex } = makeOpts(seq++, `$${ans}$`, `$${frac(b, a)}$`, `$${a * b}$`, `$1$`);
    EXTRA_PART3.push({
      id: `ext-lim-ln-${idx + 1}`, category: 'limit', subType: '对数与正切等价替换', difficulty: '基础',
      prompt: `计算极限：$$\\lim_{x \\to 0} \\frac{\\ln(1 + ${a}x)}{\\tan ${b}x}$$`,
      options, correctIndex, answerLatex: ans,
      hint: `$\\ln(1+${a}x)\\sim ${a}x$，$\\tan ${b}x\\sim ${b}x$。`,
      steps: [
        `【第一步 · 识别乘除结构】当 $x \\to 0$ 时分子分母均趋于 $0$，且为纯商式，可直接对分子分母使用等价无穷小替换。`,
        `【第二步 · 等价替换】$\\ln(1+${a}x) \\sim ${a}x$，$\\tan(${b}x) \\sim ${b}x$。`,
        `【第三步 · 约分】$$\\lim_{x\\to 0}\\frac{${a}x}{${b}x} = ${ans}$$`
      ],
      pitfall: '分子分母都是乘除结构，可直接等价替换。'
    });
  });

  // 6) lim_{n->inf} (a^n + b^n)^{1/n} = max(a,b)
  [[3, 5], [4, 7], [2, 6], [5, 9], [3, 8]].forEach(([a, b], idx) => {
    const ans = `${Math.max(a, b)}`;
    const { options, correctIndex } = makeOpts(seq++, `$${ans}$`, `$${Math.min(a, b)}$`, `$${a + b}$`, `$1$`);
    EXTRA_PART3.push({
      id: `ext-lim-seq-${idx + 1}`, category: 'limit', subType: '夹逼准则求 n 次根号数列极限', difficulty: '提高',
      prompt: `计算数列极限：$$\\lim_{n \\to \\infty} \\sqrt[n]{${a}^n + ${b}^n}$$`,
      options, correctIndex, answerLatex: ans,
      hint: `放缩在 $${b}$ 与 $${b}\\cdot 2^{1/n}$ 之间。`,
      steps: [
        `【第一步 · 找最大底数放缩】因 $${b} > ${a} > 0$，对和式取下界（丢掉小项 $${a}^n$）与上界（把小项放大成大项 $${b}^n$）：$$\\sqrt[n]{${b}^n} < \\sqrt[n]{${a}^n + ${b}^n} < \\sqrt[n]{${b}^n + ${b}^n}$$`,
        `【第二步 · 化简左右两侧】左侧 $= ${b}$；右侧 $= \\sqrt[n]{2\\cdot ${b}^n} = ${b}\\cdot 2^{1/n}$。`,
        `【第三步 · 夹逼准则】因 $\\lim_{n\\to\\infty} 2^{1/n} = 1$，右侧极限也是 $${b}$，由夹逼准则得原极限 $= ${ans}$。`
      ],
      pitfall: '口诀：正数幂和开 $n$ 次方，极限取最大底数。'
    });
  });

  // ==================== 二、第2-3章 导数与中值（+25题） ====================
  // 1) 切线斜率 y = a x^3 + b x^2 + c 在 x = 1 处
  [[1, 2, 1], [2, -1, 3], [1, -3, 2], [3, 1, -2], [2, 2, 5]].forEach(([a, b, c], idx) => {
    const k = 3 * a + 2 * b;
    const bStr = b > 0 ? `+ ${b}x^2` : `- ${-b}x^2`;
    const cStr = c > 0 ? `+ ${c}` : `- ${-c}`;
    const { options, correctIndex } = makeOpts(seq++, `$${k}$`, `$${a + b + c}$`, `$${k + 2}$`, `$${3 * a + b}$`);
    EXTRA_PART3.push({
      id: `ext-der-tan-${idx + 1}`, category: 'derivative', subType: '曲线切线斜率', difficulty: '基础',
      prompt: `求曲线 $y = ${a === 1 ? '' : a}x^3 ${bStr} ${cStr}$ 在 $x = 1$ 处的切线斜率：`,
      options, correctIndex, answerLatex: `${k}`,
      hint: `先求导 $y' = ${3 * a}x^2 ${2 * b >= 0 ? '+ ' + 2 * b : '- ' + (-2 * b)}x$，再代入 $x=1$。`,
      steps: [
        `【第一步 · 明确几何意义】曲线在点 $x_0$ 处的切线斜率等于函数在该点的一阶导数值 $k = y'(x_0)$。`,
        `【第二步 · 逐项求导】对 $y = ${a === 1 ? '' : a}x^3 ${bStr} ${cStr}$ 求导（常数项导数为 $0$）：$$y'(x) = ${3 * a}x^2 ${2 * b >= 0 ? '+ ' + 2 * b : '- ' + (-2 * b)}x$$`,
        `【第三步 · 代入横坐标】令 $x = 1$ 得切线斜率：$$k = y'(1) = ${3 * a}\\times 1^2 ${2 * b >= 0 ? '+ ' + 2 * b : '- ' + (-2 * b)}\\times 1 = ${k}$$`
      ],
      pitfall: '常数项求导为 $0$，不要带入斜率计算。'
    });
  });

  // 2) 导数定义凑极限 lim_{h->0} (f(x0 + ah) - f(x0 - bh)) / h = (a+b) f'(x0)
  [[2, 1, 3], [4, 1, 2], [3, 2, 4], [5, 2, 2], [1, 3, 5]].forEach(([a, b, fp], idx) => {
    const val = (a + b) * fp;
    const { options, correctIndex } = makeOpts(seq++, `$${val}$`, `$${(a - b) * fp}$`, `$${a * fp}$`, `$${(a + b)}$`);
    EXTRA_PART3.push({
      id: `ext-der-def-${idx + 1}`, category: 'derivative', subType: '导数定义求极限', difficulty: '基础',
      prompt: `设 $f'(x_0) = ${fp}$，求极限：$$\\lim_{h \\to 0} \\frac{f(x_0 + ${a === 1 ? '' : a}h) - f(x_0 - ${b === 1 ? '' : b}h)}{h}$$`,
      options, correctIndex, answerLatex: `${val}`,
      hint: `分子自变量之差为 $(${a}+${b})h = ${a + b}h$。`,
      steps: [
        `【第一步 · 添减中心项 $f(x_0)$】将分子拆成两个标准导数定义式的差：$$\\frac{f(x_0+${a === 1 ? '' : a}h) - f(x_0) + f(x_0) - f(x_0-${b === 1 ? '' : b}h)}{h}$$`,
        `【第二步 · 凑齐自变量增量】分别将分母配成 $${a === 1 ? '' : a}h$ 和 $-${b === 1 ? '' : b}h$：$$${a}\\cdot\\frac{f(x_0+${a === 1 ? '' : a}h)-f(x_0)}{${a === 1 ? '' : a}h} + ${b}\\cdot\\frac{f(x_0-${b === 1 ? '' : b}h)-f(x_0)}{-${b === 1 ? '' : b}h}$$`,
        `【第三步 · 取极限】因 $f'(x_0) = ${fp}$，故原极限 $= (${a} + ${b})f'(x_0) = ${a + b} \\times ${fp} = ${val}$。`
      ],
      pitfall: '注意减负得正：$a - (-b) = a + b$。'
    });
  });

  // 3) 复合函数求导 (ln(ax^2 + b))' = 2ax / (ax^2 + b)
  [[1, 3], [2, 1], [3, 2], [4, 5], [5, 1]].forEach(([a, b], idx) => {
    const ans = `\\frac{${2 * a}x}{${a === 1 ? '' : a}x^2 + ${b}}`;
    const { options, correctIndex } = makeOpts(seq++, `$${ans}$`, `$\\frac{1}{${a === 1 ? '' : a}x^2 + ${b}}$`, `$\\frac{${a}x}{${a === 1 ? '' : a}x^2 + ${b}}$`, `$\\frac{${2 * a}}{${a === 1 ? '' : a}x^2 + ${b}}$`);
    EXTRA_PART3.push({
      id: `ext-der-ln-${idx + 1}`, category: 'derivative', subType: '复合对数函数求导', difficulty: '基础',
      prompt: `求函数 $y = \\ln(${a === 1 ? '' : a}x^2 + ${b})$ 的导数 $y'$：`,
      options, correctIndex, answerLatex: ans,
      hint: '链式法则：$(\\ln u)\' = \\frac{u\'}{u}$。',
      steps: [
        `【第一步 · 拆分内外层】设外层 $y = \\ln u$，内层 $u = ${a === 1 ? '' : a}x^2 + ${b}$。`,
        `【第二步 · 分别求导】外层导数 $\\frac{dy}{du} = \\frac{1}{u}$；内层导数 $u' = ${2 * a}x$。`,
        `【第三步 · 链式法则相乘】$$y' = \\frac{1}{u}\\cdot u' = ${ans}$$`
      ],
      pitfall: '链式法则切记乘以内层导数 $u\'$。'
    });
  });

  // 4) 参数方程一阶导 x = a t^2, y = b t^3 在 t = t0 处
  [[1, 1, 2], [2, 1, 2], [1, 2, 1], [3, 2, 2], [2, 3, 1]].forEach(([a, b, t0], idx) => {
    const ans = frac(3 * b * t0, 2 * a);
    const { options, correctIndex } = makeOpts(seq++, `$${ans}$`, `$${frac(3 * b, 2 * a)}$`, `$${frac(2 * a, 3 * b * t0)}$`, `$${frac(b * t0, a)}$`);
    EXTRA_PART3.push({
      id: `ext-der-param-${idx + 1}`, category: 'derivative', subType: '参数方程求导', difficulty: '基础',
      prompt: `设参数方程 $\\begin{cases} x = ${a === 1 ? '' : a}t^2 \\\\ y = ${b === 1 ? '' : b}t^3 \\end{cases}$，求 $t = ${t0}$ 时的 $\\frac{dy}{dx}$：`,
      options, correctIndex, answerLatex: ans,
      hint: `$\\frac{dy}{dx} = \\frac{y'(t)}{x'(t)} = \\frac{${3 * b}t^2}{${2 * a}t}$。`,
      steps: [
        `【第一步 · 对参数 $t$ 分别求导】$$x'(t) = ${2 * a}t, \\qquad y'(t) = ${3 * b}t^2$$`,
        `【第二步 · 套参数方程一阶导公式】$$\\frac{dy}{dx} = \\frac{y'(t)}{x'(t)} = \\frac{${3 * b}t^2}{${2 * a}t} = ${frac(3 * b, 2 * a)}t$$`,
        `【第三步 · 代入 $t = ${t0}$】$$\\left.\\frac{dy}{dx}\\right|_{t=${t0}} = ${frac(3 * b, 2 * a)}\\times ${t0} = ${ans}$$`
      ],
      pitfall: '是 $y\'(t)$ 在分子、$x\'(t)$ 在分母，别写反。'
    });
  });

  // 5) 拐点横坐标 y = x^3 - 3a x^2 + b -> x = a
  [[2, 1], [3, -2], [-1, 4], [-2, 5], [4, 0]].forEach(([a, b], idx) => {
    const p = -3 * a;
    const pStr = p > 0 ? `+ ${p}x^2` : `- ${-p}x^2`;
    const bStr = b === 0 ? '' : (b > 0 ? `+ ${b}` : `- ${-b}`);
    const ans = `x = ${a}`;
    const { options, correctIndex } = makeOpts(seq++, `$${ans}$`, `$x = ${-a}$`, `$x = ${2 * a}$`, `$x = 0$`);
    EXTRA_PART3.push({
      id: `ext-der-inf-${idx + 1}`, category: 'derivative', subType: '曲线拐点横坐标', difficulty: '基础',
      prompt: `求曲线 $y = x^3 ${pStr} ${bStr}$ 的拐点横坐标：`,
      options, correctIndex, answerLatex: ans,
      hint: `求二阶导 $y'' = 6x ${2 * p >= 0 ? '+ ' + 2 * p : '- ' + (-2 * p)} = 0$。`,
      steps: [
        `【第一步 · 求一阶导数】$y' = 3x^2 ${2 * p >= 0 ? '+ ' + 2 * p : '- ' + (-2 * p)}x$。`,
        `【第二步 · 求二阶导并令其为 0】$$y'' = 6x ${2 * p >= 0 ? '+ ' + 2 * p : '- ' + (-2 * p)} = 6(x ${a > 0 ? '- ' + a : '+ ' + (-a)}) = 0 \\implies x = ${a}$$`,
        `【第三步 · 检查凹凸性变号】当 $x < ${a}$ 时 $y'' < 0$（凸），当 $x > ${a}$ 时 $y'' > 0$（凹），二阶导在两侧异号，故拐点横坐标为 $${ans}$。`
      ],
      pitfall: '二阶导数为 $0$ 且左右变号才是拐点。'
    });
  });

  // ==================== 三、第4章 不定积分（+35题） ====================
  // 1) \int dx / (x^2 + a^2)
  [3, 4, 5, 6, 7].forEach((a, idx) => {
    const ans = `\\frac{1}{${a}}\\arctan\\frac{x}{${a}} + C`;
    const { options, correctIndex } = makeOpts(seq++, `$${ans}$`, `$\\arctan\\frac{x}{${a}} + C$`, `$\\frac{1}{${a * a}}\\arctan\\frac{x}{${a}} + C$`, `$\\ln(x^2+${a * a})+C$`);
    EXTRA_PART3.push({
      id: `ext-ind-atan-${idx + 1}`, category: 'indefinite', subType: '基本公式（arctan型）', difficulty: '基础',
      prompt: `求不定积分：$$\\int \\frac{1}{x^2 + ${a * a}} \\, dx$$`,
      options, correctIndex, answerLatex: ans,
      hint: `将 $${a * a}$ 看作 $${a}^2$，套用 $\\frac{1}{a}\\arctan\\frac{x}{a} + C$。`,
      steps: [
        `【第一步 · 识别基本积分模型】将分母写为 $x^2 + ${a}^2$，对应同济基本积分表中的 $\\int \\frac{dx}{x^2+a^2}$ 型（这里 $a = ${a}$）。`,
        `【第二步 · 提取系数凑标准形】提出 $\\frac{1}{${a * a}}$ 并凑 $d\\left(\\frac{x}{${a}}\\right)$：$$\\int \\frac{dx}{x^2+${a}^2} = \\frac{1}{${a}}\\int \\frac{d(x/${a})}{(x/${a})^2 + 1}$$`,
        `【第三步 · 套用公式得结果】由 $\\int \\frac{du}{u^2+1} = \\arctan u + C$ 得：$$${ans}$$`
      ],
      pitfall: '别把 $a^2$ 当成 $a$ 代入！'
    });
  });

  // 2) \int dx / sqrt(a^2 - x^2)
  [3, 4, 5, 6, 9].forEach((a, idx) => {
    const ans = `\\arcsin\\frac{x}{${a}} + C`;
    const { options, correctIndex } = makeOpts(seq++, `$${ans}$`, `$\\frac{1}{${a}}\\arcsin\\frac{x}{${a}} + C$`, `$${a}\\arcsin\\frac{x}{${a}} + C$`, `$\\arctan\\frac{x}{${a}} + C$`);
    EXTRA_PART3.push({
      id: `ext-ind-asin-${idx + 1}`, category: 'indefinite', subType: '基本公式（arcsin型）', difficulty: '基础',
      prompt: `求不定积分：$$\\int \\frac{1}{\\sqrt{${a * a} - x^2}} \\, dx$$`,
      options, correctIndex, answerLatex: ans,
      hint: `套用 $\\int \\frac{dx}{\\sqrt{a^2-x^2}} = \\arcsin\\frac{x}{a} + C$（前面无 $\\frac{1}{a}$）。`,
      steps: [
        `【第一步 · 识别标准形】将根号下写为 $${a}^2 - x^2$，对应基本积分公式 $\\int \\frac{dx}{\\sqrt{a^2-x^2}} = \\arcsin\\frac{x}{a} + C$（这里 $a = ${a}$）。`,
        `【第二步 · 凑微分推导】从根号中提出 $${a}$ 得 $\\int \\frac{dx}{${a}\\sqrt{1-(x/${a})^2}} = \\int \\frac{d(x/${a})}{\\sqrt{1-(x/${a})^2}}$（系数 $${a}$ 恰好约掉）。`,
        `【第三步 · 写出结果】直接积分得：$$${ans}$$`
      ],
      pitfall: '$\\arcsin\\frac{x}{a}$ 前面没有 $\\frac{1}{a}$！'
    });
  });

  // 3) \int dx / (x^2 - a^2)
  [2, 3, 4, 5, 6].forEach((a, idx) => {
    const ans = `\\frac{1}{${2 * a}}\\ln\\left|\\frac{x - ${a}}{x + ${a}}\\right| + C`;
    const { options, correctIndex } = makeOpts(seq++, `$${ans}$`, `$\\frac{1}{${2 * a}}\\ln\\left|\\frac{x + ${a}}{x - ${a}}\\right| + C$`, `$\\frac{1}{${a}}\\ln\\left|\\frac{x - ${a}}{x + ${a}}\\right| + C$`, `$\\ln|x^2 - ${a * a}| + C$`);
    EXTRA_PART3.push({
      id: `ext-ind-rat-${idx + 1}`, category: 'indefinite', subType: '有理分式裂项公式', difficulty: '基础',
      prompt: `求不定积分：$$\\int \\frac{1}{x^2 - ${a * a}} \\, dx$$`,
      options, correctIndex, answerLatex: ans,
      hint: `套用 $\\frac{1}{2a}\\ln\\left|\\frac{x-a}{x+a}\\right| + C$（这里 $a=${a}$）。`,
      steps: [
        `【第一步 · 因式分解并裂项】将分母分解为 $(x-${a})(x+${a})$，拆成两个简单分式之差：$$\\frac{1}{x^2-${a * a}} = \\frac{1}{${2 * a}}\\left(\\frac{1}{x-${a}} - \\frac{1}{x+${a}}\\right)$$`,
        `【第二步 · 逐项积分】$$\\frac{1}{${2 * a}}\\left(\\ln|x-${a}| - \\ln|x+${a}|\\right) + C$$`,
        `【第三步 · 合并对数】利用 $\\ln A - \\ln B = \\ln\\frac{A}{B}$ 化简得：$$${ans}$$`
      ],
      pitfall: '系数是 $\\frac{1}{2a}$ 不是 $\\frac{1}{a}$！'
    });
  });

  // 4) \int x e^{ax} dx = (ax - 1)/a^2 e^{ax} + C
  [2, 3, -2, -3, 4].forEach((a, idx) => {
    const c1 = frac(1, a);
    const c2 = frac(-1, a * a);
    const ans = `\\left(${c1}x ${c2}\\right)e^{${a}x} + C`;
    const { options, correctIndex } = makeOpts(seq++, `$${ans}$`, `$\\left(${c1}x + ${frac(1, a * a)}\\right)e^{${a}x} + C$`, `$(x - 1)e^{${a}x} + C$`, `$${c1}(x - 1)e^{${a}x} + C$`);
    EXTRA_PART3.push({
      id: `ext-ind-xexp-${idx + 1}`, category: 'indefinite', subType: '分部积分（x e^{ax}）', difficulty: '提高',
      prompt: `求不定积分：$$\\int x e^{${a}x} \\, dx$$`,
      options, correctIndex, answerLatex: ans,
      hint: `将 $e^{${a}x}dx$ 凑成 $${c1}d(e^{${a}x})$ 后分部积分。`,
      steps: [
        `【第一步 · 凑微分变形】把 $e^{${a}x}\\,dx$ 凑成 $${c1}\\,d(e^{${a}x})$，令 $u = x, \\; dv = e^{${a}x}\\,dx$（则 $v = ${c1}e^{${a}x}$）。`,
        `【第二步 · 套分部积分公式】$\\int u\\,dv = uv - \\int v\\,du$：$$\\int x e^{${a}x}\\,dx = ${c1}x e^{${a}x} - ${c1}\\int e^{${a}x}\\,dx$$`,
        `【第三步 · 算剩余积分】因为 $\\int e^{${a}x}\\,dx = ${c1}e^{${a}x} + C$，代入整理得：$$${ans}$$`
      ],
      pitfall: '第二次积分还会除以一次 $a$，所以常数项分母是 $a^2$！'
    });
  });

  // 5) \int dx / (ax + b) = (1/a) ln|ax+b| + C
  [[2, 1], [3, -2], [4, 5], [5, -1], [2, -7]].forEach(([a, b], idx) => {
    const bStr = b > 0 ? `+ ${b}` : `- ${-b}`;
    const ans = `\\frac{1}{${a}}\\ln|${a}x ${bStr}| + C`;
    const { options, correctIndex } = makeOpts(seq++, `$${ans}$`, `$\\ln|${a}x ${bStr}| + C$`, `$${a}\\ln|${a}x ${bStr}| + C$`, `$-\\frac{1}{(${a}x ${bStr})^2} + C$`);
    EXTRA_PART3.push({
      id: `ext-ind-lin-${idx + 1}`, category: 'indefinite', subType: '线性凑微分', difficulty: '基础',
      prompt: `求不定积分：$$\\int \\frac{1}{${a}x ${bStr}} \\, dx$$`,
      options, correctIndex, answerLatex: ans,
      hint: `凑微分 $dx = \\frac{1}{${a}}d(${a}x ${bStr})$。`,
      steps: [
        `【第一步 · 线性凑微分】令 $u = ${a}x ${bStr}$，则 $du = ${a}\\,dx \\implies dx = \\frac{1}{${a}}\\,du$。`,
        `【第二步 · 代入原积分】$$\\int \\frac{1}{${a}x ${bStr}}\\,dx = \\frac{1}{${a}}\\int \\frac{1}{u}\\,du = \\frac{1}{${a}}\\ln|u| + C$$`,
        `【第三步 · 回代原变量】将 $u = ${a}x ${bStr}$ 代回得：$$${ans}$$`
      ],
      pitfall: '线性凑微分千万别漏前面系数 $\\frac{1}{a}$。'
    });
  });

  // 6) \int cos(ax) dx and \int sin(ax) dx
  [2, 3, 4, 5, 6].forEach((a, idx) => {
    const isSin = idx % 2 === 0;
    const ans = isSin ? `-\\frac{1}{${a}}\\cos ${a}x + C` : `\\frac{1}{${a}}\\sin ${a}x + C`;
    const wrong1 = isSin ? `\\frac{1}{${a}}\\cos ${a}x + C` : `-\\frac{1}{${a}}\\sin ${a}x + C`;
    const wrong2 = isSin ? `-${a}\\cos ${a}x + C` : `${a}\\sin ${a}x + C`;
    const wrong3 = isSin ? `-\\cos ${a}x + C` : `\\sin ${a}x + C`;
    const { options, correctIndex } = makeOpts(seq++, `$${ans}$`, `$${wrong1}$`, `$${wrong2}$`, `$${wrong3}$`);
    EXTRA_PART3.push({
      id: `ext-ind-trig-${idx + 1}`, category: 'indefinite', subType: '三角函数凑微分', difficulty: '基础',
      prompt: `求不定积分：$$\\int ${isSin ? '\\sin' : '\\cos'} ${a}x \\, dx$$`,
      options, correctIndex, answerLatex: ans,
      hint: `凑微分 $dx = \\frac{1}{${a}}d(${a}x)$，注意 $\\sin$ 积分带负号。`,
      steps: [
        `【第一步 · 凑微分】令 $u = ${a}x$，则 $du = ${a}\\,dx \\implies dx = \\frac{1}{${a}}\\,du$。`,
        `【第二步 · 套三角积分公式】$$\\frac{1}{${a}}\\int ${isSin ? '\\sin' : '\\cos'} u\\,du = ${isSin ? `-\\frac{1}{${a}}\\cos u` : `\\frac{1}{${a}}\\sin u`} + C$$`,
        `【第三步 · 回代 $u = ${a}x$】得到最终结果：$$${ans}$$`
      ],
      pitfall: '区分求导与积分的符号：$\\int \\sin u\\,du = -\\cos u + C$。'
    });
  });

  // 7) \int x / (x^2 + k) dx = (1/2) ln(x^2 + k) + C
  [2, 3, 5, 7, 9].forEach((k, idx) => {
    const ans = `\\frac{1}{2}\\ln(x^2 + ${k}) + C`;
    const { options, correctIndex } = makeOpts(seq++, `$${ans}$`, `$\\ln(x^2 + ${k}) + C$`, `$\\frac{1}{${k}}\\ln(x^2 + ${k}) + C$`, `$\\arctan\\frac{x}{${k}} + C$`);
    EXTRA_PART3.push({
      id: `ext-ind-xrat-${idx + 1}`, category: 'indefinite', subType: '凑微分（x/(x²+k)）', difficulty: '基础',
      prompt: `求不定积分：$$\\int \\frac{x}{x^2 + ${k}} \\, dx$$`,
      options, correctIndex, answerLatex: ans,
      hint: `分子 $x\\,dx = \\frac{1}{2}d(x^2 + ${k})$。`,
      steps: [
        `【第一步 · 观察分子与分母导数关系】分母 $u = x^2 + ${k}$ 的微分是 $du = 2x\\,dx$，因此分子 $x\\,dx = \\frac{1}{2}\\,d(x^2 + ${k})$。`,
        `【第二步 · 换元积分】$$\\int \\frac{x}{x^2+${k}}\\,dx = \\frac{1}{2}\\int \\frac{du}{u} = \\frac{1}{2}\\ln|u| + C$$`,
        `【第三步 · 回代并去绝对值】因 $x^2 + ${k} > 0$ 恒成立，去掉绝对值得：$$${ans}$$`
      ],
      pitfall: '分子有 $x$ 时是对数型，分子为常数才是 $\\arctan$ 型！'
    });
  });

  // ==================== 四、第5-6章 定积分（+35题） ====================
  // 1) 对称区间 \int_{-a}^{a} (x^3 e^{x^2} + k x^2) dx = 2k a^3 / 3
  [[1, 6], [2, 3], [3, 1], [2, 6], [1, 9]].forEach(([a, k], idx) => {
    const val = (2 * k * a * a * a) / 3;
    const ans = `${val}`;
    const { options, correctIndex } = makeOpts(seq++, `$${ans}$`, `$${val / 2}$`, `$0$`, `$${val + k}$`);
    EXTRA_PART3.push({
      id: `ext-def-sym-${idx + 1}`, category: 'definite', subType: '对称区间奇偶性简化', difficulty: '基础',
      prompt: `计算定积分：$$\\int_{-${a}}^{${a}} \\left(x^3 e^{x^2} + ${k === 1 ? '' : k}x^2\\right) dx$$`,
      options, correctIndex, answerLatex: ans,
      hint: `奇函数 $x^3 e^{x^2}$ 积分为 $0$；偶函数化为 $2\\int_0^{${a}} ${k === 1 ? '' : k}x^2\\,dx$。`,
      steps: [
        `【第一步 · 利用对称区间拆奇偶】积分区间 $[-${a}, ${a}]$ 关于原点对称：第一项 $x^3 e^{x^2}$ 满足 $f(-x)=-f(x)$ 是奇函数，积分为 $0$；第二项 $${k === 1 ? '' : k}x^2$ 是偶函数。`,
        `【第二步 · 偶函数翻倍】原积分简化为：$$2\\int_0^{${a}} ${k === 1 ? '' : k}x^2\\,dx$$`,
        `【第三步 · 牛顿-莱布尼茨求值】$$2\\left[${frac(k, 3)}x^3\\right]_0^{${a}} = 2\\times ${frac(k * a * a * a, 3)} = ${ans}$$`
      ],
      pitfall: '偶函数别忘乘 $2$！'
    });
  });

  // 2) \int_0^{+\infty} e^{-ax} dx = 1/a
  [3, 4, 5, 6, 8].forEach((a, idx) => {
    const ans = frac(1, a);
    const { options, correctIndex } = makeOpts(seq++, `$${ans}$`, `$${a}$`, `$-${ans}$`, `发散`);
    EXTRA_PART3.push({
      id: `ext-def-imp-${idx + 1}`, category: 'definite', subType: '无穷限反常积分（指数衰减）', difficulty: '基础',
      prompt: `计算反常积分：$$\\int_{0}^{+\\infty} e^{-${a}x} \\, dx$$`,
      options, correctIndex, answerLatex: ans,
      hint: `原函数为 $-\\frac{1}{${a}}e^{-${a}x}$。`,
      steps: [
        `【第一步 · 按反常积分定义改写为极限】$$\\int_0^{+\\infty} e^{-${a}x}\\,dx = \\lim_{b \\to +\\infty} \\int_0^b e^{-${a}x}\\,dx$$`,
        `【第二步 · 求原函数并代上下限】原函数为 $-\\frac{1}{${a}}e^{-${a}x}$，代入 $0$ 和 $b$：$$\\lim_{b \\to +\\infty} \\left(-\\frac{1}{${a}}e^{-${a}b} - \\left(-\\frac{1}{${a}}e^0\\right)\\right)$$`,
        `【第三步 · 取极限】当 $b \\to +\\infty$ 时 $e^{-${a}b} \\to 0$，而 $e^0 = 1$，故原积分为 $${ans}$。`
      ],
      pitfall: '通用重要结论（拉普拉斯变换基础）：$\\int_0^{+\\infty} e^{-ax}dx = \\frac{1}{a}\\;(a>0)$。'
    });
  });

  // 3) 几何半圆面积 \int_{-R}^{R} sqrt(R^2 - x^2) dx = pi R^2 / 2
  [1, 3, 4, 5, 6].forEach((r, idx) => {
    const ans = frac(r * r, 2) + '\\pi';
    const cleanAns = r === 1 ? '\\frac{\\pi}{2}' : (r % 2 === 0 ? `${(r * r) / 2}\\pi` : `\\frac{${r * r}\\pi}{2}`);
    const { options, correctIndex } = makeOpts(seq++, `$${cleanAns}$`, `$${r * r}\\pi$`, `$${r}\\pi$`, `$${2 * r}\\pi$`);
    EXTRA_PART3.push({
      id: `ext-def-semi-${idx + 1}`, category: 'definite', subType: '几何意义求半圆定积分', difficulty: '基础',
      prompt: `计算定积分：$$\\int_{-${r}}^{${r}} \\sqrt{${r * r} - x^2} \\, dx$$`,
      options, correctIndex, answerLatex: cleanAns,
      hint: `被积函数是半径 $R = ${r}$ 的上半圆，面积为 $\\frac{1}{2}\\pi R^2$。`,
      steps: [
        `【第一步 · 识别几何图形】令 $y = \\sqrt{${r * r} - x^2} \\ge 0$，两边平方得 $x^2 + y^2 = ${r}^2$，说明曲线是圆心在原点、半径 $R = ${r}$ 的上半圆。`,
        `【第二步 · 对应积分区间】$x \\in [-${r}, ${r}]$ 恰好覆盖整个上半圆的水平跨度，故定积分等于该半圆面积。`,
        `【第三步 · 套半圆面积公式】$$S = \\frac{1}{2}\\pi R^2 = \\frac{1}{2}\\pi \\times ${r}^2 = ${cleanAns}$$`
      ],
      pitfall: '若是 $\\int_0^R$（四分之一圆），则为 $\\frac{1}{4}\\pi R^2$。'
    });
  });

  // 4) 变上限求导 d/dx \int_0^{x^k} cos(t) dt = k x^{k-1} cos(x^k)
  [2, 3, 4, 5, 6].forEach((k, idx) => {
    const powPrev = k - 1 === 1 ? 'x' : `x^{${k - 1}}`;
    const ans = `${k}${powPrev}\\cos(x^{${k}})`;
    const { options, correctIndex } = makeOpts(seq++, `$${ans}$`, `$\\cos(x^{${k}})$`, `$-${k}${powPrev}\\sin(x^{${k}})$`, `$${k}${powPrev}\\sin(x^{${k}})$`);
    EXTRA_PART3.push({
      id: `ext-def-var-${idx + 1}`, category: 'definite', subType: '变上限积分求导', difficulty: '基础',
      prompt: `设 $F(x) = \\int_{0}^{x^{${k}}} \\cos t \\, dt$，求 $F'(x)$：`,
      options, correctIndex, answerLatex: ans,
      hint: `上限代入被积函数再乘上限导数 $(x^{${k}})' = ${k}${powPrev}$。`,
      steps: [
        `【第一步 · 写出变上限求导公式】对 $F(x) = \\int_a^{\\varphi(x)} f(t)\\,dt$，有复合求导公式 $F'(x) = f(\\varphi(x))\\cdot \\varphi'(x)$。`,
        `【第二步 · 代入上限函数】将被积函数 $\\cos t$ 中的 $t$ 换成上限 $x^{${k}}$，得到 $\\cos(x^{${k}})$。`,
        `【第三步 · 乘以上限的导数】因为 $(x^{${k}})' = ${k}${powPrev}$，相乘即得：$$F'(x) = ${ans}$$`
      ],
      pitfall: '不要对被积函数 $\\cos t$ 本身求导！只需代入上限再乘上限导数。'
    });
  });

  // 5) \int_0^a dx / (x^2 + a^2) = pi / (4a)
  [2, 3, 4, 5, 6].forEach((a, idx) => {
    const ans = `\\frac{\\pi}{${4 * a}}`;
    const { options, correctIndex } = makeOpts(seq++, `$${ans}$`, `$\\frac{\\pi}{${2 * a}}$`, `$\\frac{\\pi}{4}$`, `$\\frac{\\pi}{${a}}$`);
    EXTRA_PART3.push({
      id: `ext-def-atan-${idx + 1}`, category: 'definite', subType: '牛顿-莱布尼茨（arctan）', difficulty: '基础',
      prompt: `计算定积分：$$\\int_{0}^{${a}} \\frac{1}{x^2 + ${a * a}} \\, dx$$`,
      options, correctIndex, answerLatex: ans,
      hint: `原函数为 $\\frac{1}{${a}}\\arctan\\frac{x}{${a}}$，上限代入得 $\\arctan 1 = \\frac{\\pi}{4}$。`,
      steps: [
        `【第一步 · 求被积函数的原函数】由基本公式 $\\int \\frac{dx}{x^2+a^2} = \\frac{1}{a}\\arctan\\frac{x}{a}+C$（$a=${a}$），得原函数 $F(x) = \\frac{1}{${a}}\\arctan\\frac{x}{${a}}$。`,
        `【第二步 · 代入上下限】$$F(${a}) - F(0) = \\frac{1}{${a}}\\arctan\\frac{${a}}{${a}} - \\frac{1}{${a}}\\arctan 0 = \\frac{1}{${a}}(\\arctan 1 - 0)$$`,
        `【第三步 · 代特殊角求值】因 $\\arctan 1 = \\frac{\\pi}{4}$，故结果为：$$\\frac{1}{${a}}\\cdot\\frac{\\pi}{4} = ${ans}$$`
      ],
      pitfall: '别漏乘原函数前面的 $\\frac{1}{a}$！'
    });
  });

  // 6) 平面面积 y = x^2 与 y = ax (a = 2, 3, 4, 5, 6) -> a^3 / 6
  [2, 3, 4, 5, 6].forEach((a, idx) => {
    const ans = frac(a * a * a, 6);
    const { options, correctIndex } = makeOpts(seq++, `$${ans}$`, `$${frac(a * a * a, 3)}$`, `$${frac(a * a, 6)}$`, `$${frac(a * a * a, 2)}$`);
    EXTRA_PART3.push({
      id: `ext-def-area-${idx + 1}`, category: 'definite', subType: '定积分求平面图形面积', difficulty: '基础',
      prompt: `求抛物线 $y = x^2$ 与直线 $y = ${a}x$ 所围成平面图形的面积：`,
      options, correctIndex, answerLatex: ans,
      hint: `交点为 $x = 0$ 和 $x = ${a}$，计算 $\\int_0^{${a}} (${a}x - x^2)\\,dx$。`,
      steps: [
        `【第一步 · 联立求交点】令 $x^2 = ${a}x \\implies x(x - ${a}) = 0$，解得两曲线交点横坐标为 $x = 0$ 和 $x = ${a}$。`,
        `【第二步 · 判断上下位置列积分】在 $[0, ${a}]$ 上直线 $y = ${a}x$ 在抛物线 $y = x^2$ 上方，故面积为：$$S = \\int_0^{${a}} (${a}x - x^2)\\,dx$$`,
        `【第三步 · 算定积分】$$S = \\left[\\frac{${a}}{2}x^2 - \\frac{1}{3}x^3\\right]_0^{${a}} = \\frac{${a * a * a}}{2} - \\frac{${a * a * a}}{3} = ${ans}$$`
      ],
      pitfall: `直线在抛物线上方，用 $${a}x - x^2$ 积分。`
    });
  });

  // 7) 旋转体体积 y = k x (0 <= x <= h) 绕 x 轴 -> pi k^2 h^3 / 3
  [[1, 3], [2, 3], [1, 2], [3, 1], [2, 2]].forEach(([k, h], idx) => {
    const num = k * k * h * h * h;
    const coef = frac(num, 3);
    const ans = coef === '1' ? '\\pi' : `${coef}\\pi`;
    const { options, correctIndex } = makeOpts(seq++, `$${ans}$`, `$${frac(num, 2)}\\pi$`, `$${num}\\pi$`, `$${frac(k * h * h, 2)}\\pi$`);
    EXTRA_PART3.push({
      id: `ext-def-vol-${idx + 1}`, category: 'definite', subType: '定积分求旋转体体积（圆锥）', difficulty: '基础',
      prompt: `求直线 $y = ${k === 1 ? '' : k}x$、$x = ${h}$ 与 $x$ 轴围成的三角形绕 $x$ 轴旋转一周所得体积：`,
      options, correctIndex, answerLatex: ans,
      hint: `套用 $V = \\pi\\int_0^{${h}} (${k === 1 ? '' : k}x)^2\\,dx$（也可直接用圆锥体积 $\\frac{1}{3}\\pi R^2 h$ 验算！）。`,
      steps: [
        `【第一步 · 套绕 $x$ 轴旋转体体积公式】$V = \\pi\\int_a^b [f(x)]^2\\,dx$，代入 $f(x) = ${k === 1 ? '' : k}x$ 与区间 $[0, ${h}]$：$$V = \\pi\\int_0^{${h}} (${k === 1 ? '' : k}x)^2\\,dx = \\pi\\int_0^{${h}} ${k * k === 1 ? '' : k * k}x^2\\,dx$$`,
        `【第二步 · 求原函数并代上下限】$$V = \\pi\\left[${frac(k * k, 3)}x^3\\right]_0^{${h}} = \\pi\\cdot ${frac(k * k, 3)}\\cdot ${h}^3$$`,
        `【第三步 · 化简结果】计算得旋转体体积 $V = ${ans}$。`
      ],
      pitfall: `算完可以用初等圆锥体积 $\\frac{1}{3}\\pi (${k * h})^2 \\cdot ${h}$ 秒速验算！`
    });
  });

  // ==================== 五、第7章 微分方程（+40题） ====================
  // 1) 二阶常系数齐次相异实根（10 组不同特征根）
  [
    [1, 3], [1, 4], [2, 3], [-1, 3], [-2, 3],
    [-1, -2], [-1, -3], [-2, -4], [2, -5], [3, -4]
  ].forEach(([r1, r2], idx) => {
    const p = -(r1 + r2);
    const q = r1 * r2;
    const pTerm = p === 0 ? '' : (p === 1 ? "+ y'" : (p === -1 ? "- y'" : (p > 0 ? `+ ${p}y'` : `- ${-p}y'`)));
    const qTerm = q > 0 ? `+ ${q}y` : `- ${-q}y`;
    const e1 = r1 === 1 ? 'e^x' : (r1 === -1 ? 'e^{-x}' : `e^{${r1}x}`);
    const e2 = r2 === 1 ? 'e^x' : (r2 === -1 ? 'e^{-x}' : `e^{${r2}x}`);
    const ans = `y = C_1 ${e1} + C_2 ${e2}`;
    const { options, correctIndex } = makeOpts(
      seq++,
      `$${ans}$`,
      `$y = C_1 e^{${-r1}x} + C_2 e^{${-r2}x}$`,
      `$y = (C_1 + C_2 x)${e1}$`,
      `$y = C_1 ${e1} + C_2 x ${e2}$`
    );
    EXTRA_PART3.push({
      id: `ext-ode-real-${idx + 1}`, category: 'ode', subType: '二阶常系数齐次（相异实根）', difficulty: '基础',
      prompt: `求微分方程的通解：$$y'' ${pTerm} ${qTerm} = 0$$`,
      options, correctIndex, answerLatex: ans,
      hint: `特征方程可因式分解，求两个不相等实根 $r_1=${r1}, r_2=${r2}$。`,
      steps: [
        `【第一步 · 写出特征方程】将 $y'', y', y$ 分别对应换成 $r^2, r, 1$，得特征方程：$$r^2 ${p === 0 ? '' : (p > 0 ? `+ ${p}r` : `- ${-p}r`)} ${q > 0 ? `+ ${q}` : `- ${-q}`} = 0$$`,
        `【第二步 · 求特征根】因式分解得 $(r ${r1 > 0 ? `- ${r1}` : `+ ${-r1}`})(r ${r2 > 0 ? `- ${r2}` : `+ ${-r2}`}) = 0$，解得两个不相等实根 $r_1 = ${r1}, \\; r_2 = ${r2}$。`,
        `【第三步 · 套相异实根通解公式】$y = C_1 e^{r_1 x} + C_2 e^{r_2 x}$，代入得：$$${ans}$$`
      ],
      pitfall: '用韦达定理校验：$r_1+r_2 = -p, \\; r_1 r_2 = q$。'
    });
  });

  // 2) 二阶常系数齐次重实根（6 组）
  [-5, -3, -1, 1, 3, 5].forEach((r, idx) => {
    const p = -2 * r;
    const q = r * r;
    const pTerm = p > 0 ? `+ ${p}y'` : `- ${-p}y'`;
    const er = r === 1 ? 'e^x' : (r === -1 ? 'e^{-x}' : `e^{${r}x}`);
    const ans = `y = (C_1 + C_2 x)${er}`;
    const { options, correctIndex } = makeOpts(
      seq++,
      `$${ans}$`,
      `$y = (C_1 + C_2 x)e^{${-r}x}$`,
      `$y = C_1 ${er} + C_2 e^{${-r}x}$`,
      `$y = C_1 ${er}$`
    );
    EXTRA_PART3.push({
      id: `ext-ode-dup-${idx + 1}`, category: 'ode', subType: '二阶常系数齐次（重实根）', difficulty: '基础',
      prompt: `求微分方程的通解：$$y'' ${pTerm} + ${q}y = 0$$`,
      options, correctIndex, answerLatex: ans,
      hint: `特征方程恰为完全平方 $(r ${r > 0 ? '- ' + r : '+ ' + (-r)})^2 = 0$。`,
      steps: [
        `【第一步 · 写出特征方程】$$r^2 ${p > 0 ? `+ ${p}r` : `- ${-p}r`} + ${q} = 0$$`,
        `【第二步 · 求重根】左边恰为完全平方 $(r ${r > 0 ? `- ${r}` : `+ ${-r}`})^2 = 0$，解得二重实根 $r_1 = r_2 = ${r}$。`,
        `【第三步 · 套重根通解公式】$y = (C_1 + C_2 x)e^{rx}$，代入得：$$${ans}$$`
      ],
      pitfall: '重实根通解别忘乘 $x$！'
    });
  });

  // 3) 二阶常系数齐次共轭复根（8 组：r = a ± bi）
  [
    [1, 1], [1, 3], [-1, 2], [-1, 3],
    [2, 1], [2, 3], [-2, 1], [0, 4]
  ].forEach(([a, b], idx) => {
    const p = -2 * a;
    const q = a * a + b * b;
    const pTerm = p === 0 ? '' : (p > 0 ? `+ ${p}y'` : `- ${-p}y'`);
    const expPrefix = a === 0 ? '' : (a === 1 ? 'e^x' : (a === -1 ? 'e^{-x}' : `e^{${a}x}`));
    const bx = b === 1 ? 'x' : `${b}x`;
    const ans = a === 0
      ? `y = C_1\\cos ${bx} + C_2\\sin ${bx}`
      : `y = ${expPrefix}(C_1\\cos ${bx} + C_2\\sin ${bx})`;
    const wrong1 = a === 0
      ? `y = C_1 e^{${b}x} + C_2 e^{-${b}x}`
      : `y = e^{${-a}x}(C_1\\cos ${bx} + C_2\\sin ${bx})`;
    const wrong2 = `y = e^{${b}x}(C_1\\cos ${Math.abs(a) || 2}x + C_2\\sin ${Math.abs(a) || 2}x)`;
    const wrong3 = `y = (C_1 + C_2 x)${expPrefix || `e^{${b}x}`}`;
    const { options, correctIndex } = makeOpts(seq++, `$${ans}$`, `$${wrong1}$`, `$${wrong2}$`, `$${wrong3}$`);
    EXTRA_PART3.push({
      id: `ext-ode-cplx-${idx + 1}`, category: 'ode', subType: '二阶常系数齐次（复根）', difficulty: '基础',
      prompt: `求微分方程的通解：$$y'' ${pTerm} + ${q}y = 0$$`,
      options, correctIndex, answerLatex: ans,
      hint: `配方法求特征根 $r = ${a} \\pm ${b === 1 ? '' : b}i$（$\\alpha=${a}, \\beta=${b}$）。`,
      steps: [
        `【第一步 · 写出特征方程并配方】$$r^2 ${p === 0 ? '' : (p > 0 ? `+ ${p}r` : `- ${-p}r`)} + ${q} = (r ${a === 0 ? '' : (a > 0 ? `- ${a}` : `+ ${-a}`)})^2 + ${b * b} = 0$$`,
        `【第二步 · 读出实部与虚部】解得共轭复根 $r = ${a} \\pm ${b === 1 ? '' : b}i$，即实部 $\\alpha = ${a}$，虚部 $\\beta = ${b}$。`,
        `【第三步 · 套复根通解公式】代入 $y = e^{\\alpha x}(C_1\\cos\\beta x + C_2\\sin\\beta x)$ 得：$$${ans}$$`
      ],
      pitfall: '实部 $\\alpha$ 在指数上，虚部 $\\beta$ 在三角函数里。'
    });
  });

  // 4) 一阶线性常系数 y' + ay = b 通解（8 组）
  [
    [1, 3], [2, 6], [3, 9], [-1, 4],
    [-2, 8], [4, 12], [-3, 6], [5, 10]
  ].forEach(([a, b], idx) => {
    const ys = b / a;
    const aTerm = a === 1 ? '+ y' : (a === -1 ? '- y' : (a > 0 ? `+ ${a}y` : `- ${-a}y`));
    const expStr = -a === 1 ? 'e^x' : (-a === -1 ? 'e^{-x}' : `e^{${-a}x}`);
    const ysStr = ys > 0 ? `+ ${ys}` : `- ${-ys}`;
    const ans = `y = C ${expStr} ${ysStr}`;
    const { options, correctIndex } = makeOpts(
      seq++,
      `$${ans}$`,
      `$y = C e^{${a}x} ${ysStr}$`,
      `$y = C ${expStr} ${ys > 0 ? '- ' + ys : '+ ' + (-ys)}$`,
      `$y = C ${expStr} + ${b}$`
    );
    EXTRA_PART3.push({
      id: `ext-ode-lin1-${idx + 1}`, category: 'ode', subType: '一阶常系数线性非齐次', difficulty: '基础',
      prompt: `求一阶线性微分方程的通解：$$y' ${aTerm} = ${b}$$`,
      options, correctIndex, answerLatex: ans,
      hint: `齐次通解为 $C ${expStr}$，常数特解为 $y^* = \\frac{${b}}{${a}} = ${ys}$！`,
      steps: [
        `【第一步 · 求对应齐次方程通解】先解齐次方程 $y' ${aTerm} = 0$，分离变量积分得齐次通解 $Y = C ${expStr}$。`,
        `【第二步 · 找常数特解】因为方程右端是常数 $${b}$，设特解 $y^* = k$（导数 $(y^*)' = 0$），代入原方程得 $${a}k = ${b} \\implies y^* = ${ys}$。`,
        `【第三步 · 叠加得非齐次通解】通解 $=$ 齐次通解 $+$ 特解：$$${ans}$$`
      ],
      pitfall: '常数右端方程 $y\'+ay=b$ 的特解直接就是 $y^*=b/a$，比背大公式快得多！'
    });
  });

  // 5) 二阶非齐次特解待定系数形式（8 组，涵盖 k=0,1,2 与多项式次数）
  [
    { eq: "y'' - 5y' + 6y = e^{2x}", ans: "y^* = A x e^{2x}", d: ["y^* = A e^{2x}", "y^* = A x^2 e^{2x}", "y^* = (Ax+B)e^{2x}"], h: "特征根为 $2, 3$，$\\lambda=2$ 为单根（$k=1$）。" },
    { eq: "y'' - 5y' + 6y = e^{4x}", ans: "y^* = A e^{4x}", d: ["y^* = A x e^{4x}", "y^* = A x^2 e^{4x}", "y^* = (Ax+B)e^{4x}"], h: "特征根为 $2, 3$，$\\lambda=4$ 不是特征根（$k=0$）。" },
    { eq: "y'' - 6y' + 9y = e^{3x}", ans: "y^* = A x^2 e^{3x}", d: ["y^* = A x e^{3x}", "y^* = A e^{3x}", "y^* = (Ax+B)e^{3x}"], h: "特征根为二重根 $r=3$，$\\lambda=3$ 重数 $k=2$。" },
    { eq: "y'' + 4y = \\cos 2x", ans: "y^* = x(A\\cos 2x + B\\sin 2x)", d: ["y^* = A\\cos 2x + B\\sin 2x", "y^* = A x\\cos 2x", "y^* = x^2(A\\cos 2x + B\\sin 2x)"], h: "特征根为 $\\pm 2i$，恰与右端共振（$k=1$），且正余弦必同设。" },
    { eq: "y'' + 4y = \\sin 3x", ans: "y^* = A\\cos 3x + B\\sin 3x", d: ["y^* = x(A\\cos 3x + B\\sin 3x)", "y^* = A\\sin 3x", "y^* = A\\cos 2x + B\\sin 2x"], h: "特征根为 $\\pm 2i$，$\\pm 3i$ 不是特征根（$k=0$）。" },
    { eq: "y'' - y' = x^2", ans: "y^* = x(ax^2 + bx + c)", d: ["y^* = ax^2 + bx + c", "y^* = a x^3", "y^* = x^2(ax^2 + bx + c)"], h: "特征根为 $0, 1$，右端对应 $\\lambda=0$ 为特征单根（$k=1$）！" },
    { eq: "y'' + 2y' + y = x e^{-x}", ans: "y^* = x^2(ax + b)e^{-x}", d: ["y^* = x(ax + b)e^{-x}", "y^* = (ax + b)e^{-x}", "y^* = a x^3 e^{-x}"], h: "特征根为二重根 $-1$，$\\lambda=-1$ 重数 $k=2$，多项式一次设 $ax+b$。" },
    { eq: "y'' - 4y = (x + 1)e^{2x}", ans: "y^* = x(ax + b)e^{2x}", d: ["y^* = (ax + b)e^{2x}", "y^* = x^2(ax + b)e^{2x}", "y^* = A x e^{2x}"], h: "特征根为 $\\pm 2$，$\\lambda=2$ 为单根（$k=1$）。" }
  ].forEach((item, idx) => {
    const { options, correctIndex } = makeOpts(seq++, `$${item.ans}$`, `$${item.d[0]}$`, `$${item.d[1]}$`, `$${item.d[2]}$`);
    EXTRA_PART3.push({
      id: `ext-ode-yp-${idx + 1}`, category: 'ode', subType: '二阶非齐次特解形式（待定系数）', difficulty: '提高',
      prompt: `用待定系数法求微分方程 $${item.eq}$ 的特解时，应设 $y^*$ 为：`,
      options, correctIndex, answerLatex: item.ans,
      hint: item.h,
      steps: [
        `【第一步 · 求齐次方程的特征根】先令方程右端为 $0$，解特征方程并确定所有特征根。`,
        `【第二步 · 对比右端项确定重数 $k$】${item.h}`,
        `【第三步 · 写出标准特解形式】套用待定系数模板（乘 $x^k$ 且多项式/正余弦系数设全），故应设：$$${item.ans}$$`
      ],
      pitfall: '务必先求齐次特征根确定重数 $k\\in\\{0,1,2\\}$，并把多项式或正余弦设全！'
    });
  });

  // 合并进入全局静态题库（去重）
  const exist = new Set(window.MathBank.STATIC_QUESTIONS.map(q => q.id));
  EXTRA_PART3.forEach(q => {
    if (!exist.has(q.id)) {
      window.MathBank.STATIC_QUESTIONS.push(q);
      exist.add(q.id);
    }
  });
})();
