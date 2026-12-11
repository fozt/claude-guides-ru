/* Claudeasy — Shared Editorial Interactions */
(() => {
  const root = document.documentElement;
  root.classList.add('js');

  /* 0. 深浅主题切换（默认浅色，选择记在 localStorage 的 ce-theme）与顶部公告横幅 */
  const themeBtns = document.querySelectorAll('[data-theme-toggle]');
  const themeMeta = document.querySelector('meta[name="theme-color"]');
  const syncTheme = () => {
    const dark = root.getAttribute('data-theme') === 'dark';
    const label = dark ? '切换到浅色模式' : '切换到深色模式';
    themeBtns.forEach((b) => { b.setAttribute('aria-label', label); b.title = label; b.setAttribute('aria-pressed', String(dark)); });
    if (themeMeta) themeMeta.setAttribute('content', dark ? '#0b0b0c' : '#ffffff');
  };
  let themeTimer = 0;
  themeBtns.forEach((b) => b.addEventListener('click', () => {
    const dark = root.getAttribute('data-theme') !== 'dark';
    root.classList.add('theme-anim');
    clearTimeout(themeTimer);
    themeTimer = setTimeout(() => root.classList.remove('theme-anim'), 380);
    if (dark) root.setAttribute('data-theme', 'dark'); else root.removeAttribute('data-theme');
    try { localStorage.setItem('ce-theme', dark ? 'dark' : 'light'); } catch (e) {}
    syncTheme();
    window.dispatchEvent(new CustomEvent('ce-theme', { detail: { dark } }));
  }));
  syncTheme();

  const banner = document.querySelector('.site-banner');
  if (banner) {
    const closeBtn = banner.querySelector('[data-banner-close]');
    if (closeBtn) closeBtn.addEventListener('click', () => {
      root.setAttribute('data-banner', 'off');
      try { localStorage.setItem('ce-banner', banner.dataset.bannerId || '1'); } catch (e) {}
    });
  }

  /* 1. Mobile Navigation Drawer */
  const menuBtn = document.querySelector('[data-menu-toggle]');
  const drawer = document.querySelector('[data-mobile-drawer]');
  if (menuBtn && drawer) {
    menuBtn.addEventListener('click', () => {
      const open = drawer.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', String(open));
    });
    drawer.querySelectorAll('a').forEach((a) => {
      a.addEventListener('click', () => {
        drawer.classList.remove('open');
        menuBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* 2. 微信弹窗：微信入口暂未开放，二维码位置放“占位中 / 未开放”，引到 TG 交流群。重新开放时把占位块换回二维码图片 */
  const TG_URL = 'https://t.me/+F_CYdumWZ5M4OWU0';
  const ensureWxModal = () => {
    let modal = document.getElementById('wx-modal');
    if (modal) return modal;
    modal = document.createElement('dialog');
    modal.id = 'wx-modal';
    modal.className = 'wx-modal';
    modal.innerHTML = `
      <div class="wx-head">
        <h3>微信咨询 · 未开放</h3>
        <button class="wx-close" type="button" aria-label="关闭">&times;</button>
      </div>
      <div class="wx-body">
        <div class="qr-off" role="img" aria-label="微信二维码占位，暂未开放"><b>占位中</b><span>未开放</span></div>
        <p><strong>微信入口暂时没有开放</strong><br>这里先占个位。想交流防封经验、封号情况和使用问题，先进 Telegram 交流群。</p>
        <a class="btn btn-primary tg-go" href="${TG_URL}" target="_blank" rel="noopener">进 Telegram 交流群</a>
      </div>
    `;
    document.body.appendChild(modal);
    modal.querySelector('.wx-close').addEventListener('click', () => modal.close());
    modal.addEventListener('click', (e) => {
      if (e.target === modal) modal.close();
    });
    return modal;
  };

  document.querySelectorAll('[data-wx-open]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      ensureWxModal().showModal();
    });
  });

  /* 2b. Telegram 交流群弹窗：二维码是 public/tg-qr.png，换群时用 npm run tg-qr 重新生成，并同步改上面的 TG_URL 和各页面里的链接 */
  const ensureTgModal = () => {
    let modal = document.getElementById('tg-modal');
    if (modal) return modal;
    modal = document.createElement('dialog');
    modal.id = 'tg-modal';
    modal.className = 'wx-modal';
    modal.innerHTML = `
      <div class="wx-head">
        <h3>Telegram 交流群</h3>
        <button class="wx-close" type="button" aria-label="关闭">&times;</button>
      </div>
      <div class="wx-body">
        <div class="wx-qr-wrap">
          <img src="tg-qr.png" width="204" height="204" alt="Telegram 交流群二维码">
        </div>
        <p><strong>〖雪踏乌云〗AI订阅 | U卡交流群</strong><br>用手机扫码进群，交流订阅、防封经验和封号情况。</p>
        <a class="btn btn-primary tg-go" href="${TG_URL}" target="_blank" rel="noopener">在 Telegram 里打开</a>
        <p class="tg-link">${TG_URL.replace('https://', '')}</p>
      </div>
    `;
    document.body.appendChild(modal);
    modal.querySelector('.wx-close').addEventListener('click', () => modal.close());
    modal.addEventListener('click', (e) => {
      if (e.target === modal) modal.close();
    });
    return modal;
  };
  document.querySelectorAll('[data-tg-open]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      ensureTgModal().showModal();
    });
  });

  /* 3. Scroll Reveal */
  const rvs = document.querySelectorAll('.rv');
  if (rvs.length && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) {
            en.target.classList.add('in');
            io.unobserve(en.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -24px 0px' }
    );
    rvs.forEach((el) => io.observe(el));
  } else {
    rvs.forEach((el) => el.classList.add('in'));
  }

  /* 4. Reading Progress Bar & Article TOC Scroll Spy */
  const readBar = document.querySelector('.read-bar');
  if (readBar) {
    const updateProgress = () => {
      const doc = document.documentElement;
      const total = doc.scrollHeight - window.innerHeight;
      const pct = total > 0 ? Math.min(100, Math.max(0, (window.scrollY / total) * 100)) : 0;
      readBar.style.width = pct.toFixed(1) + '%';
    };
    window.addEventListener('scroll', updateProgress, { passive: true });
    updateProgress();
  }

  const tocLinks = [...document.querySelectorAll('.toc-list a[href^="#"]')];
  if (tocLinks.length) {
    const sections = tocLinks
      .map((a) => ({ a, el: document.querySelector(a.getAttribute('href')) }))
      .filter((x) => x.el);

    const updateToc = () => {
      let current = sections[0];
      const y = window.scrollY + 120;
      for (const s of sections) {
        if (s.el.offsetTop <= y) current = s;
      }
      tocLinks.forEach((l) => l.classList.remove('active'));
      if (current) current.a.classList.add('active');
    };
    window.addEventListener('scroll', updateToc, { passive: true });
    updateToc();
  }

  /* 5. Copy Buttons for Code / Appeal Templates */
  document.querySelectorAll('[data-copy-target]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const box = btn.closest('.codebox');
      const pre = box && box.querySelector('pre');
      if (!pre) return;
      const text = pre.innerText;
      try {
        await navigator.clipboard.writeText(text);
        const orig = btn.textContent;
        btn.textContent = '已复制 ✓';
        setTimeout(() => (btn.textContent = orig), 1800);
      } catch {
        const ta = document.createElement('textarea');
        ta.value = text;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
        btn.textContent = '已复制 ✓';
        setTimeout(() => (btn.textContent = '复制内容'), 1800);
      }
    });
  });

  /* 5b. 文章结尾的“发给朋友”：一篇只放这一处，在“上一篇／下一篇”上面，复制的是“本页标题：本页网址”。
     政策页和来源页不放（NO_SHARE）；首页有自己的转发条，不走这里 */
  const NO_SHARE = ['privacy', 'sources'];
  const pager = document.querySelector('article.prose > nav.pager');
  const slug = location.pathname.replace(/\/+$/, '').split('/').pop().replace(/\.html$/, '');
  if (pager && !NO_SHARE.includes(slug)) {
    const row = document.createElement('div');
    row.className = 'share-row';
    row.innerHTML = '<p>觉得有用，发给正在用 Claude 的朋友。</p><button type="button" class="btn btn-outline btn-sm">复制本页链接</button>';
    pager.before(row);
    const btn = row.querySelector('button');
    btn.addEventListener('click', async () => {
      const h1 = document.querySelector('h1');
      const canon = document.querySelector('link[rel="canonical"]');
      const text = (h1 ? h1.textContent.replace(/\s+/g, ' ').trim() : document.title) + '：' + (canon ? canon.href : location.origin + location.pathname);
      try {
        await navigator.clipboard.writeText(text);
      } catch {
        const ta = document.createElement('textarea');
        ta.value = text;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
      }
      btn.textContent = '已复制 ✓';
      clearTimeout(btn._t);
      btn._t = setTimeout(() => (btn.textContent = '复制本页链接'), 1800);
    });
  }

  /* 6. Homepage Interactive 30-Second Risk Diagnostic */
  const diagForm = document.getElementById('diag-form');
  if (diagForm) {
    const state = {
      net: 35,
      leak: 20,
      pay: 15,
      multi: 0,
      age: 10,
      client: 5,
    };

    const findingsMap = {
      net: {
        35: { text: '<strong>公共机场/多人共享节点</strong>是头号封号诱因：出口 IP 已被高频标记，且节点频繁切换。', link: '/ip', label: '看家宽 IP 怎么挑' },
        20: { text: '<strong>普通机房 VPS / 独享数据中心 IP</strong> 依然在 IDC ASN 段内，容易触发高风险验证。', link: '/ip#idc-vs-res', label: '理解机房与家宽区别' },
        5: null,
      },
      leak: {
        20: { text: '<strong>未做 WebRTC / DNS 防泄漏与断网保护</strong>：代理瞬间断连时本地真实 IP 会直接裸奔上报。', link: '/risk-control#leaks', label: '按清单自查泄漏' },
        10: { text: '<strong>缺少断网保护（Kill Switch）</strong>：切网或休眠唤醒瞬间仍存在直连风险。', link: '/risk-control#killswitch', label: '配置断网保护' },
        0: null,
      },
      pay: {
        20: { text: '<strong>第三方虚拟卡 / 代充通道</strong>常因高拒付率 BIN 段或同卡多号牵连触发封号，且封后无法追回。', link: '/open-account#payment', label: '看支付方式横评' },
        15: { text: '<strong>国内卡/外币卡网页直付</strong>风控严格，一旦被封难以追回当月订阅费。', link: '/open-account#ios', label: '为什么推荐 iOS 订阅' },
        3: null,
      },
      multi: {
        18: { text: '<strong>一台电脑轮换多个 Claude 账号</strong>可以，但这些号会被关联：一个被封或弹出 KYC，其他号要马上停。', link: '/risk-control#multi-account', label: '看多号连坐机制' },
        0: null,
      },
      age: {
        10: { text: '<strong>新注册空白邮箱 / 接码注册号</strong>初始信任权重低，更容易在早期弹出身份验证。', link: '/open-account#accounts', label: '账号权重准备指南' },
        0: null,
      },
      client: {
        5: { text: '<strong>网页端 + Claude Code 混用</strong>时，务必确保终端代理与浏览器走同一条洁净出口。', link: '/claude-code#proxy', label: '终端代理一致性配置' },
        0: null,
      },
    };

    const scoreEl = document.getElementById('risk-score-num');
    const levelEl = document.getElementById('risk-level-tag');
    const barEl = document.getElementById('risk-bar-fill');
    const summaryEl = document.getElementById('risk-summary');
    const listEl = document.getElementById('risk-findings');

    const renderDiag = () => {
      const raw = Object.values(state).reduce((a, b) => a + b, 0);
      const score = Math.min(98, Math.max(5, raw));
      scoreEl.textContent = score;
      barEl.style.width = score + '%';

      let levelText = '较稳健';
      let tagClass = 'tag tag-safe';
      let barColor = 'var(--sage)';
      let summary = '你的核心环境维度比较规范，继续保持固定出口即可；可按需查漏补缺。';

      if (score >= 65) {
        levelText = '高危封号区';
        tagClass = 'tag tag-danger';
        barColor = 'var(--crimson)';
        summary = '当前组合存在多项 Anthropic 高权重风控信号，极易触发 KYC 或直接停号，建议先按下方清单整改再升级高价套餐。';
      } else if (score >= 35) {
        levelText = '中等风险';
        tagClass = 'tag tag-warn';
        barColor = 'var(--amber)';
        summary = '短期可能能用，但遇到平台风控收紧或重度使用 Claude Code 时容易翻车，建议优先补齐标红短板。';
      }

      levelEl.className = tagClass;
      levelEl.textContent = levelText;
      barEl.style.background = barColor;
      summaryEl.textContent = summary;

      const items = [];
      for (const [k, v] of Object.entries(state)) {
        const hit = findingsMap[k]?.[v];
        if (hit) {
          items.push(`<li>${hit.text} <a href="${hit.link}">${hit.label} →</a></li>`);
        }
      }
      if (!items.length) {
        items.push('<li><strong>未检测到明显高危短板</strong>：建议定期复查 WebRTC 与 DNS 状态。<a href="/risk-control#checklist">查看日常维护清单 →</a></li>');
      }
      listEl.innerHTML = items.join('');
    };

    diagForm.querySelectorAll('.diag-opt').forEach((btn) => {
      btn.addEventListener('click', () => {
        const q = btn.dataset.q;
        const v = Number(btn.dataset.v);
        state[q] = v;
        diagForm.querySelectorAll(`.diag-opt[data-q="${q}"]`).forEach((b) => b.classList.remove('selected'));
        btn.classList.add('selected');
        renderDiag();
      });
    });

    renderDiag();
  }

  /* 7. Homepage FAQ Filter & Search */
  const faqRoot = document.getElementById('kb-faq');
  if (faqRoot) {
    const tabs = faqRoot.querySelectorAll('.faq-tab');
    const search = faqRoot.querySelector('input[type="search"]');
    const items = [...faqRoot.querySelectorAll('.faq-item')];
    const empty = faqRoot.querySelector('.faq-empty');
    let activeCat = 'all';

    const applyFilter = () => {
      const q = (search?.value || '').trim().toLowerCase();
      let shown = 0;
      items.forEach((it) => {
        const matchCat = activeCat === 'all' || it.dataset.cat === activeCat;
        const matchQ = !q || it.textContent.toLowerCase().includes(q);
        const visible = matchCat && matchQ;
        it.style.display = visible ? '' : 'none';
        if (visible) shown++;
      });
      if (empty) empty.style.display = shown === 0 ? 'block' : 'none';
    };

    tabs.forEach((t) => {
      t.addEventListener('click', () => {
        activeCat = t.dataset.cat;
        tabs.forEach((b) => b.classList.remove('active'));
        t.classList.add('active');
        applyFilter();
      });
    });
    search?.addEventListener('input', applyFilter);
  }
  /* 站内搜索：第一次用到时才加载 assets/search.js；页面上带 data-search-open 的按钮、带 data-search-q 的热门词，或者按 / 都能打开 */
  const openSearch = (q) => {
    if (window.__ceSearch) return window.__ceSearch(q);
    if (openSearch.loading) return;
    openSearch.loading = true;
    const sc = document.createElement('script');
    sc.src = '/assets/search.js';
    sc.onload = () => window.__ceSearch(q);
    document.head.appendChild(sc);
  };
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-search-open], [data-search-q]');
    if (!b) return;
    e.preventDefault();
    openSearch(b.dataset.searchQ || '');
  });
  document.addEventListener('keydown', (e) => {
    const el = document.activeElement;
    if (e.key !== '/' || e.metaKey || e.ctrlKey || e.altKey) return;
    if (el && (/^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName) || el.isContentEditable)) return;
    e.preventDefault();
    openSearch('');
  });
})();

/* 车队账号状态胶囊（2026-12-11）：顶栏右侧“● 环境状态”（文字固定，圆点颜色表示状态），悬停弹出小卡片，点进 /fleet-status。
   接口每分钟更新；同一次浏览里 60 秒内换页直接用 sessionStorage 里的数据，不重复请求。
   /fleet-status 页自己读接口，读到后发 ce-fleet 事件，这里跟着刷新胶囊。 */
(function () {
  var API = 'https://pc.kk666.best/sub/fleet-status', KEY = 'ce-fleet';
  var wraps = document.querySelectorAll('[data-fleet]');
  if (!wraps.length) return;
  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function n(v) { return typeof v === 'number' && isFinite(v) ? Math.round(v * 100) / 100 : '—'; }
  function when(iso) {
    var d = new Date(iso); if (isNaN(d)) return '';
    return new Intl.DateTimeFormat('zh-CN', { timeZone: 'Asia/Shanghai', month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false }).format(d);
  }
  function paint(d) {
    var s = d && d.summary;
    [].forEach.call(wraps, function (w) {
      var q = function (k) { return w.querySelector('[data-fleet-' + k + ']'); };
      if (!s) {
        w.setAttribute('data-state', 'error');
        q('sum').textContent = '状态暂时读取不到';
        q('time').textContent = '稍后会自动再试';
        q('kpis').innerHTML = ''; q('lines').innerHTML = '';
        return;
      }
      w.setAttribute('data-state', s.status || 'error');
      q('sum').textContent = s.text || '';
      q('time').textContent = '更新于 ' + when(d.updatedAt);
      q('kpis').innerHTML =
        '<div><b>' + n(s.aliveRate30d) + '%</b><span>30 天存活</span></div>' +
        '<div><b>' + n(s.banRate30d) + '%</b><span>30 天封号</span></div>' +
        '<div><b>' + n(s.avgAliveDays) + ' 天</b><span>平均存活</span></div>';
      q('lines').innerHTML = (d.lines || []).map(function (l) {
        return '<div><span class="fs-dot" data-state="' + (l.ok ? 'ok' : 'dead') + '"></span>' + esc(l.name) + ' ' + (l.ok ? '正常' : '异常') + '<em>30 天在线 ' + n(l.uptime30d) + '%</em></div>';
      }).join('');
    });
  }
  window.addEventListener('ce-fleet', function (e) { paint(e.detail); });
  if (document.querySelector('[data-fleet-page]')) return;   // 状态页自己会读接口
  var cached = null;
  try { cached = JSON.parse(sessionStorage.getItem(KEY) || 'null'); } catch (e) {}
  if (cached && cached.d) paint(cached.d);
  if (cached && Date.now() - cached.t < 60000) return;
  fetch(API).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (d) {
    try { sessionStorage.setItem(KEY, JSON.stringify({ t: Date.now(), d: d })); } catch (e) {}
    paint(d);
  }).catch(function () { if (!cached) paint(null); });
})();
