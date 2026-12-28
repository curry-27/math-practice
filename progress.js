(function () {
  // 旧版本只有汇总值，作为共享起点。升级后每台设备只累加自己的部分。
  function parts(topic) {
    return topic.parts || { legacy: [topic.total || 0, topic.wrong || 0] };
  }

  function mergeTopic(a, b) {
    const counts = new Map(Object.entries(parts(a)));
    for (const [id, [total, wrong]] of Object.entries(parts(b))) {
      const old = counts.get(id) || [0, 0];
      counts.set(id, [Math.max(old[0], total), Math.max(old[1], wrong)]);
    }
    let total = 0, wrong = 0;
    for (const [n, w] of counts.values()) { total += n; wrong += w; }
    return { category: a.category, subType: a.subType, parts: Object.fromEntries(counts),
      total, wrong, lastAt: Math.max(a.lastAt || 0, b.lastAt || 0) };
  }

  function record(topic, device, ok, now) {
    const counts = parts(topic);
    const [total, wrong] = counts[device] || [0, 0];
    counts[device] = [total + 1, wrong + (ok ? 0 : 1)];
    return { ...topic, parts: counts, total: topic.total + 1,
      wrong: topic.wrong + (ok ? 0 : 1), lastAt: now };
  }

  function merge(local, remote) {
    const rs = remote.stats || {};
    if ((rs.streakAt || 0) > (local.stats.streakAt || 0)) {
      local.stats.streak = rs.streak || 0;
      local.stats.streakAt = rs.streakAt;
    }
    local.seenIds = [...new Set([...local.seenIds, ...(remote.seenIds || [])])];
    for (const [id, value] of Object.entries(remote.notes || {})) {
      const updated = remote.noteTimes?.[id] || 0;
      if (!Object.hasOwn(local.notes, id) || updated > (local.noteTimes[id] || 0)) {
        local.notes[id] = value;
        local.noteTimes[id] = updated;
      }
    }
    for (const [key, topic] of Object.entries(remote.weakMap || {})) {
      if (!topic?.category) continue;
      local.weakMap[key] = Object.hasOwn(local.weakMap, key)
        ? mergeTopic(local.weakMap[key], topic) : topic;
    }
    for (const [id, plan] of Object.entries(remote.reviews || {})) {
      if (plan?.at > (local.reviews[id]?.at || 0)) local.reviews[id] = plan;
    }
  }

  function schedule(previous, ok, now) {
    const minutes = [10, 1440, 4320, 10080, 21600, 43200];
    const level = ok ? Math.min((previous?.level || 0) + 1, minutes.length - 1) : 0;
    return { level, at: now, due: now + minutes[level] * 60000 };
  }

  function optionKey(text) {
    return String(text).trim().replace(/^\$+|\$+$/g, '').trim();
  }

  function valid(q) {
    if (!q?.id || !q.prompt) return false;
    if (!q.options?.length) return !!q.isLong;
    if (!Array.isArray(q.options)) return false;
    const keys = q.options.map(optionKey);
    return keys.length >= 2 && keys.every(Boolean) && new Set(keys).size === keys.length
      && Number.isInteger(q.correctIndex) && !!keys[q.correctIndex];
  }

  window.MathProgress = { record, merge, schedule, valid, optionKey };
})();

// 已存题、导入题和新题共用同一套勘误。保留原 ID，笔记和错题关联不变。
window.MathAudit = (() => {
  const tex = String.raw;
  const fold = s => String(s || '').replace(/\\(?:left\b|right\b|limits\b|displaystyle|textstyle|bigg?[lr]?|[,;! ])/g,'')
    .replace(/\\[dt]frac/g,'\\frac').replace(/[\s\${}]/g,'').replace(/²/g,'^2').replace(/−/g,'-');
  function unwrap(s) {
    return String(s).replace(/\\begin\{equation\*?\}([\s\S]*?)\\end\{equation\*?\}/g,
      (all,body,i,src) => {
        const t=body.trim().replace(/\s*\n\s*/g,' ');
        const left=src.slice(0,i).trimEnd(), right=src.slice(i+all.length).trimStart();
        return (left.endsWith('$') && right.startsWith('$')) || (left.endsWith('\\[') && right.startsWith('\\]')) ||
          (left.endsWith('\\(') && right.startsWith('\\)')) ? t : '$$'+t+'$$';
      });
  }
  function identify(prompt) {
    const t=fold(prompt).replace(/\\(?:begin|end)equation\*?/g,'');
    if (t.includes('[1,e]') && t.includes('\\fracf(e)-f(1)e-1=\\frac\\xif\'(\\xi)\\ln\\xi') &&
        /证明|试证|求证/.test(t)) return 'proof';
    const expr=t.replace(/\\(?:mathrm|text|operatorname)d/g,'d').replace(/\\(sin|ln|log)\((t\^2|1\+x\^4)\)/g,'\\$1$2');
    if (/^(?:【[^】]*】)?(?:计算|求|试求)?(?:下列)?极限[：:]?\\lim_x\\(?:to|rightarrow)0\\frac\\int_0\^x\^2\\sint\^2dt\\ln1\+x\^4[。.?？]?$/.test(expr)) return 'limit';
    if (/抛物线y=3x\^2[与和]直线y=4-x\^2所围成的平面图形的面积/.test(t) && !/旋转|体积|阴影|第一象限/.test(t)) return 'area';
    return '';
  }
  function repair(q) {
    const type=identify(q.prompt);
    if (type==='limit' && q.correction==='limit' && q.answerLatex==='0' && key(q.options?.[q.correctIndex])==='0' && q.steps?.[2]?.includes('夹逼定理')) return q;
    if(type==='proof'){
      Object.assign(q,{
        category:'proof',subType:'柯西中值定理 · 原命题辨析',isLong:true,
        prompt:tex`【辨析题】设 $f$ 在 $[1,e]$ 上连续，在 $(1,e)$ 内可导。是否一定存在 $\xi\in(1,e)$ 使得 $$\frac{f(e)-f(1)}{e-1}=\frac{\xi f'(\xi)}{\ln\xi}$$ 若不成立，请举反例，并写出正确等式。`,
        answerLatex:tex`\text{不一定成立，反例为 } f(x)=x`,
        hint:tex`先试 $f(x)=x$。再考虑辅助函数 $g(x)=(\ln x)^2$。`,
        steps:[tex`取 $f(x)=x$，满足题设。原等式左边为 $1$，右边为 $\xi/\ln\xi$。`,
          tex`因为 $1<\xi<e$，所以 $0<\ln\xi<1$，右边严格大于 $1$，原命题不成立。`,
          tex`取 $g(x)=(\ln x)^2$，则 $g(e)-g(1)=1$ 且 $g'(x)=2\ln x/x>0$。由柯西中值定理，存在 $\xi\in(1,e)$ 使 $$f(e)-f(1)=\frac{\xi f'(\xi)}{2\ln\xi}.$$`],
        pitfall:'柯西中值定理中，辅助函数的端点差与导数必须同时代入。'
      });
      delete q.options;delete q.correctIndex;
    } else if(type==='limit'){
      Object.assign(q,{
        category:'limit',subType:'变上限积分与等价无穷小',isLong:false,
        prompt:tex`计算极限：$$\lim_{x\to0}\frac{\int_0^{x^2}\sin(t^2)\,dt}{\ln(1+x^4)}$$`,
        options:['$1$','$\\frac{2}{3}$','$0$','$\\frac{1}{3}$'],correctIndex:2,answerLatex:'0',
        hint:tex`在 $0\le t\le x^2$ 上，用 $|\sin(t^2)|\le t^2$ 估计分子。`,
        steps:[tex`当 $x\ne0$ 时，分母 $\ln(1+x^4)>0$。`,
          tex`分子满足 $$\left|\int_0^{x^2}\sin(t^2)\,dt\right|\le\int_0^{x^2}t^2\,dt=\frac{x^6}{3}.$$`,
          tex`因为 $\ln(1+x^4)\sim x^4$，原式绝对值不超过 $\frac{x^6}{3\ln(1+x^4)}\to0$。由夹逼定理，极限为 $0$。`],
        pitfall:tex`上限是 $x^2$，被积函数是 $\sin(t^2)$。若用洛必达法则，分子求导得到 $2x\sin(x^4)$。`
      });
    } else if(type==='area'){
      Object.assign(q,{
        category:'definite',subType:'两条抛物线围成的面积',isLong:false,
        prompt:'求抛物线 $y=3x^2$ 与抛物线 $y=4-x^2$ 所围成的平面图形的面积 $S$。',
        options:['$\\frac{16}{3}$','$\\frac{8}{3}$','$\\frac{32}{3}$','$\\frac{4}{3}$'],correctIndex:0,answerLatex:'\\frac{16}{3}',
        hint:'先求交点，再用上方曲线减去下方曲线。',
        steps:['令 $3x^2=4-x^2$，解得 $x=\\pm1$，交点为 $(-1,3)$ 和 $(1,3)$。',
          '在 $[-1,1]$ 上，$4-x^2\\ge3x^2$，两曲线高度差为 $4-4x^2$。',
          tex`利用对称性，$$S=2\int_0^1(4-4x^2)\,dx=2\left(4-\frac43\right)=\frac{16}{3}.$$`],
        pitfall:'两条曲线都是抛物线。只算右半边面积时，最后要乘以 2。'
      });
    }
    if(type)q.correction=type;
    if(String(q.id).startsWith('dyn-ind-rat-') && String(q.pitfall).includes('$'+'{2 * a}'))
      q.pitfall='注意裂项系数 $1/(2a)$，对数中的分子为 $x-a$，分母为 $x+a$。';
    return q;
  }
  const generated=q=>!!(q?.isAiGenerated || /^ai-/.test(q?.id) || (q?.isOnline && !/^custom-/.test(q.id)));
  function conflict(q){
    if (malformed(q)) return '公式无法解析';
    if(/(?:故|现|重新|应|需要|改为|将|需)?(?:修正|更改|修改|调整)(?:原|题目|题中|题设|一下|后的)?(?:分母|分子|上限|下限|题干|题目|原式|题意|条件|选项)|原题有误|题目有误|答案有误|题目应为|选项中没有|重新计算发现/.test([q.derivation,...(Array.isArray(q.steps)?q.steps:[])].join(' ')))return '解析中途改题或推翻了结论';
    if(/直线y=[a-z0-9+*().\-]*x\^[2-9]/i.test(fold(q.prompt)))return '将非一次函数称作直线';
    if(Array.isArray(q.options)&&q.options.length&&(!Number.isInteger(q.correctIndex)||!q.options[q.correctIndex]||key(q.options[q.correctIndex])!==key(q.answerLatex)))return '选项与参考答案不一致';
    return '';
  }
  function key(s){return String(s??'').replace(/\\[dt]frac/g,'\\frac').replace(/[\s$]/g,'').replace(/\\(?:left|right)/g,'');}
  function malformed(q) {
    if (!window.katex?.renderToString) return false;
    const fields=[q.prompt,q.pitfall,q.hint,...(Array.isArray(q.steps)?q.steps:[]),...(Array.isArray(q.options)?q.options:[]),'$$'+(q.answerLatex||'')+'$$'];
    try {
      for (const value of fields) {
        const rest=unwrap(value || "").replace(/\$\$([\s\S]*?)\$\$|\$([^$]+)\$|\\\[([\s\S]*?)\\\]|\\\(([\s\S]*?)\\\)/g,(_,a,b,c,d)=>{
          window.katex.renderToString(a??b??c??d,{throwOnError:true,strict:false,trust:false,maxExpand:500,maxSize:15,displayMode:a!=null||c!=null});
          return '';
        });
        if (/\$|\\(?:begin|end|frac|int|lim|sqrt)\b/.test(rest)) return true;
      }
      return false;
    } catch { return true; }
  }
  const ungraded=q=>generated(q) && !(q.correction==='limit' && identify(q.prompt)==='limit' && q.answerLatex==='0') &&
    !(q.correction==='area' && q.prompt?.startsWith('求抛物线 $y=3x^2$ 与抛物线 $y=4-x^2$') && q.answerLatex==='\\frac{16}{3}') &&
    !(q.correction==='proof' && q.prompt?.startsWith('【辨析题】设 $f$ 在 $[1,e]$'));
  return {malformed,unwrap,identify,repair,conflict,generated,ungraded,key};
})();
