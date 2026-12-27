/* =========================================================
   VEXEL — Creative Portfolio 2026
   Interactions: hero fit, nav, filters, case-study drawer,
   reveal, magnetic buttons, glow cards, contact form.
   ========================================================= */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer  = window.matchMedia('(pointer: fine)').matches;

  /* ---------------------------------------------------------
     1. Hero — fit the wordmark exactly to the container width
     --------------------------------------------------------- */
  var mark = document.querySelector('.hero__mark');
  var word = document.querySelector('.hero__word');
  var heroInner = document.querySelector('.hero__inner');

  function fitHero() {
    if (!mark || !word || !heroInner) return;

    // clientWidth includes the shell's own horizontal padding - subtract it,
    // or the wordmark overflows the column on narrow screens
    var cs = getComputedStyle(heroInner);
    var avail = heroInner.clientWidth
      - parseFloat(cs.paddingLeft || 0)
      - parseFloat(cs.paddingRight || 0);
    if (!avail) return;

    word.style.fontSize = '100px';
    var natural = word.getBoundingClientRect().width;
    if (!natural) return;

    // how wide the wordmark should sit: a confident inset on larger screens,
    // nearly edge-to-edge on phones (matches the cover plate's proportions)
    var ratio = avail < 620 ? 0.96 : 0.88;
    var size = Math.min((avail * ratio) / natural * 100, 700);

    var hero = document.querySelector('.hero');
    var apply = function (px) {
      word.style.fontSize = px.toFixed(2) + 'px';
      mark.style.fontSize = px.toFixed(2) + 'px';
    };

    apply(size);

    // short viewports: if the hero overflows, shrink until it fits.
    // the word box is line-height (0.78) x font-size, so overflow / .78 is the overshoot.
    if (hero) {
      for (var i = 0; i < 4; i++) {
        // .hero clips its overflow, so scrollHeight lies; its rendered height does not
        var over = hero.getBoundingClientRect().height - window.innerHeight;
        if (over <= 1) break;
        size = Math.max(48, size - over / 0.78);
        apply(size);
      }
    }
  }

  var fitTimer;
  function queueFit() {
    clearTimeout(fitTimer);
    fitTimer = setTimeout(fitHero, 80);
  }

  fitHero();
  window.addEventListener('resize', queueFit);
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(fitHero);
  }
  window.addEventListener('load', fitHero);

  /* ---------------------------------------------------------
     2. Nav — stuck state, current section, mobile menu
     --------------------------------------------------------- */
  var nav = document.getElementById('nav');
  var burger = document.getElementById('burger');
  var mobileMenu = document.getElementById('mobileMenu');
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav__link'));

  function onScroll() {
    if (!nav) return;
    nav.classList.toggle('is-stuck', window.scrollY > 24);
    if (window.scrollY < 160) {
      navLinks.forEach(function (l) { l.classList.remove('is-current'); });
    }
  }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  function closeMenu() {
    if (!burger || !mobileMenu) return;
    burger.setAttribute('aria-expanded', 'false');
    burger.setAttribute('aria-label', 'Open menu');
    mobileMenu.hidden = true;
    document.body.classList.remove('is-menu-open');
  }

  if (burger && mobileMenu) {
    burger.addEventListener('click', function () {
      var open = burger.getAttribute('aria-expanded') === 'true';
      burger.setAttribute('aria-expanded', String(!open));
      burger.setAttribute('aria-label', open ? 'Open menu' : 'Close menu');
      mobileMenu.hidden = open;
      document.body.classList.toggle('is-menu-open', !open);
    });
    mobileMenu.addEventListener('click', function (e) {
      if (e.target.closest('a')) closeMenu();
    });
  }

  // current section in nav
  var sections = ['work', 'services', 'about']
    .map(function (id) { return document.getElementById(id); })
    .filter(Boolean);

  if ('IntersectionObserver' in window && sections.length) {
    var navObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        navLinks.forEach(function (l) {
          l.classList.toggle('is-current', l.getAttribute('href') === '#' + entry.target.id);
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(function (s) { navObs.observe(s); });
  }

  /* ---------------------------------------------------------
     3. Reveal on scroll
     --------------------------------------------------------- */
  var revealTargets = document.querySelectorAll(
    '.sec-head, .card, .service, .contact__head, .form, .about__visual, .about__copy > *, .toolkit, .hero__tagline'
  );

  if ('IntersectionObserver' in window && !reduceMotion) {
    var revObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        el.classList.add('reveal');
        var siblings = el.parentElement ? Array.prototype.slice.call(el.parentElement.children) : [];
        var idx = Math.max(0, siblings.indexOf(el));
        el.style.transitionDelay = Math.min(idx * 70, 320) + 'ms';
        requestAnimationFrame(function () { el.classList.add('is-in'); });
        revObs.unobserve(el);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    Array.prototype.forEach.call(revealTargets, function (el) { revObs.observe(el); });
  }

  /* ---------------------------------------------------------
     4. Work filters
     --------------------------------------------------------- */
  var chips = Array.prototype.slice.call(document.querySelectorAll('.chip'));
  var cards = Array.prototype.slice.call(document.querySelectorAll('.card'));
  var emptyMsg = document.getElementById('gridEmpty');

  chips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      var filter = chip.dataset.filter;
      chips.forEach(function (c) {
        var on = c === chip;
        c.classList.toggle('is-active', on);
        c.setAttribute('aria-selected', String(on));
      });

      var shown = 0;
      cards.forEach(function (card) {
        var cats = (card.dataset.cat || '').split(' ');
        var match = filter === 'all' || cats.indexOf(filter) !== -1;
        card.classList.toggle('is-hidden', !match);
        if (match) shown++;
      });

      if (emptyMsg) emptyMsg.hidden = shown > 0;
    });
  });

  /* ---------------------------------------------------------
     5. Case-study drawer
     --------------------------------------------------------- */
  var drawer = document.getElementById('caseDrawer');
  var panel = drawer ? drawer.querySelector('.drawer__panel') : null;
  var body = document.getElementById('drawerBody');
  var indexLabel = document.getElementById('drawerIndex');
  var lastFocused = null;

  function focusables() {
    if (!panel) return [];
    return Array.prototype.slice.call(
      panel.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')
    ).filter(function (el) { return el.offsetParent !== null; });
  }

  function openCase(id) {
    var tpl = document.getElementById('cs-' + id);
    if (!tpl || !drawer || !body) return;

    lastFocused = document.activeElement;
    body.innerHTML = '';
    body.appendChild(tpl.content.cloneNode(true));

    var kicker = body.querySelector('.cs__kicker');
    if (indexLabel && kicker) {
      indexLabel.textContent = kicker.textContent.split('·')[0].trim() + ' — Case Study';
    }

    drawer.classList.add('is-open');
    drawer.setAttribute('aria-hidden', 'false');
    document.body.classList.add('is-locked');
    body.scrollTop = 0;

    setTimeout(function () {
      if (panel) panel.focus({ preventScroll: true });
    }, 60);
  }

  function closeCase() {
    if (!drawer) return;
    drawer.classList.remove('is-open');
    drawer.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('is-locked');
    if (lastFocused && lastFocused.focus) lastFocused.focus({ preventScroll: true });
  }

  if (drawer) {
    drawer.addEventListener('click', function (e) {
      if (e.target.closest('[data-close]')) closeCase();
    });

    document.addEventListener('keydown', function (e) {
      if (!drawer.classList.contains('is-open')) return;
      if (e.key === 'Escape') { closeCase(); return; }
      if (e.key !== 'Tab') return;

      var list = focusables();
      if (!list.length) return;
      var first = list[0];
      var last = list[list.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault(); last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault(); first.focus();
      }
    });
  }

  cards.forEach(function (card) {
    var btn = card.querySelector('.card__btn');
    if (!btn) return;
    btn.addEventListener('click', function () { openCase(card.dataset.project); });
  });

  /* ---------------------------------------------------------
     6. Magnetic buttons
     --------------------------------------------------------- */
  if (finePointer && !reduceMotion) {
    Array.prototype.forEach.call(document.querySelectorAll('[data-magnetic]'), function (el) {
      var strength = 0.22;
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        var dx = (e.clientX - (r.left + r.width / 2)) * strength;
        var dy = (e.clientY - (r.top + r.height / 2)) * strength;
        el.style.transform = 'translate(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px)';
      });
      el.addEventListener('pointerleave', function () {
        el.style.transform = '';
      });
    });
  }

  /* ---------------------------------------------------------
     7. Glow cards (cursor-tracked)
     --------------------------------------------------------- */
  if (finePointer) {
    Array.prototype.forEach.call(document.querySelectorAll('[data-glow]'), function (el) {
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        el.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        el.style.setProperty('--my', (e.clientY - r.top) + 'px');
      });
    });
  }

  /* ---------------------------------------------------------
     8. Contact form — instant validation
     --------------------------------------------------------- */
  var form = document.getElementById('contactForm');
  var done = document.getElementById('formDone');

  if (form) {
    var fields = {
      name: form.querySelector('#fName'),
      email: form.querySelector('#fEmail'),
      message: form.querySelector('#fMsg')
    };

    function setError(input, msg) {
      var wrap = input.closest('.field');
      var err = wrap ? wrap.querySelector('.field__err') : null;
      if (wrap) wrap.classList.toggle('has-error', Boolean(msg));
      if (err) err.textContent = msg || '';
      input.setAttribute('aria-invalid', msg ? 'true' : 'false');
      return !msg;
    }

    function validateName() {
      var v = fields.name.value.trim();
      if (!v) return setError(fields.name, 'Your name is required.');
      if (v.length < 2) return setError(fields.name, 'That looks a little short.');
      return setError(fields.name, '');
    }
    function validateEmail() {
      var v = fields.email.value.trim();
      if (!v) return setError(fields.email, 'An email is required so I can reply.');
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return setError(fields.email, 'That email does not look complete.');
      return setError(fields.email, '');
    }
    function validateMessage() {
      var v = fields.message.value.trim();
      if (!v) return setError(fields.message, 'Tell me a little about the project.');
      if (v.length < 10) return setError(fields.message, 'A sentence or two is enough — ten characters minimum.');
      return setError(fields.message, '');
    }

    fields.name.addEventListener('blur', validateName);
    fields.email.addEventListener('blur', validateEmail);
    fields.message.addEventListener('blur', validateMessage);

    fields.name.addEventListener('input', function () {
      if (fields.name.closest('.field').classList.contains('has-error')) validateName();
    });
    fields.email.addEventListener('input', function () {
      if (fields.email.closest('.field').classList.contains('has-error')) validateEmail();
    });
    fields.message.addEventListener('input', function () {
      if (fields.message.closest('.field').classList.contains('has-error')) validateMessage();
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = [validateName(), validateEmail(), validateMessage()].every(Boolean);
      if (!ok) {
        var bad = form.querySelector('.has-error input, .has-error textarea');
        if (bad) bad.focus();
        return;
      }
      // No backend is wired in this build — see 06-README.txt.
      Array.prototype.forEach.call(form.querySelectorAll('.field, .form__foot'), function (el) {
        el.hidden = true;
      });
      if (done) {
        done.hidden = false;
        done.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
      }
    });
  }

  /* ---------------------------------------------------------
     9. Placeholder social links — no handle set yet
     --------------------------------------------------------- */
  Array.prototype.forEach.call(document.querySelectorAll('a[data-social]'), function (a) {
    if (a.getAttribute('href') === '#') {
      a.addEventListener('click', function (e) { e.preventDefault(); });
    }
  });

})();
