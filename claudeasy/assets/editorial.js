/* Claudeasy — Shared Editorial Interactions */
(() => {
  const root = document.documentElement;
  root.classList.add('js');

  /* 0. 深浅主题切换（默认浅色，选择记在 localStorage 的 ce-theme）与顶部公告横幅 */
  const themeBtns = document.querySelectorAll('[data-theme-toggle]');
  const themeMeta = document.querySelector('meta[name="theme-color"]');
  const syncTheme = () => {
    const dark = root.getAttribute('data-theme') === 'dark';
    const label = dark ? 'Переключить на светлую тему' : 'Переключить на тёмную тему';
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
        <h3>WeChat-консультация · Закрыто</h3>
        <button class="wx-close" type="button" aria-label="Закрыть">&times;</button>
      </div>
      <div class="wx-body">
        <div class="qr-off" role="img" aria-label="WeChat QR временно недоступен"><b>Временно</b><span>недоступно</span></div>
        <p><strong>Вход в WeChat временно закрыт</strong><br>Для обсуждения защиты от банов и подписок переходите в Telegram-чат.</p>
        <a class="btn btn-primary tg-go" href="${TG_URL}" target="_blank" rel="noopener">Перейти в Telegram-чат</a>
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

  /* 2b. Telegram-чат弹窗：二维码是 public/tg-qr.png，换群时用 npm run tg-qr 重新生成，并同步改上面的 TG_URL 和各页面里的链接 */
  const ensureTgModal = () => {
    let modal = document.getElementById('tg-modal');
    if (modal) return modal;
    modal = document.createElement('dialog');
    modal.id = 'tg-modal';
    modal.className = 'wx-modal';
    modal.innerHTML = `
      <div class="wx-head">
        <h3>Telegram-чат</h3>
        <button class="wx-close" type="button" aria-label="Закрыть">&times;</button>
      </div>
      <div class="wx-body">
        <div class="wx-qr-wrap">
          <img src="tg-qr.png" width="204" height="204" alt="QR-код Telegram-чата">
        </div>
        <p><strong>〖雪踏乌云〗AI订阅 | U卡交流群</strong><br>Отсканируйте QR-код телефоном, чтобы войти в чат.</p>
        <a class="btn btn-primary tg-go" href="${TG_URL}" target="_blank" rel="noopener">Открыть в Telegram</a>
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
        btn.textContent = 'Скопировано ✓';
        setTimeout(() => (btn.textContent = orig), 1800);
      } catch {
        const ta = document.createElement('textarea');
        ta.value = text;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
        btn.textContent = 'Скопировано ✓';
        setTimeout(() => (btn.textContent = 'Скопировать'), 1800);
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
    row.innerHTML = '<p>Полезно? Отправьте другу, который пользуется Claude.</p><button type="button" class="btn btn-outline btn-sm">Скопировать ссылку</button>';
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
      btn.textContent = 'Скопировано ✓';
      clearTimeout(btn._t);
      btn._t = setTimeout(() => (btn.textContent = 'Скопировать ссылку'), 1800);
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
        35: { text: '<strong>Публичный VPN / общая нода</strong> — главная причина банов: выходной IP давно помечен, а узлы постоянно меняются.', link: 'ip.html', label: 'Как выбрать домашний IP' },
        20: { text: '<strong>Обычный датацентровый VPS / выделенный IDC IP</strong> всё равно находится в подсети хостинга и часто вызывает KYC.', link: 'ip.html#idc-vs-res', label: 'Разница между IDC и домашним IP' },
        5: null,
      },
      leak: {
        20: { text: '<strong>Нет защиты от утечек WebRTC / DNS и Kill Switch</strong>: при кратковременном обрыве прокси утекает ваш реальный IP.', link: 'risk-control.html#leaks', label: 'Проверить утечки по чеклисту' },
        10: { text: '<strong>Нет Kill Switch (защиты от обрыва)</strong>: при смене сети или пробуждении ноутбука возможен прямой выход в сеть.', link: 'risk-control.html#killswitch', label: 'Настроить Kill Switch' },
        0: null,
      },
      pay: {
        20: { text: '<strong>Виртуальные карты / посредники</strong> часто вызывают KYC или бан из-за засвеченных BIN и не дают вернуть деньги.', link: 'open-account.html#payment', label: 'Сравнение способов оплаты' },
        15: { text: '<strong>Прямая оплата картой на сайте</strong> проходит жёсткий антифрод Stripe, а при бане сложно вернуть оплату за месяц.', link: 'open-account.html#ios', label: 'Почему рекомендуют iOS-подписку' },
        3: null,
      },
      multi: {
        18: { text: '<strong>Несколько аккаунтов Claude на одном ПК</strong> связаны между собой: если один словил бан или KYC, остальные нужно сразу остановить.', link: 'risk-control.html#multi-account', label: 'Механизм цепного бана' },
        0: null,
      },
      age: {
        10: { text: '<strong>Свежая пустая почта / авторег</strong> имеет низкий стартовый траст и чаще вызывает KYC.', link: 'open-account.html#accounts', label: 'Как подготовить аккаунт' },
        0: null,
      },
      client: {
        5: { text: '<strong>При связке веб + Claude Code</strong> убедитесь, что терминал и браузер выходят через один и тот же чистый IP.', link: 'claude-code.html#proxy', label: 'Настройка прокси для терминала' },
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

      let levelText = 'Надёжно';
      let tagClass = 'tag tag-safe';
      let barColor = 'var(--sage)';
      let summary = 'Основные параметры окружения в порядке. Держите фиксированный выходной IP и периодически проверяйте утечки.';

      if (score >= 65) {
        levelText = 'Высокий риск бана';
        tagClass = 'tag tag-danger';
        barColor = 'var(--crimson)';
        summary = 'В текущей конфигурации сразу несколько критичных триггеров антифрода Anthropic — высок риск KYC или бана. Сначала закройте пункты ниже.';
      } else if (score >= 35) {
        levelText = 'Средний риск';
        tagClass = 'tag tag-warn';
        barColor = 'var(--amber)';
        summary = 'На короткой дистанции может работать, но при закручивании гаек или активной работе в Claude Code велик риск слёта.';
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
        items.push('<li><strong>Критичных проблем не найдено</strong>: периодически проверяйте WebRTC и DNS. <a href="risk-control.html#checklist">Чеклист обслуживания →</a></li>');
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
        q('sum').textContent = 'Статус временно недоступен';
        q('time').textContent = 'Повторная попытка позже';
        q('kpis').innerHTML = ''; q('lines').innerHTML = '';
        return;
      }
      w.setAttribute('data-state', s.status || 'error');
      q('sum').textContent = s.text || '';
      q('time').textContent = 'Обновлено ' + when(d.updatedAt);
      q('kpis').innerHTML =
        '<div><b>' + n(s.aliveRate30d) + '%</b><span>живы 30 дн.</span></div>' +
        '<div><b>' + n(s.banRate30d) + '%</b><span>баны 30 дн.</span></div>' +
        '<div><b>' + n(s.avgAliveDays) + ' дн.</b><span>сред. жизнь</span></div>';
      q('lines').innerHTML = (d.lines || []).map(function (l) {
        return '<div><span class="fs-dot" data-state="' + (l.ok ? 'ok' : 'dead') + '"></span>' + esc(l.name) + ' ' + (l.ok ? 'OK' : 'Сбой') + '<em>Аптайм 30д ' + n(l.uptime30d) + '%</em></div>';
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
