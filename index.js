const http = require('http');
const os = require('os');

const PORT = process.env.SERVER_PORT || process.env.PORT || 30441;
const startedAt = Date.now();

function statusData() {
  const mem = process.memoryUsage();
  return {
    online: true,
    server: 'Astra',
    uptime_seconds: Math.floor((Date.now() - startedAt) / 1000),
    memory_used_mb: Math.round(mem.rss / 1024 / 1024 * 10) / 10,
    memory_total_mb: Math.round(os.totalmem() / 1024 / 1024),
    node: process.version,
    timestamp: new Date().toISOString()
  };
}

const page = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Astra · NobleHost 状态</title>
<style>
  body { font-family: system-ui, -apple-system, "Segoe UI", sans-serif; background: #0f172a; color: #e2e8f0;
         display: flex; align-items: center; justify-content: center; min-height: 100vh; margin: 0; }
  .card { background: #1e293b; border-radius: 16px; padding: 32px 40px; max-width: 420px; width: 90%;
          box-shadow: 0 10px 40px rgba(0,0,0,.4); }
  h1 { font-size: 22px; margin: 0 0 4px; }
  .sub { color: #94a3b8; font-size: 14px; margin-bottom: 24px; }
  .row { display: flex; justify-content: space-between; padding: 10px 0; border-top: 1px solid #334155; font-size: 15px; }
  .row span:first-child { color: #94a3b8; }
  .dot { display: inline-block; width: 10px; height: 10px; border-radius: 50%; background: #22c55e; margin-right: 8px; }
  button { background: #334155; color: #e2e8f0; border: none; border-radius: 8px; padding: 6px 14px;
           cursor: pointer; font-size: 13px; float: right; }
  button:hover { background: #475569; }
</style>
</head>
<body>
<div class="card">
  <button id="langBtn" onclick="toggleLang()">EN</button>
  <h1>Astra</h1>
  <div class="sub" id="subtitle">NobleHost 免费服务器 · 状态页</div>
  <div class="row"><span id="l-status">状态</span><span><span class="dot"></span><span id="v-status">在线</span></span></div>
  <div class="row"><span id="l-uptime">运行时长</span><span id="v-uptime">-</span></div>
  <div class="row"><span id="l-memory">内存占用</span><span id="v-memory">-</span></div>
  <div class="row"><span id="l-node">Node 版本</span><span id="v-node">-</span></div>
</div>
<script>
  var lang = localStorage.getItem('lang') || 'zh';
  var T = {
    zh: { btn: 'EN', subtitle: 'NobleHost 免费服务器 · 状态页', status: '状态', online: '在线',
          uptime: '运行时长', memory: '内存占用', node: 'Node 版本',
          fmt: function(s){ var h=Math.floor(s/3600), m=Math.floor(s%3600/60), sec=s%60;
            return (h>0? h+' 小时 ':'') + (m>0? m+' 分 ':'') + sec+' 秒'; } },
    en: { btn: '中文', subtitle: 'NobleHost free server · Status', status: 'Status', online: 'Online',
          uptime: 'Uptime', memory: 'Memory', node: 'Node version',
          fmt: function(s){ var h=Math.floor(s/3600), m=Math.floor(s%3600/60), sec=s%60;
            return (h>0? h+'h ':'') + (m>0? m+'m ':'') + sec+'s'; } }
  };
  var last = null;
  function applyLang() {
    var t = T[lang];
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
    document.getElementById('langBtn').textContent = t.btn;
    document.getElementById('subtitle').textContent = t.subtitle;
    document.getElementById('l-status').textContent = t.status;
    document.getElementById('v-status').textContent = t.online;
    document.getElementById('l-uptime').textContent = t.uptime;
    document.getElementById('l-memory').textContent = t.memory;
    document.getElementById('l-node').textContent = t.node;
    if (last) render(last);
  }
  function toggleLang() {
    lang = lang === 'zh' ? 'en' : 'zh';
    localStorage.setItem('lang', lang);
    applyLang();
  }
  function render(d) {
    last = d;
    document.getElementById('v-uptime').textContent = T[lang].fmt(d.uptime_seconds);
    document.getElementById('v-memory').textContent = d.memory_used_mb + ' MB / ' + d.memory_total_mb + ' MB';
    document.getElementById('v-node').textContent = d.node;
  }
  function refresh() {
    fetch('/api/status').then(function(r){ return r.json(); }).then(render).catch(function(){});
  }
  applyLang();
  refresh();
  setInterval(refresh, 5000);
</script>
</body>
</html>`;

const server = http.createServer((req, res) => {
  if (req.url === '/api/status') {
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify(statusData(), null, 2));
  } else if (req.url === '/' || req.url === '/index.html') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(page);
  } else {
    res.writeHead(404, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ error: 'not found' }));
  }
});

server.listen(PORT, '0.0.0.0', () => {
  console.log('Astra status service listening on port ' + PORT);
});
