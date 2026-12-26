// 同济版《高等数学》上册 · 大容量扩展题库（下篇：定积分、微分方程、证明大题、应用大题）
(function () {
  if (!window.MathBank) return;

  const EXTRA_PART2 = [
    // ==================== 第5-6章 定积分及应用（+18题） ====================
    {
      id: 'def-07', category: 'definite', subType: '区间再现公式（考研必背）', difficulty: '提高',
      prompt: '计算定积分：$$\\int_{0}^{\\frac{\\pi}{2}} \\frac{\\sin x}{\\sin x + \\cos x} \\, dx$$',
      options: ['$\\frac{\\pi}{4}$', '$\\frac{\\pi}{2}$', '$1$', '$\\frac{\\pi}{8}$'],
      correctIndex: 0, answerLatex: '\\frac{\\pi}{4}',
      hint: '令 $t = \\frac{\\pi}{2} - x$，发现原积分 $I$ 与变形后的积分相加正好等于 $\\int_0^{\\pi/2} 1\\,dx$！',
      steps: [
        '【第一步 · 设原积分并换元】记 $I = \\int_0^{\\pi/2}\\frac{\\sin x}{\\sin x + \\cos x}\\,dx$，作区间再现换元 $t = \\frac{\\pi}{2} - x$（则 $dx = -dt$，上限变 $0$、下限变 $\\frac{\\pi}{2}$）。',
        '【第二步 · 诱导公式变形】利用 $\\sin(\\frac{\\pi}{2}-t) = \\cos t, \\; \\cos(\\frac{\\pi}{2}-t) = \\sin t$ 并交换上下限消负号得：$$I = \\int_0^{\\pi/2}\\frac{\\cos t}{\\cos t + \\sin t}\\,dt = \\int_0^{\\pi/2}\\frac{\\cos x}{\\sin x + \\cos x}\\,dx$$',
        '【第三步 · 两式相加消去分母】$2I = \\int_0^{\\pi/2}\\frac{\\sin x + \\cos x}{\\sin x + \\cos x}\\,dx = \\int_0^{\\pi/2} 1\\,dx = \\frac{\\pi}{2}$，两边除以 $2$ 得 $I = \\frac{\\pi}{4}$。'
      ],
      pitfall: '凡是 $\\int_0^{\\pi/2}\\frac{f(\\sin x)}{f(\\sin x)+f(\\cos x)}dx$，结果统统等于 $\\frac{\\pi}{4}$！'
    },
    {
      id: 'def-08', category: 'definite', subType: '点火公式（奇数次幂）', difficulty: '基础',
      prompt: '计算定积分：$$\\int_{0}^{\\frac{\\pi}{2}} \\sin^5 x \\, dx$$',
      options: ['$\\frac{8}{15}$', '$\\frac{8\\pi}{15}$', '$\\frac{4}{15}$', '$\\frac{16}{15}$'],
      correctIndex: 0, answerLatex: '\\frac{8}{15}',
      hint: '华里士点火公式：$I_5 = \\frac{4}{5}\\cdot\\frac{2}{3}\\cdot 1$（奇数次幂乘 $1$，不乘 $\\frac{\\pi}{2}$！）。',
      steps: [
        '【第一步 · 识别华里士（点火）公式模型】区间为 $[0, \\frac{\\pi}{2}]$，被积函数为 $\\sin^n x$（$n = 5$ 为奇数）。',
        '【第二步 · 写出递推连乘】从 $\\frac{n-1}{n}$ 开始分子分母每次减 $2$，奇数次幂末尾乘 $1$：$$I_5 = \\frac{4}{5} \\cdot \\frac{2}{3} \\cdot 1$$',
        '【第三步 · 计算乘积】得 $I_5 = \\frac{8}{15}$。'
      ],
      pitfall: '偶数次幂才乘 $\\frac{\\pi}{2}$，奇数次幂最后乘 $1$！'
    },
    {
      id: 'def-09', category: 'definite', subType: '点火公式（[0,π] 对称翻倍）', difficulty: '基础',
      prompt: '计算定积分：$$\\int_{0}^{\\pi} \\sin^2 x \\, dx$$',
      options: ['$\\frac{\\pi}{2}$', '$\\frac{\\pi}{4}$', '$\\pi$', '$1$'],
      correctIndex: 0, answerLatex: '\\frac{\\pi}{2}',
      hint: '$\\sin^2 x$ 关于 $x=\\frac{\\pi}{2}$ 对称，等于 $2\\int_0^{\\pi/2}\\sin^2 x\\,dx$。',
      steps: [
        '【第一步 · 利用对称性化为 $[0, \\frac{\\pi}{2}]$】因为 $\\sin(\\pi - x) = \\sin x$，故 $\\sin^2 x$ 关于 $x = \\frac{\\pi}{2}$ 对称：$$\\int_0^\\pi \\sin^2 x\\,dx = 2\\int_0^{\\pi/2}\\sin^2 x\\,dx$$',
        '【第二步 · 套点火公式（$n=2$ 为偶数）】$\\int_0^{\\pi/2}\\sin^2 x\\,dx = \\frac{1}{2}\\cdot\\frac{\\pi}{2} = \\frac{\\pi}{4}$。',
        '【第三步 · 乘回系数 $2$】原积分 $= 2\\times\\frac{\\pi}{4} = \\frac{\\pi}{2}$。'
      ],
      pitfall: '注意积分上限是 $\\pi$ 还是 $\\frac{\\pi}{2}$！'
    },
    {
      id: 'def-10', category: 'definite', subType: '几何意义（半圆面积）', difficulty: '基础',
      prompt: '利用几何意义计算定积分：$$\\int_{-2}^{2} \\sqrt{4 - x^2} \\, dx$$',
      options: ['$2\\pi$', '$4\\pi$', '$\\pi$', '$4$'],
      correctIndex: 0, answerLatex: '2\\pi',
      hint: '$y = \\sqrt{4-x^2}$ 是半径 $R=2$ 的上半圆！',
      steps: [
        '【第一步 · 识别曲线方程】令 $y = \\sqrt{4 - x^2} \\ge 0$，平方得 $x^2 + y^2 = 2^2$，即圆心在原点、半径 $R = 2$ 的上半圆。',
        '【第二步 · 对照积分区间】区间 $[-2, 2]$ 覆盖完整上半圆，定积分值即半圆面积。',
        '【第三步 · 算面积】$S = \\frac{1}{2}\\pi R^2 = \\frac{1}{2}\\pi\\times 2^2 = 2\\pi$。'
      ],
      pitfall: '看到 $\\int_{-a}^a \\sqrt{a^2-x^2}dx$ 直接写 $\\frac{1}{2}\\pi a^2$，不要傻傻三角换元！'
    },
    {
      id: 'def-11', category: 'definite', subType: '对称区间 + 半圆面积综合', difficulty: '基础',
      prompt: '计算定积分：$$\\int_{-1}^{1} \\left(x\\sin^2 x + \\sqrt{1 - x^2}\\right) dx$$',
      options: ['$\\frac{\\pi}{2}$', '$\\pi$', '$0$', '$1 + \\frac{\\pi}{2}$'],
      correctIndex: 0, answerLatex: '\\frac{\\pi}{2}',
      hint: '$x\\sin^2 x$ 是奇函数积分为 $0$；$\\sqrt{1-x^2}$ 是半径为 $1$ 的上半圆面积。',
      steps: [
        '【第一步 · 拆项判断奇偶性】积分区间 $[-1, 1]$ 对称：第一项 $x\\sin^2 x$ 满足 $(-x)\\sin^2(-x) = -x\\sin^2 x$ 是奇函数，积分为 $0$。',
        '【第二步 · 用几何意义算剩余项】第二项 $\\int_{-1}^1 \\sqrt{1-x^2}\\,dx$ 表示半径 $R = 1$ 的上半圆面积。',
        '【第三步 · 合并结果】$0 + \\frac{1}{2}\\pi\\cdot 1^2 = \\frac{\\pi}{2}$。'
      ],
      pitfall: '考场送分组合拳：奇偶性 + 圆的几何意义。'
    },
    {
      id: 'def-12', category: 'definite', subType: '变上下限积分求导', difficulty: '提高',
      prompt: '设 $F(x) = \\int_{x}^{2x} e^{-t^2}\\,dt$，求 $F\'(x)$：',
      options: ['$2e^{-4x^2} - e^{-x^2}$', '$e^{-4x^2} - e^{-x^2}$', '$2e^{-4x^2} + e^{-x^2}$', '$-2e^{-4x^2} + e^{-x^2}$'],
      correctIndex: 0, answerLatex: '2e^{-4x^2} - e^{-x^2}',
      hint: '套用公式：$f(\\varphi(x))\\varphi\'(x) - f(\\psi(x))\\psi\'(x)$。',
      steps: [
        '【第一步 · 写出变上下限求导公式】对 $F(x) = \\int_{\\psi(x)}^{\\varphi(x)} f(t)\\,dt$，有 $F\'(x) = f(\\varphi(x))\\varphi\'(x) - f(\\psi(x))\\psi\'(x)$。',
        '【第二步 · 分别算上限与下限两项】上限项：$e^{-(2x)^2}\\cdot(2x)\' = 2e^{-4x^2}$；下限项：$e^{-x^2}\\cdot(x)\' = e^{-x^2}$。',
        '【第三步 · 相减得结果】$F\'(x) = 2e^{-4x^2} - e^{-x^2}$。'
      ],
      pitfall: '上限代入乘上限导数，减去下限代入乘下限导数。'
    },
    {
      id: 'def-13', category: 'definite', subType: '绝对值函数分段积分', difficulty: '基础',
      prompt: '计算定积分：$$\\int_{0}^{2} |x - 1| \\, dx$$',
      options: ['$1$', '$0$', '$2$', '$\\frac{1}{2}$'],
      correctIndex: 0, answerLatex: '1',
      hint: '以 $x=1$ 为界拆成 $[0,1]$ 和 $[1,2]$（或看成两个直角边为 $1$ 的三角形面积之和）。',
      steps: [
        '【第一步 · 找绝对值零点分段】令 $x - 1 = 0$ 得 $x = 1$：在 $[0, 1]$ 上 $|x-1| = 1-x$；在 $[1, 2]$ 上 $|x-1| = x-1$。',
        '【第二步 · 分段列定积分】$$\\int_0^1 (1-x)\\,dx + \\int_1^2 (x-1)\\,dx$$',
        '【第三步 · 分别计算相加】$= \\left[x - \\frac{1}{2}x^2\\right]_0^1 + \\left[\\frac{1}{2}x^2 - x\\right]_1^2 = \\frac{1}{2} + \\frac{1}{2} = 1$。'
      ],
      pitfall: '绝对值积分必先找零点分段去绝对值。'
    },
    {
      id: 'def-14', category: 'definite', subType: '定积分分部积分', difficulty: '基础',
      prompt: '计算定积分：$$\\int_{1}^{e} \\ln x \\, dx$$',
      options: ['$1$', '$e - 1$', '$e$', '$0$'],
      correctIndex: 0, answerLatex: '1',
      hint: '原函数为 $x\\ln x - x$，代入 $1$ 和 $e$。',
      steps: [
        '【第一步 · 找原函数（分部积分）】由常用结论 $\\int \\ln x\\,dx = x\\ln x - x + C$。',
        '【第二步 · 代入上下限】$$\\left[x\\ln x - x\\right]_1^e = (e\\ln e - e) - (1\\cdot\\ln 1 - 1)$$',
        '【第三步 · 化简求值】因为 $\\ln e = 1, \\; \\ln 1 = 0$，得 $(e - e) - (0 - 1) = 1$。'
      ],
      pitfall: '下限代入 $x=1$ 时是 $0 - 1 = -1$，减去 $-1$ 得 $+1$。'
    },
    {
      id: 'def-15', category: 'definite', subType: '无界函数反常积分（瑕积分）', difficulty: '提高',
      prompt: '计算瑕积分：$$\\int_{0}^{1} \\frac{1}{\\sqrt{x}} \\, dx$$',
      options: ['$2$', '$1$', '$\\frac{1}{2}$', '发散'],
      correctIndex: 0, answerLatex: '2',
      hint: '瑕点在 $x=0$，由于 $p=\\frac{1}{2} < 1$ 收敛，原函数为 $2\\sqrt{x}$。',
      steps: [
        '【第一步 · 识别瑕点并化为极限】被积函数在 $x=0$ 处无界，故为瑕积分：$$\\int_0^1 x^{-1/2}\\,dx = \\lim_{\\varepsilon\\to 0^+}\\int_\\varepsilon^1 x^{-1/2}\\,dx$$',
        '【第二步 · 求原函数代上下限】原函数为 $2x^{1/2} = 2\\sqrt{x}$，代入得 $\\lim_{\\varepsilon\\to 0^+}(2\\sqrt{1} - 2\\sqrt{\\varepsilon})$。',
        '【第三步 · 取极限】当 $\\varepsilon\\to 0^+$ 时 $\\sqrt{\\varepsilon}\\to 0$，故收敛且值为 $2$。'
      ],
      pitfall: '注意瑕积分 $p$-判别法：在 $0$ 点附近 $p<1$ 收敛；在 $+\\infty$ 处 $p>1$ 收敛，别记反！'
    },
    {
      id: 'def-16', category: 'definite', subType: '反常积分敛散性陷阱', difficulty: '提高',
      prompt: '下列反常积分中，<strong>收敛</strong>的是：',
      options: [
        '$\\int_{1}^{+\\infty} \\frac{1}{x^2} \\, dx$',
        '$\\int_{1}^{+\\infty} \\frac{1}{x} \\, dx$',
        '$\\int_{0}^{1} \\frac{1}{x} \\, dx$',
        '$\\int_{0}^{1} \\frac{1}{x^2} \\, dx$'
      ],
      correctIndex: 0, answerLatex: '\\int_{1}^{+\\infty} \\frac{1}{x^2} \\, dx',
      hint: '记住临界点 $p=1$ 在两端都发散；无穷远要 $p>1$，原点附近要 $p<1$。',
      steps: [
        '【第一步 · 写 $p$-积分敛散性法则】无穷限 $\\int_1^{+\\infty}\\frac{dx}{x^p}$ 当且仅当 $p > 1$ 收敛；瑕积分 $\\int_0^1\\frac{dx}{x^p}$ 当且仅当 $p < 1$ 收敛。',
        '【第二步 · 逐项比对 $p$ 值】A 中无穷限 $p=2>1$（收敛）；B、C 中 $p=1$（均发散）；D 中瑕积分 $p=2\\ge 1$（发散）。',
        '【第三步 · 锁定答案】只有 A 收敛（其值为 $[-\\frac{1}{x}]_1^{+\\infty} = 1$）。'
      ],
      pitfall: '$\\int_{-1}^1 \\frac{1}{x^2}dx$ 内部含瑕点 $x=0$，发散！绝不能盲目套牛顿-莱布尼茨算出 $-2$。'
    },
    {
      id: 'def-17', category: 'definite', subType: '无穷限反常积分（arctan）', difficulty: '基础',
      prompt: '计算无穷限反常积分：$$\\int_{0}^{+\\infty} \\frac{1}{1 + x^2} \\, dx$$',
      options: ['$\\frac{\\pi}{2}$', '$\\pi$', '$\\frac{\\pi}{4}$', '发散'],
      correctIndex: 0, answerLatex: '\\frac{\\pi}{2}',
      hint: '$[\\arctan x]_0^{+\\infty} = \\frac{\\pi}{2} - 0$。',
      steps: [
        '【第一步 · 按定义写为极限】$\\int_0^{+\\infty}\\frac{1}{1+x^2}\\,dx = \\lim_{b\\to+\\infty}\\int_0^b \\frac{1}{1+x^2}\\,dx$。',
        '【第二步 · 求原函数代上下限】原函数为 $\\arctan x$，代入得 $\\lim_{b\\to+\\infty}(\\arctan b - \\arctan 0)$。',
        '【第三步 · 取极限】因 $\\lim_{b\\to+\\infty}\\arctan b = \\frac{\\pi}{2}, \\; \\arctan 0 = 0$，得结果 $\\frac{\\pi}{2}$。'
      ],
      pitfall: '若积分限是 $(-\\infty, +\\infty)$，结果为 $\\pi$。'
    },
    {
      id: 'def-18', category: 'definite', subType: '经典结论 ∫₀^π x f(sin x) dx', difficulty: '提高',
      prompt: '计算定积分：$$\\int_{0}^{\\pi} x \\sin x \\, dx$$',
      options: ['$\\pi$', '$2\\pi$', '$2$', '$0$'],
      correctIndex: 0, answerLatex: '\\pi',
      hint: '用公式 $\\int_0^\\pi x f(\\sin x)dx = \\frac{\\pi}{2}\\int_0^\\pi f(\\sin x)dx$（或分部积分）。',
      steps: [
        '【第一步 · 套消 $x$ 公式（或分部积分）】由区间再现推论 $\\int_0^\\pi x f(\\sin x)\\,dx = \\frac{\\pi}{2}\\int_0^\\pi f(\\sin x)\\,dx$，直接把 $x$ 提到外面化为 $\\frac{\\pi}{2}$：$$\\int_0^\\pi x\\sin x\\,dx = \\frac{\\pi}{2}\\int_0^\\pi \\sin x\\,dx$$',
        '【第二步 · 计算 $\\int_0^\\pi \\sin x\\,dx$】$[-\\cos x]_0^\\pi = (-(-1)) - (-1) = 2$。',
        '【第三步 · 相乘】原积分 $= \\frac{\\pi}{2}\\times 2 = \\pi$。'
      ],
      pitfall: '记住消 $x$ 公式 $\\int_0^\\pi x f(\\sin x)dx = \\frac{\\pi}{2}\\int_0^\\pi f(\\sin x)dx$，考研极高频！'
    },
    {
      id: 'def-19', category: 'definite', subType: '定积分比较大小', difficulty: '基础',
      prompt: '比较大小：$I_1 = \\int_0^1 x^2\\,dx$ 与 $I_2 = \\int_0^1 x^3\\,dx$，则：',
      options: ['$I_1 > I_2$', '$I_1 < I_2$', '$I_1 = I_2$', '无法比较'],
      correctIndex: 0, answerLatex: 'I_1 > I_2',
      hint: '在 $(0, 1)$ 上 $x^2 > x^3$（底数小于 $1$ 时，指数越大值越小）。',
      steps: [
        '【第一步 · 比较同一区间内被积函数大小】对任意 $x \\in (0, 1)$，有 $x^2 - x^3 = x^2(1 - x) > 0$，即 $x^2 > x^3$。',
        '【第二步 · 应用定积分保号性】在 $[0, 1]$ 上积分得 $\\int_0^1 x^2\\,dx > \\int_0^1 x^3\\,dx$，即 $I_1 > I_2$。',
        '【第三步 · 数值验算】$I_1 = \\frac{1}{3}, \\; I_2 = \\frac{1}{4}$，确有 $I_1 > I_2$。'
      ],
      pitfall: '若区间改为 $[1, 2]$，则反过来 $x^2 < x^3$。'
    },
    {
      id: 'def-20', category: 'definite', subType: '旋转体体积（绕 x 轴）', difficulty: '基础',
      prompt: '曲线 $y = \\sin x$（$0\\le x\\le \\pi$）与 $x$ 轴围成图形绕 $x$ 轴旋转一周所得体积为：',
      options: ['$\\frac{\\pi^2}{2}$', '$\\pi^2$', '$2\\pi$', '$\\frac{\\pi^2}{4}$'],
      correctIndex: 0, answerLatex: '\\frac{\\pi^2}{2}',
      hint: '$V = \\pi\\int_0^\\pi \\sin^2 x\\,dx$，结合前面算过的 $\\int_0^\\pi \\sin^2 x\\,dx = \\frac{\\pi}{2}$！',
      steps: [
        '【第一步 · 列绕 $x$ 轴旋转体体积公式】$V = \\pi\\int_0^\\pi y^2\\,dx = \\pi\\int_0^\\pi \\sin^2 x\\,dx$。',
        '【第二步 · 计算 $\\int_0^\\pi \\sin^2 x\\,dx$】用降幂公式 $\\sin^2 x = \\frac{1-\\cos 2x}{2}$ 得 $\\left[\\frac{x}{2}-\\frac{\\sin 2x}{4}\\right]_0^\\pi = \\frac{\\pi}{2}$。',
        '【第三步 · 乘回外层 $\\pi$】$V = \\pi \\cdot \\frac{\\pi}{2} = \\frac{\\pi^2}{2}$。'
      ],
      pitfall: '体积公式外面本身就有一个 $\\pi$，积分再出一个 $\\pi$，所以是 $\\pi^2$！'
    },
    {
      id: 'def-21', category: 'definite', subType: '平面图形面积（对 y 积分）', difficulty: '基础',
      prompt: '抛物线 $y^2 = x$ 与直线 $x = 1$ 所围成平面图形的面积为：',
      options: ['$\\frac{4}{3}$', '$\\frac{2}{3}$', '$\\frac{1}{3}$', '$2$'],
      correctIndex: 0, answerLatex: '\\frac{4}{3}',
      hint: '关于 $x$ 轴对称，面积 $= 2\\int_0^1 \\sqrt{x}\\,dx$（或 $\\int_{-1}^1 (1-y^2)dy$）。',
      steps: [
        '【第一步 · 求交点与对称性】令 $x=1$ 得 $y = \\pm 1$，图形关于 $x$ 轴上下对称，上半支为 $y = \\sqrt{x}$。',
        '【第二步 · 列面积积分】$S = 2\\int_0^1 \\sqrt{x}\\,dx = 2\\int_0^1 x^{1/2}\\,dx$（也可对 $y$ 积分 $\\int_{-1}^1 (1-y^2)\\,dy$）。',
        '【第三步 · 计算定积分】$= 2\\left[\\frac{2}{3}x^{3/2}\\right]_0^1 = \\frac{4}{3}$。'
      ],
      pitfall: '别忘了上下对称要乘 $2$！'
    },
    {
      id: 'def-22', category: 'definite', subType: '极坐标面积（心形线）', difficulty: '提高',
      prompt: '求心形线 $r = 1 + \\cos\\theta$ 所围成的平面图形总面积：',
      options: ['$\\frac{3\\pi}{2}$', '$3\\pi$', '$\\pi$', '$2\\pi$'],
      correctIndex: 0, answerLatex: '\\frac{3\\pi}{2}',
      hint: '极坐标面积公式 $S = \\frac{1}{2}\\int_0^{2\\pi} r^2\\,d\\theta$。',
      steps: [
        '【第一步 · 列极坐标面积公式】心形线完整转一周对应 $\\theta \\in [0, 2\\pi]$：$$S = \\frac{1}{2}\\int_0^{2\\pi} r^2\\,d\\theta = \\frac{1}{2}\\int_0^{2\\pi} (1 + \\cos\\theta)^2\\,d\\theta$$',
        '【第二步 · 展开被积函数逐项积分】展开为 $1 + 2\\cos\\theta + \\cos^2\\theta$：在 $[0, 2\\pi]$ 上 $\\int 1 = 2\\pi$，$\\int 2\\cos\\theta = 0$，$\\int \\cos^2\\theta = \\pi$。',
        '【第三步 · 乘系数 $\\frac{1}{2}$】$S = \\frac{1}{2}(2\\pi + 0 + \\pi) = \\frac{3\\pi}{2}$。'
      ],
      pitfall: '极坐标面积公式前面有系数 $\\frac{1}{2}$，切勿遗漏。'
    },
    {
      id: 'def-23', category: 'definite', subType: '定积分换元（cos x 凑微分）', difficulty: '基础',
      prompt: '计算定积分：$$\\int_{0}^{\\frac{\\pi}{2}} \\sin^2 x \\cos x \\, dx$$',
      options: ['$\\frac{1}{3}$', '$\\frac{1}{2}$', '$1$', '$\\frac{\\pi}{6}$'],
      correctIndex: 0, answerLatex: '\\frac{1}{3}',
      hint: '凑微分 $\\cos x\\,dx = d(\\sin x)$。',
      steps: [
        '【第一步 · 凑微分换元】注意到 $\\cos x\\,dx = d(\\sin x)$，令 $u = \\sin x$。',
        '【第二步 · 换元同步换上下限】$x=0 \\Rightarrow u=0$，$x=\\frac{\\pi}{2} \\Rightarrow u=1$，原积分化为 $\\int_0^1 u^2\\,du$。',
        '【第三步 · 求值】$= \\left[\\frac{1}{3}u^3\\right]_0^1 = \\frac{1}{3}$。'
      ],
      pitfall: '有奇次 $\\cos x$ 相乘时，直接凑微分比降幂快十倍！'
    },
    {
      id: 'def-24', category: 'definite', subType: '周期函数定积分', difficulty: '基础',
      prompt: '计算定积分：$$\\int_{0}^{2\\pi} |\\sin x| \\, dx$$',
      options: ['$4$', '$0$', '$2$', '$2\\pi$'],
      correctIndex: 0, answerLatex: '4',
      hint: '$|\\sin x|$ 周期为 $\\pi$，每个拱的面积都是 $\\int_0^\\pi \\sin x\\,dx = 2$。',
      steps: [
        '【第一步 · 按正负拆分区间】在 $[0, \\pi]$ 上 $\\sin x \\ge 0$；在 $[\\pi, 2\\pi]$ 上 $\\sin x \\le 0$，去掉绝对值后两段面积完全相等。',
        '【第二步 · 化为单个半波的 $2$ 倍】$$\\int_0^{2\\pi} |\\sin x|\\,dx = 2\\int_0^\\pi \\sin x\\,dx$$',
        '【第三步 · 算定积分】$= 2\\left[-\\cos x\\right]_0^\\pi = 2(1 - (-1)) = 4$。'
      ],
      pitfall: '记住 $\\sin x$ 单个半波拱面积永远是 $2$，加上绝对值不会正负抵消。'
    },

    // ==================== 第7章 微分方程（+20题） ====================
    {
      id: 'ode-11', category: 'ode', subType: '可分离变量求特解', difficulty: '基础',
      prompt: '求微分方程 $\\frac{dy}{dx} = y^2$ 满足初始条件 $y(0) = 1$ 的特解：',
      options: ['$y = \\frac{1}{1 - x}$', '$y = \\frac{1}{1 + x}$', '$y = e^x$', '$y = \\frac{1}{x - 1}$'],
      correctIndex: 0, answerLatex: 'y = \\frac{1}{1 - x}',
      hint: '分离变量 $y^{-2}dy = dx$，积分得 $-\\frac{1}{y} = x + C$，再代入 $x=0, y=1$。',
      steps: [
        '【第一步 · 分离变量】当 $y \\neq 0$ 时写成 $y^{-2}\\,dy = dx$。',
        '【第二步 · 两边积分求通解】$-\\frac{1}{y} = x + C$。',
        '【第三步 · 代初值 $y(0)=1$ 定常数】$-1 = 0 + C \\implies C = -1$，故 $-\\frac{1}{y} = x - 1 \\implies y = \\frac{1}{1 - x}$。'
      ],
      pitfall: '注意 $y^{-2}$ 积分是 $-y^{-1}$ 带有负号。'
    },
    {
      id: 'ode-12', category: 'ode', subType: '可分离变量（正切型）', difficulty: '基础',
      prompt: '求微分方程 $y\' = 1 + y^2$ 的通解：',
      options: ['$y = \\tan(x + C)$', '$y = \\arctan x + C$', '$y = C\\tan x$', '$y = \\tan x + C$'],
      correctIndex: 0, answerLatex: 'y = \\tan(x + C)',
      hint: '分离变量 $\\frac{dy}{1+y^2} = dx$，两边积分得 $\\arctan y = x + C$。',
      steps: [
        '【第一步 · 分离变量】将 $1+y^2$ 除到左边得 $\\frac{dy}{1+y^2} = dx$。',
        '【第二步 · 两边同时积分】$\\arctan y = x + C$。',
        '【第三步 · 两边取正切解出 $y$】$y = \\tan(x + C)$。'
      ],
      pitfall: '常数 $C$ 在 $\\tan$ 括号里面，不能写成 $\\tan x + C$！'
    },
    {
      id: 'ode-13', category: 'ode', subType: '一阶线性微分方程', difficulty: '基础',
      prompt: '求微分方程 $y\' + y = e^{-x}$ 的通解：',
      options: ['$y = (x + C)e^{-x}$', '$y = e^{-x} + C$', '$y = x e^{-x} + C$', '$y = (x + C)e^x$'],
      correctIndex: 0, answerLatex: 'y = (x + C)e^{-x}',
      hint: '两边同乘积分因子 $e^x$，左边刚好凑成 $(e^x y)\'$！',
      steps: [
        '【第一步 · 求积分因子】方程 $y\' + y = e^{-x}$ 中 $P(x)=1$，积分因子为 $e^{\\int 1\\,dx} = e^x$。',
        '【第二步 · 两边同乘 $e^x$ 凑导数】$e^x y\' + e^x y = 1$，左边恰为 $(e^x y)\'$，即 $(e^x y)\' = 1$。',
        '【第三步 · 积分并解出 $y$】两边积分得 $e^x y = x + C$，乘 $e^{-x}$ 得 $y = (x + C)e^{-x}$。'
      ],
      pitfall: '一阶线性常系数方程 $y\'+ay=f(x)$ 两边同乘 $e^{ax}$ 凑导数最不容易忘乘 $+C$！'
    },
    {
      id: 'ode-14', category: 'ode', subType: '一阶线性微分方程（含初值）', difficulty: '提高',
      prompt: '求微分方程 $y\' - 2y = 4$ 满足 $y(0) = 1$ 的特解：',
      options: ['$y = 3e^{2x} - 2$', '$y = e^{2x} - 2$', '$y = 3e^{-2x} - 2$', '$y = -2e^{2x} + 3$'],
      correctIndex: 0, answerLatex: 'y = 3e^{2x} - 2',
      hint: '齐次通解 $Ce^{2x}$ 加常数特解 $y^*=-2$，再代 $y(0)=1$ 求 $C$。',
      steps: [
        '【第一步 · 求齐次通解与常数特解】齐次方程 $y\' - 2y = 0$ 通解为 $Ce^{2x}$；设常数特解 $y^* = k$ 代入 $-2k = 4$ 得 $y^* = -2$，故通解为 $y = Ce^{2x} - 2$。',
        '【第二步 · 代入初值条件定 $C$】将 $x=0, y=1$ 代入得 $C e^0 - 2 = 1 \\implies C = 3$。',
        '【第三步 · 写出特解】$y = 3e^{2x} - 2$。'
      ],
      pitfall: '特解代回检查：$(3e^{2x}-2)\' - 2(3e^{2x}-2) = 6e^{2x} - 6e^{2x} + 4 = 4$，完全正确！'
    },
    {
      id: 'ode-15', category: 'ode', subType: '齐次微分方程识别', difficulty: '基础',
      prompt: '下列微分方程中，属于<strong>齐次微分方程</strong>（可化为 $y\'=\\varphi(y/x)$）的是：',
      options: [
        '$x y\' = y + \\sqrt{x^2 + y^2}$',
        '$y\' + y = x$',
        '$y\' = x^2 + y^2$',
        '$y\' = \\frac{y + 1}{x}$'
      ],
      correctIndex: 0, answerLatex: "x y' = y + \\sqrt{x^2 + y^2}",
      hint: '检验方法：把 $x, y$ 同时换成 $tx, ty$，看 $t$ 能否完全约掉！',
      steps: [
        '【第一步 · 明确一阶齐次方程定义】方程能整理成只含比值 $\\frac{y}{x}$ 的形式 $\\frac{dy}{dx} = \\varphi\\left(\\frac{y}{x}\\right)$。',
        '【第二步 · 检验选项 A】当 $x>0$ 时两边同除以 $x$ 得 $y\' = \\frac{y}{x} + \\sqrt{1 + \\left(\\frac{y}{x}\\right)^2}$，完全是 $\\frac{y}{x}$ 的函数。',
        '【第三步 · 排除其他项】其余三项均含无法化为 $\\frac{y}{x}$ 的常数项或不同次幂项，故选 A。'
      ],
      pitfall: '注意区分一阶里的“齐次方程”与线性方程里的“齐次线性方程”，概念不同！'
    },
    {
      id: 'ode-16', category: 'ode', subType: '交换自变量化为一阶线性', difficulty: '提高',
      prompt: '求解微分方程 $\\frac{dy}{dx} = \\frac{1}{x + y}$ 时，最简便的转化方法是：',
      options: [
        '取倒数写成 $\\frac{dx}{dy} - x = y$（关于 $x(y)$ 的一阶线性方程）',
        '直接分离变量',
        '令 $u = y/x$',
        '按伯努利方程求解'
      ],
      correctIndex: 0, answerLatex: '\\frac{dx}{dy} - x = y',
      hint: '对 $y$ 非线性，但把 $x$ 看成 $y$ 的函数却是一阶线性的！',
      steps: [
        '【第一步 · 观察难点】未知函数 $y$ 在分母里，对 $y$ 既不是可分离变量也不是线性方程。',
        '【第二步 · 交换自变量与因变量】两边同时取倒数，把 $x$ 当作 $y$ 的函数：$$\\frac{dx}{dy} = x + y$$',
        '【第三步 · 整理为标准一阶线性方程】移项得 $\\frac{dx}{dy} - x = y$，即可直接套一阶线性公式求出 $x(y)$。'
      ],
      pitfall: '考研必考技巧：方程对 $y$ 不线性时，立刻倒过来看看对 $x$ 是不是线性！'
    },
    {
      id: 'ode-17', category: 'ode', subType: '可降阶高阶方程（缺 x 型）', difficulty: '提高',
      prompt: '求解不显含自变量 $x$ 的方程 $y\'\' = 2y y\'$ 时，标准降阶代换是：',
      options: [
        '令 $y\' = p$，则 $y\'\' = p\\frac{dp}{dy}$',
        '令 $y\' = p$，则 $y\'\' = \\frac{dp}{dx}$',
        '令 $y = ux$',
        '令 $z = y^{-1}$'
      ],
      correctIndex: 0, answerLatex: "y'=p,\\; y''=p\\frac{dp}{dy}",
      hint: '缺 $x$ 型要把 $p=y\'$ 看成 $y$ 的复合函数，由链式法则 $y\'\' = \\frac{dp}{dy}\\frac{dy}{dx} = p\\frac{dp}{dy}$。',
      steps: [
        '【第一步 · 识别“缺 $x$”型方程】方程 $y\'\' = 2yy\'$ 中不显含自变量 $x$。',
        '【第二步 · 令 $y\'=p$ 并用链式法则表示 $y\'\'$】把 $p$ 看作 $y$ 的函数：$$y\'\' = \\frac{dp}{dx} = \\frac{dp}{dy}\\cdot\\frac{dy}{dx} = p\\frac{dp}{dy}$$',
        '【第三步 · 代入降阶】原方程变为 $p\\frac{dp}{dy} = 2yp$，从而降为一阶可分离变量方程。'
      ],
      pitfall: '缺 $y$ 型用 $y\'\'=\\frac{dp}{dx}$；缺 $x$ 型用 $y\'\'=p\\frac{dp}{dy}$，千万别混淆！'
    },
    {
      id: 'ode-18', category: 'ode', subType: '可降阶高阶方程（直接积分）', difficulty: '基础',
      prompt: '求微分方程 $y\'\' = 6x$ 满足 $y(0) = 1, \\; y\'(0) = 2$ 的特解：',
      options: ['$y = x^3 + 2x + 1$', '$y = 3x^2 + 2x + 1$', '$y = x^3 + x + 2$', '$y = 6x^3 + 2x + 1$'],
      correctIndex: 0, answerLatex: 'y = x^3 + 2x + 1',
      hint: '连续积分两次，每积一次用一个初值确定常数。',
      steps: [
        '【第一步 · 第一次积分并定 $C_1$】对 $y\'\' = 6x$ 积分得 $y\' = 3x^2 + C_1$；代入 $y\'(0)=2$ 得 $C_1 = 2$，故 $y\' = 3x^2 + 2$。',
        '【第二步 · 第二次积分】对 $y\' = 3x^2 + 2$ 积分得 $y = x^3 + 2x + C_2$。',
        '【第三步 · 代初值定 $C_2$】代入 $y(0) = 1$ 得 $C_2 = 1$，故特解为 $y = x^3 + 2x + 1$。'
      ],
      pitfall: '二阶初值问题两个条件分别定 $C_1$ 和 $C_2$。'
    },
    {
      id: 'ode-19', category: 'ode', subType: '二阶常系数齐次（纯虚根）', difficulty: '基础',
      prompt: '求简谐振动方程 $y\'\' + 9y = 0$ 的通解：',
      options: [
        '$y = C_1\\cos 3x + C_2\\sin 3x$',
        '$y = C_1 e^{3x} + C_2 e^{-3x}$',
        '$y = C_1\\cos 9x + C_2\\sin 9x$',
        '$y = (C_1 + C_2 x)e^{3x}$'
      ],
      correctIndex: 0, answerLatex: 'y = C_1\\cos 3x + C_2\\sin 3x',
      hint: '特征方程 $r^2 + 9 = 0 \\implies r = \\pm 3i$（$\\alpha=0, \\beta=3$）。',
      steps: [
        '【第一步 · 写出特征方程】$r^2 + 9 = 0$。',
        '【第二步 · 求共轭纯虚根】$r^2 = -9 \\implies r = \\pm 3i$，即实部 $\\alpha = 0$、虚部 $\\beta = 3$。',
        '【第三步 · 套复根通解公式】$y = e^{0x}(C_1\\cos 3x + C_2\\sin 3x) = C_1\\cos 3x + C_2\\sin 3x$。'
      ],
      pitfall: '注意是 $\\sqrt{9}=3$，不是 $9$！'
    },
    {
      id: 'ode-20', category: 'ode', subType: '二阶常系数齐次（含初值）', difficulty: '基础',
      prompt: '求 $y\'\' - y = 0$ 满足 $y(0) = 2, \\; y\'(0) = 0$ 的特解：',
      options: ['$y = e^x + e^{-x}$', '$y = 2e^x$', '$y = 2\\cos x$', '$y = e^x - e^{-x}$'],
      correctIndex: 0, answerLatex: 'y = e^x + e^{-x}',
      hint: '通解为 $y = C_1 e^x + C_2 e^{-x}$，代入初值解二元一次方程组。',
      steps: [
        '【第一步 · 求齐次通解】特征方程 $r^2 - 1 = 0$ 有实根 $r = \\pm 1$，通解为 $y = C_1 e^x + C_2 e^{-x}$，其导数为 $y\' = C_1 e^x - C_2 e^{-x}$。',
        '【第二步 · 代入两个初值条件】由 $y(0)=2$ 得 $C_1 + C_2 = 2$；由 $y\'(0)=0$ 得 $C_1 - C_2 = 0$。',
        '【第三步 · 解方程组写特解】解得 $C_1 = 1, \\; C_2 = 1$，故特解为 $y = e^x + e^{-x}$。'
      ],
      pitfall: '记住特征方程 $r^2-1=0$ 是实根 $\\pm 1$（指数），$r^2+1=0$ 才是虚根 $\\pm i$（三角）。'
    },
    {
      id: 'ode-21', category: 'ode', subType: '二阶非齐次特解形式（二重根共振）', difficulty: '提高',
      prompt: '求微分方程 $y\'\' - 2y\' + y = e^x$ 的特解时，应设特解 $y^*$ 为：',
      options: ['$y^* = A x^2 e^x$', '$y^* = A x e^x$', '$y^* = A e^x$', '$y^* = (Ax + B)e^x$'],
      correctIndex: 0, answerLatex: 'y^* = A x^2 e^x',
      hint: '特征方程 $(r-1)^2=0$ 有二重根 $r=1$，右端 $\\lambda=1$ 恰为二重特征根，故 $k=2$！',
      steps: [
        '【第一步 · 求齐次特征根】特征方程 $r^2 - 2r + 1 = (r - 1)^2 = 0$，得二重特征根 $r_1 = r_2 = 1$。',
        '【第二步 · 确定共振重数 $k$】右端项 $e^x$ 中 $\\lambda = 1$，恰为特征方程的二重根，故 $k = 2$。',
        '【第三步 · 写出特解形式】右端多项式为 $0$ 次常数，故设 $y^* = x^2 \\cdot A e^x = A x^2 e^x$。'
      ],
      pitfall: '遇到重根共振，$x^k$ 必须乘到 $x^2$！'
    },
    {
      id: 'ode-22', category: 'ode', subType: '二阶非齐次特解形式（右端三角函数）', difficulty: '提高',
      prompt: '求微分方程 $y\'\' + y = \\sin x$ 的特解时，应设特解 $y^*$ 为：',
      options: [
        '$y^* = x(A\\cos x + B\\sin x)$',
        '$y^* = A\\cos x + B\\sin x$',
        '$y^* = A x\\sin x$',
        '$y^* = x^2(A\\cos x + B\\sin x)$'
      ],
      correctIndex: 0, answerLatex: 'y^* = x(A\\cos x + B\\sin x)',
      hint: '齐次特征根为 $r = \\pm i$，右端对应 $\\alpha\\pm\\beta i = \\pm i$ 恰是特征单根（$k=1$），且正余弦必须同时设！',
      steps: [
        '【第一步 · 求齐次特征根】特征方程 $r^2 + 1 = 0$ 的根为 $r = \\pm i$。',
        '【第二步 · 核对共振重数 $k$】右端 $\\sin x$ 对应 $\\alpha \\pm \\beta i = 0 \\pm 1\\cdot i = \\pm i$，恰是特征单根，故 $k = 1$。',
        '【第三步 · 正余弦同时设全】三角右端必须同时设 $A\\cos x + B\\sin x$ 并乘上 $x^1$，即 $y^* = x(A\\cos x + B\\sin x)$。'
      ],
      pitfall: '两大坑：① 别漏乘 $x$；② 绝不能只设 $Ax\\sin x$ 而漏掉 $\\cos x$！'
    },
    {
      id: 'ode-23', category: 'ode', subType: '二阶非齐次求具体特解（多项式右端）', difficulty: '基础',
      prompt: '求微分方程 $y\'\' - 2y\' + y = x$ 的一个特解 $y^*$：',
      options: ['$y^* = x + 2$', '$y^* = x - 2$', '$y^* = x$', '$y^* = 2x + 1$'],
      correctIndex: 0, answerLatex: 'y^* = x + 2',
      hint: '$\lambda=0$ 不是特征根，设 $y^* = ax + b$ 代入原方程比系数。',
      steps: [
        '【第一步 · 设特解形式】齐次特征根 $r_1=r_2=1$，右端多项式 $x$ 对应 $\\lambda=0$ 不是特征根（$k=0$），设一次多项式 $y^* = ax + b$。',
        '【第二步 · 求导并代入原方程】$(y^*)\' = a, \\; (y^*)\'\' = 0$，代入得 $0 - 2a + (ax + b) = x$，整理为 $ax + (b - 2a) = x$。',
        '【第三步 · 比较同类项系数】$a = 1$ 且 $b - 2a = 0 \\implies b = 2$，故 $y^* = x + 2$。'
      ],
      pitfall: '右端无 $e^{\\lambda x}$ 即相当于 $\\lambda=0$。'
    },
    {
      id: 'ode-24', category: 'ode', subType: '非齐次解的结构（考研必考！）', difficulty: '提高',
      prompt: '已知 $y_1, y_2, y_3$ 是某二阶线性非齐次微分方程的三个线性无关特解，则该方程的通解可表示为：',
      options: [
        '$y = C_1(y_1 - y_3) + C_2(y_2 - y_3) + y_3$',
        '$y = C_1 y_1 + C_2 y_2 + y_3$',
        '$y = C_1(y_1 + y_2) + C_2 y_3$',
        '$y = C_1 y_1 + C_2 y_2 + C_3 y_3$'
      ],
      correctIndex: 0, answerLatex: 'y = C_1(y_1 - y_3) + C_2(y_2 - y_3) + y_3',
      hint: '非齐次两解之差是对应齐次方程的解；通解 $=$ 齐次通解 $+$ 非齐次任一特解（特解系数之和必为 $1$）！',
      steps: [
        '【第一步 · 由两特解之差构造齐次解】非齐次方程任意两个特解之差必满足对应齐次方程，故 $y_1 - y_3$ 和 $y_2 - y_3$ 是对应齐次方程的两个线性无关解。',
        '【第二步 · 写出齐次通解】对应齐次通解为 $Y = C_1(y_1 - y_3) + C_2(y_2 - y_3)$。',
        '【第三步 · 加上一个非齐次特解】非齐次通解 $= Y + y_3 = C_1(y_1 - y_3) + C_2(y_2 - y_3) + y_3$。'
      ],
      pitfall: '快速检验口诀：非齐次通解里，若去掉含 $C_1,C_2$ 的项，剩下的线性组合系数和必须等于 $1$！'
    },
    {
      id: 'ode-25', category: 'ode', subType: '由通解反推微分方程（考研高频）', difficulty: '提高',
      prompt: '以 $y = C_1 e^{-x} + C_2 e^{2x}$ 为通解的二阶常系数齐次线性微分方程是：',
      options: [
        '$y\'\' - y\' - 2y = 0$',
        '$y\'\' + y\' - 2y = 0$',
        '$y\'\' - y\' + 2y = 0$',
        '$y\'\' + 3y\' + 2y = 0$'
      ],
      correctIndex: 0, answerLatex: "y'' - y' - 2y = 0",
      hint: '由特征根 $r_1=-1, r_2=2$ 反写特征方程 $(r+1)(r-2)=0$。',
      steps: [
        '【第一步 · 从通解读出特征根】由 $y = C_1 e^{-x} + C_2 e^{2x}$ 读出两个相异特征根 $r_1 = -1, \\; r_2 = 2$。',
        '【第二步 · 还原特征方程】$(r - (-1))(r - 2) = (r + 1)(r - 2) = r^2 - r - 2 = 0$。',
        '【第三步 · 写回微分方程】将 $r^2, r, 1$ 换回 $y\'\', y\', y$，得 $y\'\' - y\' - 2y = 0$。'
      ],
      pitfall: '注意 $(r - r_1)(r - r_2) = 0$ 中的减号，不要符号写反。'
    },
    {
      id: 'ode-26', category: 'ode', subType: '三阶常系数齐次特征根', difficulty: '提高',
      prompt: '求三阶常系数齐次方程 $y\'\'\' - y\' = 0$ 的通解：',
      options: [
        '$y = C_1 + C_2 e^x + C_3 e^{-x}$',
        '$y = C_1 e^x + C_2 e^{-x}$',
        '$y = (C_1 + C_2 x)e^x + C_3 e^{-x}$',
        '$y = C_1 + C_2\\cos x + C_3\\sin x$'
      ],
      correctIndex: 0, answerLatex: 'y = C_1 + C_2 e^x + C_3 e^{-x}',
      hint: '特征方程 $r^3 - r = r(r-1)(r+1) = 0$，三个相异实根 $0, 1, -1$。',
      steps: [
        '【第一步 · 写出三阶特征方程】$r^3 - r = 0$。',
        '【第二步 · 因式分解求全部 3 个根】$r(r - 1)(r + 1) = 0$，得相异实根 $r_1 = 0, \\; r_2 = 1, \\; r_3 = -1$。',
        '【第三步 · 写出通解】其中 $r_1 = 0$ 对应 $C_1 e^{0x} = C_1$，故通解为 $y = C_1 + C_2 e^x + C_3 e^{-x}$。'
      ],
      pitfall: '三阶方程通解必有 3 个独立任意常数，别漏掉 $r=0$ 对应的常数项 $C_1$！'
    },
    {
      id: 'ode-27', category: 'ode', subType: '非齐次叠加原理', difficulty: '提高',
      prompt: '已知 $y_1^* = x$ 是 $y\'\'+y = x$ 的特解，$y_2^* = e^x$ 是 $y\'\'+y = 2e^x$ 的特解，则 $y\'\'+y = 2x + 2e^x$ 的一个特解为：',
      options: ['$y^* = 2x + e^x$', '$y^* = x + 2e^x$', '$y^* = 2x + 2e^x$', '$y^* = x + e^x$'],
      correctIndex: 0, answerLatex: 'y^* = 2x + e^x',
      hint: '线性叠加原理：右端是 $2\\cdot(x) + 1\\cdot(2e^x)$，特解就是 $2y_1^* + y_2^*$！',
      steps: [
        '【第一步 · 拆解新方程右端项】将右端 $2x + 2e^x$ 写成 $2\\cdot(x) + 1\\cdot(2e^x)$。',
        '【第二步 · 应用线性叠加原理】已知右端为 $x$ 时特解为 $y_1^* = x$，右端为 $2e^x$ 时特解为 $y_2^* = e^x$，故组合特解为 $2y_1^* + 1\\cdot y_2^*$。',
        '【第三步 · 代入得结果】$y^* = 2x + e^x$。'
      ],
      pitfall: '注意 $2e^x$ 对应的特解本身就是 $y_2^* = e^x$，不要多乘一次 $2$！'
    },
    {
      id: 'ode-28', category: 'ode', subType: '二阶常系数齐次（带阻尼复根）', difficulty: '基础',
      prompt: '求阻尼振动方程 $y\'\' + 2y\' + 2y = 0$ 的通解：',
      options: [
        '$y = e^{-x}(C_1\\cos x + C_2\\sin x)$',
        '$y = e^{x}(C_1\\cos x + C_2\\sin x)$',
        '$y = (C_1 + C_2 x)e^{-x}$',
        '$y = e^{-x}(C_1\\cos 2x + C_2\\sin 2x)$'
      ],
      correctIndex: 0, answerLatex: 'y = e^{-x}(C_1\\cos x + C_2\\sin x)',
      hint: '特征方程 $(r+1)^2 + 1 = 0 \\implies r = -1 \\pm i$。',
      steps: [
        '【第一步 · 写出特征方程并配方】$r^2 + 2r + 2 = (r + 1)^2 + 1 = 0$。',
        '【第二步 · 求共轭复根】$r = -1 \\pm i$，即实部 $\\alpha = -1$、虚部 $\\beta = 1$。',
        '【第三步 · 套复根通解公式】$y = e^{-x}(C_1\\cos x + C_2\\sin x)$。'
      ],
      pitfall: '实部为负代表物理上的衰减阻尼振动。'
    },
    {
      id: 'ode-29', category: 'ode', subType: '欧拉方程代换（数学一重点）', difficulty: '提高',
      prompt: '求解欧拉方程 $x^2 y\'\' + x y\' + y = 0$（$x > 0$）时，标准变量代换是：',
      options: ['令 $x = e^t$（即 $t = \\ln x$）', '令 $u = y/x$', '令 $p = y\'$', '令 $z = y^{-1}$'],
      correctIndex: 0, answerLatex: 'x = e^t \\;(t = \\ln x)',
      hint: '令 $x = e^t$ 后，可将欧拉方程直接化为关于 $t$ 的常系数线性微分方程！',
      steps: [
        '【第一步 · 识别欧拉方程结构】各阶导数前的 $x$ 幂次恰与导数阶数相同（$x^2y\'\', xy\', y$），属于标准欧拉方程。',
        '【第二步 · 作指数代换】令 $x = e^t$（即 $t = \\ln x$），把变系数转化为常系数。',
        '【第三步 · 算子替换效果】利用 $xy\' = \\frac{dy}{dt}$、$x^2y\'\' = \\frac{d^2y}{dt^2} - \\frac{dy}{dt}$，原方程化为 $\\frac{d^2y}{dt^2} + y = 0$，即可直接求解。'
      ],
      pitfall: '记住 $x^2y\'\' = D(D-1)y$ 而不是 $D^2 y$！'
    },
    {
      id: 'ode-30', category: 'ode', subType: '微分方程几何应用（切线斜率）', difficulty: '基础',
      prompt: '一曲线过点 $(1, 2)$，且任一点 $(x, y)$ 处切线斜率等于横坐标的 $2$ 倍，则该曲线方程为：',
      options: ['$y = x^2 + 1$', '$y = 2x$', '$y = x^2 + 2$', '$y = 2x^2$'],
      correctIndex: 0, answerLatex: 'y = x^2 + 1',
      hint: '切线斜率即 $y\' = 2x$，积分得 $y = x^2 + C$ 再代入 $(1, 2)$。',
      steps: [
        '【第一步 · 根据几何意义列微分方程】切线斜率等于一阶导数 $y\'$，由题意得 $y\' = 2x$。',
        '【第二步 · 积分求通解】$y = \\int 2x\\,dx = x^2 + C$。',
        '【第三步 · 代入过定点 $(1, 2)$ 定常数】$2 = 1^2 + C \\implies C = 1$，故曲线方程为 $y = x^2 + 1$。'
      ],
      pitfall: '看清“横坐标的 2 倍”是 $2x$，若是“纵坐标的 2 倍”则是 $2y$（指数函数）。'
    },

    // ==================== 专项大题一：证明大题（+10题） ====================
    {
      id: 'prf-06', category: 'proof', isLong: true, subType: '罗尔定理 · 乘积型辅助函数', difficulty: '基础',
      prompt: '【证明题】设函数 $f(x)$ 在 $[0, 1]$ 上连续，在 $(0, 1)$ 内可导，且 $f(1) = 0$。证明：存在 $\\xi \\in (0, 1)$，使得 $$\\xi f\'(\\xi) + f(\\xi) = 0$$',
      answerLatex: '\\text{构造 } F(x) = x f(x)\\text{，验证 } F(0)=F(1)=0\\text{ 后用罗尔定理}',
      hint: '观察结论：$x f\'(x) + f(x)$ 正是乘积 $(x f(x))\'$ 的导数！',
      steps: [
        '【采分点1 · 构造辅助函数】令 $F(x) = x f(x)$。由题设知 $F(x)$ 在 $[0, 1]$ 上连续，在 $(0, 1)$ 内可导。',
        '【采分点2 · 验证端点相等】$F(0) = 0\\cdot f(0) = 0$，$F(1) = 1\\cdot f(1) = 0$，即 $F(0) = F(1)$。',
        '【采分点3 · 罗尔定理】由罗尔定理，存在 $\\xi \\in (0, 1)$ 使 $F\'(\\xi) = 0$，即 $\\xi f\'(\\xi) + f(\\xi) = 0$，证毕。'
      ],
      pitfall: '通用口诀：看到 $x f\'(x) + n f(x) = 0$，直接构造 $F(x) = x^n f(x)$！'
    },
    {
      id: 'prf-07', category: 'proof', isLong: true, subType: '拉格朗日中值定理 · 三角不等式', difficulty: '基础',
      prompt: '【证明题】证明对任意实数 $a, b$，恒成立不等式：$$|\\sin a - \\sin b| \\le |a - b|$$',
      answerLatex: '\\text{对 } f(x)=\\sin x \\text{ 应用拉格朗日中值定理并利用 } |\\cos\\xi|\\le 1',
      hint: '当 $a=b$ 显然成立；当 $a\\neq b$ 时在 $a, b$ 之间对 $\\sin x$ 应用拉格朗日中值定理。',
      steps: [
        '【采分点1 · 分类讨论】当 $a = b$ 时，两边均为 $0$，不等式成立。',
        '【采分点2 · 拉格朗日中值定理】不妨设 $a < b$，令 $f(x) = \\sin x$，在 $[a, b]$ 连续、$(a, b)$ 可导，存在 $\\xi \\in (a, b)$ 使：$$\\sin b - \\sin a = \\cos\\xi \\cdot (b - a)$$',
        '【采分点3 · 取绝对值放缩】两边取绝对值并利用 $|\\cos\\xi| \\le 1$：$$|\\sin a - \\sin b| = |\\cos\\xi|\\cdot|a - b| \\le |a - b|$$，证毕。'
      ],
      pitfall: '必须先讨论 $a=b$ 的平凡情形，因为中值定理要求闭区间端点 $a \\neq b$！'
    },
    {
      id: 'prf-08', category: 'proof', isLong: true, subType: '单调性证不等式（经典对数/指数）', difficulty: '基础',
      prompt: '【证明题】证明当 $x > 0$ 时，成立不等式：$$e^x > 1 + x + \\frac{1}{2}x^2$$',
      answerLatex: '\\text{设 } f(x) = e^x - 1 - x - \\frac{1}{2}x^2\\text{，两次求导证严格单增}',
      hint: '移项构造 $f(x) = e^x - 1 - x - \\frac{1}{2}x^2$，求导发现 $f\'(x)$ 和 $f\'\'(x)$ 在 $x>0$ 都大于 $0$！',
      steps: [
        '【采分点1 · 构造差函数】令 $f(x) = e^x - 1 - x - \\frac{1}{2}x^2$（$x \\ge 0$），则 $f(0) = 0$。',
        '【采分点2 · 逐次求导】$f\'(x) = e^x - 1 - x$，$f\'(0) = 0$；再求导得 $f\'\'(x) = e^x - 1$。',
        '【采分点3 · 推出单调递增】当 $x > 0$ 时，$f\'\'(x) = e^x - 1 > 0 \\implies f\'(x)$ 在 $[0, +\\infty)$ 严格单增，故 $f\'(x) > f\'(0) = 0$。',
        '从而 $f(x)$ 在 $[0, +\\infty)$ 严格单增，故当 $x > 0$ 时 $f(x) > f(0) = 0$，即 $e^x > 1 + x + \\frac{1}{2}x^2$，证毕。'
      ],
      pitfall: '也可以直接用带拉格朗日余项的麦克劳林公式 $e^x = 1+x+\\frac{1}{2}x^2+\\frac{e^\\xi}{6}x^3$ 一步证毕！'
    },
    {
      id: 'prf-09', category: 'proof', isLong: true, subType: '双中值定理（不要求同一点）', difficulty: '提高',
      prompt: '【证明题】设 $f(x)$ 在 $[0, 1]$ 上连续，在 $(0, 1)$ 内可导，证明：存在 $\\xi, \\eta \\in (0, 1)$，使得 $$f\'(\\xi) = 2\\eta [f(1) - f(0)]$$（更典型考法：证明存在 $\\xi, \\eta \\in (0, 1)$ 使 $\\frac{f\'(\\xi)}{2\\eta} = f(1) - f(0)$，等价于 $\\frac{f\'(\\xi)}{g\'(\\eta)}$ 型）。',
      answerLatex: '\\text{分别对 } f(x) \\text{ 和 } g(x)=x^2 \\text{ 在 } [0,1] \\text{ 用拉格朗日中值定理}',
      hint: '结论里有两个不同的中值点 $\\xi$ 和 $\\eta$，不需要柯西定理，分别用两次拉格朗日中值定理即可！',
      steps: [
        '【采分点1 · 对 $f$ 用拉格朗日】在 $[0, 1]$ 上对 $f(x)$ 应用拉格朗日中值定理，存在 $\\xi \\in (0, 1)$ 使得 $f(1) - f(0) = f\'(\\xi)$。',
        '【采分点2 · 对 $g(x)=x^2$ 用拉格朗日】对 $g(x)=x^2$ 在 $[0, 1]$ 上应用拉格朗日中值定理，存在 $\\eta \\in (0, 1)$ 使得 $1^2 - 0^2 = 2\\eta$（实际 $\\eta = \\frac{1}{2}$）。',
        '【采分点3 · 合并消元】因 $2\\eta = 1$，故 $f\'(\\xi) = 1\\cdot[f(1)-f(0)] = 2\\eta[f(1)-f(0)]$，证毕。'
      ],
      pitfall: '考研双中值口诀：“同一中值 $\\xi$ 用柯西或辅助函数，不同中值 $\\xi,\\eta$ 拆开分别用拉格朗日！”'
    },
    {
      id: 'prf-10', category: 'proof', isLong: true, subType: '二阶导数存在性 · 泰勒中值定理（考研经典）', difficulty: '提高',
      prompt: '【证明题】设 $f(x)$ 在 $[0, 1]$ 上二阶可导，且 $f(0) = f(1) = 0$，并在 $(0, 1)$ 内存在一点 $c$ 满足 $f(c) = 1$。证明：至少存在一点 $\\xi \\in (0, 1)$，使得 $|f\'\'(\\xi)| \\ge 8$。',
      answerLatex: '\\text{在 } c \\text{ 点泰勒展开到二阶，代入 } x=0 \\text{ 和 } x=1 \\text{ 放缩}',
      hint: '题目出现二阶导数 $f\'\'(\\xi)$ 和区间中点/极值，首选泰勒公式展开到二阶！在最大/给定点 $c$ 处先令 $f(x)$ 取得最大值 $M \\ge 1$（此时 $f\'(x_0)=0$！）再展开到 $0$ 和 $1$！',
      steps: [
        '【采分点1 · 最值点处导数为 0】$f(x)$ 在 $[0, 1]$ 连续，必取最大值 $M = f(x_0) \\ge f(c) = 1 > 0$。因 $f(0)=f(1)=0$，故 $x_0 \\in (0, 1)$，由费马引理知 $f\'(x_0) = 0$。',
        '【采分点2 · 在 $x_0$ 处泰勒展开】将 $f(x)$ 在 $x_0$ 处作带拉格朗日余项的二阶泰勒展开，分别代入 $x=0$ 和 $x=1$：$$0 = f(0) = M + 0 + \\frac{1}{2}f\'\'(\\xi_1)(0 - x_0)^2$$ $$0 = f(1) = M + 0 + \\frac{1}{2}f\'\'(\\xi_2)(1 - x_0)^2$$',
        '【采分点3 · 讨论区间半长】$x_0$ 与 $1 - x_0$ 之和为 $1$，故二者中必有一个 $\\le \\frac{1}{2}$。不妨设 $x_0 \\le \\frac{1}{2}$，则：$$|f\'\'(\\xi_1)| = \\frac{2M}{x_0^2} \\ge \\frac{2\\times 1}{(1/2)^2} = 8$$',
        '若 $1 - x_0 \\le \\frac{1}{2}$，同理得 $|f\'\'(\\xi_2)| \\ge 8$。综上必存在 $\\xi \\in (0, 1)$ 使 $|f\'\'(\\xi)| \\ge 8$，证毕。'
      ],
      pitfall: '考研压轴高频模板：凡是证 $|f\'\'(\\xi)| \\ge \\text{某数}$ 且给了一点函数值与端点值，必在最值点 $x_0$（$f\'(x_0)=0$）处泰勒展开到二阶！'
    },
    {
      id: 'prf-11', category: 'proof', isLong: true, subType: '定积分对称恒等式证明', difficulty: '基础',
      prompt: '【证明题】设 $f(x)$ 在 $[0, a]$（$a > 0$）上连续，证明：$$\\int_0^a f(x)\\,dx = \\int_0^a f(a - x)\\,dx$$',
      answerLatex: '\\text{令 } t = a - x \\text{ 进行定积分换元}',
      hint: '直接作换元 $t = a - x$，注意换元必须同时换上下限！',
      steps: [
        '【采分点1 · 变量代换】令 $t = a - x$，则 $x = a - t, \\; dx = -dt$。',
        '【采分点2 · 换上下限】当 $x = 0$ 时 $t = a$；当 $x = a$ 时 $t = 0$。',
        '【采分点3 · 交换上下限变号】$$\\int_0^a f(x)\\,dx = \\int_a^0 f(a-t)(-dt) = \\int_0^a f(a-t)\\,dt = \\int_0^a f(a-x)\\,dx$$，证毕。'
      ],
      pitfall: '定积分的值与积分变量字母无关，这就是大名鼎鼎的“区间再现公式”基础。'
    },
    {
      id: 'prf-12', category: 'proof', isLong: true, subType: '变上限积分与单调性证明不等式', difficulty: '提高',
      prompt: '【证明题】设 $f(x)$ 在 $[0, 1]$ 上连续且单调递增，证明：$$\\int_0^1 x f(x)\\,dx \\ge \\frac{1}{2}\\int_0^1 f(x)\\,dx$$',
      answerLatex: '\\text{构造 } F(t) = \\int_0^t x f(x)\\,dx - \\frac{t}{2}\\int_0^t f(x)\\,dx \\text{ 或用 } \\int_0^1 (x-\\frac{1}{2})(f(x)-f(\\frac{1}{2}))dx \\ge 0',
      hint: '超巧妙一步法：注意到 $\\int_0^1 (x - \\frac{1}{2})dx = 0$，把左边减右边写成 $\\int_0^1 (x - \\frac{1}{2})[f(x) - f(\\frac{1}{2})]\\,dx$！',
      steps: [
        '【采分点1 · 巧添零项】因 $\\int_0^1 (x - \\frac{1}{2})\\,dx = 0$，故：$$\\int_0^1 x f(x)\\,dx - \\frac{1}{2}\\int_0^1 f(x)\\,dx = \\int_0^1 \\left(x - \\frac{1}{2}\\right)f(x)\\,dx = \\int_0^1 \\left(x - \\frac{1}{2}\\right)\\left[f(x) - f\\left(\\frac{1}{2}\\right)\\right]dx$$',
        '【采分点2 · 利用单调性判号】因 $f(x)$ 单调递增：当 $x \\ge \\frac{1}{2}$ 时两因子均 $\\ge 0$；当 $x \\le \\frac{1}{2}$ 时两因子均 $\\le 0$。',
        '【采分点3 · 积分保号性】故被积函数在 $[0, 1]$ 上恒 $\\ge 0$，积分必 $\\ge 0$，原不等式得证！'
      ],
      pitfall: '这是切比雪夫积分不等式的特例，添常数项 $f(\\frac{1}{2})$ 凑同号乘积是考研神技！'
    },
    {
      id: 'prf-13', category: 'proof', isLong: true, subType: '连续函数介值定理 + 零点存在性', difficulty: '基础',
      prompt: '【证明题】设 $f(x)$ 在 $[0, 1]$ 上连续，且 $0 \\le f(x) \\le 1$。证明：必存在至少一点 $c \\in [0, 1]$，使得 $f(c) = c$（不动点定理）。',
      answerLatex: '\\text{构造 } g(x) = f(x) - x\\text{，检查 } g(0)\\ge 0, g(1)\\le 0\\text{ 用零点定理}',
      hint: '把 $f(x)=x$ 移项成 $g(x) = f(x) - x = 0$，算端点 $g(0)$ 和 $g(1)$ 的符号！',
      steps: [
        '【采分点1 · 构造辅助函数】令 $g(x) = f(x) - x$，则 $g(x)$ 在 $[0, 1]$ 上连续。',
        '【采分点2 · 端点符号讨论】由 $0 \\le f(x) \\le 1$ 知 $g(0) = f(0) \\ge 0$，$g(1) = f(1) - 1 \\le 0$。',
        '【采分点3 · 零点定理收尾】若 $g(0)=0$ 取 $c=0$，若 $g(1)=0$ 取 $c=1$；否则 $g(0)>0$ 且 $g(1)<0$，由零点定理存在 $c\\in(0,1)$ 使 $g(c)=0$，即 $f(c)=c$，证毕。'
      ],
      pitfall: '必须单列端点取等号（$g(0)=0$ 或 $g(1)=0$）的情形，不可直接写 $g(0)g(1)<0$！'
    },
    {
      id: 'prf-14', category: 'proof', isLong: true, subType: '两次罗尔定理（证二阶导为零）', difficulty: '提高',
      prompt: '【证明题】设 $f(x)$ 在 $[0, 2]$ 上二阶可导，且 $f(0) = 1, \\; f(1) = 2, \\; f(2) = 1$。证明：存在 $\\xi \\in (0, 2)$，使得 $f\'\'(\\xi) = -2$。',
      answerLatex: '\\text{构造二次多项式插值差 } F(x) = f(x) + x^2 - 2x - 1\\text{，用两次罗尔定理}',
      hint: '结论是 $f\'\'(\\xi) + 2 = 0$，把 $+2$ 积两次分得到 $+x^2$，凑一个过三点 $(0,1),(1,2),(2,1)$ 的抛物线 $P(x) = -x^2+2x+1$！',
      steps: [
        '【采分点1 · 构造辅助函数】令 $F(x) = f(x) - (-x^2 + 2x + 1) = f(x) + x^2 - 2x - 1$。',
        '【采分点2 · 验证三个零点】$F(0) = 1-1 = 0$，$F(1) = 2+1-2-1 = 0$，$F(2) = 1+4-4-1 = 0$。',
        '【采分点3 · 两次罗尔定理】分别在 $[0, 1]$ 和 $[1, 2]$ 上对 $F(x)$ 用罗尔定理，得 $c_1\\in(0,1), c_2\\in(1,2)$ 使 $F\'(c_1)=F\'(c_2)=0$。',
        '再在 $[c_1, c_2]$ 上对 $F\'(x)$ 用罗尔定理，存在 $\\xi\\in(c_1,c_2)\\subset(0,2)$ 使 $F\'\'(\\xi) = f\'\'(\\xi) + 2 = 0$，即 $f\'\'(\\xi) = -2$，证毕。'
      ],
      pitfall: '三点给定值证二阶导，核心就是构造过这三点的二次函数做差！'
    },
    {
      id: 'prf-15', category: 'proof', isLong: true, subType: '利用导数恒为零证明恒等式', difficulty: '基础',
      prompt: '【证明题】证明当 $x > 0$ 时，恒有等式：$$\\arctan x + \\arctan\\frac{1}{x} = \\frac{\\pi}{2}$$',
      answerLatex: '\\text{求导得 } f\'(x) \\equiv 0\\text{，再代入 } x=1 \\text{ 确定常数 } C = \\frac{\\pi}{2}',
      hint: '设 $f(x) = \\arctan x + \\arctan\\frac{1}{x}$，求导证明 $f\'(x) \\equiv 0$，再取特值 $x=1$！',
      steps: [
        '【采分点1 · 设函数求导】令 $f(x) = \\arctan x + \\arctan\\frac{1}{x}$（$x > 0$），求导得：$$f\'(x) = \\frac{1}{1+x^2} + \\frac{1}{1+1/x^2}\\cdot\\left(-\\frac{1}{x^2}\\right) = \\frac{1}{1+x^2} - \\frac{1}{x^2+1} \\equiv 0$$',
        '【采分点2 · 在连通区间为常数】因 $(0, +\\infty)$ 是区间且 $f\'(x)\\equiv 0$，故 $f(x) \\equiv C$。',
        '【采分点3 · 代特值定常数】取 $x = 1$ 得 $C = \\arctan 1 + \\arctan 1 = \\frac{\\pi}{4} + \\frac{\\pi}{4} = \\frac{\\pi}{2}$，证毕。'
      ],
      pitfall: '注意定义域必须是一个连通区间；当 $x<0$ 时该函数等于 $-\\frac{\\pi}{2}$，不能混在一起说常数相同！'
    },

    // ==================== 专项大题二：应用大题（+10题） ====================
    {
      id: 'app-07', category: 'application', isLong: true, subType: '定积分几何应用 · 绕非坐标轴旋转体积', difficulty: '提高',
      prompt: '【几何应用大题】求由抛物线 $y = x^2$ 与直线 $y = 1$ 所围成的平面图形，绕直线 <strong>$y = 1$</strong> 旋转一周所得旋转体的体积 $V$。',
      answerLatex: 'V = \\frac{16\\pi}{15}',
      hint: '图形关于 $y$ 轴对称（$x\\in[-1,1]$）；横坐标 $x$ 处的切片圆盘半径不再是 $y$，而是到旋转轴的距离 $R(x) = 1 - x^2$！',
      steps: [
        '【采分点1 · 确定区间与半径】联立 $x^2 = 1$ 得交点 $x = \\pm 1$。在 $x\\in[-1, 1]$ 上，截面圆盘半径为 $R(x) = 1 - x^2$。',
        '【采分点2 · 列体积积分】利用偶函数对称性：$$V = \\pi\\int_{-1}^{1} (1 - x^2)^2\\,dx = 2\\pi\\int_0^1 (1 - 2x^2 + x^4)\\,dx$$',
        '【采分点3 · 计算结果】$$V = 2\\pi\\left[x - \\frac{2}{3}x^3 + \\frac{1}{5}x^5\\right]_0^1 = 2\\pi\\left(1 - \\frac{2}{3} + \\frac{1}{5}\\right) = \\frac{16\\pi}{15}$$'
      ],
      pitfall: '绕直线 $y = c$ 旋转时，半径是 $|f(x) - c|$，千万别直接套 $\\pi\\int y^2 dx$！'
    },
    {
      id: 'app-08', category: 'application', isLong: true, subType: '定积分几何应用 · 平面曲线弧长', difficulty: '提高',
      prompt: '【几何应用大题】求曲线 $y = \\frac{2}{3}x^{3/2}$ 上从 $x = 0$ 到 $x = 3$ 一段的弧长 $s$。',
      answerLatex: 's = \\frac{14}{3}',
      hint: '套用直角坐标弧长公式 $s = \\int_a^b \\sqrt{1 + (y\')^2}\\,dx$，求导发现根号里刚好是 $1 + x$！',
      steps: [
        '【采分点1 · 求导】$y\' = x^{1/2} = \\sqrt{x}$，故 $1 + (y\')^2 = 1 + x$。',
        '【采分点2 · 代入弧长公式】$$s = \\int_0^3 \\sqrt{1 + x}\\,dx = \\left[\\frac{2}{3}(1 + x)^{3/2}\\right]_0^3$$',
        '【采分点3 · 核算上下限】$$s = \\frac{2}{3}(4^{3/2} - 1^{3/2}) = \\frac{2}{3}(8 - 1) = \\frac{14}{3}$$'
      ],
      pitfall: '弧长公式是 $\\sqrt{1 + (y\')^2}$，不要漏掉根号下的 $1$ 或平方！'
    },
    {
      id: 'app-09', category: 'application', isLong: true, subType: '物理应用 · 水坝侧压力', difficulty: '提高',
      prompt: '【物理应用大题】一垂直沉没在水中的矩形闸门，宽 $W = 4\\,\\text{m}$，高 $H = 3\\,\\text{m}$，其上边缘恰好与水面齐平。求水对闸门一侧产生的总水压力 $P$（水的密度 $\\rho = 1000\\,\\text{kg/m}^3$，重力加速度取 $g$）。',
      answerLatex: 'P = 18000g\\text{ N}',
      hint: '水深 $x$ 处的压强 $p = \\rho g x$，取宽为 $4$、厚为 $dx$ 的水平细条，压力元素 $dP = \\rho g x \\cdot 4\\,dx$。',
      steps: [
        '【采分点1 · 建坐标系】以水面为 $x=0$，竖直向下为 $x$ 轴正方向，则 $x \\in [0, 3]$。',
        '【采分点2 · 列压力微元】深度 $x$ 处压强 $\\rho g x$，窄条面积 $dA = 4\\,dx$，故 $dP = 4\\rho g x\\,dx$。',
        '【采分点3 · 积分求解】$$P = \\int_0^3 4\\rho g x\\,dx = 4\\rho g\\left[\\frac{1}{2}x^2\\right]_0^3 = 18\\rho g = 18000g\\,\\text{N}$$'
      ],
      pitfall: '若闸门上边缘在水面下 $h$ 米处，积分区间应变为 $[h, h+H]$。'
    },
    {
      id: 'app-10', category: 'application', isLong: true, subType: '物理应用 · 变力做功（弹簧与万有引力）', difficulty: '基础',
      prompt: '【物理应用大题】一根自然长度为 $20\\,\\text{cm}$ 的弹簧，受 $10\\,\\text{N}$ 拉力时伸长 $2\\,\\text{cm}$。在弹性限度内，求将弹簧从自然长度拉长到 $26\\,\\text{cm}$ 所需做的功 $W$（单位：焦耳 $\\text{J}$）。',
      answerLatex: 'W = 0.9\\text{ J}',
      hint: '先统一单位为米（$2\\,\\text{cm}=0.02\\,\\text{m}$，伸长量 $0.06\\,\\text{m}$），由胡克定律 $F=kx$ 求出劲度系数 $k$ 再积分。',
      steps: [
        '【采分点1 · 统一国际单位并求 $k$】$10 = k \\times 0.02 \\implies k = 500\\,\\text{N/m}$。',
        '【采分点2 · 确定伸长区间】拉长到 $26\\,\\text{cm}$ 对应伸长量 $x \\in [0, 0.06]\\,\\text{m}$。',
        '【采分点3 · 积分求功】$$W = \\int_0^{0.06} 500x\\,dx = \\left[250x^2\\right]_0^{0.06} = 250 \\times 0.0036 = 0.9\\,\\text{J}$$'
      ],
      pitfall: '物理题头号扣分点：忘记把厘米 $\\text{cm}$ 换算成米 $\\text{m}$！'
    },
    {
      id: 'app-11', category: 'application', isLong: true, subType: '生物医学建模 · 静脉输液血药浓度', difficulty: '提高',
      prompt: '【医学与生活建模】医院给患者持续静脉滴注某种抗生素，药物以恒定速率 $r$（mg/h）进入血液，同时人体代谢排出药物的速率与当前体内药量 $M(t)$ 成正比（比例常数 $k > 0$）。初始体内药量 $M(0) = 0$。<br/>(1) 建立药量 $M(t)$ 的微分方程并求解；<br/>(2) 求长时间输液后的稳态血药总量 $M_\\infty$。',
      answerLatex: 'M(t) = \\frac{r}{k}(1 - e^{-kt}), \\qquad M_\\infty = \\frac{r}{k}',
      hint: '变化率 $=$ 输入速率 $-$ 代谢速率：$\\frac{dM}{dt} = r - kM$。',
      steps: [
        '【采分点1 · 建微分方程】$\\frac{dM}{dt} + kM = r$（一阶常系数线性微分方程）。',
        '【采分点2 · 求解并代初值】通解为 $M(t) = \\frac{r}{k} + Ce^{-kt}$；由 $M(0)=0$ 得 $C = -\\frac{r}{k}$，故：$$M(t) = \\frac{r}{k}(1 - e^{-kt})$$',
        '【采分点3 · 稳态分析】当 $t\\to+\\infty$ 时 $M_\\infty = \\frac{r}{k}$，医生正是根据此式设定安全滴速 $r$，确保不超中毒阈值！'
      ],
      pitfall: '对比“空气阻力终端速度”“游戏回血/掉血平衡”“静脉输液”，本质全都是同一个一阶线性动力学模型 $y\'+ay=b$！'
    },
    {
      id: 'app-12', category: 'application', isLong: true, subType: '游戏开发数值设计 · 技能伤害收益递减曲线', difficulty: '基础',
      prompt: '【游戏数值策划建模】在 MOBA/RPG 游戏中，角色的护甲值 $A \\ge 0$ 对应的减伤率设计为 $R(A) = \\frac{A}{A + 100}$，若角色基础生命值为 $H_0 = 1000$，定义<strong>有效生命值（EHP）</strong>为 $E(A) = \\frac{H_0}{1 - R(A)}$。<br/>(1) 化简 $E(A)$ 并求导数 $E\'(A)$；<br/>(2) 结合导数解释：为什么“每多买 1 点护甲，减伤百分比看似涨得越来越慢（收益递减），但实际承伤能力却呈线性稳定增长”？',
      answerLatex: 'E(A) = 1000 + 10A, \\quad E\'(A) = 10\\text{（每点护甲恒定增加 }1\\%\\text{ 有效血量）}',
      hint: '先算 $1 - R(A) = \\frac{100}{A+100}$，代入 $E(A)$ 你会发现一个超优雅的结论！',
      steps: [
        '【采分点1 · 代数化简】$1 - R(A) = 1 - \\frac{A}{A+100} = \\frac{100}{A+100}$。',
        '【采分点2 · 计算有效生命值】$$E(A) = \\frac{1000}{100/(A+100)} = 10(A + 100) = 1000 + 10A$$',
        '【采分点3 · 导数对比解读】减伤率导数 $R\'(A) = \\frac{100}{(A+100)^2}$ 随 $A$ 增大而减小（面板百分比递减）；但有效血量导数 $E\'(A) \\equiv 10$（恒定常数），说明每加 $1$ 点护甲都实打实增加 $1\\%$ 基础血量的抗击打能力！'
      ],
      pitfall: '这就是《英雄联盟》《王者荣耀》护甲公式背后的真实微积分原理，做游戏数值策划必懂！'
    },
    {
      id: 'app-13', category: 'application', isLong: true, subType: '游戏/AI 算法建模 · 梯度下降与极小值', difficulty: '基础',
      prompt: '【AI 与机器学习基础应用】在人工智能线性回归中，用一条过原点的直线 $y = wx$ 去拟合三个样本点 $(1, 2), (2, 3), (3, 7)$，定义均方误差损失函数：$$L(w) = (w - 2)^2 + (2w - 3)^2 + (3w - 7)^2$$用高数求导方法，求出使误差 $L(w)$ 最小的最优权重 $w^*$。',
      answerLatex: 'w^* = \\frac{29}{14} \\approx 2.07',
      hint: '直接对二次函数 $L(w)$ 求导令 $L\'(w) = 0$，再用二阶导验证为最小值！',
      steps: [
        '【采分点1 · 求一阶导数】用链式法则逐项求导：$$L\'(w) = 2(w-2) + 4(2w-3) + 6(3w-7) = 28w - 58$$',
        '【采分点2 · 求唯一驻点】令 $L\'(w) = 0 \\implies 28w = 58 \\implies w^* = \\frac{29}{14}$。',
        '【采分点3 · 二阶导验极小】$L\'\'(w) = 28 > 0$，故 $w^* = \\frac{29}{14}$ 为全局唯一最小值点。'
      ],
      pitfall: '这就是 AI 机器学习里最小二乘法的微积分本质，对你未来考研 AI 方向极有帮助！'
    },
    {
      id: 'app-14', category: 'application', isLong: true, subType: '社会与生态建模 · Logistic 逻辑斯蒂增长', difficulty: '提高',
      prompt: '【经典微分方程建模】在容量上限为 $K = 1000$ 人的校园里，一条热门消息的传播速率与已知道人数 $y(t)$ 和还不知道人数 $(1000 - y)$ 的乘积成正比，满足 Logistic 方程：$$\\frac{dy}{dt} = 0.001 y(1000 - y)$$问：当已知道人数 $y$ 为多少时，消息的<strong>传播速度（即 $\\frac{dy}{dt}$）最快</strong>？并说明此时曲线的几何特征。',
      answerLatex: 'y = 500\\text{ 人（环境容量的一半），对应 S 型曲线的拐点}',
      hint: '把传播速度看作关于 $y$ 的函数 $v(y) = 0.001 y(1000-y)$，求导找最大值（或直接对 $\\frac{d^2y}{dt^2}=0$ 求拐点）！',
      steps: [
        '【采分点1 · 速度函数求极值】设传播速率 $v(y) = 0.001(1000y - y^2)$，对 $y$ 求导得：$$v\'(y) = 0.001(1000 - 2y) = 0 \\implies y = 500$$',
        '【采分点2 · 验证极大值】$v\'\'(y) = -0.002 < 0$，故 $y = 500$ 时传播速率达到最大值 $v_{\\max} = 250$ 人/单位时间。',
        '【采分点3 · 几何意义】此时 $\\frac{d^2y}{dt^2} = v\'(y)\\frac{dy}{dt} = 0$，即 $y = K/2 = 500$ 正是经典 S 型增长曲线（Sigmoid）的拐点（之前加速增长，之后减速趋近饱和）。'
      ],
      pitfall: 'Logistic 方程不仅用于传染病、生态种群、消息传播，其解正是深度学习里的 Sigmoid 激活函数！'
    },
    {
      id: 'app-15', category: 'application', isLong: true, subType: '生活工程最优化 · 最短铺管路径（折射定律）', difficulty: '提高',
      prompt: '【生活与工程最优化】一条宽为 $3\\,\\text{km}$ 的平直河流，A 厂在北岸，B 厂在南岸且沿河下游方向距 A 厂水平距离为 $8\\,\\text{km}$。现在要从 A 到 B 铺设光缆：水下铺设费用为 $5$ 万元/km，沿南岸陆地铺设费用为 $3$ 万元/km。问光缆应在南岸距 A 正对面下游多少公里处上岸，总费用最省？',
      answerLatex: 'x = \\frac{9}{4} = 2.25\\text{ km}',
      hint: '设上岸点距 A 正对面 $x\\,\\text{km}$（$0\\le x\\le 8$），水下长 $\\sqrt{x^2+9}$，陆地长 $8-x$，写出总费用 $C(x)$ 求导！',
      steps: [
        '【采分点1 · 建立费用函数】$$C(x) = 5\\sqrt{x^2 + 9} + 3(8 - x), \\qquad x \\in [0, 8]$$',
        '【采分点2 · 求导找驻点】$$C\'(x) = \\frac{5x}{\\sqrt{x^2 + 9}} - 3 = 0 \\implies 5x = 3\\sqrt{x^2 + 9}$$',
        '【采分点3 · 解方程并验证】两边平方得 $25x^2 = 9x^2 + 81 \\implies 16x^2 = 81 \\implies x = \\frac{9}{4} = 2.25 \\in (0, 8)$。',
        '验证端点：$C(0) = 39$ 万，$C(8) = 5\\sqrt{73} \\approx 42.7$ 万，$C(2.25) = 5\\times 3.75 + 3\\times 5.75 = 36$ 万，故 $x = 2.25\\,\\text{km}$ 费用最省！'
      ],
      pitfall: '注意闭区间最优化问题一定要检查解出的驻点是否在 $[0, 8]$ 内部（若水平距离小于 $2.25\\,\\text{km}$ 则直接斜穿河最省）。'
    },
    {
      id: 'app-16', category: 'application', isLong: true, subType: '经济应用 · 边际利润最大化', difficulty: '基础',
      prompt: '【经济数学应用】某校园文创社团定制纪念卫衣，售价定为每件 $p(x) = 160 - 0.5x$ 元（$x$ 为销量件数），制作总成本函数为 $C(x) = 1000 + 40x$ 元。求销量 $x$ 为多少件时总利润 $L(x)$ 最大？最大利润是多少？',
      answerLatex: 'x = 120\\text{ 件，最大利润 } 6200\\text{ 元}',
      hint: '总收入 $R(x) = x\\cdot p(x)$，总利润 $L(x) = R(x) - C(x)$，求导令边际利润 $L\'(x) = 0$（即边际收入 $=$ 边际成本）。',
      steps: [
        '【采分点1 · 建利润函数】$$L(x) = x(160 - 0.5x) - (1000 + 40x) = -0.5x^2 + 120x - 1000$$',
        '【采分点2 · 求导找最优销量】$L\'(x) = -x + 120 = 0 \\implies x = 120$。',
        '【采分点3 · 验证极大值并算利润】$L\'\'(x) = -1 < 0$，故 $x=120$ 时利润最大，最大利润为：$$L(120) = -0.5\\times 14400 + 14400 - 1000 = 6200\\text{ 元}$$'
      ],
      pitfall: '利润 $=$ 单价 $\\times$ 销量 $-$ 总成本，别漏乘销量 $x$！'
    }
  ];

  // 合并进入全局静态题库（去重）
  const exist = new Set(window.MathBank.STATIC_QUESTIONS.map(q => q.id));
  EXTRA_PART2.forEach(q => {
    if (!exist.has(q.id)) {
      window.MathBank.STATIC_QUESTIONS.push(q);
      exist.add(q.id);
    }
  });
})();
