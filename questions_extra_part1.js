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
      steps: [
        '【第一步 · 判型】当 $x\\to 0$ 时，分子 $\\ln(1+3x)\\to 0$、分母 $\\sin 2x\\to 0$，属于 $\\frac{0}{0}$ 型纯商式。',
        '【第二步 · 等价无穷小替换】把 $3x$ 和 $2x$ 分别看作整体，当 $x\\to 0$ 时 $\\ln(1+3x)\\sim 3x$，$\\sin 2x\\sim 2x$。',
        '【第三步 · 约分求极限】代入原式：$$\\lim_{x\\to 0}\\frac{3x}{2x} = \\frac{3}{2}$$'
      ],
      pitfall: '乘除因子才能直接等价替换，加减项不可随意替换。'
    },
    {
      id: 'lim-09', category: 'limit', subType: '等价无穷小 · 幂函数差', difficulty: '基础',
      prompt: '计算极限：$$\\lim_{x \\to 0} \\frac{\\sqrt{1 + 2x} - 1}{x}$$',
      options: ['$1$', '$2$', '$\\frac{1}{2}$', '$0$'],
      correctIndex: 0, answerLatex: '1',
      hint: '套用 $(1+u)^\\alpha - 1 \\sim \\alpha u$（这里 $\\alpha=\\frac{1}{2}, u=2x$）。',
      steps: [
        '【第一步 · 判型并改写幂指数】当 $x\\to 0$ 时为 $\\frac{0}{0}$ 型，把根号写成幂指数 $(1+2x)^{1/2}-1$。',
        '【第二步 · 套幂函数等价无穷小】由 $(1+u)^\\alpha - 1 \\sim \\alpha u$（这里 $u=2x, \\alpha=\\frac{1}{2}$）得 $(1+2x)^{1/2}-1 \\sim \\frac{1}{2}\\cdot 2x = x$。',
        '【第三步 · 约分】代入原式得 $\\lim_{x\\to 0}\\frac{x}{x} = 1$。'
      ],
      pitfall: '牢记 $(1+x)^\\alpha - 1 \\sim \\alpha x$，能免去繁琐有理化。'
    },
    {
      id: 'lim-10', category: 'limit', subType: '泰勒展开求极限', difficulty: '提高',
      prompt: '计算极限：$$\\lim_{x \\to 0} \\frac{\\cos x - e^{-\\frac{1}{2}x^2}}{x^4}$$',
      options: ['$-\\frac{1}{12}$', '$\\frac{1}{12}$', '$-\\frac{1}{24}$', '$0$'],
      correctIndex: 0, answerLatex: '-\\frac{1}{12}',
      hint: '分母是 $x^4$，将 $\\cos x$ 与 $e^{-\\frac{1}{2}x^2}$ 都泰勒展开到 $x^4$ 项！',
      steps: [
        '【第一步 · 确定展开阶数】分母是 $x^4$，为了避免低次项抵消后精度不够，把分子两项都按麦克劳林公式展开到 $x^4$ 项。',
        '【第二步 · 分别展开】$\\cos x = 1 - \\frac{1}{2}x^2 + \\frac{1}{24}x^4 + o(x^4)$；将 $u = -\\frac{1}{2}x^2$ 代入 $e^u = 1+u+\\frac{1}{2}u^2+o(u^2)$ 得 $e^{-\\frac{1}{2}x^2} = 1 - \\frac{1}{2}x^2 + \\frac{1}{8}x^4 + o(x^4)$。',
        '【第三步 · 相减求极限】两式相减消去 $1$ 和 $-\\frac{1}{2}x^2$，剩 $\\left(\\frac{1}{24}-\\frac{1}{8}\\right)x^4 + o(x^4) = -\\frac{1}{12}x^4 + o(x^4)$，除以 $x^4$ 得 $-\\frac{1}{12}$。'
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
        '【第一步 · 判型与改写为 $e$ 的幂】当 $x\\to 0$ 时 $\\cos x \\to 1, \\frac{1}{x^2}\\to\\infty$，属于 $1^\\infty$ 型未定式；写成 $e^{\\frac{\\ln(\\cos x)}{x^2}}$（或用 $1^\\infty$ 公式 $e^{\\lim \\frac{\\cos x - 1}{x^2}}$）。',
        '【第二步 · 算指数极限】因为当 $x\\to 0$ 时 $\\cos x - 1 = -(1-\\cos x) \\sim -\\frac{1}{2}x^2$，故指数极限为：$$\\lim_{x\\to 0}\\frac{\\cos x - 1}{x^2} = \\lim_{x\\to 0}\\frac{-\\frac{1}{2}x^2}{x^2} = -\\frac{1}{2}$$',
        '【第三步 · 写回以 $e$ 为底的结果】原极限 $= e^{-\\frac{1}{2}}$。'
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
        '【第一步 · 通分化为 $\\frac{0}{0}$ 型】两项通分得：$$\\lim_{x\\to 1}\\frac{\\ln x - (x - 1)}{(x - 1)\\ln x}$$',
        '【第二步 · 换元把趋向点移到 $0$】令 $t = x - 1$，当 $x\\to 1$ 时 $t\\to 0$ 且 $x = 1+t$，原式变为：$$\\lim_{t\\to 0}\\frac{\\ln(1+t) - t}{t\\ln(1+t)}$$',
        '【第三步 · 泰勒展开与等价替换】分子用 $\\ln(1+t) = t - \\frac{1}{2}t^2 + o(t^2)$ 得 $-\\frac{1}{2}t^2 + o(t^2)$，分母 $t\\ln(1+t)\\sim t^2$，故极限 $= -\\frac{1}{2}$。'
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
        '【第一步 · 幂指函数取对数变形】利用恒等式 $u^v = e^{v\\ln u}$，把 $x^x$ 写成 $e^{x\\ln x}$。',
        '【第二步 · 求指数极限】将 $x\\ln x$ 改写为 $\\frac{\\ln x}{1/x}$（$\\frac{\\infty}{\\infty}$ 型），用洛必达法则求导：$$\\lim_{x\\to 0^+}\\frac{1/x}{-1/x^2} = \\lim_{x\\to 0^+}(-x) = 0$$',
        '【第三步 · 代回指数】由指数函数连续性得原极限 $= e^0 = 1$。'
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
        '【第一步 · 展开分子】把 $e^x$ 麦克劳林展开到 $x^2$ 项：$e^x = 1 + x + \\frac{1}{2}x^2 + o(x^2)$。',
        '【第二步 · 合并同类项】代入分子整理得：$$e^x + ax + b = (1 + b) + (1 + a)x + \\frac{1}{2}x^2 + o(x^2)$$',
        '【第三步 · 对齐分母 $x^2$ 系数】要使除以 $x^2$ 后极限存在且等于 $\\frac{1}{2}$，常数项与一次项必须全为 $0$，即 $1+b=0, \\; 1+a=0$，解得 $a=-1, \\; b=-1$。'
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
        '【第一步 · 明确同阶无穷小定义】若 $\\lim_{x\\to 0}\\frac{f(x)}{x^2} = c \\neq 0$（$c$ 为非零常数），则 $f(x)$ 与 $x^2$ 同阶。',
        '【第二步 · 逐项求阶数】$1-\\cos 2x \\sim \\frac{1}{2}(2x)^2 = 2x^2$（二阶）；$\\sin x - \\tan x \\sim -\\frac{1}{2}x^3$（三阶）；$\\ln(1+x^2)-x^2 \\sim -\\frac{1}{2}x^4$（四阶）；$\\sqrt{1+x}-1 \\sim \\frac{1}{2}x$（一阶）。',
        '【第三步 · 下结论】只有 $1-\\cos 2x$ 是二阶无穷小，与 $x^2$ 同阶，故选 A。'
      ],
      pitfall: '“同阶”只要求比值极限为非零常数，“等价”才要求比值极限等于 $1$。'
    },
    {
      id: 'lim-17', category: 'limit', subType: '间断点类型判断', difficulty: '基础',
      prompt: '函数 $f(x) = \\frac{\\sin x}{x}$ 的间断点 $x = 0$ 属于：',
      options: ['可去间断点', '跳跃间断点', '无穷间断点', '振荡间断点'],
      correctIndex: 0, answerLatex: '\\text{可去间断点}',
      hint: '求 $\\lim_{x\\to 0}\\frac{\\sin x}{x}$：极限存在且有限，仅在该点无定义。',
      steps: [
        '【第一步 · 检查该点定义】当 $x=0$ 时分母为 $0$，故 $f(0)$ 无定义，$x=0$ 是间断点。',
        '【第二步 · 求该点极限】由第一重要极限知 $\\lim_{x\\to 0}\\frac{\\sin x}{x} = 1$（左右极限均存在且相等）。',
        '【第三步 · 按定义分类】极限存在但该点无定义（只要补充定义 $f(0)=1$ 就能连续），故为第一类可去间断点。'
      ],
      pitfall: '可去间断点和跳跃间断点统称为“第一类间断点”。'
    },
    {
      id: 'lim-18', category: 'limit', subType: '左右极限与跳跃间断点', difficulty: '基础',
      prompt: '函数 $f(x) = \\arctan\\frac{1}{x}$ 在 $x = 0$ 处的间断点类型是：',
      options: ['跳跃间断点', '可去间断点', '无穷间断点', '振荡间断点'],
      correctIndex: 0, answerLatex: '\\text{跳跃间断点}',
      hint: '分别求 $x\\to 0^+$ 和 $x\\to 0^-$ 时的左右极限。',
      steps: [
        '【第一步 · 求右极限】当 $x\\to 0^+$ 时 $\\frac{1}{x}\\to +\\infty$，故 $\\lim_{x\\to 0^+}\\arctan\\frac{1}{x} = \\frac{\\pi}{2}$。',
        '【第二步 · 求左极限】当 $x\\to 0^-$ 时 $\\frac{1}{x}\\to -\\infty$，故 $\\lim_{x\\to 0^-}\\arctan\\frac{1}{x} = -\\frac{\\pi}{2}$。',
        '【第三步 · 判类型】左右极限都存在（都是有限数），但不相等（$\\frac{\\pi}{2} \\neq -\\frac{\\pi}{2}$），属于第一类跳跃间断点。'
      ],
      pitfall: '遇到 $e^{1/x}$、$\\arctan(1/x)$、$|x|/x$ 时，在 $x=0$ 处必须分左右极限讨论！'
    },
    {
      id: 'lim-19', category: 'limit', subType: '指数函数单侧极限', difficulty: '基础',
      prompt: '计算极限：$$\\lim_{x \\to 0^+} \\frac{1}{1 + e^{1/x}}$$',
      options: ['$0$', '$1$', '$\\frac{1}{2}$', '不存在'],
      correctIndex: 0, answerLatex: '0',
      hint: '当 $x\\to 0^+$ 时，$\\frac{1}{x} \\to +\\infty$，故 $e^{1/x} \\to +\\infty$。',
      steps: [
        '【第一步 · 分析内层趋向】当 $x \\to 0^+$（从正数方向逼近 $0$）时，$\\frac{1}{x} \\to +\\infty$。',
        '【第二步 · 分析指数趋向】因为底数 $e > 1$，所以 $e^{1/x} \\to +\\infty$，分母 $1 + e^{1/x} \\to +\\infty$。',
        '【第三步 · 算商极限】分子是常数 $1$，分母趋于 $+\\infty$，故原极限 $= 0$。'
      ],
      pitfall: '注意区分 $x\\to 0^-$ 时 $e^{1/x}\\to 0$，此时极限为 $1$，所以双侧极限不存在。'
    },
    {
      id: 'lim-20', category: 'limit', subType: '数列极限 · 夹逼准则（n次根号）', difficulty: '提高',
      prompt: '计算数列极限：$$\\lim_{n \\to \\infty} \\sqrt[n]{2^n + 3^n}$$',
      options: ['$3$', '$2$', '$5$', '$1$'],
      correctIndex: 0, answerLatex: '3',
      hint: '把最大的底数 $3^n$ 提出来，或用夹逼准则放缩在 $3$ 和 $3\\sqrt[n]{2}$ 之间。',
      steps: [
        '【第一步 · 放缩构造不等式】把较小的 $2^n$ 扔掉得下界，把 $2^n$ 放大成 $3^n$ 得上界：$$\\sqrt[n]{3^n} < \\sqrt[n]{2^n + 3^n} < \\sqrt[n]{3^n + 3^n}$$',
        '【第二步 · 化简左右两端】左端 $= 3$；右端 $= \\sqrt[n]{2\\cdot 3^n} = 3\\cdot 2^{1/n}$。',
        '【第三步 · 夹逼准则】因为 $\\lim_{n\\to\\infty} 2^{1/n} = 2^0 = 1$，左右两端极限均为 $3$，故原极限 $= 3$。'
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
        '【第一步 · 识别定积分黎曼和结构】将区间 $[0, 1]$ 等分为 $n$ 段，每段宽 $\\Delta x = \\frac{1}{n}$，分点 $x_k = \\frac{k}{n}$，被积函数 $f(x) = \\frac{1}{1+x}$。',
        '【第二步 · 转化为定积分】由定积分定义：$$\\lim_{n\\to\\infty}\\frac{1}{n}\\sum_{k=1}^n \\frac{1}{1+k/n} = \\int_0^1 \\frac{1}{1+x}\\,dx$$',
        '【第三步 · 牛顿-莱布尼茨计算】$= [\\ln(1+x)]_0^1 = \\ln 2 - \\ln 1 = \\ln 2$。'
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
        '【第一步 · 直接拆项】不要急着洛必达，直接把分母拆给分子两项：$$\\frac{x + \\sin x}{x} = 1 + \\frac{\\sin x}{x}$$',
        '【第二步 · 判断无穷小乘有界】当 $x\\to\\infty$ 时，$\\frac{1}{x}\\to 0$ 而 $|\\sin x|\\le 1$ 有界，故 $\\lim_{x\\to\\infty}\\frac{\\sin x}{x} = 0$。',
        '【第三步 · 合并极限】原极限 $= 1 + 0 = 1$。'
      ],
      pitfall: '若盲目用洛必达得 $\\lim(1+\\cos x)$ 振荡不存在，但洛必达求导后极限不存在不代表原极限不存在！'
    },
    {
      id: 'lim-23', category: 'limit', subType: '反三角等价无穷小', difficulty: '基础',
      prompt: '计算极限：$$\\lim_{x \\to 0} \\frac{\\arcsin 2x}{\\arctan 5x}$$',
      options: ['$\\frac{2}{5}$', '$\\frac{5}{2}$', '$1$', '$0$'],
      correctIndex: 0, answerLatex: '\\frac{2}{5}',
      hint: '当 $u\\to 0$ 时 $\\arcsin u \\sim u, \\; \\arctan u \\sim u$。',
      steps: [
        '【第一步 · 判型】当 $x\\to 0$ 时分子分母均趋于 $0$，且为纯商式。',
        '【第二步 · 等价无穷小替换】由 $\\arcsin u \\sim u, \\; \\arctan u \\sim u$（$u\\to 0$）得 $\\arcsin 2x \\sim 2x$，$\\arctan 5x \\sim 5x$。',
        '【第三步 · 约分】$\\lim_{x\\to 0}\\frac{2x}{5x} = \\frac{2}{5}$。'
      ],
      pitfall: '记住基础等价串：$\\sin x\\sim\\tan x\\sim\\arcsin x\\sim\\arctan x\\sim x$。'
    },
    {
      id: 'lim-24', category: 'limit', subType: 'x→-∞ 根式符号陷阱', difficulty: '提高',
      prompt: '计算极限：$$\\lim_{x \\to -\\infty} \\frac{\\sqrt{4x^2 + 1}}{x + 2}$$',
      options: ['$-2$', '$2$', '$4$', '$-4$'],
      correctIndex: 0, answerLatex: '-2',
      hint: '注意是 $x \\to -\\infty$，所以 $x < 0$，$\\sqrt{x^2} = |x| = -x$！',
      steps: [
        '【第一步 · 注意 $x$ 的符号提公因式】因为 $x \\to -\\infty$，所以 $x < 0$，提出 $x^2$ 到根号外时 $\\sqrt{x^2} = |x| = -x$：$$\\sqrt{4x^2 + 1} = -x\\sqrt{4 + \\frac{1}{x^2}}$$',
        '【第二步 · 分子分母同除以 $x$】约去 $x$ 得：$$\\lim_{x\\to -\\infty}\\frac{-\\sqrt{4 + 1/x^2}}{1 + 2/x}$$',
        '【第三步 · 取极限】当 $x\\to -\\infty$ 时 $1/x^2\\to 0, \\; 2/x\\to 0$，故得 $\\frac{-\\sqrt{4}}{1} = -2$。'
      ],
      pitfall: '考场高频坑：$x\\to -\\infty$ 时把 $x^2$ 提出来必须带负号！'
    },
    {
      id: 'lim-25', category: 'limit', subType: '指数差等价无穷小', difficulty: '基础',
      prompt: '计算极限：$$\\lim_{x \\to 0} \\frac{2^x - 1}{x}$$',
      options: ['$\\ln 2$', '$1$', '$2$', '$\\frac{1}{\\ln 2}$'],
      correctIndex: 0, answerLatex: '\\ln 2',
      hint: '套用 $a^x - 1 \\sim x\\ln a$（或用洛必达求导 $(2^x)\'=2^x\\ln 2$）。',
      steps: [
        '【第一步 · 判型】当 $x\\to 0$ 时 $2^0 - 1 = 0$，属于 $\\frac{0}{0}$ 型未定式。',
        '【第二步 · 用等价替换或洛必达】方法一：直接套用 $a^x - 1 \\sim x\\ln a$ 得 $2^x - 1 \\sim x\\ln 2$；方法二：洛必达求导得 $\\frac{2^x\\ln 2}{1}$。',
        '【第三步 · 得结果】代入 $x\\to 0$ 得原极限 $= \\ln 2$。'
      ],
      pitfall: '一般底数 $a^x$ 求导或等价替换别漏乘 $\\ln a$。'
    },
    {
      id: 'lim-26', category: 'limit', subType: '连续性求未知参数', difficulty: '基础',
      prompt: '设 $f(x) = \\begin{cases} \\frac{\\sin 3x}{x}, & x \\neq 0 \\\\ k, & x = 0 \\end{cases}$ 在 $x=0$ 处连续，则 $k =$',
      options: ['$3$', '$1$', '$0$', '$\\frac{1}{3}$'],
      correctIndex: 0, answerLatex: '3',
      hint: '函数在 $x=0$ 连续等价于 $\\lim_{x\\to 0} f(x) = f(0)$。',
      steps: [
        '【第一步 · 写连续性定义】函数在 $x=0$ 处连续，要求极限值等于函数值，即 $\\lim_{x\\to 0} f(x) = f(0)$。',
        '【第二步 · 求 $x\\to 0$ 的极限】利用等价无穷小 $\\sin 3x \\sim 3x$：$$\\lim_{x\\to 0}\\frac{\\sin 3x}{x} = \\lim_{x\\to 0}\\frac{3x}{x} = 3$$',
        '【第三步 · 确定参数】因为 $f(0) = k$，故 $k = 3$。'
      ],
      pitfall: '连续三要素：有定义、极限存在、极限等于函数值。'
    },
    {
      id: 'lim-27', category: 'limit', subType: '变上限积分与极限综合', difficulty: '提高',
      prompt: '计算极限：$$\\lim_{x \\to 0} \\frac{\\int_0^x \\sin(t^2)\\,dt}{x^3}$$',
      options: ['$\\frac{1}{3}$', '$1$', '$0$', '$\\frac{1}{2}$'],
      correctIndex: 0, answerLatex: '\\frac{1}{3}',
      hint: '$0/0$ 型，分子是变上限积分，直接用一次洛必达法则消掉积分号！',
      steps: [
        '【第一步 · 判型】当 $x\\to 0$ 时，积分上下限重合故分子 $\\int_0^0 = 0$，分母 $x^3\\to 0$，属于 $\\frac{0}{0}$ 型。',
        '【第二步 · 洛必达法则消去积分号】对分子变上限积分求导得 $\\sin(x^2)$，分母求导得 $3x^2$：$$\\lim_{x\\to 0}\\frac{\\sin(x^2)}{3x^2}$$',
        '【第三步 · 等价替换求极限】当 $x\\to 0$ 时 $\\sin(x^2) \\sim x^2$，约分得 $\\frac{x^2}{3x^2} = \\frac{1}{3}$。'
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
        '【第一步 · 分子添减 $f(x_0)$】拆成两段导数定义：$$\\frac{f(x_0+3h)-f(x_0)}{h} + \\frac{f(x_0)-f(x_0-h)}{h}$$',
        '【第二步 · 配齐自变量增量】第一项分子分母同乘 $3$ 得 $3\\cdot\\frac{f(x_0+3h)-f(x_0)}{3h}$；第二项改写为 $\\frac{f(x_0-h)-f(x_0)}{-h}$。',
        '【第三步 · 代入 $f\'(x_0)=2$】分别取极限得 $3f\'(x_0) + f\'(x_0) = 4f\'(x_0) = 8$。'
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
        '【第一步 · 两边取自然对数】因为底数和指数都含 $x$，先取对数把指数放下来：$$\\ln y = x\\ln x$$',
        '【第二步 · 两边对 $x$ 隐函数求导】左边 $(\\ln y)\' = \\frac{y\'}{y}$；右边用乘积求导得 $1\\cdot\\ln x + x\\cdot\\frac{1}{x} = \\ln x + 1$。',
        '【第三步 · 两边同乘 $y = x^x$】解出 $y\' = y(\\ln x + 1) = x^x(\\ln x + 1)$。'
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
        '【第一步 · 写出前几阶导数】$y\' = (1+x)^{-1}$；$y\'\' = (-1)(1+x)^{-2}$；$y\'\'\' = (-1)(-2)(1+x)^{-3} = (-1)^2 2!(1+x)^{-3}$。',
        '【第二步 · 总结符号、阶乘与幂次规律】第 $n$ 阶导数中：负号出现 $n-1$ 次即 $(-1)^{n-1}$；系数连乘到 $n-1$ 即 $(n-1)!$；分母幂次为 $(1+x)^n$。',
        '【第三步 · 写出通式并代 $n=1$ 检验】$y^{(n)} = (-1)^{n-1}\\frac{(n-1)!}{(1+x)^n}$，代 $n=1$ 得 $\\frac{1}{1+x}$ 完全吻合。'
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
        '【第一步 · 选定莱布尼茨公式的 $u$ 和 $v$】设 $u = x^2$（高阶导很快变 $0$），$v = e^x$（任意阶导数都是 $e^x$）。',
        '【第二步 · 列出 $u$ 的非零导数】$u^{(0)} = x^2, \\; u\' = 2x, \\; u\'\' = 2$，且 $k\\ge 3$ 时 $u^{(k)} = 0$。',
        '【第三步 · 展开莱布尼茨前 3 项】$y^{(10)} = C_{10}^0 x^2 e^x + C_{10}^1 (2x)e^x + C_{10}^2 (2)e^x = (x^2 + 20x + 90)e^x$。'
      ],
      pitfall: '计算 $C_{10}^2 = \\frac{10\\times 9}{2} = 45$，再乘 $u\'\'=2$ 得 $90$。'
    },
    {
      id: 'der-08', category: 'derivative', subType: '参数方程二阶导数', difficulty: '提高',
      prompt: '设 $\\begin{cases} x = t^2 \\\\ y = t^3 \\end{cases}$（$t \\neq 0$），求二阶导数 $\\frac{d^2 y}{dx^2}$：',
      options: ['$\\frac{3}{4t}$', '$\\frac{3}{2}$', '$\\frac{3}{2t}$', '$3t$'],
      correctIndex: 0, answerLatex: '\\frac{3}{4t}',
      hint: '先求 $y\'_x = \\frac{3}{2}t$，再对 $t$ 求导后记得除以 $x\'(t)=2t$！',
      steps: [
        '【第一步 · 先求一阶导数】$x\'(t)=2t, \\; y\'(t)=3t^2$，故 $\\frac{dy}{dx} = \\frac{3t^2}{2t} = \\frac{3}{2}t$。',
        '【第二步 · 再对 $x$ 求导（链式法则）】二阶导公式为 $\\frac{d^2y}{dx^2} = \\frac{d}{dt}\\left(\\frac{dy}{dx}\\right) \\cdot \\frac{1}{x\'(t)}$。',
        '【第三步 · 代入计算】分子 $\\frac{d}{dt}(\\frac{3}{2}t) = \\frac{3}{2}$，除以 $x\'(t) = 2t$ 得 $\\frac{3}{4t}$。'
      ],
      pitfall: '头号易错点：求完 $\\frac{d}{dt}(y\'_x)$ 千万别忘记再除以 $x\'(t)$！'
    },
    {
      id: 'der-09', category: 'derivative', subType: '微分计算', difficulty: '基础',
      prompt: '设 $y = \\sin(2x + 1)$，则微分 $dy =$',
      options: ['$2\\cos(2x + 1)\\,dx$', '$\\cos(2x + 1)\\,dx$', '$-2\\cos(2x + 1)\\,dx$', '$2\\cos(2x + 1)$'],
      correctIndex: 0, answerLatex: '2\\cos(2x + 1)\\,dx',
      hint: '微分 $dy = y\'\\,dx$，别忘了写 $dx$ 和复合导数系数 $2$。',
      steps: [
        '【第一步 · 写出微分公式】函数 $y=f(x)$ 的微分定义为 $dy = y\'\\,dx$。',
        '【第二步 · 链式法则求导】外层 $(\\sin u)\' = \\cos u$，内层 $(2x+1)\' = 2$，故 $y\' = 2\\cos(2x+1)$。',
        '【第三步 · 乘上 $dx$】得到微分 $dy = 2\\cos(2x+1)\\,dx$。'
      ],
      pitfall: '导数没有 $dx$，微分必须带 $dx$！'
    },
    {
      id: 'der-10', category: 'derivative', subType: '切线方程', difficulty: '基础',
      prompt: '曲线 $y = e^x$ 在点 $(0, 1)$ 处的切线方程为：',
      options: ['$y = x + 1$', '$y = x - 1$', '$y = ex + 1$', '$y = 1$'],
      correctIndex: 0, answerLatex: 'y = x + 1',
      hint: '切线斜率 $k = y\'(0) = e^0 = 1$，套点斜式。',
      steps: [
        '【第一步 · 求切点斜率】求导 $y\' = e^x$，代入切点横坐标 $x=0$ 得斜率 $k = e^0 = 1$。',
        '【第二步 · 套直线点斜式】过点 $(0, 1)$、斜率为 $1$ 的直线为 $y - 1 = 1\\cdot(x - 0)$。',
        '【第三步 · 化简】整理得切线方程 $y = x + 1$。'
      ],
      pitfall: '若求法线，斜率是 $-\\frac{1}{k}$。'
    },
    {
      id: 'der-11', category: 'derivative', subType: '拐点判定（凹凸性）', difficulty: '基础',
      prompt: '曲线 $y = x^3 - 3x^2 + 1$ 的拐点坐标是：',
      options: ['$(1, -1)$', '$(1, 0)$', '$(0, 1)$', '$(2, -3)$'],
      correctIndex: 0, answerLatex: '(1, -1)',
      hint: '求二阶导 $y\'\' = 0$，确认左右二阶导异号，再代回原函数求纵坐标。',
      steps: [
        '【第一步 · 求一阶和二阶导】$y\' = 3x^2 - 6x$，$y\'\' = 6x - 6$。',
        '【第二步 · 令二阶导为 $0$ 并验变号】$6x - 6 = 0 \\implies x = 1$；当 $x<1$ 时 $y\'\'<0$，当 $x>1$ 时 $y\'\'>0$，凹凸性改变，确为拐点。',
        '【第三步 · 算纵坐标】代入原函数 $y(1) = 1^3 - 3\\times 1^2 + 1 = -1$，故拐点坐标为 $(1, -1)$。'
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
        '【第一步 · 多项式除法拆项】将分子配出分母 $(x-1)$：$$x^2 + 2x + 3 = (x - 1)(x + 3) + 6$$',
        '【第二步 · 写成线性加余项】$$y = x + 3 + \\frac{6}{x - 1}$$',
        '【第三步 · 取极限判渐近线】因为 $\\lim_{x\\to\\infty}[y - (x+3)] = \\lim_{x\\to\\infty}\\frac{6}{x-1} = 0$，故斜渐近线为 $y = x + 3$。'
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
        '【第一步 · 找铅直渐近线】令分母 $x^2 - 1 = 0$ 得 $x = 1$ 和 $x = -1$；在这两点处分子非零，极限为 $\\infty$，故有 $2$ 条铅直渐近线 $x=1, x=-1$。',
        '【第二步 · 找水平渐近线】计算无穷远极限 $\\lim_{x\\to\\infty}\\frac{x}{x^2-1} = 0$，得 $1$ 条水平渐近线 $y = 0$。',
        '【第三步 · 汇总条数】因两端已有水平渐近线故无斜渐近线，共 $2 + 1 = 3$ 条。'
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
        '【第一步 · 乘积法则求导找驻点】$f\'(x) = 1\\cdot e^{-x} + x(-e^{-x}) = (1 - x)e^{-x}$，令 $f\'(x)=0$ 得唯一驻点 $x = 1$。',
        '【第二步 · 判断单调性】因 $e^{-x}>0$ 恒成立，当 $x<1$ 时 $f\'(x)>0$（递增），当 $x>1$ 时 $f\'(x)<0$（递减）。',
        '【第三步 · 求全局最大值】$x=1$ 是唯一极大值点即全局最大值点，最大值为 $f(1) = 1\\cdot e^{-1} = \\frac{1}{e}$。'
      ],
      pitfall: '唯一极大值点必为全局最大值点。'
    },
    {
      id: 'der-15', category: 'derivative', subType: '分段函数可导性判断', difficulty: '提高',
      prompt: '函数 $f(x) = |x|$ 在 $x = 0$ 处：',
      options: ['连续但不可导', '既连续又可导', '不连续但可导', '既不连续也不可导'],
      correctIndex: 0, answerLatex: '\\text{连续但不可导}',
      hint: '左导数为 $-1$，右导数为 $+1$，两者不相等。',
      steps: [
        '【第一步 · 检查连续性】$\\lim_{x\\to 0}|x| = 0 = f(0)$，故函数在 $x=0$ 处连续。',
        '【第二步 · 分别算左右导数】右导数 $f\'_+(0) = \\lim_{x\\to 0^+}\\frac{x - 0}{x} = 1$；左导数 $f\'_-(0) = \\lim_{x\\to 0^-}\\frac{-x - 0}{x} = -1$。',
        '【第三步 · 下结论】左右导数不相等（$-1 \\neq 1$），因此在 $x=0$ 处连续但不可导。'
      ],
      pitfall: '同理，$f(x)=x|x|$ 在 $x=0$ 处可导（$f\'(0)=0$），但二阶导不存在。'
    },
    {
      id: 'der-16', category: 'derivative', subType: '反函数求导公式', difficulty: '提高',
      prompt: '已知 $y = f(x) = x^3 + x$ 的反函数为 $x = \\varphi(y)$，求 $\\varphi\'(2)$：',
      options: ['$\\frac{1}{4}$', '$4$', '$\\frac{1}{13}$', '$\\frac{1}{2}$'],
      correctIndex: 0, answerLatex: '\\frac{1}{4}',
      hint: '先找 $y=2$ 对应的 $x$（显然 $x=1$），再用 $\\varphi\'(y) = \\frac{1}{f\'(x)}$。',
      steps: [
        '【第一步 · 反解 $y=2$ 对应的 $x$】令 $x^3 + x = 2$，观察（结合单调递增唯一解）得 $x = 1$。',
        '【第二步 · 求原函数在 $x=1$ 处的导数】$f\'(x) = 3x^2 + 1 \\implies f\'(1) = 3\\times 1 + 1 = 4$。',
        '【第三步 · 套反函数求导公式】$\\varphi\'(2) = \\frac{1}{f\'(1)} = \\frac{1}{4}$。'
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
        '【第一步 · 列出罗尔定理三条件】① $[-1, 1]$ 上连续；② $(-1, 1)$ 内可导；③ 端点值相等 $f(-1) = f(1)$。',
        '【第二步 · 逐项排除】$|x|$ 在 $x=0$ 不可导；$\\frac{1}{x^2}$ 在 $x=0$ 无定义不连续；$x^3$ 端点值 $f(-1)=-1 \\neq 1=f(1)$。',
        '【第三步 · 验证正确项】$x^2-1$ 是多项式处处连续可导，且 $f(-1)=f(1)=0$，全部满足。'
      ],
      pitfall: '罗尔定理三个条件缺一不可。'
    },
    {
      id: 'der-18', category: 'derivative', subType: '曲率公式基础', difficulty: '提高',
      prompt: '抛物线 $y = x^2$ 在顶点 $(0, 0)$ 处的曲率 $K$ 为：',
      options: ['$2$', '$1$', '$\\frac{1}{2}$', '$0$'],
      correctIndex: 0, answerLatex: '2',
      hint: '套用曲率公式 $K = \\frac{|y\'\'|}{(1 + y\'^2)^{3/2}}$。',
      steps: [
        '【第一步 · 求一阶与二阶导数】$y\' = 2x, \\; y\'\' = 2$。',
        '【第二步 · 代入顶点 $x = 0$】得 $y\'(0) = 0, \\; y\'\'(0) = 2$。',
        '【第三步 · 套曲率公式】$K = \\frac{|y\'\'|}{(1 + y\'^2)^{3/2}} = \\frac{2}{(1+0)^{3/2}} = 2$。'
      ],
      pitfall: '曲率半径 $R = \\frac{1}{K} = \\frac{1}{2}$。'
    },
    {
      id: 'der-19', category: 'derivative', subType: '极值点与不可导点', difficulty: '提高',
      prompt: '函数 $f(x) = x^{2/3}$ 在 $x = 0$ 处：',
      options: ['导数不存在，但是极小值点', '导数为 0，是极小值点', '既不是驻点也不是极值点', '是拐点'],
      correctIndex: 0, answerLatex: '\\text{导数不存在，但是极小值点}',
      hint: '找极值点必须同时检查“驻点（$f\'=0$）”和“不可导点”！',
      steps: [
        '【第一步 · 求导检查 $x=0$ 可导性】$f\'(x) = \\frac{2}{3}x^{-1/3} = \\frac{2}{3\\sqrt[3]{x}}$，在 $x=0$ 处分母为 $0$，导数不存在。',
        '【第二步 · 看左右导数符号（或直接比较函数值）】当 $x<0$ 时 $f\'(x)<0$（递减），当 $x>0$ 时 $f\'(x)>0$（递增）；且 $f(x)=x^{2/3}\\ge 0 = f(0)$。',
        '【第三步 · 下结论】故 $x=0$ 处导数不存在，但确实是极小值点。'
      ],
      pitfall: '极值点不一定可导，不可导点也可能是极值点！'
    },

    // ==================== 第4章 不定积分（+20题） ====================
    {
      id: 'ind-07', category: 'indefinite', subType: '第一类换元（凑微分）', difficulty: '基础',
      prompt: '求不定积分：$$\\int \\frac{x}{1 + x^2} \\, dx$$',
      options: ['$\\frac{1}{2}\\ln(1 + x^2) + C$', '$\\arctan x + C$', '$\\ln(1 + x^2) + C$', '$\\frac{1}{2}\\arctan(x^2) + C$'],
      correctIndex: 0, answerLatex: '\\frac{1}{2}\\ln(1 + x^2) + C',
      hint: '分子 $x\\,dx = \\frac{1}{2}d(1+x^2)$。',
      steps: [
        '【第一步 · 观察分子与分母微分关系】分母 $u = 1+x^2$ 的微分是 $du = 2x\\,dx$，故 $x\\,dx = \\frac{1}{2}du$。',
        '【第二步 · 换元积分】$$\\int \\frac{x}{1+x^2}\\,dx = \\frac{1}{2}\\int \\frac{du}{u} = \\frac{1}{2}\\ln|u| + C$$',
        '【第三步 · 回代并去绝对值】因 $1+x^2 > 0$，得 $\\frac{1}{2}\\ln(1+x^2) + C$。'
      ],
      pitfall: '因为 $1+x^2 > 0$，对数里可以不加绝对值；别忘了前面系数 $\\frac{1}{2}$。'
    },
    {
      id: 'ind-08', category: 'indefinite', subType: '三角凑微分', difficulty: '基础',
      prompt: '求不定积分：$$\\int \\tan x \\, dx$$',
      options: ['$-\\ln|\\cos x| + C$', '$\\ln|\\sin x| + C$', '$\\sec^2 x + C$', '$\\ln|\\cos x| + C$'],
      correctIndex: 0, answerLatex: '-\\ln|\\cos x| + C',
      hint: '写成 $\\frac{\\sin x}{\\cos x}dx = -\\frac{d(\\cos x)}{\\cos x}$。',
      steps: [
        '【第一步 · 化切为弦】$\\int \\tan x\\,dx = \\int \\frac{\\sin x}{\\cos x}\\,dx$。',
        '【第二步 · 凑微分】因为 $d(\\cos x) = -\\sin x\\,dx$，所以 $\\sin x\\,dx = -d(\\cos x)$：$$-\\int \\frac{d(\\cos x)}{\\cos x}$$',
        '【第三步 · 套对数积分公式】$= -\\ln|\\cos x| + C$。'
      ],
      pitfall: '记住 $\\sin x\\,dx = -d(\\cos x)$ 有负号！'
    },
    {
      id: 'ind-09', category: 'indefinite', subType: '高次正弦奇次凑微分', difficulty: '基础',
      prompt: '求不定积分：$$\\int \\sin^3 x \\, dx$$',
      options: ['$-\\cos x + \\frac{1}{3}\\cos^3 x + C$', '$\\cos x - \\frac{1}{3}\\cos^3 x + C$', '$\\frac{1}{4}\\sin^4 x + C$', '$-\\cos x - \\frac{1}{3}\\cos^3 x + C$'],
      correctIndex: 0, answerLatex: '-\\cos x + \\frac{1}{3}\\cos^3 x + C',
      hint: '拆出一个 $\\sin x\\,dx = -d(\\cos x)$，剩余 $\\sin^2 x = 1 - \\cos^2 x$。',
      steps: [
        '【第一步 · 拆出一个 $\\sin x$ 凑微分】$\\int \\sin^3 x\\,dx = \\int \\sin^2 x \\cdot \\sin x\\,dx = -\\int \\sin^2 x\\,d(\\cos x)$。',
        '【第二步 · 其余全部化为 $\\cos x$】用 $\\sin^2 x = 1 - \\cos^2 x$ 代入得：$$\\int (\\cos^2 x - 1)\\,d(\\cos x)$$',
        '【第三步 · 逐项按幂函数积分】$= \\frac{1}{3}\\cos^3 x - \\cos x + C$。'
      ],
      pitfall: '奇数次 $\\sin^{2k+1}x$ 或 $\\cos^{2k+1}x$ 都是拆一个进微分号！'
    },
    {
      id: 'ind-10', category: 'indefinite', subType: '分部积分（x cos x）', difficulty: '基础',
      prompt: '求不定积分：$$\\int x \\cos x \\, dx$$',
      options: ['$x\\sin x + \\cos x + C$', '$x\\sin x - \\cos x + C$', '$-x\\sin x + \\cos x + C$', '$\\frac{1}{2}x^2\\sin x + C$'],
      correctIndex: 0, answerLatex: 'x\\sin x + \\cos x + C',
      hint: '把 $\\cos x\\,dx$ 凑成 $d(\\sin x)$，再用分部积分。',
      steps: [
        '【第一步 · 选定 $u$ 和 $dv$】把 $\\cos x\\,dx$ 凑成 $d(\\sin x)$，令 $u = x, \\; v = \\sin x$。',
        '【第二步 · 套分部积分公式】$$\\int x\\,d(\\sin x) = x\\sin x - \\int \\sin x\\,dx$$',
        '【第三步 · 算剩余积分】因为 $\\int \\sin x\\,dx = -\\cos x + C$，负负得正得 $x\\sin x + \\cos x + C$。'
      ],
      pitfall: '$-\\int \\sin x\\,dx = -(-\\cos x) = +\\cos x$，双重负号变正！'
    },
    {
      id: 'ind-11', category: 'indefinite', subType: '分部积分（反三角函数）', difficulty: '提高',
      prompt: '求不定积分：$$\\int \\arctan x \\, dx$$',
      options: ['$x\\arctan x - \\frac{1}{2}\\ln(1+x^2) + C$', '$x\\arctan x + \\frac{1}{2}\\ln(1+x^2) + C$', '$x\\arctan x - \\ln(1+x^2) + C$', '$\\frac{1}{1+x^2} + C$'],
      correctIndex: 0, answerLatex: 'x\\arctan x - \\frac{1}{2}\\ln(1+x^2) + C',
      hint: '令 $u = \\arctan x, \\; dv = dx$，分部积分后凑微分。',
      steps: [
        '【第一步 · 令 $u=\\arctan x, \\; dv=dx$ 分部积分】$$\\int \\arctan x\\,dx = x\\arctan x - \\int x\\,d(\\arctan x) = x\\arctan x - \\int \\frac{x}{1+x^2}\\,dx$$',
        '【第二步 · 对剩余积分凑微分】将 $x\\,dx = \\frac{1}{2}d(1+x^2)$ 代入得 $\\frac{1}{2}\\int \\frac{d(1+x^2)}{1+x^2} = \\frac{1}{2}\\ln(1+x^2)$。',
        '【第三步 · 合并结果】$x\\arctan x - \\frac{1}{2}\\ln(1+x^2) + C$。'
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
        '【第一步 · 分部积分】令 $u = \\arcsin x, \\; dv = dx$，得：$$\\int \\arcsin x\\,dx = x\\arcsin x - \\int \\frac{x}{\\sqrt{1-x^2}}\\,dx$$',
        '【第二步 · 对剩余积分凑微分】令 $t = 1 - x^2$，则 $-x\\,dx = \\frac{1}{2}dt$：$$+\\frac{1}{2}\\int t^{-1/2}\\,dt = \\frac{1}{2}\\cdot 2t^{1/2} = \\sqrt{1-x^2}$$',
        '【第三步 · 合并写出结果】$x\\arcsin x + \\sqrt{1-x^2} + C$。'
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
        '【第一步 · 第一次分部积分】记 $I = \\int e^x\\sin x\\,dx$，把 $e^x\\,dx$ 凑成 $d(e^x)$：$$I = e^x\\sin x - \\int e^x\\cos x\\,dx$$',
        '【第二步 · 同方向第二次分部积分】对 $\\int e^x\\cos x\\,dx$ 再次把 $e^x\\,dx$ 凑成 $d(e^x)$：$$\\int e^x\\cos x\\,dx = e^x\\cos x - \\int e^x(-\\sin x)\\,dx = e^x\\cos x + I$$',
        '【第三步 · 移项解出 $I$】代回第一步得 $I = e^x\\sin x - (e^x\\cos x + I) \\implies 2I = e^x(\\sin x - \\cos x)$，两边除以 $2$ 并加 $C$ 得 $\\frac{1}{2}e^x(\\sin x - \\cos x) + C$。'
      ],
      pitfall: '两次分部必须坚持同一类函数进 $d$（比如都把 $e^x$ 凑进 $d$），否则会还原成 $I=I$。'
    },
    {
      id: 'ind-14', category: 'indefinite', subType: '基本公式变形（配方/拉伸）', difficulty: '基础',
      prompt: '求不定积分：$$\\int \\frac{1}{x^2 + 4} \\, dx$$',
      options: ['$\\frac{1}{2}\\arctan\\frac{x}{2} + C$', '$\\arctan\\frac{x}{2} + C$', '$\\frac{1}{4}\\arctan\\frac{x}{2} + C$', '$\\frac{1}{4}\\ln(x^2+4) + C$'],
      correctIndex: 0, answerLatex: '\\frac{1}{2}\\arctan\\frac{x}{2} + C',
      hint: '直接套用 $\\int \\frac{1}{x^2+a^2}dx = \\frac{1}{a}\\arctan\\frac{x}{a} + C$（这里 $a=2$）。',
      steps: [
        '【第一步 · 写为标准平方和】把分母写成 $x^2 + 2^2$（对应 $a=2$）。',
        '【第二步 · 凑微分推导】提出 $\\frac{1}{4}$ 得 $\\frac{1}{4}\\int \\frac{dx}{(x/2)^2+1} = \\frac{1}{2}\\int \\frac{d(x/2)}{(x/2)^2+1}$。',
        '【第三步 · 写出结果】$= \\frac{1}{2}\\arctan\\frac{x}{2} + C$。'
      ],
      pitfall: '不要漏掉前面的 $\\frac{1}{a}$ 系数！'
    },
    {
      id: 'ind-15', category: 'indefinite', subType: '配方积分', difficulty: '提高',
      prompt: '求不定积分：$$\\int \\frac{1}{x^2 + 2x + 2} \\, dx$$',
      options: ['$\\arctan(x + 1) + C$', '$\\frac{1}{2}\\arctan(x + 1) + C$', '$\\ln|x^2 + 2x + 2| + C$', '$\\arcsin(x + 1) + C$'],
      correctIndex: 0, answerLatex: '\\arctan(x + 1) + C',
      hint: '分母配成完全平方式 $(x+1)^2 + 1$。',
      steps: [
        '【第一步 · 分母配方】$x^2 + 2x + 2 = (x^2 + 2x + 1) + 1 = (x + 1)^2 + 1$。',
        '【第二步 · 平移凑微分】因为 $dx = d(x + 1)$，原积分化为：$$\\int \\frac{d(x+1)}{(x+1)^2 + 1}$$',
        '【第三步 · 套基本公式】直接得 $\\arctan(x + 1) + C$。'
      ],
      pitfall: '二次分母 $\\Delta < 0$ 时一律先配方！'
    },
    {
      id: 'ind-16', category: 'indefinite', subType: '三角换元（根号下 a²-x²）', difficulty: '提高',
      prompt: '求不定积分：$$\\int \\frac{1}{\\sqrt{4 - x^2}} \\, dx$$',
      options: ['$\\arcsin\\frac{x}{2} + C$', '$\\frac{1}{2}\\arcsin\\frac{x}{2} + C$', '$2\\arcsin\\frac{x}{2} + C$', '$\\ln|x + \\sqrt{4-x^2}| + C$'],
      correctIndex: 0, answerLatex: '\\arcsin\\frac{x}{2} + C',
      hint: '套用公式 $\\int \\frac{dx}{\\sqrt{a^2-x^2}} = \\arcsin\\frac{x}{a} + C$（注意前面没有 $\\frac{1}{a}$！）。',
      steps: [
        '【第一步 · 识别标准形】把根号内写为 $2^2 - x^2$（即 $a = 2$）。',
        '【第二步 · 提取系数凑微分】从根号中提出 $2$ 得 $\\int \\frac{dx}{2\\sqrt{1-(x/2)^2}} = \\int \\frac{d(x/2)}{\\sqrt{1-(x/2)^2}}$。',
        '【第三步 · 套公式】直接得 $\\arcsin\\frac{x}{2} + C$。'
      ],
      pitfall: '超级易混对比：$\\arctan\\frac{x}{a}$ 前面有 $\\frac{1}{a}$，而 $\\arcsin\\frac{x}{a}$ 前面没有 $\\frac{1}{a}$！'
    },
    {
      id: 'ind-17', category: 'indefinite', subType: '凑微分（e^x 型有理式）', difficulty: '提高',
      prompt: '求不定积分：$$\\int \\frac{1}{1 + e^x} \\, dx$$',
      options: ['$x - \\ln(1 + e^x) + C$', '$\\ln(1 + e^x) + C$', '$\\ln(1 + e^{-x}) + C$', '$x + \\ln(1 + e^x) + C$'],
      correctIndex: 0, answerLatex: 'x - \\ln(1 + e^x) + C',
      hint: '分子凑成 $(1 + e^x) - e^x$，拆成两项瞬间出答案！',
      steps: [
        '【第一步 · 分子加减 $e^x$ 拆项】将分子 $1$ 写成 $(1 + e^x) - e^x$：$$\\frac{1}{1+e^x} = \\frac{(1+e^x)-e^x}{1+e^x} = 1 - \\frac{e^x}{1+e^x}$$',
        '【第二步 · 分别积分并凑微分】第一项 $\\int 1\\,dx = x$；第二项注意到 $e^x\\,dx = d(1+e^x)$，故 $\\int \\frac{d(1+e^x)}{1+e^x} = \\ln(1+e^x)$。',
        '【第三步 · 合并写 $+C$】得到 $x - \\ln(1+e^x) + C$。'
      ],
      pitfall: '也可以分子分母同乘 $e^{-x}$ 得 $-\\ln(e^{-x}+1)+C$，两者完全等价！'
    },
    {
      id: 'ind-18', category: 'indefinite', subType: '有理假分式除法积分', difficulty: '基础',
      prompt: '求不定积分：$$\\int \\frac{x^2}{1 + x^2} \\, dx$$',
      options: ['$x - \\arctan x + C$', '$x + \\arctan x + C$', '$\\frac{1}{3}x^3\\arctan x + C$', '$\\ln(1 + x^2) + C$'],
      correctIndex: 0, answerLatex: 'x - \\arctan x + C',
      hint: '分子加一减一：$\\frac{(1+x^2)-1}{1+x^2} = 1 - \\frac{1}{1+x^2}$。',
      steps: [
        '【第一步 · 假分式拆真分式】分子加 $1$ 减 $1$：$$\\frac{x^2}{1+x^2} = \\frac{(1+x^2)-1}{1+x^2} = 1 - \\frac{1}{1+x^2}$$',
        '【第二步 · 逐项积分】$\\int 1\\,dx = x$，$\\int \\frac{1}{1+x^2}\\,dx = \\arctan x$。',
        '【第三步 · 合并结果】$x - \\arctan x + C$。'
      ],
      pitfall: '分子次数 $\\ge$ 分母次数时，先化为多项式加真分式。'
    },
    {
      id: 'ind-19', category: 'indefinite', subType: '三角恒等式（sec² 与 tan²）', difficulty: '基础',
      prompt: '求不定积分：$$\\int \\tan^2 x \\, dx$$',
      options: ['$\\tan x - x + C$', '$\\tan x + x + C$', '$\\frac{1}{3}\\tan^3 x + C$', '$\\sec x - x + C$'],
      correctIndex: 0, answerLatex: '\\tan x - x + C',
      hint: '利用恒等式 $\\tan^2 x = \\sec^2 x - 1$。',
      steps: [
        '【第一步 · 三角恒等变形】利用同济常用恒等式 $1 + \\tan^2 x = \\sec^2 x$，把 $\\tan^2 x$ 换成 $\\sec^2 x - 1$。',
        '【第二步 · 拆成基本积分表公式】$$\\int (\\sec^2 x - 1)\\,dx = \\int \\sec^2 x\\,dx - \\int 1\\,dx$$',
        '【第三步 · 写出结果】因为 $(\\tan x)\' = \\sec^2 x$，得 $\\tan x - x + C$。'
      ],
      pitfall: '牢记 $\\sec^2 x = 1 + \\tan^2 x$ 与 $\\csc^2 x = 1 + \\cot^2 x$。'
    },
    {
      id: 'ind-20', category: 'indefinite', subType: '三角分式（1/sin x cos x）', difficulty: '提高',
      prompt: '求不定积分：$$\\int \\frac{1}{\\sin x \\cos x} \\, dx$$',
      options: ['$\\ln|\\tan x| + C$', '$\\ln|\\sin x| + C$', '$\\tan x + C$', '$-\\ln|\\cot x| + \\sin x + C$'],
      correctIndex: 0, answerLatex: '\\ln|\\tan x| + C',
      hint: '分子分母同除以 $\\cos^2 x$，把 $\\frac{1}{\\cos^2 x}dx$ 凑成 $d(\\tan x)$！',
      steps: [
        '【第一步 · 分子分母同除 $\\cos^2 x$】目的在于把三角分式全部变成 $\\tan x$ 和 $\\sec^2 x$：$$\\frac{1}{\\sin x\\cos x} = \\frac{\\frac{1}{\\cos^2 x}}{\\frac{\\sin x}{\\cos x}} = \\frac{\\sec^2 x}{\\tan x}$$',
        '【第二步 · 凑微分】因为 $d(\\tan x) = \\sec^2 x\\,dx$，原积分化为 $\\int \\frac{d(\\tan x)}{\\tan x}$。',
        '【第三步 · 积分】直接得 $\\ln|\\tan x| + C$。'
      ],
      pitfall: '也可以把分子 $1$ 拆成 $\\sin^2 x + \\cos^2 x$，结果等价。'
    },
    {
      id: 'ind-21', category: 'indefinite', subType: '有理函数裂项（二次分母）', difficulty: '提高',
      prompt: '求不定积分：$$\\int \\frac{1}{x(x + 1)} \\, dx$$',
      options: ['$\\ln\\left|\\frac{x}{x+1}\\right| + C$', '$\\ln\\left|\\frac{x+1}{x}\\right| + C$', '$\\ln|x(x+1)| + C$', '$-\\frac{1}{x} + \\frac{1}{x+1} + C$'],
      correctIndex: 0, answerLatex: '\\ln\\left|\\frac{x}{x+1}\\right| + C',
      hint: '裂项 $\\frac{1}{x(x+1)} = \\frac{1}{x} - \\frac{1}{x+1}$。',
      steps: [
        '【第一步 · 裂项相消】将真分式拆成两个简单分式之差：$$\\frac{1}{x(x+1)} = \\frac{1}{x} - \\frac{1}{x+1}$$',
        '【第二步 · 逐项积分】$\\int \\frac{1}{x}\\,dx - \\int \\frac{1}{x+1}\\,dx = \\ln|x| - \\ln|x+1| + C$。',
        '【第三步 · 合并对数】利用对数相减性质得 $\\ln\\left|\\frac{x}{x+1}\\right| + C$。'
      ],
      pitfall: '对数相减等于真数相除。'
    },
    {
      id: 'ind-22', category: 'indefinite', subType: '对数复合凑微分', difficulty: '基础',
      prompt: '求不定积分：$$\\int \\frac{1}{x \\ln x} \\, dx$$',
      options: ['$\\ln|\\ln x| + C$', '$\\frac{1}{2}(\\ln x)^2 + C$', '$\\frac{1}{\\ln x} + C$', '$\\ln x + C$'],
      correctIndex: 0, answerLatex: '\\ln|\\ln x| + C',
      hint: '$\\frac{1}{x}dx = d(\\ln x)$，原式为 $\\int \\frac{d(\\ln x)}{\\ln x}$。',
      steps: [
        '【第一步 · 凑微分】注意到 $\\frac{1}{x}\\,dx = d(\\ln x)$，令 $u = \\ln x$。',
        '【第二步 · 化为最简对数积分】原式变为 $\\int \\frac{1}{u}\\,du = \\ln|u| + C$。',
        '【第三步 · 回代原变量】将 $u = \\ln x$ 代回得 $\\ln|\\ln x| + C$。'
      ],
      pitfall: '注意外层绝对值符号 $|\\ln x|$。'
    },
    {
      id: 'ind-23', category: 'indefinite', subType: '根式凑微分', difficulty: '基础',
      prompt: '求不定积分：$$\\int \\frac{e^{\\sqrt{x}}}{\\sqrt{x}} \\, dx$$',
      options: ['$2e^{\\sqrt{x}} + C$', '$e^{\\sqrt{x}} + C$', '$\\frac{1}{2}e^{\\sqrt{x}} + C$', '$2\\sqrt{x}e^{\\sqrt{x}} + C$'],
      correctIndex: 0, answerLatex: '2e^{\\sqrt{x}} + C',
      hint: '$d(\\sqrt{x}) = \\frac{1}{2\\sqrt{x}}dx \\implies \\frac{dx}{\\sqrt{x}} = 2d(\\sqrt{x})$。',
      steps: [
        '【第一步 · 根式凑微分】令 $u = \\sqrt{x}$，求微分得 $du = \\frac{1}{2\\sqrt{x}}\\,dx \\implies \\frac{dx}{\\sqrt{x}} = 2\\,du$。',
        '【第二步 · 代入原积分】$$\\int \\frac{e^{\\sqrt{x}}}{\\sqrt{x}}\\,dx = 2\\int e^u\\,du = 2e^u + C$$',
        '【第三步 · 回代】将 $u = \\sqrt{x}$ 代回得 $2e^{\\sqrt{x}} + C$。'
      ],
      pitfall: '不要把系数 $2$ 写成 $\\frac{1}{2}$。'
    },
    {
      id: 'ind-24', category: 'indefinite', subType: '分部积分（x² e^x）', difficulty: '提高',
      prompt: '求不定积分：$$\\int x^2 e^x \\, dx$$',
      options: ['$(x^2 - 2x + 2)e^x + C$', '$(x^2 + 2x + 2)e^x + C$', '$(x^2 - 2x - 2)e^x + C$', '$(x^2 - x + 1)e^x + C$'],
      correctIndex: 0, answerLatex: '(x^2 - 2x + 2)e^x + C',
      hint: '连续分部积分两次（或用表格法：正负交替 $x^2 - 2x + 2$）。',
      steps: [
        '【第一步 · 第一次分部积分】把 $e^x\\,dx$ 凑成 $d(e^x)$：$$\\int x^2\\,d(e^x) = x^2 e^x - 2\\int x e^x\\,dx$$',
        '【第二步 · 第二次分部积分】对 $\\int x e^x\\,dx$ 再分部一次得 $(x - 1)e^x$。',
        '【第三步 · 合并整理】$x^2 e^x - 2(x - 1)e^x + C = (x^2 - 2x + 2)e^x + C$。'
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
        '【第一步 · 换元凑微分】令 $u = 1 - x^2$，则 $du = -2x\\,dx \\implies x\\,dx = -\\frac{1}{2}\\,du$。',
        '【第二步 · 代入已知原函数】因为 $\\int f(u)\\,du = u^2 + C$，故：$$\\int x f(1-x^2)\\,dx = -\\frac{1}{2}\\int f(u)\\,du = -\\frac{1}{2}u^2 + C$$',
        '【第三步 · 回代原变量】将 $u = 1 - x^2$ 代回得 $-\\frac{1}{2}(1 - x^2)^2 + C$。'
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
        '【第一步 · 凑出根号内部整体】把外面的 $x$ 改写成 $(x + 1) - 1$，展开乘积：$$x\\sqrt{x+1} = [(x+1)-1](x+1)^{1/2} = (x+1)^{3/2} - (x+1)^{1/2}$$',
        '【第二步 · 按幂函数逐项积分】注意到 $dx = d(x+1)$，直接按 $\\int u^\\alpha du = \\frac{u^{\\alpha+1}}{\\alpha+1}$ 积分。',
        '【第三步 · 写出结果】$= \\frac{2}{5}(x+1)^{5/2} - \\frac{2}{3}(x+1)^{3/2} + C$。'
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
