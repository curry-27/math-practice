// 同济高数上 · PWA 离线缓存服务（支持断网秒开刷题 + 缓存 KaTeX 公式字体）
const CACHE_NAME = 'tongji-math-pwa-v22';
const CORE_ASSETS = [
  './study.js',
  './study.css',
  './index.html',
  './styles.css',
  './questions.js',
  './questions_extra_part1.js',
  './questions_extra_part2.js',
  './questions_extra_part3.js',
  './cloud_sync.js',
  './progress.js',
  './app.js',
  './remote_bank_sample.json',
  './app_icon.png',
  './manifest.json'
];

// 安装阶段：预缓存全部本地核心资源
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(CORE_ASSETS.map(path => new Request(path, {cache:'reload'})))).then(() => self.skipWaiting())
  );
});

// 激活阶段：清理旧版本缓存
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k.startsWith('tongji-math-pwa-') && k !== CACHE_NAME).map(k => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

// 同版本的页面和脚本一起读取。新版本安装完整后再切换，不把 HTML 当作 JS 回退。
self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin || !url.href.startsWith(self.registration.scope)) return;
  if (url.pathname.endsWith('/remote_bank_sample.json')) {
    event.respondWith(fetch(req).then(r => {
      if (!r.ok) throw Error('bank unavailable');
      return r;
    }).catch(async () => (await caches.open(CACHE_NAME)).match('./remote_bank_sample.json')));
    return;
  }
  const path = url.pathname === new URL(self.registration.scope).pathname ? './index.html'
    : './' + url.pathname.slice(new URL(self.registration.scope).pathname.length);
  if (!CORE_ASSETS.includes(path)) return;
  event.respondWith((async () => {
    try {
      const cached = await (await caches.open(CACHE_NAME)).match(path);
      if (cached) return cached;
    } catch {}
    return fetch(req);
  })());
});
