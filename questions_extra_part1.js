// 同济版《高等数学》上册 · 大容量扩展题库（上篇：极限、导数与中值、不定积分 + 扩展动态随机模板）
(function () {
  if (!window.MathBank) return;

  const EXTRA_PART1 = [
    // ==================== 第1章 极限（+20题） ====================
    {
      id: 'lim-08', category: 'limit', subType: '高阶等价无穷小替换', difficulty: '基础',
      prompt: '计算极限：$$\\lim_{x \\to 0} \\frac{\\ln(1 + 3x)}{\\sin 2x}$$',
      options: ['$\\frac{3}{2}$', '$\\frac{2}{3}$', '$3$', '$1$'],
      correctIndex: 0, answerLatex: '\\frac{3}{2}',
      hint: '当 $x\\to 0$ 时，$\\ln(1+3x)\\sim 3x$，$\\sin 2x\\sim 2x$。',
      steps: ['分子分母乘除因子可直接等价替换：$$\\lim_{x\\to 0}\\frac{3x}{2x} = \\frac{3}{2}$$'],
      pitfall: '乘除因子才能直接等价替换，加减项不可随意替换。'
    },
    {
      id: 'lim-09', category: 'limit', subType: '等价无穷小 · 幂函数差', difficulty: '基础',
      prompt: '计算极限：$$\\lim_{x \\to 0} \\frac{\\sqrt{1 + 2x} - 1}{x}$$',
      options: ['$1$', '$2$', '$\\frac{1}{2}$', '$0$'],
      correctIndex: 0, answerLatex: '1',
      hint: '套用 $(1+u)^\\alpha - 1 \\sim \\alpha u$（这里 $\\alpha=\\frac{1}{2}, u=2x$）。',
      steps: ['$\\sqrt{1+2x}-1 = (1+2x)^{1/2}-1 \\sim \\frac{1}{2}\\cdot 2x = x$。', '原极限 $= \\lim_{x\\to 0}\\frac{x}{x} = 1$。'],
      pitfall: '牢记 $(1+x)^\\alpha - 1 \\sim \\alpha x$，能免去繁琐有理化。'
    },
    {
      id: 'lim-10', category: 'limit', subType: '泰勒展开求极限', difficulty: '提高',
      prompt: '计算极限：$$\\lim_{x \\to 0} \\frac{\\cos x - e^{-\\frac{1}{2}x^2}}{x^4}$$',
      options: ['$-\\frac{1}{12}$', '$\\frac{1}{12}$', '$-\\frac{1}{24}$', '$0$'],
      correctIndex: 0, answerLatex: '-\\frac{1}{12}',
      hint: '分母是 $x^4$，将 $\\cos x$ 与 $e^{-\\frac{1}{2}x^2}$ 都泰勒展开到 $x^4$ 项！',
      steps: [
        '$\\cos x = 1 - \\frac{1}{2}x^2 + \\frac{1}{24}x^4 + o(x^4)$。',
        '$e^{-\\frac{1}{2}x^2} = 1 - \\frac{1}{2}x^2 + \\frac{1}{2!}\\left(-\\frac{1}{2}x^2\\right)^2 + o(x^4) = 1 - \\frac{1}{2}x^2 + \\frac{1}{8}x^4 + o(x^4)$。',
        '相减得 $\\left(\\frac{1}{24} - \\frac{1}{8}\\right)x^4 + o(x^4) = -\\frac{1}{12}x^4 + o(x^4)$，故极限为 $-\\frac{1}{12}$。'
      ],
      pitfall: '展开到与分母同阶（$x^4$）即可，不要漏算 $e^u$ 展开中 $\\frac{u^2}{2!}$ 的系数 $\\frac{1}{8}$。'
    },
    {
      id: 'lim-11', category: 'limit', subType: '1^∞ 型未定式（含三角）', difficulty: '提高',
      prompt: '计算极限：$$\\lim_{x \\to 0} (\\cos x)^{\\frac{1}{x^2}}$$',
      options: ['$e^{-\\frac{1}{2}}$', '$e^{\\frac{1}{2}}$', '$1$', '$e^{-1}$'],
      correctIndex: 0, answerLatex: 'e^{-\\frac{1}{2}}',
      hint: '$1^\\infty$ 型直接算指数：$\\lim_{x\\to 0}\\frac{1}{x^2}(\\cos x - 1)$。',
      steps: [
        '指数极限 $= \\lim_{x\\to 0}\\frac{\\cos x - 1}{x^2} = \\lim_{x\\to 0}\\frac{-\\frac{1}{2}x^2}{x^2} = -\\frac{1}{2}$。',
        '因此原极限为 $e^{-\\frac{1}{2}}$。'
      ],
      pitfall: '注意是 $\\cos x - 1 \\sim -\\frac{1}{2}x^2$，带负号！'
    },
    {
      id: 'lim-12', category: 'limit', subType: '1^∞ 型未定式（分式底数）', difficulty: '基础',
      prompt: '计算极限：$$\\lim_{x \\to \\infty} \\left(\\frac{x + 3}{x - 1}\\right)^x$$',
      options: ['$e^4$', '$e^3$', '$e^2$', '$e^{-4}$'],
      correctIndex: 0, answerLatex: 'e^4',
      hint: '先识别为 $1^\\infty$ 型未定式，把底数拆成 $1 + \\frac{4}{x-1}$，再凑第二重要极限 $\\lim_{u\\to\\infty}(1+\\frac{1}{u})^u = e$。',
      steps: [
        '【第一步 · 判型】当 $x \\to \\infty$ 时，底数 $\\frac{x+3}{x-1} \\to 1$，指数 $x \\to \\infty$，属于 $1^\\infty$ 型未定式，目标凑第二重要极限 $\\lim_{u\\to\\infty}\\left(1+\\frac{1}{u}\\right)^u = e$。',
        '【第二步 · 底数凑成 $1+$ 无穷小】将分子配出分母：$$\\frac{x+3}{x-1} = \\frac{(x-1) + 4}{x-1} = 1 + \\frac{4}{x-1}$$',
        '【第三步 · 指数配出倒数】要让中括号里凑成 $\\left(1+\\frac{4}{x-1}\\right)^{\\frac{x-1}{4}}$，就在指数上先乘 $\\frac{x-1}{4}$ 再乘 $\\frac{4}{x-1}$ 保持不变：$$\\left(1 + \\frac{4}{x-1}\\right)^x = \\left[\\left(1 + \\frac{4}{x-1}\\right)^{\\frac{x-1}{4}}\\right]^{\\frac{4x}{x-1}}$$',
        '【第四步 · 分别求极限】中括号内极限等于 $e$；外层指数分子分母同除 $x$ 得 $\\lim_{x\\to\\infty}\\frac{4x}{x-1} = \\lim_{x\\to\\infty}\\frac{4}{1-1/x} = 4$，故原极限 $= e^4$。'
      ],
      pitfall: '熟练后可直接用 $1^\\infty$ 秒杀公式：$\\lim u^v = e^{\\lim v(u-1)}$，其中 $u-1 = \\frac{4}{x-1}$，注意分子是 $3-(-1)=4$ 不是 $2$。'
    },
    {
      id: 'lim-13', category: 'limit', subType: '∞ - ∞ 型通分化简', difficulty: '提高',
      prompt: '计算极限：$$\\lim_{x \\to 1} \\left(\\frac{1}{x - 1} - \\frac{1}{\\ln x}\\right)$$',
      options: ['$-\\frac{1}{2}$', '$\\frac{1}{2}$', '$0$', '$1$'],
      correctIndex: 0, answerLatex: '-\\frac{1}{2}',
      hint: '先通分为 $\\frac{\\ln x - (x-1)}{(x-1)\\ln x}$，再用换元 $t=x-1\\to 0$。',
      steps: [
        '令 $t = x - 1 \\to 0$，原式 $= \\lim_{t\\to 0}\\frac{\\ln(1+t) - t}{t\\ln(1+t)}$。',
        '因为 $\\ln(1+t) - t \\sim -\\frac{1}{2}t^2$，$t\\ln(1+t) \\sim t^2$，得极限为 $-\\frac{1}{2}$。'
      ],
      pitfall: '遇 $x\\to 1$ 优先换元 $t = x - 1 \\to 0$，立刻就能用所有熟悉的 $0$ 点等价无穷小！'
    },
    {
      id: 'lim-14', category: 'limit', subType: '0^0 型幂指函数极限', difficulty: '提高',
      prompt: '计算极限：$$\\lim_{x \\to 0^+} x^x$$',
      options: ['$1$', '$0$', '$e$', '$\\frac{1}{e}$'],
      correctIndex: 0, answerLatex: '1',
      hint: '取对数化为 $e^{\\lim_{x\\to 0^+} x\\ln x}$。',
      steps: [
        '$x^x = e^{x\\ln x}$。',
        '由洛必达法则知 $\\lim_{x\\to 0^+} x\\ln x = 0$，故原极限 $= e^0 = 1$。'
      ],
      pitfall: '所有幂指函数 $u(x)^{v(x)}$ 未定式第一步都是写成 $e^{v(x)\\ln u(x)}$。'
    },
    {
      id: 'lim-15', category: 'limit', subType: '已知极限反求参数（考研高频）', difficulty: '提高',
      prompt: '已知 $\\lim_{x \\to 0} \\frac{e^x + ax + b}{x^2} = \\frac{1}{2}$，则常数 $a, b$ 的值为：',
      options: ['$a = -1, \\; b = -1$', '$a = 1, \\; b = -1$', '$a = -1, \\; b = 1$', '$a = 0, \\; b = -1$'],
      correctIndex: 0, answerLatex: 'a = -1,\\; b = -1',
      hint: '分母趋于 $0$ 且极限存在，分子极限必为 $0$；把 $e^x$ 展开到 $x^2$ 项对比系数最快。',
      steps: [
        '$e^x + ax + b = (1+b) + (1+a)x + \\frac{1}{2}x^2 + o(x^2)$。',
        '要使除以 $x^2$ 后极限为 $\\frac{1}{2}$，必须令常数项与一次项系数为 $0$：$1+b=0, 1+a=0$，即 $a=-1, b=-1$。'
      ],
      pitfall: '用泰勒展开对齐系数比用两次洛必达法则更不容易漏条件。'
    },
    {
      id: 'lim-16', category: 'limit', subType: '无穷小阶的比较', difficulty: '基础',
      prompt: '当 $x \\to 0$ 时，与 $x^2$ 同阶的无穷小是：',
      options: ['$1 - \\cos 2x$', '$\\sin x - \\tan x$', '$\\ln(1 + x^2) - x^2$', '$\\sqrt{1 + x} - 1$'],
      correctIndex: 0, answerLatex: '1 - \\cos 2x',
      hint: '逐项求等价主部：$1-\\cos 2x \\sim \\frac{1}{2}(2x)^2 = 2x^2$。',
      steps: [
        '$1-\\cos 2x \\sim 2x^2$（二阶）；$\\sin x - \\tan x \\sim -\\frac{1}{2}x^3$（三阶）；',
        '$\\ln(1+x^2)-x^2 \\sim -\\frac{1}{2}x^4$（四阶）；$\\sqrt{1+x}-1 \\sim \\frac{1}{2}x$（一阶）。故选 A。'
      ],
      pitfall: '“同阶”只要求比值极限为非零常数，“等价”才要求比值极限等于 $1$。'
    },
    {
      id: 'lim-17', category: 'limit', subType: '间断点类型判断', difficulty: '基础',
      prompt: '函数 $f(x) = \\frac{\\sin x}{x}$ 的间断点 $x = 0$ 属于：',
      options: ['可去间断点', '跳跃间断点', '无穷间断点', '振荡间断点'],
      correctIndex: 0, answerLatex: '\\text{可去间断点}',
      hint: '求 $\\lim_{x\\to 0}\\frac{\\sin x}{x}$：极限存在且有限，仅在该点无定义。',
      steps: ['$\\lim_{x\\to 0}\\frac{\\sin x}{x} = 1$（左右极限存在且相等），但 $f(0)$ 无定义，故为第一类可去间断点。'],
      pitfall: '可去间断点和跳跃间断点统称为“第一类间断点”。'
    },
    {
      id: 'lim-18', category: 'limit', subType: '左右极限与跳跃间断点', difficulty: '基础',
      prompt: '函数 $f(x) = \\arctan\\frac{1}{x}$ 在 $x = 0$ 处的间断点类型是：',
      options: ['跳跃间断点', '可去间断点', '无穷间断点', '振荡间断点'],
      correctIndex: 0, answerLatex: '\\text{跳跃间断点}',
      hint: '分别求 $x\\to 0^+$ 和 $x\\to 0^-$ 时的左右极限。',
      steps: [
        '$\\lim_{x\\to 0^+}\\arctan\\frac{1}{x} = \\frac{\\pi}{2}$，$\\lim_{x\\to 0^-}\\arctan\\frac{1}{x} = -\\frac{\\pi}{2}$。',
        '左右极限均存在但不相等，故为第一类跳跃间断点。'
      ],
      pitfall: '遇到 $e^{1/x}$、$\\arctan(1/x)$、$|x|/x$ 时，在 $x=0$ 处必须分左右极限讨论！'
    },
    {
      id: 'lim-19', category: 'limit', subType: '指数函数单侧极限', difficulty: '基础',
      prompt: '计算极限：$$\\lim_{x \\to 0^+} \\frac{1}{1 + e^{1/x}}$$',
      options: ['$0$', '$1$', '$\\frac{1}{2}$', '不存在'],
      correctIndex: 0, answerLatex: '0',
      hint: '当 $x\\to 0^+$ 时，$\\frac{1}{x} \\to +\\infty$，故 $e^{1/x} \\to +\\infty$。',
      steps: ['当 $x\\to 0^+$ 时，$e^{1/x}\\to +\\infty$，故分母趋于 $+\\infty$，原极限为 $0$。'],
      pitfall: '注意区分 $x\\to 0^-$ 时 $e^{1/x}\\to 0$，此时极限为 $1$，所以双侧极限不存在。'
    },
    {
      id: 'lim-20', category: 'limit', subType: '数列极限 · 夹逼准则（n次根号）', difficulty: '提高',
      prompt: '计算数列极限：$$\\lim_{n \\to \\infty} \\sqrt[n]{2^n + 3^n}$$',
      options: ['$3$', '$2$', '$5$', '$1$'],
      correctIndex: 0, answerLatex: '3',
      hint: '把最大的底数 $3^n$ 提出来，或用夹逼准则放缩在 $3$ 和 $3\\sqrt[n]{2}$ 之间。',
      steps: [
        '放缩：$$3 = \\sqrt[n]{3^n} < \\sqrt[n]{2^n + 3^n} < \\sqrt[n]{3^n + 3^n} = 3\\cdot 2^{1/n}$$',
        '因为 $\\lim_{n\\to\\infty} 2^{1/n} = 1$，由夹逼准则得极限为 $3$。'
      ],
      pitfall: '口诀：$\\lim_{n\\to\\infty}\\sqrt[n]{a_1^n+a_2^n+\\cdots+a_k^n} = \\max(a_1,\\dots,a_k)$（$a_i>0$）。'
    },
    {
      id: 'lim-21', category: 'limit', subType: '定积分定义求数列极限（考研经典）', difficulty: '提高',
      prompt: '计算数列极限：$$\\lim_{n \\to \\infty} \\frac{1}{n} \\sum_{k=1}^{n} \\frac{1}{1 + \\frac{k}{n}}$$',
      options: ['$\\ln 2$', '$1$', '$\\frac{1}{2}$', '$\\frac{\\pi}{4}$'],
      correctIndex: 0, answerLatex: '\\ln 2',
      hint: '把 $\\frac{1}{n}$ 看作 $dx$，$\\frac{k}{n}$ 看作 $x$，化为 $[0,1]$ 上的定积分！',
      steps: [
        '由定积分定义：$$\\lim_{n\\to\\infty}\\frac{1}{n}\\sum_{k=1}^n \\frac{1}{1+k/n} = \\int_0^1 \\frac{1}{1+x}\\,dx$$',
        '计算积分：$[\\ln(1+x)]_0^1 = \\ln 2 - 0 = \\ln 2$。'
      ],
      pitfall: '看到 $\\frac{1}{n}\\sum f\\left(\\frac{k}{n}\\right)$ 立刻联想定积分 $\\int_0^1 f(x)dx$。'
    },
    {
      id: 'lim-22', category: 'limit', subType: '洛必达法则失效陷阱', difficulty: '提高',
      prompt: '计算极限：$$\\lim_{x \\to \\infty} \\frac{x + \\sin x}{x}$$',
      options: ['$1$', '$0$', '$\\infty$', '不存在'],
      correctIndex: 0, answerLatex: '1',
      hint: '直接拆项成 $1 + \\frac{\\sin x}{x}$，千万别对它用洛必达法则！',
      steps: [
        '拆项：$$\\lim_{x\\to\\infty}\\left(1 + \\frac{\\sin x}{x}\\right) = 1 + 0 = 1$$'
      ],
      pitfall: '若盲目用洛必达得 $\\lim(1+\\cos x)$ 振荡不存在，但洛必达求导后极限不存在不代表原极限不存在！'
    },
    {
      id: 'lim-23', category: 'limit', subType: '反三角等价无穷小', difficulty: '基础',
      prompt: '计算极限：$$\\lim_{x \\to 0} \\frac{\\arcsin 2x}{\\arctan 5x}$$',
      options: ['$\\frac{2}{5}$', '$\\frac{5}{2}$', '$1$', '$0$'],
      correctIndex: 0, answerLatex: '\\frac{2}{5}',
      hint: '当 $u\\to 0$ 时 $\\arcsin u \\sim u, \\; \\arctan u \\sim u$。',
      steps: ['$\\lim_{x\\to 0}\\frac{2x}{5x} = \\frac{2}{5}$。'],
      pitfall: '记住基础等价串：$\\sin x\\sim\\tan x\\sim\\arcsin x\\sim\\arctan x\\sim x$。'
    },
    {
      id: 'lim-24', category: 'limit', subType: 'x→-∞ 根式符号陷阱', difficulty: '提高',
      prompt: '计算极限：$$\\lim_{x \\to -\\infty} \\frac{\\sqrt{4x^2 + 1}}{x + 2}$$',
      options: ['$-2$', '$2$', '$4$', '$-4$'],
      correctIndex: 0, answerLatex: '-2',
      hint: '注意是 $x \\to -\\infty$，所以 $x < 0$，$\\sqrt{x^2} = |x| = -x$！',
      steps: [
        '当 $x < 0$ 时，$\\sqrt{4x^2+1} = -x\\sqrt{4 + \\frac{1}{x^2}}$。',
        '分子分母同除以 $x$：$$\\lim_{x\\to -\\infty}\\frac{-\\sqrt{4+1/x^2}}{1+2/x} = -2$$'
      ],
      pitfall: '考场高频坑：$x\\to -\\infty$ 时把 $x^2$ 提出来必须带负号！'
    },
    {
      id: 'lim-25', category: 'limit', subType: '指数差等价无穷小', difficulty: '基础',
      prompt: '计算极限：$$\\lim_{x \\to 0} \\frac{2^x - 1}{x}$$',
      options: ['$\\ln 2$', '$1$', '$2$', '$\\frac{1}{\\ln 2}$'],
      correctIndex: 0, answerLatex: '\\ln 2',
      hint: '套用 $a^x - 1 \\sim x\\ln a$（或用洛必达求导 $(2^x)\'=2^x\\ln 2$）。',
      steps: ['当 $x\\to 0$ 时，$2^x - 1 \\sim x\\ln 2$，故极限为 $\\ln 2$。'],
      pitfall: '一般底数 $a^x$ 求导或等价替换别漏乘 $\\ln a$。'
    },
    {
      id: 'lim-26', category: 'limit', subType: '连续性求未知参数', difficulty: '基础',
      prompt: '设 $f(x) = \\begin{cases} \\frac{\\sin 3x}{x}, & x \\neq 0 \\\\ k, & x = 0 \\end{cases}$ 在 $x=0$ 处连续，则 $k =$',
      options: ['$3$', '$1$', '$0$', '$\\frac{1}{3}$'],
      correctIndex: 0, answerLatex: '3',
      hint: '函数在 $x=0$ 连续等价于 $\\lim_{x\\to 0} f(x) = f(0)$。',
      steps: ['$k = f(0) = \\lim_{x\\to 0}\\frac{\\sin 3x}{x} = 3$。'],
      pitfall: '连续三要素：有定义、极限存在、极限等于函数值。'
    },
    {
      id: 'lim-27', category: 'limit', subType: '变上限积分与极限综合', difficulty: '提高',
      prompt: '计算极限：$$\\lim_{x \\to 0} \\frac{\\int_0^x \\sin(t^2)\\,dt}{x^3}$$',
      options: ['$\\frac{1}{3}$', '$1$', '$0$', '$\\frac{1}{2}$'],
      correctIndex: 0, answerLatex: '\\frac{1}{3}',
      hint: '$0/0$ 型，分子是变上限积分，直接用一次洛必达法则消掉积分号！',
      steps: [
        '洛必达求导：$$\\lim_{x\\to 0}\\frac{\\sin(x^2)}{3x^2} = \\lim_{x\\to 0}\\frac{x^2}{3x^2} = \\frac{1}{3}$$'
      ],
      pitfall: '见到分子分母含变上限积分的 $0/0$ 型极限，首选洛必达法则。'
    },

    // ==================== 第2-3章 导数与中值定理（+16题） ====================
    {
      id: 'der-04', category: 'derivative', subType: '导数定义凑极限', difficulty: '基础',
      prompt: '设 $f\'(x_0) = 2$，则极限 $\\lim_{h \\to 0} \\frac{f(x_0 + 3h) - f(x_0 - h)}{h} =$',
      options: ['$8$', '$4$', '$6$', '$2$'],
      correctIndex: 0, answerLatex: '8',
      hint: '分子增量差为 $(x_0+3h)-(x_0-h) = 4h$，故结果为 $4f\'(x_0)$。',
      steps: [
        '拆项：$\\frac{f(x_0+3h)-f(x_0)}{h} + \\frac{f(x_0)-f(x_0-h)}{h} \\to 3f\'(x_0) + f\'(x_0) = 4f\'(x_0) = 8$。'
      ],
      pitfall: '前提是已知 $f\'(x_0)$ 存在；若未给可导条件，不能由对称差分极限存在反推可导。'
    },
    {
      id: 'der-05', category: 'derivative', subType: '幂指函数对数求导法', difficulty: '基础',
      prompt: '求函数 $y = x^x$（$x > 0$）的导数 $y\'$：',
      options: ['$x^x(\\ln x + 1)$', '$x \\cdot x^{x-1}$', '$x^x \\ln x$', '$x^x(\\ln x - 1)$'],
      correctIndex: 0, answerLatex: 'x^x(\\ln x + 1)',
      hint: '两边取自然对数 $\\ln y = x\\ln x$，再对 $x$ 求导。',
      steps: [
        '$\\ln y = x\\ln x \\implies \\frac{y\'}{y} = \\ln x + x\\cdot\\frac{1}{x} = \\ln x + 1$。',
        '乘回 $y = x^x$ 得 $y\' = x^x(\\ln x + 1)$。'
      ],
      pitfall: '幂指函数既不能单纯套幂函数求导，也不能单纯套指数函数求导，必须取对数或写成 $e^{x\\ln x}$！'
    },
    {
      id: 'der-06', category: 'derivative', subType: 'n 阶高阶导数公式', difficulty: '基础',
      prompt: '求函数 $y = \\ln(1 + x)$ 的 $n$ 阶导数 $y^{(n)}$：',
      options: [
        '$(-1)^{n-1}\\frac{(n-1)!}{(1+x)^n}$',
        '$(-1)^{n}\\frac{n!}{(1+x)^n}$',
        '$\\frac{(n-1)!}{(1+x)^n}$',
        '$(-1)^{n-1}\\frac{n!}{(1+x)^{n+1}}$'
      ],
      correctIndex: 0, answerLatex: '(-1)^{n-1}\\frac{(n-1)!}{(1+x)^n}',
      hint: '写出前 3 阶导数找规律：$y\'=(1+x)^{-1}, y\'\'=-(1+x)^{-2}, y\'\'\'=2!(1+x)^{-3}$。',
      steps: [
        '$y\' = (1+x)^{-1}$，$y\'\' = -1\\cdot(1+x)^{-2}$，$y\'\'\' = (-1)(-2)(1+x)^{-3}$。',
        '归纳得 $y^{(n)} = (-1)^{n-1}\\frac{(n-1)!}{(1+x)^n}$。'
      ],
      pitfall: '代 $n=1$ 检验：$0! = 1, (-1)^0 = 1$，立刻验证公式没错！'
    },
    {
      id: 'der-07', category: 'derivative', subType: '莱布尼茨高阶导数公式', difficulty: '提高',
      prompt: '设 $y = x^2 e^x$，求 $y^{(10)}$：',
      options: ['$(x^2 + 20x + 90)e^x$', '$(x^2 + 10x + 90)e^x$', '$(x^2 + 20x + 100)e^x$', '$90e^x$'],
      correctIndex: 0, answerLatex: '(x^2 + 20x + 90)e^x',
      hint: '用莱布尼茨公式 $(uv)^{(n)} = \\sum C_n^k u^{(k)}v^{(n-k)}$，$u=x^2$ 求导 3 次以上全为 $0$！',
      steps: [
        '$u=x^2, u\'=2x, u\'\'=2, u^{(k)}=0\\;(k\\ge 3)$；$v=e^x$ 各阶导数都是 $e^x$。',
        '$y^{(10)} = C_{10}^0 x^2 e^x + C_{10}^1 (2x)e^x + C_{10}^2 (2)e^x = (x^2 + 20x + 90)e^x$。'
      ],
      pitfall: '计算 $C_{10}^2 = \\frac{10\\times 9}{2} = 45$，再乘 $u\'\'=2$ 得 $90$。'
    },
    {
      id: 'der-08', category: 'derivative', subType: '参数方程二阶导数', difficulty: '提高',
      prompt: '设 $\\begin{cases} x = t^2 \\\\ y = t^3 \\end{cases}$（$t \\neq 0$），求二阶导数 $\\frac{d^2 y}{dx^2}$：',
      options: ['$\\frac{3}{4t}$', '$\\frac{3}{2}$', '$\\frac{3}{2t}$', '$3t$'],
      correctIndex: 0, answerLatex: '\\frac{3}{4t}',
      hint: '先求 $y\'_x = \\frac{3}{2}t$，再对 $t$ 求导后**除以 $x\'(t)=2t$**！',
      steps: [
        '一阶导：$\\frac{dy}{dx} = \\frac{3t^2}{2t} = \\frac{3}{2}t$。',
        '二阶导：$$\\frac{d^2y}{dx^2} = \\frac{\\frac{d}{dt}(\\frac{3}{2}t)}{x\'(t)} = \\frac{3/2}{2t} = \\frac{3}{4t}$$'
      ],
      pitfall: '头号易错点：求完 $\\frac{d}{dt}(y\'_x)$ 千万别忘记再除以 $x\'(t)$！'
    },
    {
      id: 'der-09', category: 'derivative', subType: '微分计算', difficulty: '基础',
      prompt: '设 $y = \\sin(2x + 1)$，则微分 $dy =$',
      options: ['$2\\cos(2x + 1)\\,dx$', '$\\cos(2x + 1)\\,dx$', '$-2\\cos(2x + 1)\\,dx$', '$2\\cos(2x + 1)$'],
      correctIndex: 0, answerLatex: '2\\cos(2x + 1)\\,dx',
      hint: '微分 $dy = y\'\\,dx$，别忘了写 $dx$ 和复合导数系数 $2$。',
      steps: ['$y\' = 2\\cos(2x+1)$，故 $dy = 2\\cos(2x+1)\\,dx$。'],
      pitfall: '导数没有 $dx$，微分必须带 $dx$！'
    },
    {
      id: 'der-10', category: 'derivative', subType: '切线方程', difficulty: '基础',
      prompt: '曲线 $y = e^x$ 在点 $(0, 1)$ 处的切线方程为：',
      options: ['$y = x + 1$', '$y = x - 1$', '$y = ex + 1$', '$y = 1$'],
      correctIndex: 0, answerLatex: 'y = x + 1',
      hint: '切线斜率 $k = y\'(0) = e^0 = 1$，套点斜式。',
      steps: ['$k = e^0 = 1$，切线为 $y - 1 = 1\\cdot(x - 0) \\implies y = x + 1$。'],
      pitfall: '若求法线，斜率是 $-\\frac{1}{k}$。'
    },
    {
      id: 'der-11', category: 'derivative', subType: '拐点判定（凹凸性）', difficulty: '基础',
      prompt: '曲线 $y = x^3 - 3x^2 + 1$ 的拐点坐标是：',
      options: ['$(1, -1)$', '$(1, 0)$', '$(0, 1)$', '$(2, -3)$'],
      correctIndex: 0, answerLatex: '(1, -1)',
      hint: '求二阶导 $y\'\' = 0$，确认左右二阶导异号，再代回原函数求纵坐标。',
      steps: [
        '$y\' = 3x^2 - 6x$，$y\'\' = 6x - 6 = 0 \\implies x = 1$。',
        '$x<1$ 时 $y\'\'<0$（凸），$x>1$ 时 $y\'\'>0$（凹），$y(1) = -1$，故拐点为 $(1, -1)$。'
      ],
      pitfall: '拐点必须写坐标 $(x_0, y_0)$，不能只写横坐标 $x=1$！'
    },
    {
      id: 'der-12', category: 'derivative', subType: '曲线斜渐近线（考研高频）', difficulty: '提高',
      prompt: '曲线 $y = \\frac{x^2 + 2x + 3}{x - 1}$ 的斜渐近线方程为：',
      options: ['$y = x + 3$', '$y = x + 2$', '$y = x + 1$', '$y = x - 1$'],
      correctIndex: 0, answerLatex: 'y = x + 3',
      hint: '用 $a = \\lim_{x\\to\\infty}\\frac{y}{x}, \\; b = \\lim_{x\\to\\infty}(y - ax)$，或直接多项式除法！',
      steps: [
        '多项式除法：$$y = \\frac{(x-1)(x+3) + 6}{x-1} = x + 3 + \\frac{6}{x-1}$$',
        '当 $x\\to\\infty$ 时 $\\frac{6}{x-1}\\to 0$，故斜渐近线为 $y = x + 3$。'
      ],
      pitfall: '有理分式分子次数比分母高 1 次时，直接做多项式除法求斜渐近线最快！'
    },
    {
      id: 'der-13', category: 'derivative', subType: '渐近线条数综合', difficulty: '提高',
      prompt: '曲线 $y = \\frac{x}{x^2 - 1}$ 共有几条渐近线（含水平与铅直）？',
      options: ['$3$ 条', '$2$ 条', '$1$ 条', '$4$ 条'],
      correctIndex: 0, answerLatex: '3 \\text{ 条（}x=1,\\; x=-1,\\; y=0\\text{）}',
      hint: '分别找铅直渐近线（分母为 $0$ 且分子不为 $0$）和水平渐近线（$x\\to\\infty$ 极限）。',
      steps: [
        '铅直渐近线：$x=1$ 和 $x=-1$（共 2 条）。',
        '水平渐近线：$\\lim_{x\\to\\infty}\\frac{x}{x^2-1} = 0$，即 $y=0$（1 条）。合计 $3$ 条。'
      ],
      pitfall: '有水平渐近线的方向（$x\\to+\\infty$ 或 $-\\infty$）不再有斜渐近线。'
    },
    {
      id: 'der-14', category: 'derivative', subType: '函数单调性与驻点', difficulty: '基础',
      prompt: '函数 $f(x) = x e^{-x}$ 在 $(-\\infty, +\\infty)$ 上的最大值是：',
      options: ['$\\frac{1}{e}$', '$1$', '$e$', '$0$'],
      correctIndex: 0, answerLatex: '\\frac{1}{e}',
      hint: '求导 $f\'(x) = (1 - x)e^{-x}$，判断驻点 $x=1$ 左右导数符号。',
      steps: [
        '$f\'(x) = (1 - x)e^{-x} = 0 \\implies x = 1$。',
        '$x<1$ 时 $f\'>0$ 递增，$x>1$ 时 $f\'<0$ 递减，故 $f(1) = \\frac{1}{e}$ 为全局最大值。'
      ],
      pitfall: '唯一极大值点必为全局最大值点。'
    },
    {
      id: 'der-15', category: 'derivative', subType: '分段函数可导性判断', difficulty: '提高',
      prompt: '函数 $f(x) = |x|$ 在 $x = 0$ 处：',
      options: ['连续但不可导', '既连续又可导', '不连续但可导', '既不连续也不可导'],
      correctIndex: 0, answerLatex: '\\text{连续但不可导}',
      hint: '左导数为 $-1$，右导数为 $+1$，两者不相等。',
      steps: ['$f\'_-(0) = -1 \\neq 1 = f\'_+(0)$，故在 $x=0$ 连续但不可导（尖点）。'],
      pitfall: '同理，$f(x)=x|x|$ 在 $x=0$ 处可导（$f\'(0)=0$），但二阶导不存在。'
    },
    {
      id: 'der-16', category: 'derivative', subType: '反函数求导公式', difficulty: '提高',
      prompt: '已知 $y = f(x) = x^3 + x$ 的反函数为 $x = \\varphi(y)$，求 $\\varphi\'(2)$：',
      options: ['$\\frac{1}{4}$', '$4$', '$\\frac{1}{13}$', '$\\frac{1}{2}$'],
      correctIndex: 0, answerLatex: '\\frac{1}{4}',
      hint: '先找 $y=2$ 对应的 $x$（显然 $x=1$），再用 $\\varphi\'(y) = \\frac{1}{f\'(x)}$。',
      steps: [
        '由 $x^3 + x = 2$ 得 $x = 1$。',
        '$f\'(x) = 3x^2 + 1 \\implies f\'(1) = 4$，故 $\\varphi\'(2) = \\frac{1}{f\'(1)} = \\frac{1}{4}$。'
      ],
      pitfall: '千万不要把 $y=2$ 直接代入 $f\'(2)$！必须先反解出对应的 $x$。'
    },
    {
      id: 'der-17', category: 'derivative', subType: '罗尔定理条件验证', difficulty: '基础',
      prompt: '下列函数中，在区间 $[-1, 1]$ 上满足罗尔定理全部条件的是：',
      options: ['$f(x) = x^2 - 1$', '$f(x) = |x|$', '$f(x) = \\frac{1}{x^2}$', '$f(x) = x^3$'],
      correctIndex: 0, answerLatex: 'f(x) = x^2 - 1',
      hint: '检查三个条件：闭区间连续、开区间可导、两端点函数值相等 $f(-1)=f(1)$。',
      steps: [
        '$|x|$ 在 $x=0$ 不可导；$1/x^2$ 在 $x=0$ 间断；$x^3$ 端点值 $-1\\neq 1$；只有 $x^2-1$ 全部满足。'
      ],
      pitfall: '罗尔定理三个条件缺一不可。'
    },
    {
      id: 'der-18', category: 'derivative', subType: '曲率公式基础', difficulty: '提高',
      prompt: '抛物线 $y = x^2$ 在顶点 $(0, 0)$ 处的曲率 $K$ 为：',
      options: ['$2$', '$1$', '$\\frac{1}{2}$', '$0$'],
      correctIndex: 0, answerLatex: '2',
      hint: '套用曲率公式 $K = \\frac{|y\'\'|}{(1 + y\'^2)^{3/2}}$。',
      steps: ['$y\'(0) = 0, \\; y\'\'(0) = 2$，代入得 $K = \\frac{2}{(1+0)^{3/2}} = 2$。'],
      pitfall: '曲率半径 $R = \\frac{1}{K} = \\frac{1}{2}$。'
    },
    {
      id: 'der-19', category: 'derivative', subType: '极值点与不可导点', difficulty: '提高',
      prompt: '函数 $f(x) = x^{2/3}$ 在 $x = 0$ 处：',
      options: ['导数不存在，但是极小值点', '导数为 0，是极小值点', '既不是驻点也不是极值点', '是拐点'],
      correctIndex: 0, answerLatex: '\\text{导数不存在，但是极小值点}',
      hint: '找极值点必须同时检查“驻点（$f\'=0$）”和“不可导点”！',
      steps: ['$f\'(x) = \\frac{2}{3}x^{-1/3}$ 在 $x=0$ 不存在，但 $x<0$ 时 $f\'<0$，$x>0$ 时 $f\'>0$，故 $x=0$ 为极小值点。'],
      pitfall: '极值点不一定可导，不可导点也可能是极值点！'
    },

    // ==================== 第4章 不定积分（+20题） ====================
    {
      id: 'ind-07', category: 'indefinite', subType: '第一类换元（凑微分）', difficulty: '基础',
      prompt: '求不定积分：$$\\int \\frac{x}{1 + x^2} \\, dx$$',
      options: ['$\\frac{1}{2}\\ln(1 + x^2) + C$', '$\\arctan x + C$', '$\\ln(1 + x^2) + C$', '$\\frac{1}{2}\\arctan(x^2) + C$'],
      correctIndex: 0, answerLatex: '\\frac{1}{2}\\ln(1 + x^2) + C',
      hint: '分子 $x\\,dx = \\frac{1}{2}d(1+x^2)$。',
      steps: ['$\\frac{1}{2}\\int \\frac{d(1+x^2)}{1+x^2} = \\frac{1}{2}\\ln(1+x^2) + C$。'],
      pitfall: '因为 $1+x^2 > 0$，对数里可以不加绝对值；别忘了前面系数 $\\frac{1}{2}$。'
    },
    {
      id: 'ind-08', category: 'indefinite', subType: '三角凑微分', difficulty: '基础',
      prompt: '求不定积分：$$\\int \\tan x \\, dx$$',
      options: ['$-\\ln|\\cos x| + C$', '$\\ln|\\sin x| + C$', '$\\sec^2 x + C$', '$\\ln|\\cos x| + C$'],
      correctIndex: 0, answerLatex: '-\\ln|\\cos x| + C',
      hint: '写成 $\\frac{\\sin x}{\\cos x}dx = -\\frac{d(\\cos x)}{\\cos x}$。',
      steps: ['$\\int \\frac{\\sin x}{\\cos x}dx = -\\int \\frac{d(\\cos x)}{\\cos x} = -\\ln|\\cos x| + C$。'],
      pitfall: '记住 $\\sin x\\,dx = -d(\\cos x)$ 有负号！'
    },
    {
      id: 'ind-09', category: 'indefinite', subType: '高次正弦奇次凑微分', difficulty: '基础',
      prompt: '求不定积分：$$\\int \\sin^3 x \\, dx$$',
      options: ['$-\\cos x + \\frac{1}{3}\\cos^3 x + C$', '$\\cos x - \\frac{1}{3}\\cos^3 x + C$', '$\\frac{1}{4}\\sin^4 x + C$', '$-\\cos x - \\frac{1}{3}\\cos^3 x + C$'],
      correctIndex: 0, answerLatex: '-\\cos x + \\frac{1}{3}\\cos^3 x + C',
      hint: '拆出一个 $\\sin x\\,dx = -d(\\cos x)$，剩余 $\\sin^2 x = 1 - \\cos^2 x$。',
      steps: [
        '$\\int (1 - \\cos^2 x)(-d\\cos x) = \\int (\\cos^2 x - 1)d(\\cos x) = \\frac{1}{3}\\cos^3 x - \\cos x + C$。'
      ],
      pitfall: '奇数次 $\\sin^{2k+1}x$ 或 $\\cos^{2k+1}x$ 都是拆一个进微分号！'
    },
    {
      id: 'ind-10', category: 'indefinite', subType: '分部积分（x cos x）', difficulty: '基础',
      prompt: '求不定积分：$$\\int x \\cos x \\, dx$$',
      options: ['$x\\sin x + \\cos x + C$', '$x\\sin x - \\cos x + C$', '$-x\\sin x + \\cos x + C$', '$\\frac{1}{2}x^2\\sin x + C$'],
      correctIndex: 0, answerLatex: 'x\\sin x + \\cos x + C',
      hint: '把 $\\cos x\\,dx$ 凑成 $d(\\sin x)$，再用分部积分。',
      steps: ['$\\int x\\,d(\\sin x) = x\\sin x - \\int \\sin x\\,dx = x\\sin x + \\cos x + C$。'],
      pitfall: '$-\\int \\sin x\\,dx = -(-\\cos x) = +\\cos x$，双重负号变正！'
    },
    {
      id: 'ind-11', category: 'indefinite', subType: '分部积分（反三角函数）', difficulty: '提高',
      prompt: '求不定积分：$$\\int \\arctan x \\, dx$$',
      options: ['$x\\arctan x - \\frac{1}{2}\\ln(1+x^2) + C$', '$x\\arctan x + \\frac{1}{2}\\ln(1+x^2) + C$', '$x\\arctan x - \\ln(1+x^2) + C$', '$\\frac{1}{1+x^2} + C$'],
      correctIndex: 0, answerLatex: 'x\\arctan x - \\frac{1}{2}\\ln(1+x^2) + C',
      hint: '令 $u = \\arctan x, \\; dv = dx$，分部积分后凑微分。',
      steps: [
        '$x\\arctan x - \\int \\frac{x}{1+x^2}dx = x\\arctan x - \\frac{1}{2}\\ln(1+x^2) + C$。'
      ],
      pitfall: '反三角与对数函数单独积分，一律直接用分部积分令 $dv=dx$！'
    },
    {
      id: 'ind-12', category: 'indefinite', subType: '分部积分（arcsin x）', difficulty: '提高',
      prompt: '求不定积分：$$\\int \\arcsin x \\, dx$$',
      options: ['$x\\arcsin x + \\sqrt{1 - x^2} + C$', '$x\\arcsin x - \\sqrt{1 - x^2} + C$', '$x\\arcsin x + \\frac{1}{2}\\sqrt{1 - x^2} + C$', '$\\frac{1}{\\sqrt{1-x^2}} + C$'],
      correctIndex: 0, answerLatex: 'x\\arcsin x + \\sqrt{1 - x^2} + C',
      hint: '分部积分化为 $x\\arcsin x - \\int \\frac{x}{\\sqrt{1-x^2}}dx$，再凑 $d(1-x^2)$。',
      steps: [
        '$-\\int \\frac{x}{\\sqrt{1-x^2}}dx = \\frac{1}{2}\\int (1-x^2)^{-1/2}d(1-x^2) = \\sqrt{1-x^2}$。',
        '合并得 $x\\arcsin x + \\sqrt{1-x^2} + C$。'
      ],
      pitfall: '注意第二项前面是加号 $+\\sqrt{1-x^2}$！'
    },
    {
      id: 'ind-13', category: 'indefinite', subType: '循环分部积分（考研经典）', difficulty: '提高',
      prompt: '求不定积分：$$\\int e^x \\sin x \\, dx$$',
      options: [
        '$\\frac{1}{2}e^x(\\sin x - \\cos x) + C$',
        '$\\frac{1}{2}e^x(\\sin x + \\cos x) + C$',
        '$e^x(\\sin x - \\cos x) + C$',
        '$\\frac{1}{2}e^x(\\cos x - \\sin x) + C$'
      ],
      correctIndex: 0, answerLatex: '\\frac{1}{2}e^x(\\sin x - \\cos x) + C',
      hint: '连续做两次同方向的分部积分，移项解方程 $2I = e^x(\\sin x - \\cos x)$！',
      steps: [
        '记 $I = \\int e^x\\sin x\\,dx = e^x\\sin x - \\int e^x\\cos x\\,dx$。',
        '再分部一次：$I = e^x\\sin x - (e^x\\cos x + I) \\implies 2I = e^x(\\sin x - \\cos x)$。',
        '故 $I = \\frac{1}{2}e^x(\\sin x - \\cos x) + C$。'
      ],
      pitfall: '两次分部必须坚持同一类函数进 $d$（比如都把 $e^x$ 凑进 $d$），否则会还原成 $I=I$。'
    },
    {
      id: 'ind-14', category: 'indefinite', subType: '基本公式变形（配方/拉伸）', difficulty: '基础',
      prompt: '求不定积分：$$\\int \\frac{1}{x^2 + 4} \\, dx$$',
      options: ['$\\frac{1}{2}\\arctan\\frac{x}{2} + C$', '$\\arctan\\frac{x}{2} + C$', '$\\frac{1}{4}\\arctan\\frac{x}{2} + C$', '$\\frac{1}{4}\\ln(x^2+4) + C$'],
      correctIndex: 0, answerLatex: '\\frac{1}{2}\\arctan\\frac{x}{2} + C',
      hint: '直接套用 $\\int \\frac{1}{x^2+a^2}dx = \\frac{1}{a}\\arctan\\frac{x}{a} + C$（这里 $a=2$）。',
      steps: ['代入 $a=2$ 即得 $\\frac{1}{2}\\arctan\\frac{x}{2} + C$。'],
      pitfall: '不要漏掉前面的 $\\frac{1}{a}$ 系数！'
    },
    {
      id: 'ind-15', category: 'indefinite', subType: '配方积分', difficulty: '提高',
      prompt: '求不定积分：$$\\int \\frac{1}{x^2 + 2x + 2} \\, dx$$',
      options: ['$\\arctan(x + 1) + C$', '$\\frac{1}{2}\\arctan(x + 1) + C$', '$\\ln|x^2 + 2x + 2| + C$', '$\\arcsin(x + 1) + C$'],
      correctIndex: 0, answerLatex: '\\arctan(x + 1) + C',
      hint: '分母配成完全平方式 $(x+1)^2 + 1$。',
      steps: ['$\\int \\frac{d(x+1)}{(x+1)^2 + 1} = \\arctan(x+1) + C$。'],
      pitfall: '二次分母 $\\Delta < 0$ 时一律先配方！'
    },
    {
      id: 'ind-16', category: 'indefinite', subType: '三角换元（根号下 a²-x²）', difficulty: '提高',
      prompt: '求不定积分：$$\\int \\frac{1}{\\sqrt{4 - x^2}} \\, dx$$',
      options: ['$\\arcsin\\frac{x}{2} + C$', '$\\frac{1}{2}\\arcsin\\frac{x}{2} + C$', '$2\\arcsin\\frac{x}{2} + C$', '$\\ln|x + \\sqrt{4-x^2}| + C$'],
      correctIndex: 0, answerLatex: '\\arcsin\\frac{x}{2} + C',
      hint: '套用公式 $\\int \\frac{dx}{\\sqrt{a^2-x^2}} = \\arcsin\\frac{x}{a} + C$（注意前面没有 $\\frac{1}{a}$！）。',
      steps: ['直接代入 $a=2$ 得 $\\arcsin\\frac{x}{2} + C$。'],
      pitfall: '超级易混对比：$\\arctan\\frac{x}{a}$ 前面**有** $\\frac{1}{a}$，而 $\\arcsin\\frac{x}{a}$ 前面**没有** $\\frac{1}{a}$！'
    },
    {
      id: 'ind-17', category: 'indefinite', subType: '凑微分（e^x 型有理式）', difficulty: '提高',
      prompt: '求不定积分：$$\\int \\frac{1}{1 + e^x} \\, dx$$',
      options: ['$x - \\ln(1 + e^x) + C$', '$\\ln(1 + e^x) + C$', '$\\ln(1 + e^{-x}) + C$', '$x + \\ln(1 + e^x) + C$'],
      correctIndex: 0, answerLatex: 'x - \\ln(1 + e^x) + C',
      hint: '分子凑成 $(1 + e^x) - e^x$，拆成两项瞬间出答案！',
      steps: [
        '$\\int \\frac{(1+e^x)-e^x}{1+e^x}dx = \\int \\left(1 - \\frac{e^x}{1+e^x}\\right)dx = x - \\ln(1+e^x) + C$。'
      ],
      pitfall: '也可以分子分母同乘 $e^{-x}$ 得 $-\\ln(e^{-x}+1)+C$，两者完全等价！'
    },
    {
      id: 'ind-18', category: 'indefinite', subType: '有理假分式除法积分', difficulty: '基础',
      prompt: '求不定积分：$$\\int \\frac{x^2}{1 + x^2} \\, dx$$',
      options: ['$x - \\arctan x + C$', '$x + \\arctan x + C$', '$\\frac{1}{3}x^3\\arctan x + C$', '$\\ln(1 + x^2) + C$'],
      correctIndex: 0, answerLatex: 'x - \\arctan x + C',
      hint: '分子加一减一：$\\frac{(1+x^2)-1}{1+x^2} = 1 - \\frac{1}{1+x^2}$。',
      steps: ['$\\int \\left(1 - \\frac{1}{1+x^2}\\right)dx = x - \\arctan x + C$。'],
      pitfall: '分子次数 $\\ge$ 分母次数时，先化为多项式加真分式。'
    },
    {
      id: 'ind-19', category: 'indefinite', subType: '三角恒等式（sec² 与 tan²）', difficulty: '基础',
      prompt: '求不定积分：$$\\int \\tan^2 x \\, dx$$',
      options: ['$\\tan x - x + C$', '$\\tan x + x + C$', '$\\frac{1}{3}\\tan^3 x + C$', '$\\sec x - x + C$'],
      correctIndex: 0, answerLatex: '\\tan x - x + C',
      hint: '利用恒等式 $\\tan^2 x = \\sec^2 x - 1$。',
      steps: ['$\\int (\\sec^2 x - 1)dx = \\tan x - x + C$。'],
      pitfall: '牢记 $\\sec^2 x = 1 + \\tan^2 x$ 与 $\\csc^2 x = 1 + \\cot^2 x$。'
    },
    {
      id: 'ind-20', category: 'indefinite', subType: '三角分式（1/sin x cos x）', difficulty: '提高',
      prompt: '求不定积分：$$\\int \\frac{1}{\\sin x \\cos x} \\, dx$$',
      options: ['$\\ln|\\tan x| + C$', '$\\ln|\\sin x| + C$', '$\\tan x + C$', '$-\\ln|\\cot x| + \\sin x + C$'],
      correctIndex: 0, answerLatex: '\\ln|\\tan x| + C',
      hint: '分子分母同除以 $\\cos^2 x$，把 $\\frac{1}{\\cos^2 x}dx$ 凑成 $d(\\tan x)$！',
      steps: [
        '$\\int \\frac{\\sec^2 x}{\\tan x}dx = \\int \\frac{d(\\tan x)}{\\tan x} = \\ln|\\tan x| + C$。'
      ],
      pitfall: '也可以把分子 $1$ 拆成 $\\sin^2 x + \\cos^2 x$，结果等价。'
    },
    {
      id: 'ind-21', category: 'indefinite', subType: '有理函数裂项（二次分母）', difficulty: '提高',
      prompt: '求不定积分：$$\\int \\frac{1}{x(x + 1)} \\, dx$$',
      options: ['$\\ln\\left|\\frac{x}{x+1}\\right| + C$', '$\\ln\\left|\\frac{x+1}{x}\\right| + C$', '$\\ln|x(x+1)| + C$', '$-\\frac{1}{x} + \\frac{1}{x+1} + C$'],
      correctIndex: 0, answerLatex: '\\ln\\left|\\frac{x}{x+1}\\right| + C',
      hint: '裂项 $\\frac{1}{x(x+1)} = \\frac{1}{x} - \\frac{1}{x+1}$。',
      steps: ['$\\int\\left(\\frac{1}{x}-\\frac{1}{x+1}\\right)dx = \\ln|x|-\\ln|x+1|+C = \\ln\\left|\\frac{x}{x+1}\\right|+C$。'],
      pitfall: '对数相减等于真数相除。'
    },
    {
      id: 'ind-22', category: 'indefinite', subType: '对数复合凑微分', difficulty: '基础',
      prompt: '求不定积分：$$\\int \\frac{1}{x \\ln x} \\, dx$$',
      options: ['$\\ln|\\ln x| + C$', '$\\frac{1}{2}(\\ln x)^2 + C$', '$\\frac{1}{\\ln x} + C$', '$\\ln x + C$'],
      correctIndex: 0, answerLatex: '\\ln|\\ln x| + C',
      hint: '$\\frac{1}{x}dx = d(\\ln x)$，原式为 $\\int \\frac{d(\\ln x)}{\\ln x}$。',
      steps: ['$\\int \\frac{d(\\ln x)}{\\ln x} = \\ln|\\ln x| + C$。'],
      pitfall: '注意外层绝对值符号 $|\\ln x|$。'
    },
    {
      id: 'ind-23', category: 'indefinite', subType: '根式凑微分', difficulty: '基础',
      prompt: '求不定积分：$$\\int \\frac{e^{\\sqrt{x}}}{\\sqrt{x}} \\, dx$$',
      options: ['$2e^{\\sqrt{x}} + C$', '$e^{\\sqrt{x}} + C$', '$\\frac{1}{2}e^{\\sqrt{x}} + C$', '$2\\sqrt{x}e^{\\sqrt{x}} + C$'],
      correctIndex: 0, answerLatex: '2e^{\\sqrt{x}} + C',
      hint: '$d(\\sqrt{x}) = \\frac{1}{2\\sqrt{x}}dx \\implies \\frac{dx}{\\sqrt{x}} = 2d(\\sqrt{x})$。',
      steps: ['$2\\int e^{\\sqrt{x}}d(\\sqrt{x}) = 2e^{\\sqrt{x}} + C$。'],
      pitfall: '不要把系数 $2$ 写成 $\\frac{1}{2}$。'
    },
    {
      id: 'ind-24', category: 'indefinite', subType: '分部积分（x² e^x）', difficulty: '提高',
      prompt: '求不定积分：$$\\int x^2 e^x \\, dx$$',
      options: ['$(x^2 - 2x + 2)e^x + C$', '$(x^2 + 2x + 2)e^x + C$', '$(x^2 - 2x - 2)e^x + C$', '$(x^2 - x + 1)e^x + C$'],
      correctIndex: 0, answerLatex: '(x^2 - 2x + 2)e^x + C',
      hint: '连续分部积分两次（或用表格法：正负交替 $x^2 - 2x + 2$）。',
      steps: [
        '表格法：$u$ 依次求导为 $x^2, 2x, 2, 0$；$v$ 依次积分为 $e^x, e^x, e^x$。',
        '按 $+, -, +$ 交替相乘得 $(x^2 - 2x + 2)e^x + C$。'
      ],
      pitfall: '遇到 $P_n(x)e^{ax}$ 或 $P_n(x)\\sin(ax)$ 用表格法分部积分极快且不易算错符号！'
    },
    {
      id: 'ind-25', category: 'indefinite', subType: '原函数与导数关系', difficulty: '基础',
      prompt: '若 $\\int f(x)\\,dx = x^2 + C$，则 $\\int x f(1 - x^2)\\,dx =$',
      options: ['$-\\frac{1}{2}(1 - x^2)^2 + C$', '$\\frac{1}{2}(1 - x^2)^2 + C$', '$(1 - x^2)^2 + C$', '$-(1 - x^2)^2 + C$'],
      correctIndex: 0, answerLatex: '-\\frac{1}{2}(1 - x^2)^2 + C',
      hint: '凑微分 $x\\,dx = -\\frac{1}{2}d(1 - x^2)$，直接套原函数 $F(u) = u^2$！',
      steps: [
        '令 $u = 1 - x^2$，则 $x\\,dx = -\\frac{1}{2}du$。',
        '原积分 $= -\\frac{1}{2}\\int f(u)\\,du = -\\frac{1}{2}u^2 + C = -\\frac{1}{2}(1-x^2)^2 + C$。'
      ],
      pitfall: '不需要先求出 $f(x)$ 再展开积分，凑微分一步到位。'
    },
    {
      id: 'ind-26', category: 'indefinite', subType: '第二类换元（√(x+1)）', difficulty: '提高',
      prompt: '求不定积分：$$\\int x\\sqrt{x + 1} \\, dx$$',
      options: [
        '$\\frac{2}{5}(x+1)^{5/2} - \\frac{2}{3}(x+1)^{3/2} + C$',
        '$\\frac{2}{5}(x+1)^{5/2} + \\frac{2}{3}(x+1)^{3/2} + C$',
        '$\\frac{1}{5}(x+1)^{5/2} - \\frac{1}{3}(x+1)^{3/2} + C$',
        '$\\frac{2}{3}x(x+1)^{3/2} + C$'
      ],
      correctIndex: 0, answerLatex: '\\frac{2}{5}(x+1)^{5/2} - \\frac{2}{3}(x+1)^{3/2} + C',
      hint: '把 $x$ 写成 $(x+1) - 1$，直接拆成 $(x+1)^{3/2} - (x+1)^{1/2}$ 积分！',
      steps: [
        '$\\int ((x+1)-1)(x+1)^{1/2}dx = \\int \\left[(x+1)^{3/2} - (x+1)^{1/2}\\right]dx$。',
        '逐项积分得 $\\frac{2}{5}(x+1)^{5/2} - \\frac{2}{3}(x+1)^{3/2} + C$。'
      ],
      pitfall: '把 $x$ 凑成 $(x+1)-1$ 比令 $t=\\sqrt{x+1}$ 更快更省步骤！'
    }
  ];

  // 合并进入全局静态题库（去重）
  const exist = new Set(window.MathBank.STATIC_QUESTIONS.map(q => q.id));
  EXTRA_PART1.forEach(q => {
    if (!exist.has(q.id)) {
      window.MathBank.STATIC_QUESTIONS.push(q);
      exist.add(q.id);
    }
  });
})();
