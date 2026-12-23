(function () {
  'use strict';

  var $ = function (s, root) { return (root || document).querySelector(s); };
  var reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- helpers ---------- */
  // Builds DOM nodes. Text is always inserted as text, so JSON content cannot inject HTML.
  function h(tag, attrs) {
    var node = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      var v = attrs[k];
      if (v === null || v === undefined || v === false) return;
      if (k.indexOf('on') === 0) node.addEventListener(k.slice(2), v);
      else node.setAttribute(k, v === true ? '' : v);
    });
    Array.prototype.slice.call(arguments, 2).forEach(function add(c) {
      if (Array.isArray(c)) c.forEach(add);
      else if (c !== null && c !== undefined && c !== false && c !== '') node.append(c);
    });
    return node;
  }
  function has(v) {
    if (Array.isArray(v)) return v.some(has);
    if (v && typeof v === 'object') return Object.keys(v).some(function (k) { return has(v[k]); });
    return typeof v === 'string' ? v.trim() !== '' : Boolean(v);
  }
  function list(v) { return Array.isArray(v) ? v.filter(has) : []; }
  // Allows only web, mail and relative links.
  function safeUrl(u) {
    if (!has(u)) return '';
    return /^(https?:|mailto:)/i.test(u) || !/^[a-z][a-z0-9+.-]*:/i.test(u) ? u : '';
  }
  function ext(label, url, cls) {
    return safeUrl(url) ? h('a', { href: safeUrl(url), class: cls, target: '_blank', rel: 'noopener noreferrer' }, label) : null;
  }
  function chips(items, cls) {
    items = list(items);
    return items.length ? h('ul', { class: cls || 'chips' }, items.map(function (i) { return h('li', {}, i); })) : null;
  }
  function section(id, title) {
    var wrap = h('div', { class: 'wrap' }, title ? h('h2', { id: id + '-h' }, title) : null,
      Array.prototype.slice.call(arguments, 2));
    return h('section', { id: id, class: 'section', 'aria-labelledby': title ? id + '-h' : null }, wrap);
  }

  var ICONS = {
    github: 'M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.61.07-.61 1 .07 1.53 1.03 1.53 1.03.9 1.52 2.34 1.08 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.02a9.6 9.6 0 0 1 5 0c1.91-1.29 2.75-1.02 2.75-1.02.55 1.38.2 2.4.1 2.65.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.68-4.57 4.93.36.31.68.92.68 1.85v2.74c0 .27.18.58.69.48A10 10 0 0 0 12 2z',
    linkedin: 'M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9h4v12H3zM10 9h3.8v1.7h.05c.53-1 1.83-2.05 3.77-2.05C21.6 8.65 22 11.3 22 14.3V21h-4v-5.9c0-1.4 0-3.2-1.95-3.2s-2.25 1.52-2.25 3.1v6h-4z',
    email: 'M3 5h18a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zm9 7.2L4.5 7H4v1l8 5.6L20 8V7h-.5z'
  };
  function icon(name) {
    var ns = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    var path = document.createElementNS(ns, 'path');
    path.setAttribute('d', ICONS[name]);
    svg.append(path);
    return svg;
  }
  function socials(p) {
    return [['github', p.github, 'GitHub'], ['linkedin', p.linkedin, 'LinkedIn'], ['email', p.email && 'mailto:' + p.email, 'Email']]
      .filter(function (s) { return safeUrl(s[1]); })
      .map(function (s) {
        var mail = s[0] === 'email';
        return h('a', { class: 'icon', href: s[1], 'aria-label': s[2], target: mail ? null : '_blank', rel: mail ? null : 'noopener noreferrer' }, icon(s[0]));
      });
  }
  function resumeBtn(p, cls, shortOnMobile) {
    if (!safeUrl(p.resume)) return null;
    var label = shortOnMobile ? [h('span', { class: 'long' }, 'Download '), 'Résumé'] : 'Download Résumé';
    return h('a', { class: cls, href: p.resume, download: (p.name || 'resume').replace(/\s+/g, '-') + '-Resume.pdf', 'aria-label': 'Download Résumé' }, label);
  }

  /* ---------- section renderers (each returns null when there is no data) ---------- */
  function hero(d) {
    var p = d.profile;
    return h('section', { id: 'home', class: 'hero' }, h('div', { class: 'wrap' },
      h('div', { class: 'hero-grid' },
        has(p.photo) ? h('div', { class: 'photo' }, h('img', { src: p.photo, alt: p.photoAlt || p.name, width: 720, height: 720 })) : null,
        h('div', {},
          has(p.availability) ? h('span', { class: 'badge' }, p.availability) : null,
          h('h1', {}, p.name),
          has(p.targetRole) ? h('p', { class: 'role' },
            h('span', { class: 'sr-only' }, p.targetRole),
            h('span', { id: 'typed', 'aria-hidden': 'true' }),
            reduced ? null : h('span', { class: 'caret', 'aria-hidden': 'true' })) : null,
          h('p', { class: 'value' }, p.valueProposition),
          h('div', { class: 'actions hero-actions' },
            list(d.projects).length ? h('a', { class: 'btn primary', href: '#projects' }, 'View Projects') : null,
            resumeBtn(p, 'btn'), socials(p)))),
      list(d.highlights).length ? h('ul', { class: 'highlights', 'aria-label': 'Highlights' },
        list(d.highlights).map(function (t) { return h('li', {}, t); })) : null));
  }

  function projectCard(pr) {
    return h('article', { class: 'card' },
      has(pr.screenshot) ? h('img', { class: 'shot', src: pr.screenshot, alt: pr.screenshotAlt || 'Screenshot of ' + pr.title, loading: 'lazy', width: 640, height: 360 }) : null,
      chips(pr.domains, 'tags'),
      h('h3', {}, pr.title),
      has(pr.period) ? h('p', { class: 'meta' }, pr.period) : null,
      has(pr.problem) ? [h('p', { class: 'label' }, 'Problem'), h('p', {}, pr.problem)] : null,
      has(pr.solution) ? [h('p', { class: 'label' }, 'Solution'), h('p', {}, pr.solution)] : null,
      chips(pr.stack),
      h('div', { class: 'actions' },
        ext('Live Demo', pr.demo, 'btn small primary'),
        ext('GitHub', pr.github, 'btn small'),
        h('button', { type: 'button', class: 'btn small', 'aria-haspopup': 'dialog', 'aria-label': 'View Case Study: ' + pr.title, onclick: function () { openModal(pr, this); } }, 'View Case Study')));
  }

  function projects(d) {
    var all = list(d.projects);
    if (!all.length) return null;
    var preferred = ['Data Pipelines', 'Database Design', 'Backend APIs', 'NLP', 'GenAI', 'ML', 'DL', 'RAG', 'Agentic AI'];
    var found = [];
    all.forEach(function (p) { list(p.domains).forEach(function (x) { if (found.indexOf(x) < 0) found.push(x); }); });
    var rank = function (x) { var i = preferred.indexOf(x); return i < 0 ? preferred.length : i; };
    found.sort(function (a, b) { return rank(a) - rank(b); });

    var active = 'All', query = '';
    var grid = h('div', { class: 'grid' });
    var status = h('p', { class: 'meta', role: 'status' });
    var filters = h('div', { class: 'filters', role: 'group', 'aria-label': 'Filter projects by domain' },
      ['All'].concat(found).map(function (name) {
        return h('button', { type: 'button', class: 'btn small', 'aria-pressed': String(name === 'All'), onclick: function () {
          active = name;
          Array.prototype.forEach.call(filters.children, function (b) { b.setAttribute('aria-pressed', String(b.textContent === name)); });
          draw();
        } }, name);
      }));
    var search = h('input', { type: 'search', class: 'field search', placeholder: 'Search title, stack or keyword', 'aria-label': 'Search projects', oninput: function () { query = this.value.trim().toLowerCase(); draw(); } });

    function draw() {
      var shown = all.filter(function (p) {
        var text = [p.title].concat(list(p.stack), list(p.keywords), list(p.domains)).join(' ').toLowerCase();
        return (active === 'All' || list(p.domains).indexOf(active) > -1) && text.indexOf(query) > -1;
      });
      grid.replaceChildren.apply(grid, shown.map(projectCard));
      status.textContent = shown.length ? shown.length + (shown.length === 1 ? ' project' : ' projects') : 'No projects match. Try another filter or search term.';
    }
    draw();
    return section('projects', 'Featured Projects', h('div', { class: 'toolbar' }, filters, search), status, grid);
  }

  function about(d) {
    var text = list([].concat(d.about || []));
    var langs = list(d.spokenLanguages);
    if (!text.length) return null;
    return section('about', 'About Me', text.map(function (t) { return h('p', {}, t); }),
      langs.length ? h('p', { class: 'meta' }, 'Languages: ' + langs.join(', ')) : null);
  }

  function skills(d) {
    var groups = list(d.skills).filter(function (g) { return list(g.items).length; });
    if (!groups.length) return null;
    return section('skills', 'Technical Skills', h('div', { class: 'grid' }, groups.map(function (g) {
      return h('div', { class: 'card' }, h('h3', {}, g.category), chips(g.items));
    })));
  }

  function capstone(d) {
    var c = d.capstone || {};
    if (!has(c.title)) return null;
    var cards = [['Problem', c.problem], ['Solution', c.solution], ['Evaluation', c.evaluation], ['My contribution', c.contribution], ['Limitations', c.limitations]]
      .filter(function (x) { return has(x[1]); })
      .map(function (x) { return h('div', { class: 'card' }, h('h3', {}, x[0]), h('p', {}, x[1])); });
    var links = list(c.links).map(function (l) { return ext(l.label, l.url, 'btn'); });
    return section('capstone', 'Flagship Capstone', h('div', { class: 'product' },
      h('h3', {}, c.title), has(c.tagline) ? h('p', {}, c.tagline) : null, chips(c.stack),
      list(c.architecture).length ? [h('h4', {}, 'Architecture'), h('ol', { class: 'flow' }, list(c.architecture).map(function (s) { return h('li', {}, s); }))] : null,
      h('div', { class: 'grid' }, cards), h('p', {}), h('div', { class: 'actions' }, links)));
  }

  function journey(d) {
    var items = list(d.journey);
    if (!items.length) return null;
    return section('journey', 'Training Journey & Internship', h('ol', { class: 'timeline' }, items.map(function (j) {
      return h('li', {}, h('div', { class: 'card' },
        chips([j.type], 'tags'), h('h3', {}, j.title),
        h('p', { class: 'meta' }, list([j.organisation, j.period]).join(' · ')),
        list(j.points).length ? h('ul', {}, list(j.points).map(function (t) { return h('li', {}, t); })) : null));
    })));
  }

  function education(d) {
    var items = list(d.education);
    if (!items.length) return null;
    return section('education', 'Education', h('div', { class: 'grid' }, items.map(function (e) {
      return h('div', { class: 'card' }, h('h3', {}, e.course), h('p', {}, e.institute),
        h('p', { class: 'meta' }, list([e.board, e.score, e.year]).join(' · ')));
    })));
  }

  function certifications(d) {
    var certs = list(d.certifications), ach = list(d.achievements);
    if (!certs.length && !ach.length) return null;
    var title = certs.length && ach.length ? 'Certifications & Achievements' : certs.length ? 'Certifications' : 'Achievements';
    return section('certifications', title,
      h('div', { class: 'grid' }, certs.map(function (c) {
        return h('div', { class: 'card' }, h('h3', {}, c.name), h('p', { class: 'meta' }, c.issuer), ext('View certificate', c.url));
      })),
      ach.length ? h('ul', {}, ach.map(function (a) { return h('li', {}, a); })) : null);
  }

  function blog(d) {
    var posts = list(d.blog);
    if (!posts.length) return null;
    return section('blog', 'Blog', h('div', { class: 'grid' }, posts.map(function (b) {
      return h('article', { class: 'card' }, h('h3', {}, b.title), has(b.date) ? h('p', { class: 'meta' }, b.date) : null, h('p', {}, b.summary), ext('Read post', b.url));
    })));
  }

  function contact(d) {
    var p = d.profile, c = d.contact || {};
    if (!has(p.email)) return null;
    var status = h('p', { class: 'status', role: 'status' });
    function field(name, label, el) {
      el.id = 'f-' + name; el.name = name; el.className = 'field'; el.required = true;
      var err = h('span', { class: 'err', id: 'e-' + name });
      el.setAttribute('aria-describedby', err.id);
      return h('div', {}, h('label', { for: el.id }, label, el), err);
    }
    var form = h('form', { novalidate: true },
      field('name', 'Name', h('input', { type: 'text', autocomplete: 'name', maxlength: 100 })),
      field('email', 'Email', h('input', { type: 'email', autocomplete: 'email', maxlength: 150 })),
      field('message', 'Message', h('textarea', { rows: 5, maxlength: 1500 })),
      h('button', { type: 'submit', class: 'btn primary' }, 'Send Message'), status);

    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      status.textContent = '';
      var bad = null;
      Array.prototype.forEach.call(form.querySelectorAll('.field'), function (el) {
        var v = el.value.trim(), msg = '';
        if (!v) msg = 'Please enter your ' + el.name + '.';
        else if (el.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) msg = 'Please enter a valid email address.';
        else if (el.name === 'message' && v.length < 10) msg = 'Please write at least 10 characters.';
        $('#e-' + el.name, form).textContent = msg;
        el.setAttribute('aria-invalid', String(Boolean(msg)));
        if (msg && !bad) bad = el;
      });
      if (bad) { bad.focus(); return; }

      var data = new FormData(form);
      function mailto() {
        location.href = 'mailto:' + p.email + '?subject=' + encodeURIComponent('Portfolio message from ' + data.get('name')) +
          '&body=' + encodeURIComponent(data.get('message') + '\n\n' + data.get('name') + '\n' + data.get('email'));
        status.textContent = 'Your email app should open with the message ready. Press send there. If nothing opens, write to ' + p.email + '.';
      }
      if (!/^https:\/\/formspree\.io\//.test(c.formspreeEndpoint || '')) { mailto(); return; }
      var button = $('button', form);
      button.disabled = true;
      fetch(c.formspreeEndpoint, { method: 'POST', body: data, headers: { Accept: 'application/json' } })
        .then(function (r) {
          if (!r.ok) throw new Error(r.status);
          form.reset();
          status.textContent = 'Thank you. Your message has been sent.';
        })
        .catch(mailto)
        .then(function () { button.disabled = false; });
    });

    return section('contact', 'Contact', h('div', { class: 'contact' },
      h('div', {}, h('p', {}, c.intro), h('p', {}, h('a', { href: 'mailto:' + p.email }, p.email)), h('div', { class: 'actions hero-actions' }, socials(p))),
      h('div', { class: 'card' }, form)));
  }

  /* ---------- header and footer ---------- */
  function header(d, ids) {
    var p = d.profile;
    var menu = h('ul', { class: 'menu', id: 'menu' },
      [['home', 'Home'], ['about', 'About'], ['skills', 'Skills'], ['projects', 'Projects'], ['capstone', 'Capstone'], ['contact', 'Contact']]
        .filter(function (l) { return ids.indexOf(l[0]) > -1; })
        .map(function (l) { return h('li', {}, h('a', { href: '#' + l[0] }, l[1])); }));
    var burger = h('button', { type: 'button', class: 'icon burger', 'aria-label': 'Menu', 'aria-expanded': 'false', 'aria-controls': 'menu' }, '☰');
    function setMenu(open) { menu.classList.toggle('open', open); burger.setAttribute('aria-expanded', String(open)); }
    burger.addEventListener('click', function () { setMenu(!menu.classList.contains('open')); });
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menu.classList.contains('open')) { setMenu(false); burger.focus(); }
    });

    var theme = h('button', { type: 'button', class: 'icon' });
    function paint() {
      var dark = document.documentElement.getAttribute('data-theme') === 'dark';
      theme.textContent = dark ? '☀' : '☾';
      theme.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
    }
    theme.addEventListener('click', function () {
      var next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      try { localStorage.setItem('theme', next); } catch (e) {}
      paint();
    });
    matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function (e) {
      var saved = null;
      try { saved = localStorage.getItem('theme'); } catch (err) {}
      if (!saved) { document.documentElement.setAttribute('data-theme', e.matches ? 'dark' : 'light'); paint(); }
    });
    paint();

    $('#header').replaceChildren(h('nav', { class: 'wrap nav', 'aria-label': 'Main' },
      h('a', { class: 'logo', href: '#home', 'aria-label': p.name + ', home' }, p.initials),
      menu, resumeBtn(p, 'btn small primary', true), theme, burger));
  }

  function footer(d) {
    var date = '';
    if (has(d.lastUpdated)) {
      var t = new Date(d.lastUpdated + 'T00:00:00');
      date = isNaN(t) ? d.lastUpdated : t.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
    }
    $('#footer').replaceChildren(h('div', { class: 'wrap' },
      h('div', {}, h('p', {}, '© ' + new Date().getFullYear() + ' ' + d.profile.name), date ? h('p', {}, 'Last updated: ' + date) : null),
      h('div', { class: 'actions' }, socials(d.profile))));
  }

  /* ---------- case study modal ---------- */
  var opener = null;
  function openModal(pr, from) {
    opener = from;
    var blocks = [['Problem', pr.problem], ['Solution', pr.solution], ['Stack', list(pr.stack)], ['Evaluation', pr.evaluation], ['My contribution', pr.contribution], ['Limitations', pr.limitations]]
      .filter(function (b) { return has(b[1]); })
      .map(function (b) { return [h('h4', {}, b[0]), Array.isArray(b[1]) ? chips(b[1]) : h('p', {}, b[1])]; });
    var close = h('button', { type: 'button', class: 'icon', 'aria-label': 'Close case study', onclick: closeModal }, '✕');
    var modal = $('#modal');
    modal.replaceChildren(h('div', { class: 'dialog', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'modal-title', tabindex: '-1' },
      h('div', { class: 'dialog-head' }, h('h3', { id: 'modal-title' }, pr.title), close),
      blocks,
      h('div', { class: 'actions' }, ext('Live Demo', pr.demo, 'btn small primary'), ext('GitHub', pr.github, 'btn small'))));
    modal.hidden = false;
    document.body.classList.add('locked');
    [$('#header'), $('#main'), $('#footer'), $('#toTop')].forEach(function (el) { el.inert = true; });
    close.focus();
  }
  function closeModal() {
    $('#modal').hidden = true;
    document.body.classList.remove('locked');
    [$('#header'), $('#main'), $('#footer'), $('#toTop')].forEach(function (el) { el.inert = false; });
    if (opener) opener.focus();
  }
  $('#modal').addEventListener('click', function (e) { if (e.target === this) closeModal(); });
  document.addEventListener('keydown', function (e) {
    var modal = $('#modal');
    if (modal.hidden) return;
    if (e.key === 'Escape') { closeModal(); return; }
    if (e.key !== 'Tab') return;
    var f = modal.querySelectorAll('a[href], button:not([disabled])');
    var first = f[0], last = f[f.length - 1], inside = modal.contains(document.activeElement);
    if (e.shiftKey && (!inside || document.activeElement === first)) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && (!inside || document.activeElement === last)) { e.preventDefault(); first.focus(); }
  });

  /* ---------- effects ---------- */
  function typeRole(text) {
    var el = $('#typed');
    if (!el) return;
    if (reduced) { el.textContent = text; return; }
    var i = 0, step = 1;
    (function tick() {
      i += step;
      el.textContent = text.slice(0, i) || '\u00a0';
      var wait = step > 0 ? 85 : 45;
      if (i >= text.length) { step = -1; wait = 3500; }
      else if (i <= 0) { step = 1; wait = 400; }
      setTimeout(tick, wait);
    })();
  }

  function scrollEffects() {
    var sections = Array.prototype.slice.call(document.querySelectorAll('main > section'));
    if ('IntersectionObserver' in window) {
      if (!reduced) {
        var reveal = new IntersectionObserver(function (entries) {
          entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('visible'); reveal.unobserve(e.target); } });
        }, { rootMargin: '0px 0px -60px 0px' });
        sections.slice(1).forEach(function (s) { s.classList.add('js-reveal'); reveal.observe(s); });
      }
      var links = Array.prototype.slice.call(document.querySelectorAll('.menu a'));
      var spy = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (!e.isIntersecting) return;
          links.forEach(function (a) {
            if (a.hash === '#' + e.target.id) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current');
          });
        });
      }, { rootMargin: '-40% 0px -55% 0px' });
      sections.forEach(function (s) { spy.observe(s); });
    }
    var top = $('#toTop');
    addEventListener('scroll', function () { top.hidden = scrollY < 500; }, { passive: true });
    top.addEventListener('click', function () {
      scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
      $('.logo').focus({ preventScroll: true });
    });
  }

  /* ---------- live GitHub repositories: any failure leaves the section out ---------- */
  function githubRepos(cfg) {
    if (!cfg || !cfg.enabled || !/^[a-z\d-]+$/i.test(cfg.username || '')) return;
    fetch('https://api.github.com/users/' + cfg.username + '/repos?sort=pushed&per_page=30')
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (repos) {
        var shown = repos.filter(function (r) { return !r.fork; }).slice(0, cfg.count || 4);
        if (!shown.length) return;
        var el = section('github', 'Latest on GitHub', h('div', { class: 'grid' }, shown.map(function (r) {
          return h('article', { class: 'card' }, h('h3', {}, ext(r.name, r.html_url)), r.description ? h('p', {}, r.description) : null,
            h('p', { class: 'meta' }, list([r.language, '★ ' + r.stargazers_count]).join(' · ')));
        })));
        var before = $('#contact');
        if (before) before.before(el); else $('#main').append(el);
      })
      .catch(function () {});
  }

  /* ---------- start ---------- */
  function render(d) {
    var p = d.profile;
    if (d.meta) {
      document.title = d.meta.title || document.title;
      [['meta[name="description"]', d.meta.description], ['meta[property="og:description"]', d.meta.description], ['meta[property="og:title"]', d.meta.title]]
        .forEach(function (m) { if (m[1]) $(m[0]).setAttribute('content', m[1]); });
    }
    if (has(p.initials)) {
      var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#1d4ed8"/><text x="32" y="42" font-size="28" font-family="Arial" font-weight="700" text-anchor="middle" fill="#fff">' +
        p.initials.replace(/[<>&]/g, '') + '</text></svg>';
      $('#favicon').href = 'data:image/svg+xml,' + encodeURIComponent(svg);
    }
    var parts = [hero, projects, about, skills, capstone, journey, education, certifications, blog, contact]
      .map(function (fn) { return fn(d); }).filter(Boolean);
    $('#main').replaceChildren.apply($('#main'), parts);
    header(d, parts.map(function (s) { return s.id; }));
    footer(d);
    typeRole(p.targetRole || '');
    scrollEffects();
    if (location.hash) { var target = document.getElementById(location.hash.slice(1)); if (target) { target.classList.add('visible'); target.scrollIntoView(); } }
    githubRepos(d.githubRepos);
  }

  fetch('data/portfolio.json', { cache: 'no-cache' })
    .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
    .then(render)
    .catch(function (err) {
      console.error(err);
      $('#main').replaceChildren(h('div', { class: 'wrap error', role: 'alert' },
        h('h1', {}, 'Sorry, the portfolio could not load'),
        h('p', {}, 'Please refresh the page. If you are viewing the files on your own computer, run a local server (see README) instead of double-clicking index.html.')));
    });
})();
