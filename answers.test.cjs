const {test}=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const window={katex:require('./vendor/katex/katex.min.js')};
vm.runInNewContext(fs.readFileSync(require.resolve('./progress.js'),'utf8'),{window});
const audit=window.MathAudit;
const cases=[
  ['limit',"计算极限 $\\lim_{x\\to0}\\frac{\\int_0^{x^2}\\sin(t^2)\\,dt}{\\ln(1+x^4)}$","0"],
  ['area',"计算由抛物线 $y=3x^2$ 与直线 $y=4-x^2$ 所围成的平面图形的面积 $S$。","\\frac{16}{3}"],
  ['proof',"【证明题】设函数 $f(x)$ 在闭区间 $[1,e]$ 上连续，在开区间 $(1,e)$ 内可导。试证明：存在 $\\xi\\in(1,e)$，使得 $\\begin{equation*}\\frac{f(e)-f(1)}{e-1}=\\frac{\\xi f'(\\xi)}{\\ln\\xi}\\end{equation*}$",null]
];
for(const [type,prompt,expected] of cases)test('已存错题勘误和公式解析 '+type,()=>{
  const q={prompt,id:'ai-old',steps:['故修正分母为 x'],answerLatex:'2/3',isOnline:true};
  audit.repair(q);audit.repair(q);
  assert.equal(q.id,'ai-old');
  assert.equal(q.correction,type);
  assert.equal(audit.ungraded(q),false);
  assert.equal(audit.conflict(q),'');
  if(expected!==null){
    assert.equal(q.answerLatex,expected);
    assert.equal(audit.key(q.options[q.correctIndex]),expected);
  }else assert.match(q.steps[0],/f\(x\)=x/);
});
test('拦截改题、未配对的公式和选项冲突，保留其他题的原意',()=>{
  assert.equal(audit.identify(cases[0][1].replace('sin(t^2)','sin(t)')),'');
  assert.ok(audit.conflict({steps:['故修正分母为 x']}));
  assert.ok(audit.conflict({prompt:'$\\frac{a}$'}));
  assert.ok(audit.conflict({options:['1','2'],correctIndex:1,answerLatex:'1'}));
  assert.equal(audit.unwrap('$$\\begin{equation*}x=1\\end{equation*}$$'),'$$x=1$$');
});
module.exports=cases;
