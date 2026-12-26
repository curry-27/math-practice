// 同济版《高等数学》上册 · 全重点题库 + 参数化动态出题引擎 + 公式速查表
// 支持离线完整运行 + 联网实时合并更新题库

window.MathBank = (function () {
  const BANK_VERSION = '2026.12.26-v3-325';

  const CATEGORIES = {
    all: { id: 'all', name: '全部单元混刷', short: '全部', chapter: '上册综合' },
    limit: { id: 'limit', name: '函数与极限', short: '极限', chapter: '第1章' },
    derivative: { id: 'derivative', name: '导数与微分', short: '导数与中值', chapter: '第2-3章' },
    indefinite: { id: 'indefinite', name: '不定积分', short: '不定积分', chapter: '第4章' },
    definite: { id: 'definite', name: '定积分及应用', short: '定积分', chapter: '第5-6章' },
    ode: { id: 'ode', name: '微分方程', short: '微分方程', chapter: '第7章' },
    proof: { id: 'proof', name: '证明大题', short: '证明大题', chapter: '中值定理与不等式' },
    application: { id: 'application', name: '应用大题', short: '应用大题', chapter: '几何·物理·生活·游戏' }
  };

  // ==================== 同济高数上高频公式速查表 ====================
  const FORMULAS = [
    {
      cat: 'limit',
      title: '常用等价无穷小（$x \\to 0$）',
      items: [
        '$\\sin x \\sim \\tan x \\sim \\arcsin x \\sim \\arctan x \\sim \\ln(1+x) \\sim e^x - 1 \\sim x$',
        '$1 - \\cos x \\sim \\frac{1}{2}x^2 \\qquad (1+x)^\\alpha - 1 \\sim \\alpha x$',
        '$\\tan x - \\sin x \\sim \\frac{1}{2}x^3 \\qquad x - \\sin x \\sim \\frac{1}{6}x^3$',
        '$\\ln(1+x) - x \\sim -\\frac{1}{2}x^2 \\qquad a^x - 1 \\sim x\\ln a$'
      ]
    },
    {
      cat: 'limit',
      title: '常用麦克劳林（泰勒）展开（$x \\to 0$）',
      items: [
        '$e^x = 1 + x + \\frac{x^2}{2!} + \\frac{x^3}{3!} + o(x^3)$',
        '$\\sin x = x - \\frac{x^3}{3!} + o(x^3) \\qquad \\cos x = 1 - \\frac{x^2}{2!} + \\frac{x^4}{4!} + o(x^4)$',
        '$\\ln(1+x) = x - \\frac{x^2}{2} + \\frac{x^3}{3} + o(x^3)$',
        '$\\frac{1}{1-x} = 1 + x + x^2 + x^3 + o(x^3)$'
      ]
    },
    {
      cat: 'indefinite',
      title: '高频不定积分公式 & 分部口诀',
      items: [
        '$\\int \\frac{1}{x^2+a^2}dx = \\frac{1}{a}\\arctan\\frac{x}{a} + C \\qquad \\int \\frac{1}{\\sqrt{a^2-x^2}}dx = \\arcsin\\frac{x}{a} + C$',
        '$\\int \\frac{1}{x^2-a^2}dx = \\frac{1}{2a}\\ln\\left|\\frac{x-a}{x+a}\\right| + C \\qquad \\int \\frac{1}{\\sqrt{x^2\\pm a^2}}dx = \\ln\\left|x+\\sqrt{x^2\\pm a^2}\\right|+C$',
        '$\\int \\sec x\\,dx = \\ln|\\sec x + \\tan x| + C \\qquad \\int \\sec^2 x\\,dx = \\tan x + C$',
        '分部积分 $\\int u\\,dv = uv - \\int v\\,du$，凑 $dv$ 优先级：<strong>反、对、幂、指、三</strong>（越靠后越优先凑进 $d$ 里）'
      ]
    },
    {
      cat: 'definite',
      title: '定积分核心结论与点火公式',
      items: [
        '变上限求导：$\\frac{d}{dx}\\int_{\\psi(x)}^{\\varphi(x)} f(t)\\,dt = f(\\varphi(x))\\varphi\'(x) - f(\\psi(x))\\psi\'(x)$',
        '对称区间 $[-a,a]$：奇函数积分为 $0$，偶函数积分为 $2\\int_0^a f(x)dx$',
        '华里士（点火）公式：$I_n = \\int_0^{\\pi/2} \\sin^n x\\,dx = \\int_0^{\\pi/2} \\cos^n x\\,dx$（偶乘 $\\frac{\\pi}{2}$，奇乘 $1$）',
        '反常积分 $p$-判别：$\\int_1^{+\\infty}\\frac{dx}{x^p}$ 当 $p>1$ 收敛；$\\int_0^1\\frac{dx}{x^p}$ 当 $p<1$ 收敛'
      ]
    },
    {
      cat: 'definite',
      title: '定积分几何与物理应用公式（第 6 章）',
      items: [
        '<strong>平面图形面积（直角坐标）</strong>：上下型 $S = \\int_a^b [f_{\\text{上}}(x) - f_{\\text{下}}(x)]\\,dx$；左右型 $S = \\int_c^d [g_{\\text{右}}(y) - g_{\\text{左}}(y)]\\,dy$',
        '<strong>平面图形面积（参数方程 / 极坐标）</strong>：参数方程 $S = \\int_{\\alpha}^{\\beta} |y(t)\\,x\'(t)|\\,dt$；极坐标 $S = \\frac{1}{2}\\int_{\\alpha}^{\\beta} r^2(\\theta)\\,d\\theta$',
        '<strong>旋转体体积</strong>：绕 $x$ 轴 $V_x = \\pi\\int_a^b y^2\\,dx$；绕 $y$ 轴（柱壳法）$V_y = 2\\pi\\int_a^b x|y|\\,dx$ 或圆盘法 $V_y = \\pi\\int_c^d x^2\\,dy$；绕直线 $y=c$ 为 $V = \\pi\\int_a^b [f(x)-c]^2\\,dx$',
        '<strong>平面曲线弧长</strong>：直角坐标 $s = \\int_a^b \\sqrt{1 + (y\')^2}\\,dx$；参数方程 $s = \\int_{\\alpha}^{\\beta} \\sqrt{(x\')^2 + (y\')^2}\\,dt$；极坐标 $s = \\int_{\\alpha}^{\\beta} \\sqrt{r^2 + (r\')^2}\\,d\\theta$',
        '<strong>物理微元公式</strong>：变力做功 $W = \\int_a^b F(x)\\,dx$（抽水 $dW = \\rho g\\cdot dV\\cdot h(x)$）；水压力 $P = \\int_a^b \\rho g x\\cdot L(x)\\,dx$'
      ]
    },
    {
      cat: 'ode',
      title: '微分方程通解公式速查（第 7 章）',
      items: [
        '一阶线性 $y\'+P(x)y=Q(x)$：$y = e^{-\\int Pdx}\\left(\\int Q e^{\\int Pdx}dx + C\\right)$',
        '伯努利 $y\'+P(x)y=Q(x)y^n$：令 $z = y^{1-n}$ 化为一阶线性方程',
        '二阶常系数齐次 $y\'\'+py\'+qy=0$：特征方程 $r^2+pr+q=0$：<br/>① 相异实根 $r_1,r_2 \\Rightarrow y=C_1e^{r_1x}+C_2e^{r_2x}$<br/>② 重实根 $r \\Rightarrow y=(C_1+C_2x)e^{rx}$<br/>③ 共轭复根 $\\alpha\\pm\\beta i \\Rightarrow y=e^{\\alpha x}(C_1\\cos\\beta x+C_2\\sin\\beta x)$',
        '二阶非齐次右端 $P_m(x)e^{\\lambda x}$：特解设 $y^* = x^k Q_m(x)e^{\\lambda x}$（$k$ 为 $\\lambda$ 在特征方程中的重数 $0,1,2$）'
      ]
    }
  ];

  // ==================== 静态精选同济题库 ====================
  const STATIC_QUESTIONS = [
    // ---------- 第1章 极限 ----------
    {
      id: 'lim-01', category: 'limit', subType: '等价无穷小替换', difficulty: '基础',
      prompt: '计算极限：$$\\lim_{x \\to 0} \\frac{\\tan x - \\sin x}{x^3}$$',
      options: ['$\\frac{1}{2}$', '$1$', '$\\frac{1}{3}$', '$0$'],
      correctIndex: 0, answerLatex: '\\frac{1}{2}',
      hint: '先提取公因式 $\\tan x$，再用 $1 - \\cos x \\sim \\frac{1}{2}x^2$。',
      steps: [
        '【第一步 · 判型与提公因式】当 $x \\to 0$ 时为 $\\frac{0}{0}$ 型，因分子是减法不能直接单项替换，先提取 $\\tan x$：$$\\tan x - \\sin x = \\tan x (1 - \\cos x)$$',
        '【第二步 · 等价无穷小替换】现在分子已化为乘积，当 $x \\to 0$ 时 $\\tan x \\sim x$，$1 - \\cos x \\sim \\frac{1}{2}x^2$。',
        '【第三步 · 约分求极限】代入原式：$$\\lim_{x \\to 0} \\frac{x \\cdot \\frac{1}{2}x^2}{x^3} = \\frac{1}{2}$$'
      ],
      pitfall: '加减法中不能直接对单项做等价替换（不能直接写 $x - x = 0$）。'
    },
    {
      id: 'lim-02', category: 'limit', subType: '第二重要极限（1^∞型）', difficulty: '基础',
      prompt: '计算极限：$$\\lim_{x \\to \\infty} \\left(1 - \\frac{2}{x}\\right)^{3x}$$',
      options: ['$e^{-6}$', '$e^{6}$', '$e^{-2/3}$', '$1$'],
      correctIndex: 0, answerLatex: 'e^{-6}',
      hint: '套用 $1^\\infty$ 型公式 $e^{\\lim \\text{指数}\\cdot(\\text{底数}-1)}$。',
      steps: [
        '【第一步 · 判型】当 $x \\to \\infty$ 时，底数 $1 - \\frac{2}{x} \\to 1$，指数 $3x \\to \\infty$，属于 $1^\\infty$ 型未定式。',
        '【第二步 · 凑第二重要极限】套用 $\\lim_{u\\to\\infty}(1+\\frac{1}{u})^u = e$，将指数改写为 $-\\frac{x}{2}$ 再乘 $-6$：$$\\left(1 - \\frac{2}{x}\\right)^{3x} = \\left[\\left(1 + \\frac{-2}{x}\\right)^{\\frac{x}{-2}}\\right]^{-6}$$',
        '【第三步 · 取极限】中括号内极限为 $e$，外层指数为 $-6$，故原极限 $= e^{-6}$。'
      ],
      pitfall: '括号内是减号，切勿漏掉负号。'
    },
    {
      id: 'lim-03', category: 'limit', subType: '泰勒展开 / 洛必达', difficulty: '提高',
      prompt: '计算极限：$$\\lim_{x \\to 0} \\frac{e^x - 1 - x}{x^2}$$',
      options: ['$\\frac{1}{2}$', '$1$', '$0$', '$2$'],
      correctIndex: 0, answerLatex: '\\frac{1}{2}',
      hint: '将 $e^x$ 泰勒展开到 $x^2$ 项，或用洛必达法则求导。',
      steps: [
        '【第一步 · 判型】当 $x \\to 0$ 时分子分母均趋于 $0$（$\\frac{0}{0}$ 型），且分母为 $x^2$。',
        '【第二步 · 麦克劳林展开】将 $e^x$ 展开到 $x^2$ 项：$e^x = 1 + x + \\frac{1}{2}x^2 + o(x^2)$。',
        '【第三步 · 化简求极限】分子 $e^x - 1 - x = \\frac{1}{2}x^2 + o(x^2)$，除以 $x^2$ 取极限得 $\\frac{1}{2}$。'
      ],
      pitfall: '遇到 $0/0$ 型高阶无穷小相减时，泰勒展开往往比反复洛必达更快更稳。'
    },
    {
      id: 'lim-04', category: 'limit', subType: '无穷小×有界函数', difficulty: '基础',
      prompt: '计算极限：$$\\lim_{x \\to 0} x^2 \\sin\\frac{1}{x}$$',
      options: ['$0$', '$1$', '$\\infty$', '不存在'],
      correctIndex: 0, answerLatex: '0',
      hint: '$|\\sin(1/x)| \\le 1$ 有界，乘以无穷小 $x^2$。',
      steps: [
        '【第一步 · 拆分因子】观察两项：当 $x \\to 0$ 时，$x^2 \\to 0$，是一个无穷小量。',
        '【第二步 · 判断有界性】对任意 $x \\neq 0$，正弦函数满足 $|\\sin\\frac{1}{x}| \\le 1$，属于有界函数。',
        '【第三步 · 套用定理】由“无穷小量与有界函数的乘积仍是无穷小量”，直接得原极限 $= 0$。'
      ],
      pitfall: '切忌对此题使用洛必达法则。'
    },
    {
      id: 'lim-05', category: 'limit', subType: '有理化求极限', difficulty: '基础',
      prompt: '计算极限：$$\\lim_{x \\to +\\infty} \\left(\\sqrt{x^2 + 2x} - x\\right)$$',
      options: ['$1$', '$2$', '$0$', '$+\\infty$'],
      correctIndex: 0, answerLatex: '1',
      hint: '分子有理化，乘以共轭根式 $\\sqrt{x^2+2x}+x$。',
      steps: [
        '【第一步 · 判型与有理化】属于 $\\infty - \\infty$ 型，分子分母同乘共轭根式 $\\sqrt{x^2+2x}+x$：$$\\frac{(x^2+2x)-x^2}{\\sqrt{x^2+2x}+x} = \\frac{2x}{\\sqrt{x^2+2x}+x}$$',
        '【第二步 · 同除以 $x$】因 $x \\to +\\infty$（$x>0$），根号内除以 $x^2$：$$\\frac{2}{\\sqrt{1+\\frac{2}{x}}+1}$$',
        '【第三步 · 取极限】当 $x \\to +\\infty$ 时 $\\frac{2}{x} \\to 0$，得 $\\frac{2}{\\sqrt{1+0}+1} = 1$。'
      ],
      pitfall: '若 $x \\to -\\infty$，提 $x$ 出根号要加负号（$\\sqrt{x^2}=-x$）。'
    },
    {
      id: 'lim-06', category: 'limit', subType: '夹逼准则求数列极限', difficulty: '提高',
      prompt: '计算数列极限：$$\\lim_{n \\to \\infty} \\left(\\frac{1}{n^2+1} + \\frac{1}{n^2+2} + \\cdots + \\frac{1}{n^2+n}\\right)$$',
      options: ['$0$', '$1$', '$\\frac{1}{2}$', '$\\ln 2$'],
      correctIndex: 0, answerLatex: '0',
      hint: '共 $n$ 项，放缩分母在 $n^2+1$ 与 $n^2+n$ 之间。',
      steps: [
        '【第一步 · 统计项数并放缩分母】和式 $S_n$ 共有 $n$ 项：将每项分母放大为最大分母 $n^2+n$ 得下界，缩小为最小分母 $n^2+1$ 得上界：$$\\frac{n}{n^2+n} \\le S_n \\le \\frac{n}{n^2+1}$$',
        '【第二步 · 分别求两端极限】分子分母同除 $n^2$ 得 $\\lim_{n\\to\\infty}\\frac{n}{n^2+n} = 0$，$\\lim_{n\\to\\infty}\\frac{n}{n^2+1} = 0$。',
        '【第三步 · 夹逼准则收尾】左右两侧极限均为 $0$，由夹逼准则知 $\\lim_{n\\to\\infty} S_n = 0$。'
      ],
      pitfall: '无穷多项求和不能直接逐项取极限相加。'
    },
    {
      id: 'lim-07', category: 'limit', subType: '0·∞ 型未定式', difficulty: '提高',
      prompt: '计算极限：$$\\lim_{x \\to 0^+} x \\ln x$$',
      options: ['$0$', '$-1$', '$-\\infty$', '$1$'],
      correctIndex: 0, answerLatex: '0',
      hint: '改写为 $\\frac{\\ln x}{1/x}$ 后使用洛必达法则。',
      steps: [
        '【第一步 · 转化未定式类型】当 $x\\to 0^+$ 时为 $0\\cdot\\infty$ 型，把 $x$ 放到分母变成 $\\frac{\\infty}{\\infty}$ 型：$$\\lim_{x \\to 0^+} x\\ln x = \\lim_{x \\to 0^+} \\frac{\\ln x}{1/x}$$',
        '【第二步 · 使用洛必达法则】分子分母同时求导：$$\\lim_{x \\to 0^+} \\frac{1/x}{-1/x^2}$$',
        '【第三步 · 化简求极限】约分得 $\\lim_{x \\to 0^+} (-x) = 0$。'
      ],
      pitfall: '通常把对数留分子、幂函数下放分母。'
    },

    // ---------- 第2-3章 导数与中值定理 ----------
    {
      id: 'der-01', category: 'derivative', subType: '隐函数求导', difficulty: '基础',
      prompt: '设 $e^y + xy - e = 0$ 确定了隐函数 $y=y(x)$，求 $y\'(0)$：',
      options: ['$-\\frac{1}{e}$', '$\\frac{1}{e}$', '$-1$', '$0$'],
      correctIndex: 0, answerLatex: '-\\frac{1}{e}',
      hint: '先代入 $x=0$ 求出 $y(0)=1$，再对等式两边关于 $x$ 求导。',
      steps: [
        '当 $x=0$ 时，$e^y = e \\implies y(0) = 1$。',
        '两边对 $x$ 求导：$e^y y\' + y + xy\' = 0$。',
        '代入 $x=0, y=1$：$e \\cdot y\'(0) + 1 = 0 \\implies y\'(0) = -\\frac{1}{e}$。'
      ],
      pitfall: '求导时注意 $xy$ 要用乘积法则，且别忘先求 $y(0)$。'
    },
    {
      id: 'der-02', category: 'derivative', subType: '参数方程求导', difficulty: '基础',
      prompt: '设参数方程 $\\begin{cases} x = t^2 + 1 \\\\ y = t^3 \\end{cases}$，求 $t=1$ 时的 $\\frac{dy}{dx}$：',
      options: ['$\\frac{3}{2}$', '$3$', '$2$', '$\\frac{2}{3}$'],
      correctIndex: 0, answerLatex: '\\frac{3}{2}',
      hint: '使用公式 $\\frac{dy}{dx} = \\frac{y\'(t)}{x\'(t)}$。',
      steps: [
        '【第一步 · 分别对参数 $t$ 求导】$x\'(t) = (t^2+1)\' = 2t$，$y\'(t) = (t^3)\' = 3t^2$。',
        '【第二步 · 套参数方程求导公式】$$\\frac{dy}{dx} = \\frac{y\'(t)}{x\'(t)} = \\frac{3t^2}{2t} = \\frac{3}{2}t$$',
        '【第三步 · 代入 $t = 1$】得 $\\left.\\frac{dy}{dx}\\right|_{t=1} = \\frac{3}{2}$。'
      ],
      pitfall: '若求二阶导 $\\frac{d^2y}{dx^2}$，别忘了再除以一次 $x\'(t)$！'
    },
    {
      id: 'der-03', category: 'derivative', subType: '洛尔定理与极值点', difficulty: '提高',
      prompt: '函数 $f(x) = x^3 - 3x$ 在区间 $[-2, 2]$ 上的极大值点为：',
      options: ['$x = -1$', '$x = 1$', '$x = 0$', '$x = 2$'],
      correctIndex: 0, answerLatex: 'x = -1',
      hint: '求驻点 $f\'(x)=0$，并用二阶导 $f\'\'(x)$ 符号判断极大还是极小。',
      steps: [
        '【第一步 · 求驻点】求一阶导数 $f\'(x) = 3x^2 - 3$，令 $f\'(x)=0$ 得驻点 $x = -1$ 和 $x = 1$（均在 $[-2,2]$ 内）。',
        '【第二步 · 用二阶导数判定极值类型】求二阶导 $f\'\'(x) = 6x$。',
        '【第三步 · 代入判断】在 $x = -1$ 处 $f\'\'(-1) = -6 < 0$（极大值点）；在 $x = 1$ 处 $f\'\'(1) = 6 > 0$（极小值点），故极大值点为 $x = -1$。'
      ],
      pitfall: '注意区分“极大值点”（$x$ 值）与“极大值”（$f(x)$ 值）。'
    },

    // ---------- 第4章 不定积分 ----------
    {
      id: 'ind-01', category: 'indefinite', subType: '第一类换元（凑微分）', difficulty: '基础',
      prompt: '求不定积分：$$\\int \\frac{\\ln x}{x} \\, dx$$',
      options: ['$\\frac{1}{2}(\\ln x)^2 + C$', '$\\ln(\\ln x) + C$', '$\\frac{1}{x^2} + C$', '$(\\ln x)^2 + C$'],
      correctIndex: 0, answerLatex: '\\frac{1}{2}(\\ln x)^2 + C',
      hint: '$\\frac{1}{x}dx = d(\\ln x)$，直接凑微分。',
      steps: [
        '【第一步 · 识别凑微分信号】注意到 $(\\ln x)\' = \\frac{1}{x}$，因此 $\\frac{1}{x}\\,dx = d(\\ln x)$。',
        '【第二步 · 换元变形】令 $u = \\ln x$，原积分化为幂函数积分：$$\\int \\frac{\\ln x}{x}\\,dx = \\int \\ln x\\,d(\\ln x) = \\int u\\,du$$',
        '【第三步 · 积分并回代】得 $\\frac{1}{2}u^2 + C = \\frac{1}{2}(\\ln x)^2 + C$。'
      ],
      pitfall: '不定积分务必加上 $+C$。'
    },
    {
      id: 'ind-02', category: 'indefinite', subType: '分部积分法', difficulty: '基础',
      prompt: '求不定积分：$$\\int x e^x \\, dx$$',
      options: ['$(x - 1)e^x + C$', '$(x + 1)e^x + C$', '$x e^x + C$', '$\\frac{1}{2}x^2 e^x + C$'],
      correctIndex: 0, answerLatex: '(x - 1)e^x + C',
      hint: '令 $u=x, dv=e^x dx=d(e^x)$。',
      steps: [
        '【第一步 · 选定 $u$ 和 $dv$】按“反、对、幂、指、三”口诀，把 $e^x\\,dx$ 凑进微分号，设 $u = x, \\; dv = e^x\\,dx = d(e^x)$（则 $v = e^x$）。',
        '【第二步 · 套分部积分公式】$\\int u\\,dv = uv - \\int v\\,du$：$$\\int x\\,d(e^x) = x e^x - \\int e^x\\,dx$$',
        '【第三步 · 计算剩余积分】$= x e^x - e^x + C = (x - 1)e^x + C$。'
      ],
      pitfall: '分部积分中间是减号。'
    },
    {
      id: 'ind-03', category: 'indefinite', subType: '分部积分法', difficulty: '基础',
      prompt: '求不定积分：$$\\int \\ln x \\, dx$$',
      options: ['$x\\ln x - x + C$', '$x\\ln x + x + C$', '$\\frac{1}{x} + C$', '$\\frac{1}{2}x(\\ln x)^2 + C$'],
      correctIndex: 0, answerLatex: 'x\\ln x - x + C',
      hint: '令 $u = \\ln x, dv = dx$。',
      steps: [
        '【第一步 · 选定 $u$ 和 $dv$】令 $u = \\ln x, \\; dv = dx$（则 $du = \\frac{1}{x}dx, \\; v = x$）。',
        '【第二步 · 套分部积分公式】$$\\int \\ln x\\,dx = x\\ln x - \\int x\\cdot\\frac{1}{x}\\,dx$$',
        '【第三步 · 化简积分】约去 $x$ 得 $x\\ln x - \\int 1\\,dx = x\\ln x - x + C$。'
      ],
      pitfall: '同济教材必背结论，建议直接熟记。'
    },
    {
      id: 'ind-04', category: 'indefinite', subType: '三角降幂积分', difficulty: '基础',
      prompt: '求不定积分：$$\\int \\cos^2 x \\, dx$$',
      options: ['$\\frac{1}{2}x + \\frac{1}{4}\\sin 2x + C$', '$\\frac{1}{2}x - \\frac{1}{4}\\sin 2x + C$', '$\\frac{1}{3}\\cos^3 x + C$', '$\\frac{1}{2}x + \\frac{1}{2}\\sin 2x + C$'],
      correctIndex: 0, answerLatex: '\\frac{1}{2}x + \\frac{1}{4}\\sin 2x + C',
      hint: '使用降幂公式 $\\cos^2 x = \\frac{1+\\cos 2x}{2}$。',
      steps: [
        '【第一步 · 倍角降幂】套用降幂公式 $\\cos^2 x = \\frac{1 + \\cos 2x}{2}$，把二次降为一次：$$\\int \\cos^2 x\\,dx = \\frac{1}{2}\\int (1 + \\cos 2x)\\,dx$$',
        '【第二步 · 拆项并凑微分】$= \\frac{1}{2}\\int 1\\,dx + \\frac{1}{2}\\cdot\\frac{1}{2}\\int \\cos(2x)\\,d(2x)$。',
        '【第三步 · 写出结果】$= \\frac{1}{2}x + \\frac{1}{4}\\sin 2x + C$。'
      ],
      pitfall: '对 $\\cos 2x$ 积分需再乘 $\\frac{1}{2}$，故系数为 $\\frac{1}{4}$。'
    },
    {
      id: 'ind-05', category: 'indefinite', subType: '有理函数裂项', difficulty: '提高',
      prompt: '求不定积分：$$\\int \\frac{1}{x^2 - 1} \\, dx$$',
      options: ['$\\frac{1}{2}\\ln\\left|\\frac{x-1}{x+1}\\right| + C$', '$\\frac{1}{2}\\ln\\left|\\frac{x+1}{x-1}\\right| + C$', '$\\arctan x + C$', '$\\ln|x^2 - 1| + C$'],
      correctIndex: 0, answerLatex: '\\frac{1}{2}\\ln\\left|\\frac{x-1}{x+1}\\right| + C',
      hint: '裂项为 $\\frac{1}{2}(\\frac{1}{x-1}-\\frac{1}{x+1})$。',
      steps: [
        '裂项：$$\\frac{1}{x^2-1} = \\frac{1}{2}\\left(\\frac{1}{x-1}-\\frac{1}{x+1}\\right)$$',
        '积分得 $\\frac{1}{2}\\ln\\left|\\frac{x-1}{x+1}\\right| + C$。'
      ],
      pitfall: '注意分子是 $x-1$ 还是 $x+1$。'
    },
    {
      id: 'ind-06', category: 'indefinite', subType: '第二类换元（根式代换）', difficulty: '提高',
      prompt: '求不定积分：$$\\int \\frac{1}{1 + \\sqrt{x}} \\, dx$$',
      options: ['$2\\sqrt{x} - 2\\ln(1 + \\sqrt{x}) + C$', '$2\\sqrt{x} + 2\\ln(1 + \\sqrt{x}) + C$', '$\\sqrt{x} - \\ln(1 + \\sqrt{x}) + C$', '$2\\ln(1 + \\sqrt{x}) + C$'],
      correctIndex: 0, answerLatex: '2\\sqrt{x} - 2\\ln(1 + \\sqrt{x}) + C',
      hint: '令 $t = \\sqrt{x}$，则 $dx = 2t\\,dt$。',
      steps: [
        '【第一步 · 根式代换】令 $t = \\sqrt{x} \\ge 0$，两边平方得 $x = t^2$，求微分为 $dx = 2t\\,dt$。',
        '【第二步 · 拆假分式积分】代入原式：$$\\int \\frac{2t}{1+t}\\,dt = 2\\int \\frac{(1+t)-1}{1+t}\\,dt = 2\\int\\left(1 - \\frac{1}{1+t}\\right)dt = 2t - 2\\ln(1+t) + C$$',
        '【第三步 · 回代原变量】将 $t = \\sqrt{x}$ 代回得 $2\\sqrt{x} - 2\\ln(1+\\sqrt{x}) + C$。'
      ],
      pitfall: '切记将 $t$ 回代为 $\\sqrt{x}$。'
    },

    // ---------- 第5-6章 定积分 ----------
    {
      id: 'def-01', category: 'definite', subType: '对称区间奇偶性', difficulty: '基础',
      prompt: '计算定积分：$$\\int_{-1}^{1} \\left(x^3 \\cos x + 3x^2\\right) dx$$',
      options: ['$2$', '$0$', '$6$', '$1$'],
      correctIndex: 0, answerLatex: '2',
      hint: '$x^3\\cos x$ 为奇函数，$3x^2$ 为偶函数。',
      steps: [
        '【第一步 · 判断区间与奇偶性】积分区间 $[-1, 1]$ 关于原点对称；$x^3\\cos x$ 满足 $(-x)^3\\cos(-x) = -x^3\\cos x$ 为奇函数，积分为 $0$。',
        '【第二步 · 简化偶函数】$3x^2$ 为偶函数，故原积分 $= 2\\int_0^1 3x^2\\,dx$。',
        '【第三步 · 算定积分】$= 2\\left[x^3\\right]_0^1 = 2(1 - 0) = 2$。'
      ],
      pitfall: '对称区间优先判断奇偶性。'
    },
    {
      id: 'def-02', category: 'definite', subType: '牛顿-莱布尼茨公式', difficulty: '基础',
      prompt: '计算定积分：$$\\int_{0}^{1} \\frac{1}{1 + x^2} \\, dx$$',
      options: ['$\\frac{\\pi}{4}$', '$\\frac{\\pi}{2}$', '$\\ln 2$', '$1$'],
      correctIndex: 0, answerLatex: '\\frac{\\pi}{4}',
      hint: '原函数为 $\\arctan x$。',
      steps: [
        '【第一步 · 找原函数】由基本积分表知 $\\int \\frac{1}{1+x^2}\\,dx = \\arctan x + C$。',
        '【第二步 · 牛顿-莱布尼茨公式】代入上限 $1$ 和下限 $0$：$$\\left[\\arctan x\\right]_0^1 = \\arctan 1 - \\arctan 0$$',
        '【第三步 · 计算三角值】因 $\\arctan 1 = \\frac{\\pi}{4}, \\; \\arctan 0 = 0$，得结果 $\\frac{\\pi}{4}$。'
      ],
      pitfall: '熟记 $\\arctan 1 = \\frac{\\pi}{4}$。'
    },
    {
      id: 'def-03', category: 'definite', subType: '变上限积分求导', difficulty: '基础',
      prompt: '设 $F(x) = \\int_{0}^{x^2} \\sin t \\, dt$，求 $F\'(x)$：',
      options: ['$2x\\sin(x^2)$', '$\\sin(x^2)$', '$2x\\cos(x^2)$', '$-2x\\cos(x^2)$'],
      correctIndex: 0, answerLatex: '2x\\sin(x^2)',
      hint: '复合求导别忘乘上限导数 $(x^2)\' = 2x$。',
      steps: [
        '【第一步 · 套变上限求导公式】对 $F(x) = \\int_a^{\\varphi(x)} f(t)\\,dt$，有 $F\'(x) = f(\\varphi(x))\\cdot\\varphi\'(x)$。',
        '【第二步 · 代入上限并求上限导数】将 $t$ 换成 $x^2$ 得 $\\sin(x^2)$；上限导数为 $(x^2)\' = 2x$。',
        '【第三步 · 相乘得结果】$F\'(x) = \\sin(x^2)\\cdot 2x = 2x\\sin(x^2)$。'
      ],
      pitfall: '最易漏乘上限的导数 $\\varphi\'(x)$。'
    },
    {
      id: 'def-04', category: 'definite', subType: '定积分换元法', difficulty: '提高',
      prompt: '计算定积分：$$\\int_{0}^{1} x e^{x^2} \\, dx$$',
      options: ['$\\frac{e - 1}{2}$', '$e - 1$', '$\\frac{e}{2}$', '$\\frac{e + 1}{2}$'],
      correctIndex: 0, answerLatex: '\\frac{e - 1}{2}',
      hint: '令 $u = x^2$，换元同时换上下限。',
      steps: [
        '【第一步 · 换元并算微分】令 $u = x^2$，则 $du = 2x\\,dx \\implies x\\,dx = \\frac{1}{2}du$。',
        '【第二步 · 换元必换限】当 $x=0$ 时 $u=0$；当 $x=1$ 时 $u=1$，原积分化为 $\\frac{1}{2}\\int_0^1 e^u\\,du$。',
        '【第三步 · 求值】$= \\frac{1}{2}\\left[e^u\\right]_0^1 = \\frac{1}{2}(e^1 - e^0) = \\frac{e - 1}{2}$。'
      ],
      pitfall: '$e^0 = 1$ 不要算成 $0$。'
    },
    {
      id: 'def-05', category: 'definite', subType: '无穷限反常积分', difficulty: '提高',
      prompt: '计算反常积分：$$\\int_{0}^{+\\infty} e^{-2x} \\, dx$$',
      options: ['$\\frac{1}{2}$', '$2$', '$1$', '发散'],
      correctIndex: 0, answerLatex: '\\frac{1}{2}',
      hint: '原函数为 $-\\frac{1}{2}e^{-2x}$，取上限 $b\\to+\\infty$。',
      steps: [
        '【第一步 · 化为定积分极限】$\\int_0^{+\\infty} e^{-2x}\\,dx = \\lim_{b\\to+\\infty}\\int_0^b e^{-2x}\\,dx$。',
        '【第二步 · 求原函数代上下限】原函数为 $-\\frac{1}{2}e^{-2x}$，代入得 $\\lim_{b\\to+\\infty}\\left(-\\frac{1}{2}e^{-2b} - (-\\frac{1}{2}e^0)\\right)$。',
        '【第三步 · 取极限】因 $e^{-2b} \\to 0, \\; e^0 = 1$，得结果 $\\frac{1}{2}$。'
      ],
      pitfall: '注意负号抵消。'
    },
    {
      id: 'def-06', category: 'definite', subType: '定积分几何应用（面积）', difficulty: '基础',
      prompt: '求 $y = x^2$ 与 $y = x$ 所围成平面图形的面积：',
      options: ['$\\frac{1}{6}$', '$\\frac{1}{3}$', '$\\frac{1}{2}$', '$\\frac{1}{12}$'],
      correctIndex: 0, answerLatex: '\\frac{1}{6}',
      hint: '交点 $x=0,1$，在 $[0,1]$ 上 $x \\ge x^2$。',
      steps: [
        '【第一步 · 求交点定区间】联立 $x^2 = x \\implies x(x-1)=0$，得交点 $x=0$ 与 $x=1$。',
        '【第二步 · 判上下列积分】在 $[0, 1]$ 上 $x \\ge x^2$（直线在上方），故 $S = \\int_0^1 (x - x^2)\\,dx$。',
        '【第三步 · 计算定积分】$= \\left[\\frac{1}{2}x^2 - \\frac{1}{3}x^3\\right]_0^1 = \\frac{1}{2} - \\frac{1}{3} = \\frac{1}{6}$。'
      ],
      pitfall: '面积必须是上曲线减下曲线。'
    },

    // ---------- 第7章 微分方程 ----------
    {
      id: 'ode-01', category: 'ode', subType: '可分离变量微分方程', difficulty: '基础',
      prompt: '求微分方程 $\\frac{dy}{dx} = 2xy$ 的通解：',
      options: ['$y = C e^{x^2}$', '$y = e^{x^2} + C$', '$y = C e^{2x}$', '$y = C x^2$'],
      correctIndex: 0, answerLatex: 'y = C e^{x^2}',
      hint: '分离变量 $\\frac{dy}{y} = 2x\\,dx$，两边积分。',
      steps: [
        '【第一步 · 分离变量】当 $y \\neq 0$ 时，把含 $y$ 的移到左边、含 $x$ 的移到右边：$$\\frac{1}{y}\\,dy = 2x\\,dx$$',
        '【第二步 · 两边同时积分】$$\\ln|y| = x^2 + C_1$$',
        '【第三步 · 去对数与绝对值】两边取指数得 $y = \\pm e^{C_1}e^{x^2}$，令任意常数 $C = \\pm e^{C_1}$（并包含 $y=0$ 对应 $C=0$），得通解 $y = Ce^{x^2}$。'
      ],
      pitfall: '常数 $C$ 是乘在 $e^{x^2}$ 前面的，不是加在后面。'
    },
    {
      id: 'ode-02', category: 'ode', subType: '齐次微分方程', difficulty: '提高',
      prompt: '求齐次微分方程 $x\\frac{dy}{dx} = y + x e^{y/x}$ 的通解：',
      options: ['$e^{-y/x} = -\\ln|x| + C$', '$e^{y/x} = \\ln|x| + C$', '$y = x\\ln|x| + C$', '$e^{-y/x} = \\ln|x| + C$'],
      correctIndex: 0, answerLatex: 'e^{-y/x} = -\\ln|x| + C',
      hint: '令 $u = y/x$，则 $y\' = u + xu\'$。',
      steps: [
        '【第一步 · 化为齐次标准形】两边同除以 $x$ 得 $\\frac{dy}{dx} = \\frac{y}{x} + e^{y/x}$。',
        '【第二步 · 变量代换降为可分离】令 $u = \\frac{y}{x}$（即 $y = ux$），求导得 $\\frac{dy}{dx} = u + x\\frac{du}{dx}$；代入原方程消去 $u$ 得 $x\\frac{du}{dx} = e^u$。',
        '【第三步 · 分离变量并积分回代】$e^{-u}\\,du = \\frac{1}{x}\\,dx$，两边积分得 $-e^{-u} = \\ln|x| + C_1$，整理并回代 $u=\\frac{y}{x}$ 得 $e^{-y/x} = -\\ln|x| + C$。'
      ],
      pitfall: '对 $e^{-u}$ 积分有负号。'
    },
    {
      id: 'ode-03', category: 'ode', subType: '一阶线性微分方程', difficulty: '基础',
      prompt: '求微分方程 $y\' + \\frac{1}{x}y = 1$（$x > 0$）的通解：',
      options: ['$y = \\frac{x}{2} + \\frac{C}{x}$', '$y = x + \\frac{C}{x}$', '$y = \\frac{x^2}{2} + C$', '$y = \\frac{x}{2} + Cx$'],
      correctIndex: 0, answerLatex: 'y = \\frac{x}{2} + \\frac{C}{x}',
      hint: '套用一阶线性公式，或直接观察 $(xy)\' = x$。',
      steps: [
        '【第一步 · 识别一阶线性方程】$P(x) = \\frac{1}{x}, \\; Q(x) = 1$，积分因子 $e^{\\int \\frac{1}{x}dx} = x$（$x>0$）。',
        '【第二步 · 两边同乘积分因子 $x$】方程变为 $x y\' + y = x$，左边恰好是乘积求导 $(xy)\'$，即 $(xy)\' = x$。',
        '【第三步 · 积分并解出 $y$】两边对 $x$ 积分得 $xy = \\frac{1}{2}x^2 + C$，两边同除 $x$ 得 $y = \\frac{x}{2} + \\frac{C}{x}$。'
      ],
      pitfall: '不要把 $\\frac{C}{x}$ 漏除 $x$ 写成 $+C$。'
    },
    {
      id: 'ode-04', category: 'ode', subType: '伯努利方程', difficulty: '提高',
      prompt: '解伯努利方程 $y\' + y = y^2 e^x$ 时，应作代换：',
      options: ['令 $z = y^{-1}$，化为 $z\' - z = -e^x$', '令 $z = y^2$，化为 $z\' + 2z = 2e^x$', '令 $z = \\ln y$，化为 $z\' + 1 = e^x$', '令 $z = y^{-1}$，化为 $z\' + z = e^x$'],
      correctIndex: 0, answerLatex: 'z = y^{-1},\\; z\' - z = -e^x',
      hint: '两边除以 $y^2$，令 $z = y^{1-2} = y^{-1}$。',
      steps: [
        '【第一步 · 识别伯努利方程】方程 $y\' + y = y^2 e^x$ 属于 $y\'+P(x)y = Q(x)y^n$（这里 $n=2$），两边先同除以 $y^2$ 得：$$y^{-2}y\' + y^{-1} = e^x$$',
        '【第二步 · 作代换求导】令 $z = y^{1-n} = y^{-1}$，对 $x$ 求导得 $z\' = -y^{-2}y\' \\implies y^{-2}y\' = -z\'$。',
        '【第三步 · 代入化为一阶线性方程】得 $-z\' + z = e^x$，两边同乘 $-1$ 整理为标准形 $z\' - z = -e^x$。'
      ],
      pitfall: '求导 $(y^{-1})\' = -y^{-2}y\'$ 别漏负号。'
    },
    {
      id: 'ode-05', category: 'ode', subType: '可降阶高阶方程', difficulty: '提高',
      prompt: '求微分方程 $y\'\' = \\frac{y\'}{x}$（$x > 0$）的通解：',
      options: ['$y = C_1 x^2 + C_2$', '$y = C_1 x + C_2$', '$y = C_1 \\ln x + C_2$', '$y = C_1 e^x + C_2$'],
      correctIndex: 0, answerLatex: 'y = C_1 x^2 + C_2',
      hint: '不显含 $y$，令 $p = y\'$ 降阶。',
      steps: [
        '【第一步 · 识别“缺 $y$”型并降阶】方程不显含未知函数 $y$，令 $p = y\'$，则 $y\'\' = \\frac{dp}{dx}$，方程降为一阶：$$\\frac{dp}{dx} = \\frac{p}{x}$$',
        '【第二步 · 分离变量求 $p$】$\\frac{dp}{p} = \\frac{dx}{x}$，两边积分得 $\\ln|p| = \\ln x + C_0 \\implies p = C x$（即 $y\' = Cx$）。',
        '【第三步 · 再积分一次求 $y$】$y = \\int Cx\\,dx = \\frac{C}{2}x^2 + C_2$，记 $C_1 = \\frac{C}{2}$，得通解 $y = C_1 x^2 + C_2$。'
      ],
      pitfall: '二阶方程通解含两个独立常数 $C_1, C_2$。'
    },
    {
      id: 'ode-06', category: 'ode', subType: '二阶常系数齐次（相异实根）', difficulty: '基础',
      prompt: '求微分方程 $y\'\' - 3y\' + 2y = 0$ 的通解：',
      options: ['$y = C_1 e^{x} + C_2 e^{2x}$', '$y = (C_1 + C_2 x)e^{2x}$', '$y = C_1 e^{-x} + C_2 e^{-2x}$', '$y = C_1 \\cos x + C_2 \\sin 2x$'],
      correctIndex: 0, answerLatex: 'y = C_1 e^{x} + C_2 e^{2x}',
      hint: '特征方程 $(r-1)(r-2)=0$。',
      steps: [
        '【第一步 · 写出特征方程】$r^2 - 3r + 2 = 0$。',
        '【第二步 · 因式分解求根】$(r - 1)(r - 2) = 0$，解得相异实根 $r_1 = 1, \\; r_2 = 2$。',
        '【第三步 · 套相异实根通解公式】$y = C_1 e^{r_1 x} + C_2 e^{r_2 x} = C_1 e^x + C_2 e^{2x}$。'
      ],
      pitfall: '注意特征根正负号。'
    },
    {
      id: 'ode-07', category: 'ode', subType: '二阶常系数齐次（重实根）', difficulty: '基础',
      prompt: '求微分方程 $y\'\' - 4y\' + 4y = 0$ 的通解：',
      options: ['$y = (C_1 + C_2 x)e^{2x}$', '$y = C_1 e^{2x} + C_2 e^{-2x}$', '$y = C_1 e^{2x}$', '$y = (C_1 + C_2 x)e^{-2x}$'],
      correctIndex: 0, answerLatex: 'y = (C_1 + C_2 x)e^{2x}',
      hint: '特征方程 $(r-2)^2=0$ 有二重根。',
      steps: [
        '【第一步 · 写出特征方程】$r^2 - 4r + 4 = 0$。',
        '【第二步 · 求重根】配方为 $(r - 2)^2 = 0$，得二重实根 $r_1 = r_2 = 2$。',
        '【第三步 · 套重根通解公式】$y = (C_1 + C_2 x)e^{2x}$。'
      ],
      pitfall: '重根必须乘 $x$。'
    },
    {
      id: 'ode-08', category: 'ode', subType: '二阶常系数齐次（共轭复根）', difficulty: '基础',
      prompt: '求微分方程 $y\'\' - 2y\' + 5y = 0$ 的通解：',
      options: ['$y = e^x(C_1 \\cos 2x + C_2 \\sin 2x)$', '$y = e^{-x}(C_1 \\cos 2x + C_2 \\sin 2x)$', '$y = e^{2x}(C_1 \\cos x + C_2 \\sin x)$', '$y = C_1 \\cos 2x + C_2 \\sin 2x$'],
      correctIndex: 0, answerLatex: 'y = e^x(C_1 \\cos 2x + C_2 \\sin 2x)',
      hint: '特征根 $r = 1 \\pm 2i$。',
      steps: [
        '【第一步 · 写出特征方程并配方】$r^2 - 2r + 5 = (r - 1)^2 + 4 = 0$。',
        '【第二步 · 求出共轭复根】$r = 1 \\pm 2i$，读出实部 $\\alpha = 1$、虚部 $\\beta = 2$。',
        '【第三步 · 套复根通解公式】代入 $e^{\\alpha x}(C_1\\cos\\beta x + C_2\\sin\\beta x)$ 得 $y = e^x(C_1\\cos 2x + C_2\\sin 2x)$。'
      ],
      pitfall: '不要把实部和虚部位置写反。'
    },
    {
      id: 'ode-09', category: 'ode', subType: '二阶常系数非齐次（设特解）', difficulty: '提高',
      prompt: '求 $y\'\' - 3y\' + 2y = x e^x$ 的特解时，应设 $y^*$ 为：',
      options: ['$y^* = x(ax + b)e^x$', '$y^* = (ax + b)e^x$', '$y^* = x^2(ax + b)e^x$', '$y^* = a x e^x$'],
      correctIndex: 0, answerLatex: 'y^* = x(ax + b)e^x',
      hint: '$\\lambda=1$ 是特征方程的单根，故 $k=1$。',
      steps: [
        '【第一步 · 求对应齐次方程特征根】特征方程 $r^2 - 3r + 2 = 0$ 的根为 $r_1 = 1, \\; r_2 = 2$。',
        '【第二步 · 确定 $x^k$ 的重数 $k$】右端项 $x e^x$ 中指数系数 $\\lambda = 1$，恰为特征方程的单根，故重数 $k = 1$。',
        '【第三步 · 设全多项式】因右端多项式 $x$ 为一次，需设全 $ax + b$，综合得特解形式 $y^* = x(ax + b)e^x$。'
      ],
      pitfall: '多项式系数要设全 $ax+b$，不能只设 $ax$。'
    },
    {
      id: 'ode-10', category: 'ode', subType: '二阶常系数非齐次（求特解）', difficulty: '提高',
      prompt: '求微分方程 $y\'\' + y = 2e^x$ 的一个特解 $y^*$：',
      options: ['$y^* = e^x$', '$y^* = 2e^x$', '$y^* = x e^x$', '$y^* = \\frac{1}{2}e^x$'],
      correctIndex: 0, answerLatex: 'y^* = e^x',
      hint: '设 $y^* = Ae^x$ 代入原方程。',
      steps: [
        '【第一步 · 确定特解形式】齐次特征方程 $r^2 + 1 = 0$ 的根为 $r = \\pm i$，右端 $\\lambda = 1$ 不是特征根（$k=0$），故设 $y^* = A e^x$。',
        '【第二步 · 求导并代入原方程】$(y^*)\' = A e^x, \\; (y^*)\'\' = A e^x$，代入得 $A e^x + A e^x = 2e^x$。',
        '【第三步 · 解待定系数】对比两边系数得 $2A = 2 \\implies A = 1$，故一个特解为 $y^* = e^x$。'
      ],
      pitfall: '算出待定系数后可口算代回检验。'
    },

    // ---------- 专项大题一：证明大题（期末高频 / 考研核心） ----------
    {
      id: 'prf-01', category: 'proof', isLong: true, subType: '罗尔定理 · 构造辅助函数', difficulty: '提高',
      prompt: '【证明题】设函数 $f(x)$ 在 $[0, 1]$ 上连续，在 $(0, 1)$ 内可导，且 $f(0) = 0, \\; f(1) = 1$。证明：存在 $\\xi \\in (0, 1)$，使得 $$f\'(\\xi) + f(\\xi) = e^{1 - \\xi}$$',
      answerLatex: '\\text{构造辅助函数 } F(x) = e^x f(x) - e x \\text{，在 } [0, 1] \\text{ 上应用罗尔定理}',
      hint: '两边同乘 $e^\\xi$ 把结论改写为 $e^\\xi f\'(\\xi) + e^\\xi f(\\xi) - e = 0$，左边正是 $[e^x f(x) - ex]\'$！',
      steps: [
        '【采分点1 · 变形找原函数】将待证等式两边同乘 $e^\\xi$ 得：$e^\\xi(f\'(\\xi) + f(\\xi)) - e = 0$，即 $\\left(e^x f(x) - e x\\right)\'\\Big|_{x=\\xi} = 0$。',
        '【采分点2 · 构造辅助函数】令 $F(x) = e^x f(x) - e x$。由题设知 $F(x)$ 在 $[0, 1]$ 上连续，在 $(0, 1)$ 内可导。',
        '【采分点3 · 验证端点值相等】计算端点值：$$F(0) = e^0 f(0) - 0 = 0, \\qquad F(1) = e^1 f(1) - e \\cdot 1 = e - e = 0$$ 即 $F(0) = F(1)$。',
        '【采分点4 · 罗尔定理收尾】由罗尔定理，至少存在一点 $\\xi \\in (0, 1)$，使得 $F\'(\\xi) = 0$，即：$$e^\\xi(f\'(\\xi) + f(\\xi)) - e = 0 \\implies f\'(\\xi) + f(\\xi) = e^{1-\\xi}$$，证毕。'
      ],
      pitfall: '考研中值定理高频信号：看到 $f\'(x) + k f(x)$，第一反应就是乘积分因子 $e^{kx}$ 凑成 $(e^{kx}f(x))\'$！'
    },
    {
      id: 'prf-02', category: 'proof', isLong: true, subType: '拉格朗日中值定理 · 不等式证明', difficulty: '基础',
      prompt: '【证明题】证明当 $x > 0$ 时，成立不等式：$$\\frac{x}{1 + x} < \\ln(1 + x) < x$$',
      answerLatex: '\\text{对 } f(t)=\\ln(1+t) \\text{ 在 } [0, x] \\text{ 上应用拉格朗日中值定理}',
      hint: '把 $\\ln(1+x)$ 写成 $\\ln(1+x) - \\ln(1+0)$，在区间 $[0, x]$ 上对 $f(t)=\\ln(1+t)$ 用拉格朗日中值定理。',
      steps: [
        '【采分点1 · 设函数与条件】令 $f(t) = \\ln(1 + t)$，对任意 $x > 0$，$f(t)$ 在 $[0, x]$ 上连续，在 $(0, x)$ 内可导，且 $f\'(t) = \\frac{1}{1+t}$。',
        '【采分点2 · 应用定理】由拉格朗日中值定理，存在 $\\xi \\in (0, x)$，使得：$$\\ln(1+x) - \\ln 1 = f\'(\\xi)(x - 0) = \\frac{x}{1 + \\xi}$$',
        '【采分点3 · 放缩收尾】因为 $0 < \\xi < x$，所以 $1 < 1 + \\xi < 1 + x$，取倒数并乘以 $x > 0$ 得：$$\\frac{x}{1+x} < \\frac{x}{1+\\xi} < x$$',
        '即 $\\frac{x}{1+x} < \\ln(1+x) < x$，证毕。'
      ],
      pitfall: '必须写清“在 $[0, x]$ 连续、$(0, x)$ 可导”以及“$x > 0$ 乘不等式不变号”，否则考试会扣步骤分。'
    },
    {
      id: 'prf-03', category: 'proof', isLong: true, subType: '零点定理 + 罗尔定理（根的唯一性）', difficulty: '基础',
      prompt: '【证明题】证明方程 $x^5 + x - 1 = 0$ 在区间 $(0, 1)$ 内有且仅有一个实根。',
      answerLatex: '\\text{零点定理证存在性} + \\text{导数恒正（单调性/罗尔定理）证唯一性}',
      hint: '“有且仅有”分两步：① 存在性用闭区间连续函数零点定理；② 唯一性用导数恒大于 0（严格单调）或反证法配罗尔定理。',
      steps: [
        '【采分点1 · 存在性】设 $f(x) = x^5 + x - 1$，则 $f(x)$ 在 $[0, 1]$ 上连续。计算端点：$f(0) = -1 < 0$，$f(1) = 1 > 0$。由零点定理，至少存在一点 $x_0 \\in (0, 1)$ 使得 $f(x_0) = 0$。',
        '【采分点2 · 唯一性】对 $f(x)$ 求导得 $f\'(x) = 5x^4 + 1$。对任意 $x \\in (0, 1)$，恒有 $f\'(x) > 0$。',
        '【采分点3 · 结论】故 $f(x)$ 在 $[0, 1]$ 上严格单调递增，因此方程在 $(0, 1)$ 内至多有一个实根。综上，有且仅有一个实根。'
      ],
      pitfall: '证明“有且仅有”必须同时证明存在性和唯一性，缺一不可。'
    },
    {
      id: 'prf-04', category: 'proof', isLong: true, subType: '柯西中值定理 · 双函数比例', difficulty: '提高',
      prompt: '【证明题】设 $f(x)$ 在 $[a, b]$（$0 < a < b$）上连续，在 $(a, b)$ 内可导。证明：存在 $\\xi \\in (a, b)$，使得 $$\\frac{f(b) - f(a)}{\\ln b - \\ln a} = \\xi f\'(\\xi)$$',
      answerLatex: '\\text{对 } f(x) \\text{ 与 } g(x)=\\ln x \\text{ 应用柯西中值定理}',
      hint: '观察分母 $\\ln b - \\ln a$ 和右边的 $\\xi$（注意到 $(\\ln x)\' = \\frac{1}{x}$），直接锁定柯西中值定理！',
      steps: [
        '【采分点1 · 选定两个函数】令 $g(x) = \\ln x$。因为 $0 < a < b$，故 $f(x)$ 与 $g(x)$ 在 $[a, b]$ 上均连续，在 $(a, b)$ 内均可导，且 $g\'(x) = \\frac{1}{x} \\neq 0$。',
        '【采分点2 · 应用柯西中值定理】存在 $\\xi \\in (a, b)$，使得：$$\\frac{f(b) - f(a)}{g(b) - g(a)} = \\frac{f\'(\\xi)}{g\'(\\xi)}$$',
        '【采分点3 · 化简得证】代入 $g(x) = \\ln x, \\; g\'(\\xi) = \\frac{1}{\\xi}$ 得：$$\\frac{f(b) - f(a)}{\\ln b - \\ln a} = \\frac{f\'(\\xi)}{1/\\xi} = \\xi f\'(\\xi)$$，证毕。'
      ],
      pitfall: '使用柯西中值定理务必写明“$g\'(x) \\neq 0$（$x \\in (a, b)$）”，这是定理的必要前提。'
    },
    {
      id: 'prf-05', category: 'proof', isLong: true, subType: '积分中值定理 + 罗尔定理综合', difficulty: '提高',
      prompt: '【证明题】设 $f(x)$ 在 $[0, 1]$ 上连续，在 $(0, 1)$ 内可导，且 $\\int_0^1 f(x)\\,dx = f(0)$。证明：存在 $\\xi \\in (0, 1)$，使得 $f\'(\\xi) = 0$。',
      answerLatex: '\\text{先由积分中值定理得 } f(c)=f(0)\\text{，再在 } [0,c] \\text{ 上用罗尔定理}',
      hint: '题干给了积分等式 $\\int_0^1 f(x)dx = f(0)$，先用积分中值定理把积分消掉，找到一点 $c \\in (0,1)$ 满足 $f(c)=f(0)$！',
      steps: [
        '【采分点1 · 积分中值定理】因为 $f(x)$ 在 $[0, 1]$ 上连续，由积分中值定理，存在 $c \\in (0, 1)$（推广形式可取开区间内一点），使得：$$\\int_0^1 f(x)\\,dx = f(c)(1 - 0) = f(c)$$',
        '【采分点2 · 得到等值端点】结合题设 $\\int_0^1 f(x)\\,dx = f(0)$，有 $f(c) = f(0)$。',
        '【采分点3 · 罗尔定理】在闭区间 $[0, c]$ 上，$f(x)$ 连续、在 $(0, c)$ 内可导且 $f(0) = f(c)$，由罗尔定理知存在 $\\xi \\in (0, c) \\subset (0, 1)$ 使得 $f\'(\\xi) = 0$，证毕。'
      ],
      pitfall: '若教材只讲了 $c \\in [0, 1]$，更严谨的做法是构造变上限积分 $F(x) = \\int_0^x f(t)dt - x f(0)$，先证 $F(0)=F(1)=0$ 得 $F\'(c)=f(c)-f(0)=0$（$c \\in (0,1)$），再对 $f$ 用罗尔定理。'
    },

    // ---------- 专项大题二：应用大题（几何、物理、生活与游戏建模） ----------
    {
      id: 'app-01', category: 'application', isLong: true, subType: '定积分几何应用 · 旋转体体积', difficulty: '基础',
      prompt: '【几何应用大题】求由曲线 $y = \\sqrt{x}$、直线 $x = 1$ 与 $x$ 轴所围成的平面图形，分别绕 <strong>$x$ 轴</strong> 和 <strong>$y$ 轴</strong> 旋转一周所得旋转体的体积 $V_x$ 和 $V_y$。',
      answerLatex: 'V_x = \\frac{\\pi}{2}, \\qquad V_y = \\frac{4\\pi}{5}',
      hint: '绕 $x$ 轴直接用圆盘法 $\\pi \\int_0^1 y^2 dx$；绕 $y$ 轴用柱壳法 $2\\pi \\int_0^1 x y\\,dx$（或用外圆柱减内空腔 $\\pi \\int_0^1 (1^2 - y^4)dy$）。',
      steps: [
        '【采分点1 · 确定积分区间】曲线 $y=\\sqrt{x}$ 与 $x$ 轴交于 $(0,0)$，与 $x=1$ 交于 $(1,1)$，故 $x \\in [0, 1], \\; y \\in [0, 1]$。',
        '【采分点2 · 绕 $x$ 轴体积（圆盘法）】$$V_x = \\pi \\int_0^1 (\\sqrt{x})^2 \\, dx = \\pi \\int_0^1 x \\, dx = \\pi \\left[\\frac{1}{2}x^2\\right]_0^1 = \\frac{\\pi}{2}$$',
        '【采分点3 · 绕 $y$ 轴体积（柱壳法，推荐）】$$V_y = 2\\pi \\int_0^1 x \\cdot \\sqrt{x} \\, dx = 2\\pi \\int_0^1 x^{3/2} \\, dx = 2\\pi \\left[\\frac{2}{5}x^{5/2}\\right]_0^1 = \\frac{4\\pi}{5}$$',
        '【方法验证】用 $y$ 积分验证：$V_y = \\pi \\int_0^1 (1^2 - (y^2)^2)\\,dy = \\pi(1 - \\frac{1}{5}) = \\frac{4\\pi}{5}$，结果一致！'
      ],
      pitfall: '绕 $y$ 轴旋转时，切忌直接写 $\\pi \\int_0^1 x^2 dy$（那是曲线与 $y$ 轴围成区域的体积，不是与 $x=1$ 围成区域的体积）。'
    },
    {
      id: 'app-02', category: 'application', isLong: true, subType: '物理应用 · 变力抽水做功', difficulty: '提高',
      prompt: '【物理应用大题】一个底面半径为 $R = 2\\,\\text{m}$、高为 $H = 3\\,\\text{m}$ 的倒置圆锥形蓄水池中装满了水。求将池中的水全部抽出池口所需做的功 $W$（水的密度 $\\rho = 1000\\,\\text{kg/m}^3$，重力加速度取 $g$）。',
      answerLatex: 'W = 3000\\pi g \\text{ J}',
      hint: '建立向下的深度坐标系 $x \\in [0, 3]$，取深度 $x$ 处厚为 $dx$ 的薄水层，用相似三角形求出该层圆盘半径 $r(x)$，再积分 $dW = \\rho g \\cdot \\pi r(x)^2 dx \\cdot x$。',
      steps: [
        '【采分点1 · 建立坐标系与相似比】以池口中心为原点，垂直向下为 $x$ 轴正方向，水深 $x \\in [0, 3]$。在深度 $x$ 处，水面距锥底高度为 $3 - x$，由相似三角形得水层半径：$$r(x) = \\frac{2}{3}(3 - x)$$',
        '【采分点2 · 列功元素 $dW$】厚为 $dx$ 的薄水层体积 $dV = \\pi r(x)^2 dx$，抽到池口需提升高度 $x$，故功元素为：$$dW = \\rho g \\pi \\left[\\frac{2}{3}(3 - x)\\right]^2 x \\, dx = \\frac{4}{9}\\pi \\rho g (9x - 6x^2 + x^3)\\,dx$$',
        '【采分点3 · 积分计算】$$W = \\frac{4}{9}\\pi \\rho g \\int_0^3 (9x - 6x^2 + x^3)\\,dx = \\frac{4}{9}\\pi \\rho g \\left[\\frac{9}{2}x^2 - 2x^3 + \\frac{1}{4}x^4\\right]_0^3$$',
        '代入 $x=3$：$\\frac{81}{2} - 54 + \\frac{81}{4} = \\frac{27}{4}$，故：$$W = \\frac{4}{9}\\pi \\rho g \\cdot \\frac{27}{4} = 3\\pi \\rho g = 3000\\pi g\\,\\text{J}$$'
      ],
      pitfall: '提升距离要和坐标系方向统一：如果坐标原点设在锥底，提升距离是 $H-x$ 而不是 $x$。'
    },
    {
      id: 'app-03', category: 'application', isLong: true, subType: '物理/生活建模 · 牛顿冷却定律', difficulty: '基础',
      prompt: '【生活物理建模】一杯刚冲好的 $90^\\circ\\text{C}$ 热咖啡放在恒温 $20^\\circ\\text{C}$ 的宿舍里，测得 $5$ 分钟后温度降为 $70^\\circ\\text{C}$。根据牛顿冷却定律（物体降温速率与当前温差成正比），建立微分方程并求出再过多少分钟（从冲好开始算总时间）咖啡会降到最适合入口的 $55^\\circ\\text{C}$？',
      answerLatex: 't = 5 \\cdot \\frac{\\ln 2}{\\ln(7/5)} \\approx 10.3\\text{ 分钟}',
      hint: '设 $t$ 分钟时温度为 $T(t)$，列方程 $\\frac{dT}{dt} = -k(T - 20)$，用初值 $T(0)=90, T(5)=70$ 确定常数。',
      steps: [
        '【采分点1 · 建立微分方程】由牛顿冷却定律：$$\\frac{dT}{dt} = -k(T - 20) \\quad (k > 0)$$',
        '【采分点2 · 分离变量求通解】$$\\frac{dT}{T - 20} = -k\\,dt \\implies \\ln(T - 20) = -kt + C_1 \\implies T(t) = 20 + C e^{-kt}$$',
        '【采分点3 · 代入初值定常数】由 $T(0)=90$ 得 $C = 70$；由 $T(5)=70$ 得 $20 + 70e^{-5k} = 70 \\implies e^{-5k} = \\frac{5}{7}$，即 $k = \\frac{1}{5}\\ln\\frac{7}{5}$。',
        '【采分点4 · 求目标时间】令 $T(t) = 55$：$$20 + 70e^{-kt} = 55 \\implies e^{-kt} = \\frac{1}{2} \\implies t = \\frac{\\ln 2}{k} = 5\\frac{\\ln 2}{\\ln(7/5)} \\approx 10.3\\text{ 分钟}$$'
      ],
      pitfall: '不要把温差 $(T-20)$ 误写成 $T$；冷却定律中降温速率是与“环境温差”成正比。'
    },
    {
      id: 'app-04', category: 'application', isLong: true, subType: '游戏开发数值建模 · 角色回血与持续掉血(DOT)', difficulty: '提高',
      prompt: '【游戏开发数学建模】你在开发一款生存/RPG 游戏：角色每秒自动回复当前已损失生命值的 $10\\%$（设满血为 $100$，即回血速率为 $0.1(100 - H)$），同时中了毒雾每秒固定持续掉血 $4$ 点。若角色进入毒雾瞬间满血 $H(0) = 100$：<br/>(1) 建立生命值 $H(t)$ 满足的微分方程并求解；<br/>(2) 角色在毒雾中会被毒死吗？长时间后血量会稳定在多少？',
      answerLatex: 'H(t) = 60 + 40e^{-0.1t} \\text{，不会毒死，最终稳定在 } 60 \\text{ 血}',
      hint: '列出一阶线性微分方程 $\\frac{dH}{dt} = 0.1(100 - H) - 4$，化简为 $H\' + 0.1H = 6$ 求解，再令 $t \\to +\\infty$ 求极限！',
      steps: [
        '【采分点1 · 建立动力学方程】每秒净血量变化率 $=$ 回血速率 $-$ 掉血速率：$$\\frac{dH}{dt} = 0.1(100 - H) - 4 = 6 - 0.1H$$',
        '【采分点2 · 求解一阶线性方程】化为标准形 $H\' + 0.1H = 6$，齐次通解 $C e^{-0.1t}$，易见特解 $H^* = 60$，故通解为：$$H(t) = 60 + C e^{-0.1t}$$',
        '【采分点3 · 代入初值】由 $H(0) = 100$ 得 $60 + C = 100 \\implies C = 40$，因此：$$H(t) = 60 + 40e^{-0.1t}$$',
        '【采分点4 · 平衡态分析】当 $t \\to +\\infty$ 时，$e^{-0.1t} \\to 0$，故 $\\lim_{t\\to+\\infty} H(t) = 60 > 0$。结论：角色不会被毒死，血量最终动态平衡在 $60$ 点（数值策划可据此把毒伤调到 $>10$ 才能致死）。'
      ],
      pitfall: '这类一阶线性常系数方程 $y\'+ay=b$ 的平衡态特解直接就是 $y^* = b/a$，在游戏数值平衡、AI 滑动平均（EMA）和物理阻尼里极其常用！'
    },
    {
      id: 'app-05', category: 'application', isLong: true, subType: '物理/游戏引擎 · 空气阻力终端速度', difficulty: '提高',
      prompt: '【物理与游戏物理引擎建模】在 3D 生存游戏或真实物理中，质量为 $m$ 的跳伞角色从静止高空下落，受重力 $mg$ 和与速度成正比的空气阻力 $kv$（$k>0$）。<br/>(1) 建立速度 $v(t)$ 的微分方程并求解；<br/>(2) 求角色的极限下落速度（终端速度 $v_{\\max}$）。',
      answerLatex: 'v(t) = \\frac{mg}{k}\\left(1 - e^{-\\frac{k}{m}t}\\right), \\quad v_{\\max} = \\frac{mg}{k}',
      hint: '由牛顿第二定律 $m\\frac{dv}{dt} = mg - kv$，结合初值 $v(0) = 0$ 求解。',
      steps: [
        '【采分点1 · 牛顿第二定律建模】取向下为正方向：$$m\\frac{dv}{dt} = mg - kv \\implies \\frac{dv}{dt} + \\frac{k}{m}v = g$$',
        '【采分点2 · 求通解与特解】齐次通解为 $C e^{-\\frac{k}{m}t}$，常数特解为 $v^* = \\frac{mg}{k}$，故通解：$$v(t) = \\frac{mg}{k} + C e^{-\\frac{k}{m}t}$$',
        '【采分点3 · 代入静止初值】$v(0) = 0 \\implies C = -\\frac{mg}{k}$，得速度随时间变化公式：$$v(t) = \\frac{mg}{k}\\left(1 - e^{-\\frac{k}{m}t}\\right)$$',
        '【采分点4 · 求终端速度】令 $t \\to +\\infty$，得 $v_{\\max} = \\lim_{t\\to+\\infty} v(t) = \\frac{mg}{k}$（此时重力与空气阻力恰好平衡）。'
      ],
      pitfall: '游戏引擎（如 Unity/Unreal）里的线性阻尼 `Linear Drag` 底层正是这个微分方程的离散化版本。'
    },
    {
      id: 'app-06', category: 'application', isLong: true, subType: '生活/经济最优化 · 导数求极值', difficulty: '基础',
      prompt: '【生活与工程最优化】要制作一个容积为 $V = 32\\pi\\,\\text{cm}^3$ 的无盖圆柱形水杯（底面圆 + 侧面），问底面半径 $r$ 和高 $h$ 取何值时，所用材料总面积 $S$ 最省？',
      answerLatex: 'r = h = 2\\sqrt[3]{4}\\text{ cm（当 } r = h \\text{ 时最省料）}',
      hint: '利用体积约束 $V = \\pi r^2 h = 32\\pi$ 把 $h$ 用 $r$ 表示，代入表面积 $S(r) = \\pi r^2 + 2\\pi r h$ 求导找驻点。',
      steps: [
        '【采分点1 · 建立目标函数】由 $\\pi r^2 h = 32\\pi$ 得 $h = \\frac{32}{r^2}$。无盖圆柱表面积为：$$S(r) = \\pi r^2 + 2\\pi r \\cdot \\frac{32}{r^2} = \\pi\\left(r^2 + \\frac{64}{r}\\right) \\quad (r > 0)$$',
        '【采分点2 · 求导找唯一驻点】$$S\'(r) = \\pi\\left(2r - \\frac{64}{r^2}\\right) = 0 \\implies r^3 = 32 \\implies r = 2\\sqrt[3]{4}$$',
        '【采分点3 · 验证极小值】$S\'\'(r) = \\pi\\left(2 + \\frac{128}{r^3}\\right) > 0$，由于 $(0, +\\infty)$ 内驻点唯一且为极小值，故必为全局最小值。',
        '【采分点4 · 回代求高】此时 $h = \\frac{32}{r^2} = \\frac{r^3}{r^2} = r = 2\\sqrt[3]{4}\\,\\text{cm}$。结论：无盖圆柱当“底面半径 $=$ 高度”时最省材料！'
      ],
      pitfall: '注意审题是“无盖”还是“有盖”：无盖底面积只有 $1$ 个 $\\pi r^2$（结论 $h=r$）；有盖是 $2\\pi r^2$（结论 $h=2r$，即高等于直径）。'
    }
  ];

  // ==================== 参数化动态随机出题引擎 ====================
  const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
  const pick = arr => arr[Math.floor(Math.random() * arr.length)];
  const gcd = (a, b) => {
    a = Math.abs(a); b = Math.abs(b);
    while (b) { const t = b; b = a % b; a = t; }
    return a || 1;
  };
  const fracLatex = (num, den) => {
    if (den < 0) { num = -num; den = -den; }
    const g = gcd(num, den);
    num /= g; den /= g;
    if (den === 1) return `${num}`;
    return num < 0 ? `-\\frac{${-num}}{${den}}` : `\\frac{${num}}{${den}}`;
  };

  function shuffleOptions(correctText, distractors) {
    const unique = [correctText];
    for (const d of distractors) if (!unique.includes(d)) unique.push(d);
    while (unique.length < 4) unique.push(`$${randInt(2, 9)}$`);
    const items = unique.slice(0, 4).map((text, idx) => ({ text, isCorrect: idx === 0 }));
    for (let i = items.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [items[i], items[j]] = [items[j], items[i]];
    }
    return {
      options: items.map(i => i.text),
      correctIndex: items.findIndex(i => i.isCorrect)
    };
  }

  const GENERATORS = {
    limit: [
      () => {
        const a = randInt(2, 9), b = randInt(2, 9);
        if (a === b) return GENERATORS.limit[1]();
        const ans = fracLatex(a, b);
        const { options, correctIndex } = shuffleOptions(`$${ans}$`, [`$${fracLatex(b, a)}$`, `$${a * b}$`, `$1$`]);
        return {
          id: `dyn-lim-${Date.now()}-${randInt(10, 99)}`,
          category: 'limit', subType: '第一重要极限（随机）', difficulty: '基础', isDynamic: true,
          prompt: `计算极限：$$\\lim_{x \\to 0} \\frac{\\sin ${a}x}{${b}x}$$`,
          options, correctIndex, answerLatex: ans,
          hint: `等价无穷小 $\\sin(${a}x) \\sim ${a}x$。`,
          steps: [
            `【第一步 · 判型】当 $x \\to 0$ 时，分子 $\\sin(${a}x) \\to 0$、分母 $${b}x \\to 0$，属于 $\\frac{0}{0}$ 型商式。`,
            `【第二步 · 等价无穷小替换】把 $${a}x$ 看作整体，当 $x \\to 0$ 时 $\\sin(${a}x) \\sim ${a}x$。`,
            `【第三步 · 约分求极限】$$\\lim_{x \\to 0} \\frac{\\sin ${a}x}{${b}x} = \\lim_{x \\to 0} \\frac{${a}x}{${b}x} = ${ans}$$`
          ],
          pitfall: '注意分子分母系数不要颠倒。'
        };
      },
      () => {
        const a = pick([-4, -3, -2, 2, 3, 4, 5]), b = randInt(2, 5);
        const exp = a * b;
        const signStr = a > 0 ? `+ \\frac{${a}}{x}` : `- \\frac{${-a}}{x}`;
        const ans = `e^{${exp}}`;
        const { options, correctIndex } = shuffleOptions(`$${ans}$`, [`$e^{${-exp}}$`, `$e^{${a + b}}$`, `$e^{${fracLatex(a, b)}}$`]);
        return {
          id: `dyn-lim-${Date.now()}-${randInt(10, 99)}`,
          category: 'limit', subType: '1^∞型极限（随机）', difficulty: '基础', isDynamic: true,
          prompt: `计算极限：$$\\lim_{x \\to \\infty} \\left(1 ${signStr}\\right)^{${b}x}$$`,
          options, correctIndex, answerLatex: ans,
          hint: `指数部分 $= \\lim_{x\\to\\infty} (${b}x)\\cdot\\frac{${a}}{x}$。`,
          steps: [
            `【第一步 · 判型】当 $x \\to \\infty$ 时底数趋于 $1$、指数趋于 $\\infty$，属于 $1^\\infty$ 型未定式。`,
            `【第二步 · 凑第二重要极限】将指数配成底数无穷小的倒数 $\\frac{x}{${a}}$ 再乘回 $${exp}$：$$\\left(1 ${signStr}\\right)^{${b}x} = \\left[\\left(1 ${signStr}\\right)^{\\frac{x}{${a}}}\\right]^{${exp}}$$`,
            `【第三步 · 取极限】中括号内极限为 $e$，外层指数为 $${exp}$，故原极限 $= ${ans}$。`
          ],
          pitfall: '留意正负号。'
        };
      }
    ],
    derivative: [
      () => {
        const a = randInt(2, 5), b = randInt(1, 4);
        const ans = `${a}e^{${a}x} + ${2 * b}x`;
        const { options, correctIndex } = shuffleOptions(`$${ans}$`, [
          `$e^{${a}x} + ${2 * b}x$`, `$${a}e^{${a}x} + ${b}x$`, `$${fracLatex(1, a)}e^{${a}x} + ${2 * b}x$`
        ]);
        return {
          id: `dyn-der-${Date.now()}-${randInt(10, 99)}`,
          category: 'derivative', subType: '复合函数求导（随机）', difficulty: '基础', isDynamic: true,
          prompt: `求导数：设 $f(x) = e^{${a}x} + ${b}x^2$，求 $f'(x)$：`,
          options, correctIndex, answerLatex: ans,
          hint: '复合函数 $(e^{ax})\' = a e^{ax}$。',
          steps: [
            `【第一步 · 拆项分别求导】按和差求导法则 $(u + v)' = u' + v'$，分别对 $e^{${a}x}$ 和 $${b}x^2$ 求导。`,
            `【第二步 · 链式法则与幂函数求导】$(e^{${a}x})' = e^{${a}x}\\cdot(${a}x)' = ${a}e^{${a}x}$；$(${b}x^2)' = ${2 * b}x$。`,
            `【第三步 · 合并结果】$f'(x) = ${ans}$。`
          ],
          pitfall: '别把求导（乘 $a$）和积分（除 $a$）搞混。'
        };
      }
    ],
    indefinite: [
      () => {
        const a = pick([-5, -4, -3, -2, 2, 3, 4, 5]);
        const coef = fracLatex(1, a);
        const ans = `${coef} e^{${a}x} + C`;
        const { options, correctIndex } = shuffleOptions(`$${ans}$`, [`$${a}e^{${a}x}+C$`, `$${fracLatex(-1, a)}e^{${a}x}+C$`, `$e^{${a}x}+C$`]);
        return {
          id: `dyn-ind-${Date.now()}-${randInt(10, 99)}`,
          category: 'indefinite', subType: '凑微分指数积分（随机）', difficulty: '基础', isDynamic: true,
          prompt: `求不定积分：$$\\int e^{${a}x} \\, dx$$`,
          options, correctIndex, answerLatex: ans,
          hint: `凑微分 $dx = ${coef}d(${a}x)$。`,
          steps: [
            `【第一步 · 线性凑微分】令 $u = ${a}x$，则 $du = ${a}\\,dx \\implies dx = ${coef}\\,du$。`,
            `【第二步 · 套指数积分公式】$$\\int e^{${a}x}\\,dx = ${coef}\\int e^u\\,du = ${coef}e^u + C$$`,
            `【第三步 · 回代原变量】将 $u = ${a}x$ 代回得 $${ans}$。`
          ],
          pitfall: '凑微分是除以系数 $a$。'
        };
      },
      () => {
        const n = randInt(1, 3), m = n + 1;
        const ans = `\\frac{1}{${m}}x^{${m}}\\ln x - \\frac{1}{${m * m}}x^{${m}} + C`;
        const xPow = n === 1 ? 'x' : `x^{${n}}`;
        const { options, correctIndex } = shuffleOptions(`$${ans}$`, [
          `$\\frac{1}{${m}}x^{${m}}\\ln x + \\frac{1}{${m * m}}x^{${m}} + C$`,
          `$\\frac{1}{${m}}x^{${m}}\\ln x - \\frac{1}{${m}}x^{${m}} + C$`,
          `$x^{${m}}\\ln x - x^{${m}} + C$`
        ]);
        return {
          id: `dyn-ind-${Date.now()}-${randInt(10, 99)}`,
          category: 'indefinite', subType: '分部积分（随机）', difficulty: '提高', isDynamic: true,
          prompt: `求不定积分：$$\\int ${xPow} \\ln x \\, dx$$`,
          options, correctIndex, answerLatex: ans,
          hint: `令 $u=\\ln x, dv=${xPow}dx$。`,
          steps: [
            `【第一步 · 选定分部对象】按“反、对、幂、指、三”口诀，把 $${xPow}\\,dx$ 凑成 $d\\left(\\frac{1}{${m}}x^{${m}}\\right)$，令 $u = \\ln x, \\; v = \\frac{1}{${m}}x^{${m}}$。`,
            `【第二步 · 套分部积分公式】$$\\frac{1}{${m}}x^{${m}}\\ln x - \\frac{1}{${m}}\\int x^{${m}}\\cdot\\frac{1}{x}\\,dx = \\frac{1}{${m}}x^{${m}}\\ln x - \\frac{1}{${m}}\\int ${xPow}\\,dx$$`,
            `【第三步 · 计算剩余积分】对 $${xPow}$ 再积一次分得 $\\frac{1}{${m}}x^{${m}}$，合并系数得：$$${ans}$$`
          ],
          pitfall: '后项分母是 $(n+1)^2$。'
        };
      }
    ],
    definite: [
      () => {
        const a = randInt(1, 3), k = pick([3, 6]), m = randInt(1, 4);
        const val = (k / 3) * Math.pow(a, 3) + m * a;
        const ans = `${val}`;
        const { options, correctIndex } = shuffleOptions(`$${ans}$`, [`$${val + a}$`, `$${val - m}$`, `$${k * a * a + m}$`]);
        return {
          id: `dyn-def-${Date.now()}-${randInt(10, 99)}`,
          category: 'definite', subType: '多项式定积分（随机）', difficulty: '基础', isDynamic: true,
          prompt: `计算定积分：$$\\int_{0}^{${a}} (${k}x^2 + ${m}) \\, dx$$`,
          options, correctIndex, answerLatex: ans,
          hint: `原函数为 $${k / 3}x^3 + ${m}x$。`,
          steps: [
            `【第一步 · 逐项求原函数】$\\int (${k}x^2 + ${m})\\,dx = ${k / 3 === 1 ? '' : k / 3}x^3 + ${m}x + C$。`,
            `【第二步 · 套牛顿-莱布尼茨公式】代入上限 $${a}$ 和下限 $0$：$$\\left[${k / 3 === 1 ? '' : k / 3}x^3 + ${m}x\\right]_0^{${a}} = \\left(${k / 3}\\times ${a}^3 + ${m}\\times ${a}\\right) - 0$$`,
            `【第三步 · 算出数值】计算得最终结果 $${val}$。`
          ],
          pitfall: '仔细核算三次方计算。'
        };
      }
    ],
    ode: [
      () => {
        const r1 = pick([-4, -3, -2, -1, 1, 2, 3, 4]);
        let r2 = pick([-4, -3, -2, -1, 1, 2, 3, 4]);
        while (r2 === r1) r2 = pick([-3, -2, -1, 1, 2, 3, 4]);
        const p = -(r1 + r2), q = r1 * r2;
        const pTerm = p === 0 ? '' : (p === 1 ? "+ y'" : (p === -1 ? "- y'" : (p > 0 ? `+ ${p}y'` : `- ${-p}y'`)));
        const qTerm = q > 0 ? `+ ${q}y` : `- ${-q}y`;
        const e1 = r1 === 1 ? 'e^x' : (r1 === -1 ? 'e^{-x}' : `e^{${r1}x}`);
        const e2 = r2 === 1 ? 'e^x' : (r2 === -1 ? 'e^{-x}' : `e^{${r2}x}`);
        const ans = `y = C_1 ${e1} + C_2 ${e2}`;
        const { options, correctIndex } = shuffleOptions(`$${ans}$`, [
          `$y = (C_1 + C_2 x)${e1}$`,
          `$y = C_1 e^{${-r1}x} + C_2 e^{${-r2}x}$`,
          `$y = C_1 ${e1} + C_2 x ${e2}$`
        ]);
        return {
          id: `dyn-ode-${Date.now()}-${randInt(10, 99)}`,
          category: 'ode', subType: '二阶常系数齐次（随机）', difficulty: '基础', isDynamic: true,
          prompt: `求微分方程的通解：$$y'' ${pTerm} ${qTerm} = 0$$`,
          options, correctIndex, answerLatex: ans,
          hint: '求特征方程的两个实根。',
          steps: [
            `【第一步 · 写出特征方程】$r^2 ${p === 0 ? '' : (p > 0 ? `+ ${p}r` : `- ${-p}r`)} ${q > 0 ? `+ ${q}` : `- ${-q}`} = 0$。`,
            `【第二步 · 求特征根】因式分解得 $(r ${r1 > 0 ? `- ${r1}` : `+ ${-r1}`})(r ${r2 > 0 ? `- ${r2}` : `+ ${-r2}`}) = 0$，得相异实根 $r_1 = ${r1}, \\; r_2 = ${r2}$。`,
            `【第三步 · 套通解公式】代入 $y = C_1 e^{r_1 x} + C_2 e^{r_2 x}$ 得：$$${ans}$$`
          ],
          pitfall: '用韦达定理校验两根和与积。'
        };
      },
      () => {
        const r = pick([-4, -3, -2, -1, 1, 2, 3, 4]);
        const p = -2 * r, q = r * r;
        const pStr = p > 0 ? `+ ${p}y'` : `- ${-p}y'`;
        const er = r === 1 ? 'e^x' : (r === -1 ? 'e^{-x}' : `e^{${r}x}`);
        const ans = `y = (C_1 + C_2 x)${er}`;
        const { options, correctIndex } = shuffleOptions(`$${ans}$`, [
          `$y = (C_1 + C_2 x)e^{${-r}x}$`,
          `$y = C_1 ${er} + C_2 e^{${-r}x}$`,
          `$y = C_1 ${er}$`
        ]);
        return {
          id: `dyn-ode-${Date.now()}-${randInt(10, 99)}`,
          category: 'ode', subType: '二阶常系数重根（随机）', difficulty: '基础', isDynamic: true,
          prompt: `求微分方程的通解：$$y'' ${pStr} + ${q}y = 0$$`,
          options, correctIndex, answerLatex: ans,
          hint: '特征方程有二重实根。',
          steps: [
            `【第一步 · 写出特征方程】$r^2 ${p > 0 ? `+ ${p}r` : `- ${-p}r`} + ${q} = 0$。`,
            `【第二步 · 求重根】配方为 $(r ${r > 0 ? `- ${r}` : `+ ${-r}`})^2 = 0$，解得二重实根 $r_1 = r_2 = ${r}$。`,
            `【第三步 · 套重根通解公式】代入 $y = (C_1 + C_2 x)e^{rx}$ 得：$$${ans}$$`
          ],
          pitfall: '重根必须乘 $x$。'
        };
      }
    ]
  };

  function generateDynamicQuestion(category = 'all') {
    const cats = category === 'all' ? ['limit', 'derivative', 'indefinite', 'definite', 'ode'] : [category];
    const chosenCat = pick(cats);
    const gens = GENERATORS[chosenCat] || GENERATORS.ode;
    return pick(gens)();
  }

  return {
    BANK_VERSION,
    CATEGORIES,
    FORMULAS,
    STATIC_QUESTIONS,
    generateDynamicQuestion
  };
})();
