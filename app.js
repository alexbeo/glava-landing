(function () {
  'use strict';

  var G = window.GLAVA_DATA, EN = window.GLAVA_EN || {}, SR = {};
  var lang = 'sr';
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (id) { return document.getElementById(id); };
  var all = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  /* element helper: h('span', {class: 'x'}, ['text', child]) */
  function h(tag, attrs, children) {
    var el = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      if (attrs[k] !== null && attrs[k] !== undefined && attrs[k] !== false) el.setAttribute(k, attrs[k]);
    });
    (children || []).forEach(function (c) {
      if (c === null || c === undefined || c === '') return;
      el.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
    });
    return el;
  }
  function L(pair) { return pair ? pair[lang === 'en' ? 1 : 0] : ''; }
  function d(key) { return L(G.D[key]); }

  /* ---------- language ---------- */
  var I18N = [['data-i18n', 'textContent'], ['data-i18n-html', 'innerHTML']];
  var I18N_ATTR = [['data-i18n-aria', 'aria-label'], ['data-i18n-alt', 'alt']];
  function collect() {
    I18N.forEach(function (p) {
      all('[' + p[0] + ']').forEach(function (el) { var k = el.getAttribute(p[0]); if (!(k in SR)) SR[k] = el[p[1]]; });
    });
    I18N_ATTR.forEach(function (p) {
      all('[' + p[0] + ']').forEach(function (el) { var k = el.getAttribute(p[0]); if (!(k in SR)) SR[k] = el.getAttribute(p[1]); });
    });
    SR['meta.title'] = document.title;
    SR['meta.desc'] = document.querySelector('meta[name="description"]').getAttribute('content');
  }
  function t(key) { return lang === 'en' && EN[key] !== undefined ? EN[key] : SR[key]; }
  function applyLang(next, save) {
    lang = next === 'en' ? 'en' : 'sr';
    document.documentElement.lang = lang === 'en' ? 'en' : 'sr-Latn';
    I18N.forEach(function (p) {
      all('[' + p[0] + ']').forEach(function (el) { el[p[1]] = t(el.getAttribute(p[0])); });
    });
    I18N_ATTR.forEach(function (p) {
      all('[' + p[0] + ']').forEach(function (el) { el.setAttribute(p[1], t(el.getAttribute(p[0]))); });
    });
    document.title = t('meta.title');
    document.querySelector('meta[name="description"]').setAttribute('content', t('meta.desc'));
    all('.lang button').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-lang') === lang ? 'true' : 'false'); });
    if (save) { try { localStorage.setItem('glava-lang', lang); } catch (e) {} }
    renderAll();
  }
  function initialLang() {
    var q = location.search.match(/[?&]lang=(sr|en)\b/);
    if (q) return q[1];
    try { var s = localStorage.getItem('glava-lang'); if (s === 'sr' || s === 'en') return s; } catch (e) {}
    var prefs = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || 'sr'];
    var local = prefs.some(function (l) { return /^(sr|hr|bs|sh|cnr|mk|sl)\b/i.test(l); });
    return local ? 'sr' : 'en';
  }

  /* ---------- header ---------- */
  var top = $('top'), burger = $('burger');
  function onScroll() { top.classList.toggle('scrolled', window.scrollY > 12); }
  window.addEventListener('scroll', onScroll, { passive: true });
  burger.addEventListener('click', function () {
    var open = !top.classList.contains('open');
    top.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  all('#nav a').forEach(function (a) {
    a.addEventListener('click', function () { top.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); });
  });
  all('.lang button').forEach(function (b) {
    b.addEventListener('click', function () { applyLang(b.getAttribute('data-lang'), true); });
  });

  /* ---------- reveal and counters ---------- */
  function countUp(el) {
    var target = +el.getAttribute('data-count'), start = null;
    if (reduced || !target) { el.textContent = String(target); return; }
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min(1, (ts - start) / 900);
      el.textContent = String(Math.round(target * (1 - Math.pow(1 - p, 3))));
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  function revealed(el) {
    el.classList.add('in');
    all('[data-count]', el).forEach(countUp);
    if (el.id === 'demo' && !demoStarted) runDemo(0);
  }
  function initReveal() {
    if (!('IntersectionObserver' in window)) { all('.reveal').forEach(revealed); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { revealed(en.target); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -6% 0px' });
    /* what is already on screen appears at once, without waiting for the observer */
    all('.reveal').forEach(function (el) {
      if (el.getBoundingClientRect().top < window.innerHeight) revealed(el); else io.observe(el);
    });
  }

  /* ---------- hero demo ---------- */
  var demoQs = $('demoQs'), demoAnswer = $('demoAnswer'), docPage = $('docPage');
  var demoStarted = false, demoToken = 0, demoIndex = 0;
  function passage(id) { return docPage.querySelector('[data-s="' + id + '"]'); }
  function highlight(id) {
    all('[data-s]', docPage).forEach(function (s) { s.classList.remove('hl'); });
    var s = id && passage(id);
    if (!s) return;
    void s.offsetWidth;
    s.classList.add('hl');
    var topPos = s.offsetTop - docPage.offsetTop - 24;
    if (docPage.scrollTo) docPage.scrollTo({ top: Math.max(0, topPos), behavior: reduced ? 'auto' : 'smooth' });
    else docPage.scrollTop = Math.max(0, topPos);
  }
  function quoteOf(id) {
    var s = passage(id).textContent.trim();
    return '„' + (s.length > 84 ? s.slice(0, 82).replace(/[\s,]+\S*$/, '') + '…' : s) + '“';
  }
  function claimEl(c) {
    var el = h('div', { 'class': 'claim' + (c.drop ? ' doomed' : '') }, [h('p', null, [L(c.t)])]);
    if (c.s) {
      el.setAttribute('tabindex', '0');
      el.appendChild(h('div', { 'class': 'cite' }, [
        h('q', { lang: 'sr-Cyrl' }, [quoteOf(c.s)]),
        h('small', null, [d('src') + ' · ', h('b', null, ['✓ ' + d('verified')])])
      ]));
      var focus = function () {
        all('.claim', demoAnswer).forEach(function (o) { o.classList.remove('active'); });
        el.classList.add('active');
        highlight(c.s);
      };
      el.addEventListener('mouseenter', focus);
      el.addEventListener('focus', focus);
      el.addEventListener('click', focus);
    } else {
      el.appendChild(h('div', { 'class': 'drop-note' }, [h('b', null, [d('dropped')]), ' — ' + L(c.drop)]));
    }
    return el;
  }
  function markDemoQs() {
    all('button', demoQs).forEach(function (b, i) { b.setAttribute('aria-pressed', i === demoIndex && demoStarted ? 'true' : 'false'); });
  }
  function renderDemoQs() {
    demoQs.replaceChildren.apply(demoQs, G.DEMO.map(function (q, i) {
      var b = h('button', { type: 'button' }, [L(q.q)]);
      b.addEventListener('click', function () { runDemo(i); });
      return b;
    }));
    markDemoQs();
  }
  function runDemo(i, instant) {
    demoStarted = true; demoIndex = i;
    var my = ++demoToken, q = G.DEMO[i], fast = instant || reduced;
    markDemoQs();
    highlight(null);
    demoAnswer.replaceChildren(h('p', { 'class': 'ask' }, [L(q.q)]));
    var loader = h('p', { 'class': 'loading' }, [d('reading')]);
    demoAnswer.appendChild(loader);
    var k = 0;
    function next() {
      if (my !== demoToken) return;
      if (loader.parentNode) loader.remove();
      var c = q.claims[k++];
      if (!c) return;
      var el = claimEl(c);
      demoAnswer.appendChild(el);
      if (c.s) {
        all('.claim', demoAnswer).forEach(function (o) { o.classList.remove('active'); });
        el.classList.add('active');
        highlight(c.s);
      } else if (fast) { el.classList.add('gone'); }
      else { setTimeout(function () { if (my === demoToken) el.classList.add('gone'); }, 900); }
      if (fast) next(); else setTimeout(next, c.s ? 1100 : 700);
    }
    if (fast) next(); else setTimeout(next, 800);
  }

  /* ---------- AI explorer tabs ---------- */
  var tabs = all('.ex-tab'), flowTimer = null;
  function selectTab(tab) {
    tabs.forEach(function (o) {
      var on = o === tab;
      o.setAttribute('aria-selected', on ? 'true' : 'false');
      o.tabIndex = on ? 0 : -1;
      $(o.getAttribute('aria-controls')).hidden = !on;
    });
    clearInterval(flowTimer);
    if (tab.id === 'xt-2') startFlow();
  }
  function startFlow() {
    var steps = all('#flow li'), i = 0;
    function show() { steps.forEach(function (s, j) { s.classList.toggle('on', reduced || j <= i); }); }
    show();
    if (reduced) return;
    flowTimer = setInterval(function () { i = (i + 1) % steps.length; show(); }, 1400);
  }
  tabs.forEach(function (tab, i) {
    tab.tabIndex = i === 0 ? 0 : -1;
    $(tab.getAttribute('aria-controls')).setAttribute('tabindex', '0');
    tab.addEventListener('click', function () { selectTab(tab); });
    tab.addEventListener('keydown', function (e) {
      var n = null;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') n = tabs[(i + 1) % tabs.length];
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') n = tabs[(i + tabs.length - 1) % tabs.length];
      else if (e.key === 'Home') n = tabs[0];
      else if (e.key === 'End') n = tabs[tabs.length - 1];
      if (n) { e.preventDefault(); n.focus(); selectTab(n); }
    });
  });

  /* ---------- confidentiality router ---------- */
  var segs = all('#router .seg button'), routerClass = 2;
  function why(max, c) {
    if (c === 3) return d('whyLocal');
    if (max === 1) return d('whyZdr');
    return c === 1 ? d('whyDpa') : d('whyDpaZdr');
  }
  function renderRouter() {
    var n = 0;
    segs.forEach(function (b) {
      var on = +b.getAttribute('data-c') === routerClass;
      b.setAttribute('aria-checked', on ? 'true' : 'false');
      b.tabIndex = on ? 0 : -1;
    });
    all('#providers li').forEach(function (li) {
      var max = +li.getAttribute('data-max'), ok = max >= routerClass;
      if (ok) n++;
      li.classList.toggle('ok', ok);
      li.classList.toggle('no', !ok);
      li.querySelector('.state').textContent = ok ? d('allowed') : d('blocked') + ': ' + why(max, routerClass);
    });
    $('routerOut').textContent = d('routerOut').replace('{c}', L(G.CLASSES[routerClass])).replace('{n}', String(n));
    $('router').setAttribute('data-class', String(routerClass));
  }
  segs.forEach(function (b, i) {
    b.addEventListener('click', function () { routerClass = +b.getAttribute('data-c'); renderRouter(); });
    b.addEventListener('keydown', function (e) {
      var n = null;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') n = segs[Math.min(segs.length - 1, i + 1)];
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') n = segs[Math.max(0, i - 1)];
      if (n) { e.preventDefault(); n.focus(); n.click(); }
    });
  });

  /* ---------- deadline calculator demo ---------- */
  var dlBtns = all('#deadline .dl-picks button'), dlIndex = 0;
  function dayOf(pair) { return pair[0] + ' · ' + L(G.DAYS[pair[1]]); }
  function renderDeadline() {
    var s = G.DEADLINES[dlIndex];
    dlBtns.forEach(function (b) { b.setAttribute('aria-pressed', +b.getAttribute('data-d') === dlIndex ? 'true' : 'false'); });
    var rows = [
      [d('dlServed'), dayOf(s.served), ''],
      [d('dlStart'), dayOf(s.start), d('dlStartNote')],
      [d('dlLast'), dayOf(s.last), s.why ? L(s.why) : d('dlSame'), s.why ? 'warn' : ''],
      [d('dlEnd'), dayOf(s.end), s.why ? d('dlMoved') : '', 'end']
    ];
    var list = $('dlSteps');
    list.replaceChildren.apply(list, rows.map(function (r, i) {
      return h('li', { 'class': r[3] || null, style: 'animation-delay:' + (i * 140) + 'ms' }, [
        h('span', null, [r[0]]), h('b', null, [r[1]]), r[2] ? h('em', null, [r[2]]) : null
      ]);
    }));
  }
  dlBtns.forEach(function (b) {
    b.addEventListener('click', function () { dlIndex = +b.getAttribute('data-d'); renderDeadline(); });
  });

  /* ---------- comparison ---------- */
  var vsIndex = 2, fullOpen = false;
  function cell(c, cls) {
    var kids = [h('span', { 'class': 'st ' + c[0], title: c[0] === 'u' ? d('notFound') : null }, [L(G.ST[c[0]])])];
    var refs = c[2] || [];
    if (refs.length) {
      var sup = h('sup', null, ['[']);
      refs.forEach(function (n, j) {
        if (j) sup.appendChild(document.createTextNode(','));
        var a = h('a', { href: '#izvor-' + n, title: d('source') + ' ' + n }, [String(n)]);
        a.addEventListener('click', function () { $('izvori').open = true; });
        sup.appendChild(a);
      });
      sup.appendChild(document.createTextNode((c[3] ? '†' : '') + ']'));
      kids.push(document.createTextNode(' '), sup);
    }
    if (c[1]) kids.push(h('span', { 'class': 'cell-note' }, [L(c[1])]));
    return h('td', { 'class': cls || null }, kids);
  }
  function markChips() {
    all('#versus .vs-chips button').forEach(function (b) { b.setAttribute('aria-pressed', +b.getAttribute('data-i') === vsIndex ? 'true' : 'false'); });
  }
  function renderChips() {
    ['rs', 'w'].forEach(function (g) {
      var box = $(g === 'rs' ? 'vsRs' : 'vsW');
      var chips = [];
      G.COLS.forEach(function (col, i) {
        if (col.g !== g) return;
        var b = h('button', { type: 'button', 'data-i': String(i) }, [col.name, h('small', null, [L(col.sub)])]);
        b.addEventListener('click', function () { vsIndex = i; markChips(); renderVersus(); });
        chips.push(b);
      });
      box.replaceChildren.apply(box, chips);
    });
    markChips();
  }
  function renderVersus() {
    var col = G.COLS[vsIndex], table = $('vsTable');
    var a = 0, a2 = 0, b = 0, b2 = 0, total = 0;
    var body = h('tbody');
    G.ROWS.forEach(function (r) {
      if (r.g) { body.appendChild(h('tr', { 'class': 'group' }, [h('th', { colspan: '3' }, [L(r.g)])])); return; }
      total++;
      var us = r.c[0], them = r.c[vsIndex];
      if (us[0] === 'y') a++; else if (us[0] === 'p') a2++;
      if (them[0] === 'y') b++; else if (them[0] === 'p') b2++;
      body.appendChild(h('tr', null, [h('th', { scope: 'row' }, [L(r.l)]), cell(us, 'us'), cell(them)]));
    });
    table.replaceChildren(
      h('thead', null, [h('tr', null, [
        h('th', { scope: 'col' }, [d('feature')]),
        h('th', { scope: 'col', 'class': 'us' }, ['Glava']),
        h('th', { scope: 'col' }, [col.name])
      ])]), body);
    $('vsScore').textContent = d('score').replace('{t}', total).replace('{a}', a).replace('{a2}', a2)
      .replace('{name}', col.name).replace('{b}', b).replace('{b2}', b2);
  }
  function renderMatrix() {
    var table = $('matrix');
    var head = h('tr', null, [h('th', { scope: 'col' }, [d('feature')])].concat(G.COLS.map(function (c, i) {
      return h('th', { scope: 'col', 'class': i === 0 ? 'us' : null }, [c.name, h('small', null, [L(c.sub)])]);
    })));
    var body = h('tbody');
    G.ROWS.forEach(function (r) {
      if (r.g) { body.appendChild(h('tr', { 'class': 'group' }, [h('th', { colspan: String(G.COLS.length + 1) }, [L(r.g)])])); return; }
      body.appendChild(h('tr', null, [h('th', { scope: 'row' }, [L(r.l)])].concat(r.c.map(function (c, i) {
        return cell(c, i === 0 ? 'us' : null);
      }))));
    });
    table.replaceChildren(h('thead', null, [head]), body);
  }
  function renderFullBtn() {
    $('fullBtn').textContent = d(fullOpen ? 'fullHide' : 'fullShow');
    $('fullBtn').setAttribute('aria-expanded', fullOpen ? 'true' : 'false');
    $('fullWrap').hidden = !fullOpen;
  }
  $('fullBtn').addEventListener('click', function () { fullOpen = !fullOpen; renderFullBtn(); });
  (function sources() {
    var list = $('sourceList');
    G.SOURCES.forEach(function (urls, i) {
      var li = h('li', { id: 'izvor-' + (i + 1) });
      urls.forEach(function (u, j) {
        if (j) li.appendChild(h('br'));
        li.appendChild(h('a', { href: u, target: '_blank', rel: 'noopener noreferrer' }, [u.replace(/^https:\/\//, '')]));
      });
      list.appendChild(li);
    });
  })();

  /* ---------- lightbox ---------- */
  var lb = $('lightbox'), lbImg = $('lbImg');
  function openLightbox(img) {
    lbImg.src = img.currentSrc || img.src; lbImg.alt = img.alt;
    if (lb.showModal) lb.showModal(); else window.open(img.src, '_blank');
  }
  all('.shot img').forEach(function (img) {
    img.setAttribute('tabindex', '0');
    img.setAttribute('role', 'button');
    img.addEventListener('click', function () { openLightbox(img); });
    img.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openLightbox(img); }
    });
  });
  $('lbClose').addEventListener('click', function () { lb.close(); });
  lb.addEventListener('click', function (e) { if (e.target === lb) lb.close(); });

  /* ---------- sign-up form: prepares an e-mail, sends nothing by itself ---------- */
  var form = $('form'), done = $('formDone'), err = $('formErr');
  var MAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  function val(name) { return (form.elements[name].value || '').trim(); }
  function mailBody() {
    var lines = [
      d('mName') + ': ' + val('name'),
      d('mFirm') + ': ' + val('firm'),
      d('mBar') + ': ' + val('bar'),
      d('mEmail') + ': ' + val('email')
    ];
    if (val('phone')) lines.push(d('mPhone') + ': ' + val('phone'));
    lines.push(d('mSize') + ': ' + val('size'));
    lines.push(d('mMode') + ': ' + d('mode_' + val('mode')));
    if (val('msg')) lines.push('', d('mMsg') + ':', val('msg'));
    return lines.join('\n');
  }
  function prepareMail() {
    var body = mailBody();
    $('mailText').value = d('mailSubject') + '\n\n' + body;
    $('mailLink').href = 'mailto:' + G.MAIL + '?subject=' + encodeURIComponent(d('mailSubject')) +
      '&body=' + encodeURIComponent(body.replace(/\n/g, '\r\n'));
  }
  all('input[required]', form).forEach(function (i) {
    i.addEventListener('input', function () { i.removeAttribute('aria-invalid'); err.hidden = true; });
  });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    all('input[required]', form).forEach(function (i) {
      var v = i.value.trim();
      i.setAttribute('aria-invalid', !v || (i.type === 'email' && !MAIL_RE.test(v)) ? 'true' : 'false');
    });
    var first = form.querySelector('[aria-invalid="true"]');
    err.hidden = !first;
    if (first) { first.focus(); return; }
    prepareMail();
    form.classList.add('sent');
    done.hidden = false;
    done.focus();
    $('mailLink').click();
  });
  $('copyBtn').addEventListener('click', function () {
    var ta = $('mailText'), btn = $('copyBtn');
    ta.select();
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(ta.value).then(function () {
        btn.textContent = d('copied');
        setTimeout(function () { btn.textContent = d('copy'); }, 1800);
      }, function () {});
    }
  });
  $('backBtn').addEventListener('click', function () {
    form.classList.remove('sent'); done.hidden = true; form.elements.name.focus();
  });

  /* ---------- render everything that depends on language ---------- */
  function renderAll() {
    renderDemoQs();
    if (demoStarted) runDemo(demoIndex, true);
    renderRouter();
    renderDeadline();
    renderChips();
    renderVersus();
    renderMatrix();
    renderFullBtn();
    $('copyBtn').textContent = d('copy');
    if (form.classList.contains('sent')) prepareMail();
    all('.shot img').forEach(function (img) { img.setAttribute('aria-label', d('enlarge') + ': ' + img.alt); });
  }

  collect();
  onScroll();
  applyLang(initialLang(), false);
  initReveal();
})();
