const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const window = {};
for (const file of ['questions.js','questions_extra_part1.js','questions_extra_part2.js','questions_extra_part3.js','progress.js']) {
  vm.runInNewContext(fs.readFileSync(file, 'utf8'), {window});
}
const bank = window.MathBank;
const p = window.MathProgress;

test('内置题目字段、选项和 ID', () => {
  const ids = new Set();
  for (const q of bank.STATIC_QUESTIONS) {
    assert.ok(!ids.has(q.id) && q.answerLatex && q.steps.length && p.valid(q), q.id);
    ids.add(q.id);
  }
  assert.ok(ids.size >= 322);
  assert.equal(p.valid({id:'q', prompt:'?', options:['$3$', '3'], correctIndex:0}), false);
});

test('动态题按分类和难度抽查 10000 次', () => {
  for (const category of ['limit','derivative','indefinite','definite','ode']) {
    for (const difficulty of ['基础','提高']) {
      for (let i = 0; i < 1000; i++) {
        const q = bank.generateDynamicQuestion(category, difficulty);
        assert.equal(q.category, category);
        assert.equal(q.difficulty, difficulty);
        assert.ok(p.valid(q), JSON.stringify(q));
        assert.equal(q.options.length, 4);
      }
    }
  }
});

test('两个设备共享旧记录，分别增加答题，重复合并不重复计数', () => {
  const base = {category:'limit', subType:'极限', total:5, wrong:1};
  let a = base, b = base;
  for (let i = 0; i < 10; i++) a = p.record(a, 'a', i >= 3, 1);
  for (let i = 0; i < 8; i++) b = p.record(b, 'b', i >= 2, 2);
  const local = {stats:{streak:8,streakAt:1}, notes:{q:'old'}, noteTimes:{q:1}, weakMap:{k:a}, seenIds:['a'], reviews:{}};
  const remote = {stats:{streak:0,streakAt:2}, notes:{q:''}, noteTimes:{q:2}, weakMap:{k:b}, seenIds:['b'], reviews:{q:p.schedule(null,false,5)}};
  p.merge(local, remote);
  p.merge(local, remote);
  assert.equal(local.weakMap.k.total, 23);
  assert.equal(local.weakMap.k.wrong, 6);
  assert.equal(local.stats.streak, 0);
  assert.equal(local.notes.q, '');
  assert.equal(local.seenIds.join(), 'a,b');
  assert.equal(local.reviews.q.due, 600005);
});

test('复习间隔递增，答错后重置', () => {
  let plan;
  for (const minutes of [10,1440,4320,10080,21600,43200,43200]) {
    plan = p.schedule(plan, !!plan, 100);
    assert.equal(plan.due, 100 + minutes * 60000);
  }
  assert.equal(p.schedule(plan, false, 1).due, 600001);
});

test('离线 KaTeX 能解析全部内置题目中的美元符号公式',()=>{
  const katex=require('./vendor/katex/katex.min.js');
  for(const q of bank.STATIC_QUESTIONS){
    for(const text of [q.prompt,q.answerLatex,...q.steps,...q.options||[],q.hint,q.pitfall]){
      for(const m of String(text).matchAll(/\$([^$]+)\$/g))
        assert.doesNotThrow(()=>katex.renderToString(m[1],{strict:false}),q.id);
    }
  }
});

test('手机截图原题：余弦凑微分选项与标答一致，题干和四个选项均可排版',()=>{
  const q=bank.STATIC_QUESTIONS.find(q=>q.id==='ext-ind-trig-4');
  assert.equal(q.prompt, '求不定积分：$$\\int \\cos 5x \\, dx$$');
  assert.equal(q.answerLatex,'\\frac{1}{5}\\sin 5x + C');
  assert.equal(q.options[q.correctIndex], '$'+q.answerLatex+'$');
  const katex=require('./vendor/katex/katex.min.js');
  for(const text of [q.prompt,...q.options]){
    const m=text.match(/\$+([^$]+)\$+/);
    assert.match(katex.renderToString(m[1],{throwOnError:true}),/class="katex"/);
  }
});
