// Run "node embed-math.cjs" after updating the vendored KaTeX distribution.
const fs = require('node:fs');
const path = require('node:path');
const vendor = path.join(__dirname, 'vendor/katex');
const read = name => fs.readFileSync(path.join(vendor,name),'utf8').replaceAll('\r\n','\n').trim();
const css = read('katex.min.css').replace(/url\((fonts\/[\w-]+\.woff2)\)/g, (_,name) =>
  'url(data:font/woff2;base64,' + fs.readFileSync(path.join(vendor,name)).toString('base64') + ')');
const scripts = ['katex.min.js','auto-render.min.js'].map(read);
if (/url\(fonts\/|<\/style/i.test(css) || scripts.some(s=>/<\/script/i.test(s))) throw Error('Unexpected KaTeX asset');
const bundle = ['<!-- math:start -->','<!-- '+read('LICENSE.txt')+' -->',
  '<style id="math-css">'+css+'</style>', ...scripts.map(s=>'<script>'+s+'</script>'),'<!-- math:end -->'].join('\n');
const file = path.join(__dirname,'index.html');
const html = fs.readFileSync(file,'utf8').replaceAll('\r\n','\n');
const marker = /<!-- math:start -->[\s\S]*?<!-- math:end -->/;
if (!marker.test(html)) throw Error('Missing math bundle markers');
fs.writeFileSync(file,html.replace(marker,()=>bundle));
