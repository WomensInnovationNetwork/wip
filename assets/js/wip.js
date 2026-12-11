/* ==========================================================================
   Women in Power — shared page behavior

   Two things live here:
     1. Theme control  — light / dark / follow the system, remembered.
     2. Journey explorer — the interactive mentor and mentee walkthroughs.
     6. Event highlights reel, and 7. event gallery, for networking/<event>/.

   Both are progressive enhancements. With JavaScript off, the theme follows
   the operating system and every journey renders in full as a plain list.
   ========================================================================== */
(function () {
  'use strict';

  document.documentElement.classList.add('has-js');

  /* ======================================================================
     1. THEME
     The <head> of each page runs a tiny inline snippet that applies the
     stored choice before first paint. This wires up the button.
     ====================================================================== */

  var STORE = 'wip-theme';
  var ORDER = ['auto', 'light', 'dark'];

  var ICONS = {
    auto:  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 3v18"/><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor" stroke="none"/></svg>',
    light: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4.5"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4"/></svg>',
    dark:  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/></svg>'
  };
  var LABEL = { auto: 'Auto', light: 'Light', dark: 'Dark' };

  function read() {
    try {
      var v = localStorage.getItem(STORE);
      return ORDER.indexOf(v) > -1 ? v : 'auto';
    } catch (e) { return 'auto'; }   // private mode, blocked storage
  }

  function write(v) {
    try {
      if (v === 'auto') localStorage.removeItem(STORE);
      else localStorage.setItem(STORE, v);
    } catch (e) { /* nothing we can do, and nothing that breaks */ }
  }

  function apply(mode) {
    if (mode === 'auto') document.documentElement.removeAttribute('data-theme');
    else document.documentElement.setAttribute('data-theme', mode);
  }

  function paintButton(btn, mode) {
    btn.innerHTML = ICONS[mode] + '<span>' + LABEL[mode] + '</span>';
    btn.setAttribute('aria-label', 'Color theme: ' + LABEL[mode] + '. Activate to change.');
    btn.title = 'Color theme: ' + LABEL[mode];
  }

  function initTheme() {
    var buttons = document.querySelectorAll('[data-theme-toggle]');
    if (!buttons.length) return;
    var mode = read();
    apply(mode);
    Array.prototype.forEach.call(buttons, function (btn) {
      paintButton(btn, mode);
      btn.addEventListener('click', function () {
        mode = ORDER[(ORDER.indexOf(mode) + 1) % ORDER.length];
        apply(mode);
        write(mode);
        Array.prototype.forEach.call(buttons, function (b) { paintButton(b, mode); });
      });
    });
  }

  /* ======================================================================
     2. JOURNEY EXPLORER

     Reads its content from the markup already on the page — the four
     <ol class="timeline"> journeys inside .je-source — so there is exactly
     one copy of the words, and it still reads correctly with JS off.
     ====================================================================== */

  function text(el, sel) {
    var n = el.querySelector(sel);
    return n ? n.textContent.trim() : '';
  }

  function parseJourneys(root) {
    var map = {};
    Array.prototype.forEach.call(root.querySelectorAll('.je-journey'), function (j) {
      var key = j.getAttribute('data-tier') + '-' + j.getAttribute('data-role');
      map[key] = {
        total: j.getAttribute('data-total') || '',
        // The label shown on the step's pill, e.g. "Circuits · Circuit Member".
        // Owned by the markup so renaming a track never means editing JS.
        name:  j.getAttribute('data-name') || '',
        steps: Array.prototype.map.call(j.querySelectorAll('li'), function (li) {
          var title = text(li, '.tl-title');
          return {
            when:  text(li, '.tl-when'),
            title: title,
            body:  li.querySelector('.tl-body') ? li.querySelector('.tl-body').innerHTML : '',
            time:  text(li, '.tl-time'),
            label: li.getAttribute('data-label') || title
          };
        })
      };
    });
    return map;
  }

  function initExplorer(root) {
    var source = root.querySelector('.je-source');
    if (!source) return;

    var journeys = parseJourneys(source);
    var rail   = root.querySelector('.je-rail');
    var panel  = root.querySelector('.je-panel');
    var elWhen = root.querySelector('.je-when');
    var elTitle= root.querySelector('.je-title');
    var elBody = root.querySelector('.je-body');
    var elTags = root.querySelector('.je-tags');
    var elCount= root.querySelector('.je-count');
    var elTotal= root.querySelector('.je-total');
    var bar    = root.querySelector('.je-bar > i');
    var prev   = root.querySelector('[data-je-prev]');
    var next   = root.querySelector('[data-je-next]');
    if (!rail || !panel) return;

    var tier = root.getAttribute('data-tier') || '1';
    var role = root.getAttribute('data-role') || 'mentee';
    var index = 0;
    var firstPaint = true;

    function current() { return journeys[tier + '-' + role] || { steps: [], total: '' }; }

    /* --- Render the rail of step dots --------------------------------- */
    function buildRail() {
      var steps = current().steps;
      rail.innerHTML = '';
      steps.forEach(function (s, i) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'je-step';
        b.setAttribute('role', 'tab');           // tabs must be owned directly
        b.id = 'je-tab-' + i;                    // by the tablist, so no <li>
        b.setAttribute('aria-controls', panel.id);
        b.innerHTML = '<span class="je-dot">' + (i + 1) + '</span>' +
                      '<span class="je-lbl">' + s.label + '</span>';
        b.addEventListener('click', function () { go(i); });
        rail.appendChild(b);
      });
    }

    /* --- Paint the selected step -------------------------------------- */
    function paint() {
      var j = current();
      var steps = j.steps;
      if (!steps.length) return;
      if (index > steps.length - 1) index = steps.length - 1;
      var s = steps[index];

      Array.prototype.forEach.call(rail.querySelectorAll('.je-step'), function (b, i) {
        var selected = i === index;
        b.setAttribute('aria-selected', selected ? 'true' : 'false');
        b.tabIndex = selected ? 0 : -1;                 // roving tabindex
        if (i < index) b.setAttribute('data-state', 'done');
        else b.removeAttribute('data-state');
      });

      elWhen.textContent  = s.when;
      elTitle.textContent = s.title;
      elBody.innerHTML    = s.body;
      elTags.innerHTML    = (s.time ? '<span class="pill pill-neutral">' + s.time + '</span>' : '') +
        (j.name ? '<span class="pill ' + (tier === '1' ? 'pill-t1' : 'pill-t2') + '">' + j.name + '</span>' : '');
      elCount.textContent = 'Step ' + (index + 1) + ' of ' + steps.length;
      if (elTotal) elTotal.textContent = j.total;
      if (bar) bar.style.width = ((index + 1) / steps.length * 100) + '%';
      if (prev) prev.disabled = index === 0;
      if (next) next.disabled = index === steps.length - 1;

      panel.setAttribute('aria-labelledby', 'je-tab-' + index);
      panel.setAttribute('data-anim', 'in');
      window.setTimeout(function () { panel.removeAttribute('data-anim'); }, 350);

      // Keep the active dot in view by scrolling THE RAIL, never the page.
      // scrollIntoView({block:'nearest'}) looks harmless but scrolls the
      // nearest scrollable ancestor in both axes — on load, with the rail
      // below the fold, that drags the whole page down to it. Setting
      // rail.scrollLeft cannot move the page. Skipped on first paint so
      // arriving at the page never moves anything at all.
      var active = rail.querySelector('.je-step[aria-selected="true"]');
      if (active && !firstPaint) {
        var target = active.offsetLeft - (rail.clientWidth - active.offsetWidth) / 2;
        target = Math.max(0, Math.min(target, rail.scrollWidth - rail.clientWidth));
        // Assigning scrollLeft rather than scrollTo({behavior}): .je-rail
        // already carries scroll-behavior:smooth in CSS, so this animates
        // where that is supported and jumps where it is not, instead of
        // silently doing nothing.
        rail.scrollLeft = target;
      }
      firstPaint = false;
    }

    function go(i, focusDot) {
      var steps = current().steps;
      index = Math.max(0, Math.min(i, steps.length - 1));
      paint();
      if (focusDot) {
        var active = rail.querySelector('.je-step[aria-selected="true"]');
        if (active) active.focus();
      }
    }

    /* --- Keyboard: standard tablist behavior -------------------------- */
    rail.addEventListener('keydown', function (e) {
      var n = current().steps.length;
      var k = e.key;
      if (k === 'ArrowRight' || k === 'ArrowDown')      go((index + 1) % n, true);
      else if (k === 'ArrowLeft' || k === 'ArrowUp')    go((index - 1 + n) % n, true);
      else if (k === 'Home')                            go(0, true);
      else if (k === 'End')                             go(n - 1, true);
      else return;
      e.preventDefault();
    });

    if (prev) prev.addEventListener('click', function () { go(index - 1); });
    if (next) next.addEventListener('click', function () { go(index + 1); });

    /* --- Segmented controls -------------------------------------------- */
    Array.prototype.forEach.call(root.querySelectorAll('.seg'), function (seg) {
      var btns = seg.querySelectorAll('.seg-btn');
      function select(btn) {
        Array.prototype.forEach.call(btns, function (b) {
          var on = b === btn;
          b.setAttribute('aria-checked', on ? 'true' : 'false');
          b.tabIndex = on ? 0 : -1;
        });
        if (btn.hasAttribute('data-tier')) tier = btn.getAttribute('data-tier');
        if (btn.hasAttribute('data-role')) role = btn.getAttribute('data-role');
        root.setAttribute('data-tier', tier);
        root.setAttribute('data-role', role);
        index = 0;
        buildRail();
        rail.scrollLeft = 0;
        paint();
      }
      Array.prototype.forEach.call(btns, function (b) {
        b.addEventListener('click', function () { select(b); });
      });
      seg.addEventListener('keydown', function (e) {
        var list = Array.prototype.slice.call(btns);
        var cur = list.indexOf(document.activeElement);
        if (cur < 0) return;
        var to;
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') to = (cur + 1) % list.length;
        else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') to = (cur - 1 + list.length) % list.length;
        else return;
        e.preventDefault();
        list[to].focus();
        select(list[to]);
      });
    });

    /* --- "Show every step" fallback view -------------------------------- */
    var toggleAll = root.querySelector('[data-je-showall]');
    if (toggleAll) {
      // The two labels are owned by the markup, like data-name above: one
      // explorer holds four mentoring journeys and another holds a single
      // six-step sequence, and "Show all four journeys" is wrong on the
      // second one. The fallbacks keep older markup working unchanged.
      var shutLbl = toggleAll.getAttribute('data-label-closed') || 'Show all four journeys as a list';
      var openLbl = toggleAll.getAttribute('data-label-open')   || 'Hide the full list';
      toggleAll.addEventListener('click', function () {
        var open = source.classList.toggle('is-open');
        toggleAll.setAttribute('aria-expanded', open ? 'true' : 'false');
        toggleAll.textContent = open ? openLbl : shutLbl;
      });
    }

    buildRail();
    paint();
  }

  /* ======================================================================
     3. BACK TO TOP

     Visibility is driven by a passive scroll listener coalesced with
     requestAnimationFrame, so at most one check runs per frame.

     On activation we scroll to the top AND move focus there. Scrolling alone
     leaves a keyboard or screen-reader user's focus stranded where they were,
     so the next Tab would drop them back down the page.
     ====================================================================== */

  /* An unconditional jump to the top.

     window.scrollTo(0, 0) is NOT unconditional: it inherits
     `html { scroll-behavior: smooth }` from the stylesheet, so it animates —
     and if that animation does not run, nothing moves at all. `behavior:
     'auto'` is no better; per spec it means "use the CSS value". Three
     strategies in order of reliability, each verified before falling
     through to the next. */
  function hardJumpToTop() {
    var root = document.documentElement;
    function atTop() { return (window.pageYOffset || root.scrollTop || 0) === 0; }

    // behavior:'instant' is the only form that ignores CSS scroll-behavior.
    // Older engines reject the enum value, hence the try.
    try { window.scrollTo({ top: 0, left: 0, behavior: 'instant' }); } catch (e) { /* fall through */ }
    if (atTop()) return;

    // Next: neutralise the stylesheet's smooth for one call.
    var prev = root.style.scrollBehavior;
    root.style.scrollBehavior = 'auto';
    window.scrollTo(0, 0);
    root.style.scrollBehavior = prev;
    if (atTop()) return;

    // Last resort, for anything that ignored both of the above.
    root.scrollTop = 0;
    if (document.body) document.body.scrollTop = 0;
  }

  function initToTop() {
    var btn = document.querySelector('.to-top');
    if (!btn) return;

    var target = document.getElementById('top') || document.body;
    var shown = false;
    var ticking = false;

    function evaluate() {
      ticking = false;
      // Show once the reader is roughly a screenful down, so it never
      // covers content on a short page or at the top of a long one.
      var trigger = Math.max(400, window.innerHeight * 0.9);
      var should = (window.pageYOffset || document.documentElement.scrollTop) > trigger;
      if (should !== shown) {
        shown = should;
        btn.classList.toggle('is-visible', shown);
      }
    }

    function onScroll() {
      // Coalesce to one check per frame rather than one per scroll event.
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(evaluate);
      }
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    evaluate();

    btn.addEventListener('click', function (e) {
      e.preventDefault();
      var reduce = window.matchMedia &&
                   window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      var start = window.pageYOffset || document.documentElement.scrollTop;

      // Focus BEFORE scrolling, not after. Moving focus cancels an in-flight
      // smooth scroll, so doing it afterwards starts the animation and then
      // immediately kills it — the button appears to do nothing at all.
      // Scrolling without moving focus is not an option either: it strands a
      // keyboard or screen-reader user where they were, so their next Tab
      // drops them back down the page. tabindex is added only for the
      // duration of the focus, so the header never joins the tab order.
      if (!target.hasAttribute('tabindex')) {
        target.setAttribute('tabindex', '-1');
        target.addEventListener('blur', function once() {
          target.removeAttribute('tabindex');
          target.removeEventListener('blur', once);
        });
      }
      target.focus({ preventScroll: true });

      if (reduce) hardJumpToTop();
      else window.scrollTo({ top: 0, behavior: 'smooth' });

      // Guarantee arrival. Check every 150ms until the page is at the top.
      // If the position has not moved since the last check, the smooth
      // scroll either never started or stalled part-way (a background tab,
      // an embedded browser that is not painting frames, a stray handler),
      // so jump the rest of the way. A scroll that is still moving is left
      // alone, so a real animation is never cut short. Gives up after 3s.
      var last = start, checks = 0;
      (function watch() {
        window.setTimeout(function () {
          var now = window.pageYOffset || document.documentElement.scrollTop;
          if (now <= 0) return;
          if (now === last || ++checks > 20) { hardJumpToTop(); return; }
          last = now;
          watch();
        }, 150);
      })();
    });
  }

  /* ======================================================================
     4. COMMUNITY ROSTER

     Renders assets/data/people.json into a searchable list. Built for the
     thousand-name case, not the ten-name case:

       * Names live in JSON, never in the markup. Adding people is a data
         edit — it can be exported straight from the attendance tracker.
       * The list is built once into a DocumentFragment. Filtering then only
         toggles the `hidden` attribute, so typing never re-renders the DOM.
       * Search is debounced and matches on a pre-lowercased key, so we are
         not calling toLowerCase() a thousand times per keystroke.
       * The count is in an aria-live region, because for a screen reader
         "847 of 1,024" is the only signal that filtering did anything.
     ====================================================================== */

  function initRoster(root) {
    var list    = root.querySelector('.roster');
    var input   = root.querySelector('.roster-q');
    var count   = root.querySelector('.roster-count');
    var chips   = root.querySelectorAll('.chip[data-filter]');
    var empty   = root.querySelector('.roster-empty');
    var src     = root.getAttribute('data-src');
    if (!list || !src) return;

    var items = [];        // { el, key, roles }
    var filter = 'all';
    var query = '';
    var timer = null;

    function nf(n) { return n.toLocaleString('en-US'); }

    function apply() {
      var shown = 0;
      for (var i = 0; i < items.length; i++) {
        var it = items[i];
        var ok = (filter === 'all' || it.roles.indexOf(filter) > -1) &&
                 (query === '' || it.key.indexOf(query) > -1);
        if (ok) { shown++; if (it.el.hidden) it.el.hidden = false; }
        else if (!it.el.hidden) { it.el.hidden = true; }
      }
      if (count) {
        count.textContent = (shown === items.length)
          ? nf(items.length) + (items.length === 1 ? ' person' : ' people')
          : 'Showing ' + nf(shown) + ' of ' + nf(items.length);
      }
      if (empty) empty.hidden = shown !== 0 || items.length === 0;
    }

    function build(people) {
      var frag = document.createDocumentFragment();
      people.forEach(function (p) {
        var li = document.createElement('li');
        var name = document.createElement('span');
        name.className = 'r-name';
        name.textContent = p.name;
        li.appendChild(name);

        var bits = [];
        if (p.roles && p.roles.length) {
          bits.push(p.roles.map(function (r) {
            return r.charAt(0).toUpperCase() + r.slice(1);
          }).join(' & '));
        }
        if (p.cohorts && p.cohorts.length) bits.push(p.cohorts.join(', '));
        if (bits.length) {
          var meta = document.createElement('span');
          meta.className = 'r-meta';
          meta.textContent = bits.join(' · ');
          li.appendChild(meta);
        }

        frag.appendChild(li);
        items.push({ el: li, key: p.name.toLowerCase(), roles: p.roles || [] });
      });
      list.appendChild(frag);
      apply();
    }

    if (input) {
      input.addEventListener('input', function () {
        window.clearTimeout(timer);
        timer = window.setTimeout(function () {
          query = input.value.trim().toLowerCase();
          apply();
        }, 120);
      });
    }

    Array.prototype.forEach.call(chips, function (chip) {
      chip.addEventListener('click', function () {
        filter = chip.getAttribute('data-filter');
        Array.prototype.forEach.call(chips, function (c) {
          c.setAttribute('aria-pressed', c === chip ? 'true' : 'false');
        });
        apply();
      });
    });

    fetch(src)
      .then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.json();
      })
      .then(function (data) {
        var people = (data && data.people) || [];
        people.sort(function (a, b) { return a.name.localeCompare(b.name, 'en'); });
        build(people);
      })
      .catch(function () {
        if (count) count.textContent = 'The list could not be loaded just now.';
        if (empty) empty.hidden = true;
      });
  }

  /* ======================================================================
     5. LEADERSHIP PHOTOS

     Each avatar carries data-photo="firstname-lastname.jpg". We preload it
     and only insert the <img> once it has actually loaded, so a person
     without a photo yet shows her initials cleanly — no broken image icon,
     no layout shift, nothing to edit in the HTML when a photo arrives.
     ====================================================================== */

  function initPeoplePhotos() {
    var avatars = document.querySelectorAll('.person-avatar[data-photo]');
    if (!avatars.length) return;
    var base = document.body.getAttribute('data-photo-base') || '';

    Array.prototype.forEach.call(avatars, function (av) {
      var file = av.getAttribute('data-photo');
      if (!file) return;
      var probe = new Image();
      probe.onload = function () {
        var img = document.createElement('img');
        img.src = base + file;
        img.alt = '';                 // the name sits right beside it
        img.loading = 'lazy';
        img.decoding = 'async';
        av.appendChild(img);
      };
      probe.src = base + file;
    });
  }

  /* ====================================================================== */


  /* ======================================================================
     Reveal on scroll, and arrows that nudge.
     The styles live in wip.css section 5c. The head of every page adds
     .rv-on to <html>; this marks each element .in as it comes into view.
     ====================================================================== */

  var REVEAL_SEL = '.section-head, .card, .stat, .person, .takeaway, .slot, .keydate';

  function initReveal() {
    var root = document.documentElement;
    window.WIP_REVEAL = true;
    if (!root.classList.contains('rv-on')) return;
    if (!('IntersectionObserver' in window)) { root.classList.remove('rv-on'); return; }

    var els = document.querySelectorAll(REVEAL_SEL);
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add('in');
        io.unobserve(e.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });

    Array.prototype.forEach.call(els, function (el) {
      // Items in the same row arrive one after another, capped so the
      // fifth card never waits long.
      var i = 0, s = el.previousElementSibling;
      while (s) { if (s.matches(REVEAL_SEL)) i++; s = s.previousElementSibling; }
      if (i) el.style.setProperty('--rv-delay', Math.min(i, 5) * 80 + 'ms');
      io.observe(el);
    });

    window.addEventListener('beforeprint', function () {
      Array.prototype.forEach.call(els, function (el) { el.classList.add('in'); });
    });
  }

  function initArrows() {
    var cls = { '\u2192': 'arr-r', '\u2190': 'arr-l', '\u2193': 'arr-d' };
    Array.prototype.forEach.call(document.querySelectorAll('.btn, .je-btn'), function (btn) {
      Array.prototype.slice.call(btn.childNodes).forEach(function (node) {
        if (node.nodeType !== 3 || !/[\u2190\u2192\u2193]/.test(node.nodeValue)) return;
        var frag = document.createDocumentFragment();
        node.nodeValue.split(/([\u2190\u2192\u2193])/).forEach(function (part) {
          if (!part) return;
          if (cls[part]) {
            var span = document.createElement('span');
            span.className = 'arr ' + cls[part];
            span.setAttribute('aria-hidden', 'true');
            span.textContent = part;
            frag.appendChild(span);
          } else {
            frag.appendChild(document.createTextNode(part));
          }
        });
        btn.replaceChild(frag, node);
      });
    });
  }

  /* ======================================================================
     6. EVENT HIGHLIGHTS REEL

     Turns a scrollable strip of .reel-slide figures into one stage where
     the slides crossfade on their own. Without JavaScript the strip is
     still there and scrolls, so nothing is lost.

     It only moves when someone can see it: never off screen, never in a
     hidden tab, never under the pointer or while it holds focus. With
     "reduce motion" set it waits for the reader to press play. A video
     slide plays (muted) when its turn comes and hands on when it ends.
     ====================================================================== */

  function initReel(root) {
    var stage = root.querySelector('.reel-stage');
    var slides = Array.prototype.slice.call(root.querySelectorAll('.reel-slide'));
    if (!stage || slides.length < 2) return;

    var MS = parseInt(root.getAttribute('data-interval'), 10) || 4000;
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var i = 0, timer = null;
    var userPaused = reduce, hover = false, focused = false, inView = false;

    root.classList.add('is-live');
    stage.setAttribute('aria-live', 'off');
    slides.forEach(function (s, n) {
      // The blurred backdrop. A relative url() in a custom property resolves
      // against the stylesheet that uses it (assets/css/), not the page, so
      // the address is made absolute here, from the page.
      var bg = s.getAttribute('data-bg');
      if (bg) s.style.setProperty('--bg', 'url("' + new URL(bg, document.baseURI).href + '")');
      s.setAttribute('role', 'group');
      s.setAttribute('aria-roledescription', 'slide');
      s.setAttribute('aria-label', (n + 1) + ' of ' + slides.length);
    });

    var bar = document.createElement('div');
    bar.className = 'reel-bar';
    bar.innerHTML =
      '<button type="button" class="reel-btn" data-reel-play aria-pressed="false"></button>' +
      '<div class="reel-dots" role="group" aria-label="Choose a highlight"></div>' +
      '<button type="button" class="reel-btn" data-reel-step="-1" aria-label="Previous highlight">&larr;</button>' +
      '<button type="button" class="reel-btn" data-reel-step="1" aria-label="Next highlight">&rarr;</button>';
    root.appendChild(bar);
    var playBtn = bar.querySelector('[data-reel-play]');
    var dotsBox = bar.querySelector('.reel-dots');
    var dots = slides.map(function (s, n) {
      var d = document.createElement('button');
      d.type = 'button'; d.className = 'reel-dot';
      d.setAttribute('aria-label', 'Highlight ' + (n + 1));
      d.addEventListener('click', function () { go(n); });
      dotsBox.appendChild(d);
      return d;
    });

    function video(s) { return s.querySelector('video'); }
    function running() { return !userPaused && !hover && !focused && inView && !document.hidden; }

    // Restart the progress fill on the current dot: dropping and re-adding
    // aria-current re-creates the ::after, which restarts its animation.
    function restartFill() {
      dots.forEach(function (d) { d.removeAttribute('aria-current'); });
      void dotsBox.offsetWidth;
      dots[i].setAttribute('aria-current', 'true');
    }

    function schedule() {
      window.clearTimeout(timer);
      if (!running()) return;
      var v = video(slides[i]);
      if (v) {
        v.muted = true;
        root.style.setProperty('--reel-ms', (isFinite(v.duration) && v.duration ? v.duration : 12) + 's');
        var p = v.play(); if (p && p.catch) p.catch(function () {});
        v.onended = function () { if (running()) go(i + 1); };
      } else {
        root.style.setProperty('--reel-ms', (MS / 1000) + 's');
        timer = window.setTimeout(function () { go(i + 1); }, MS);
      }
    }

    function go(n) {
      var old = video(slides[i]); if (old) { old.pause(); old.onended = null; }
      slides[i].classList.remove('is-on');
      i = (n + slides.length) % slides.length;
      slides[i].classList.add('is-on');
      var v = video(slides[i]); if (v) v.currentTime = 0;
      restartFill();
      schedule();
    }

    function sync() {
      var on = running();
      root.classList.toggle('is-paused', !on);
      // A rotating region must not chatter at a screen reader; a still one may speak.
      stage.setAttribute('aria-live', on ? 'off' : 'polite');
      playBtn.textContent = userPaused ? 'Play' : 'Pause';
      playBtn.setAttribute('aria-pressed', String(userPaused));
      playBtn.setAttribute('aria-label', userPaused ? 'Play the highlights' : 'Pause the highlights');
      if (on) { restartFill(); schedule(); }
      else {
        window.clearTimeout(timer);
        var v = video(slides[i]); if (v && !v.paused && userPaused) v.pause();
      }
    }

    playBtn.addEventListener('click', function () { userPaused = !userPaused; sync(); });
    Array.prototype.forEach.call(bar.querySelectorAll('[data-reel-step]'), function (b) {
      b.addEventListener('click', function () { go(i + parseInt(b.getAttribute('data-reel-step'), 10)); });
    });
    stage.addEventListener('mouseenter', function () { hover = true; sync(); });
    stage.addEventListener('mouseleave', function () { hover = false; sync(); });
    root.addEventListener('focusin', function (e) { if (stage.contains(e.target)) { focused = true; sync(); } });
    root.addEventListener('focusout', function (e) { if (!stage.contains(e.relatedTarget)) { focused = false; sync(); } });
    document.addEventListener('visibilitychange', sync);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) { inView = en[0].isIntersecting; sync(); }, { threshold: 0.4 }).observe(stage);
    } else { inView = true; }

    slides[0].classList.add('is-on');
    dots[0].setAttribute('aria-current', 'true');
    sync();
  }

  /* ======================================================================
     7. EVENT GALLERY

     Without JavaScript every thumbnail is a link to its full-size photo,
     and that is a complete page. This adds the group filters and a viewer
     with Download, a shareable link (#p47) and a takedown request.

     The page supplies three things on .gallery: data-event ("PPCC 2026",
     used in the takedown email), data-slug (the download filename prefix)
     and data-takedown (the address requests go to).
     ====================================================================== */

  function initGallery(root) {
    var EVENT = root.getAttribute('data-event') || 'event';
    var SLUG = root.getAttribute('data-slug') || 'photo';
    var TAKEDOWN = root.getAttribute('data-takedown') || '';
    var groups = Array.prototype.slice.call(root.querySelectorAll('.gal-group'));
    var titles = {};
    groups.forEach(function (g) { titles[g.getAttribute('data-group')] = g.querySelector('h2').firstChild.textContent.trim(); });

    /* --- Filters ------------------------------------------------------- */
    var chips = Array.prototype.slice.call(root.querySelectorAll('.gal-filters .chip'));
    chips.forEach(function (c) {
      c.addEventListener('click', function () {
        var f = c.getAttribute('data-filter');
        chips.forEach(function (x) { x.setAttribute('aria-pressed', String(x === c)); });
        groups.forEach(function (g) { g.hidden = !(f === 'all' || g.getAttribute('data-group') === f); });
      });
    });

    /* --- The viewer ---------------------------------------------------- */
    var lb = document.createElement('dialog');
    if (typeof lb.showModal !== 'function') return;   // very old browser: the links still work
    lb.className = 'lb';
    lb.setAttribute('aria-label', 'Photo viewer');
    lb.innerHTML =
      '<div class="lb-in">' +
        '<div class="lb-top"><p class="lb-title"></p>' +
          '<button type="button" class="lb-btn" data-lb-close>Close <span aria-hidden="true">&times;</span></button></div>' +
        '<div class="lb-stage"><img alt="">' +
          '<button type="button" class="lb-btn lb-nav lb-prev" data-lb-step="-1" aria-label="Previous photo">&lsaquo;</button>' +
          '<button type="button" class="lb-btn lb-nav lb-next" data-lb-step="1" aria-label="Next photo">&rsaquo;</button></div>' +
        '<div class="lb-bot"><span></span><div class="lb-actions">' +
          '<a class="lb-btn" data-lb-dl download>Download</a>' +
          '<button type="button" class="lb-btn" data-lb-link>Copy link</button>' +
          (TAKEDOWN ? '<a class="lb-btn" data-lb-take>Ask to take it down</a>' : '') +
          '<span class="lb-copied" role="status"></span></div></div>' +
      '</div>';
    document.body.appendChild(lb);
    var img = lb.querySelector('.lb-stage img'), title = lb.querySelector('.lb-title'),
        dl = lb.querySelector('[data-lb-dl]'), take = lb.querySelector('[data-lb-take]'),
        copied = lb.querySelector('.lb-copied');
    var current = null;

    // Only photos whose group is showing, so next and previous follow the filter.
    function visible() {
      return Array.prototype.slice.call(root.querySelectorAll('.gal-group:not([hidden]) .gal a[data-n]'));
    }
    function show(a) {
      current = a;
      var n = a.getAttribute('data-n'), g = a.closest('.gal-group').getAttribute('data-group');
      img.src = a.getAttribute('href');
      img.alt = a.querySelector('img').alt;
      // No "of N": after a takedown the numbers have gaps, so a count would
      // read wrong (photo 402 of 400).
      title.innerHTML = '<b>Photo ' + n + '</b> &middot; ' + titles[g];
      dl.href = a.getAttribute('href');
      dl.setAttribute('download', 'women-in-power-' + SLUG + '-' + ('00' + n).slice(-3) + '.jpg');
      if (take) take.href = 'mailto:' + TAKEDOWN + '?subject=' + encodeURIComponent(EVENT + ' photo takedown: photo ' + n);
      copied.textContent = '';
      history.replaceState(null, '', '#p' + n);
    }
    function step(d) {
      var v = visible(), k = v.indexOf(current);
      if (k >= 0) show(v[(k + d + v.length) % v.length]);
    }
    function open(a) { show(a); if (!lb.open) lb.showModal(); }

    root.addEventListener('click', function (e) {
      var a = e.target.closest('.gal a[data-n]');
      if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;   // modified clicks open the photo as a plain link
      e.preventDefault(); open(a);
    });
    Array.prototype.forEach.call(lb.querySelectorAll('[data-lb-step]'), function (b) {
      b.addEventListener('click', function () { step(parseInt(b.getAttribute('data-lb-step'), 10)); });
    });
    lb.querySelector('[data-lb-close]').addEventListener('click', function () { lb.close(); });
    lb.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
    });
    // Clicking the dark area around the photo closes it, like most viewers.
    lb.addEventListener('click', function (e) { if (e.target === lb || e.target.classList.contains('lb-stage')) lb.close(); });
    lb.addEventListener('close', function () {
      var back = current; current = null;
      history.replaceState(null, '', location.pathname + location.search);
      if (back) { back.focus({ preventScroll: true }); back.closest('li').scrollIntoView({ block: 'nearest' }); }
    });
    lb.querySelector('[data-lb-link]').addEventListener('click', function () {
      var url = location.href;
      function ok() { copied.textContent = 'Link copied'; }
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(ok, function () { copied.textContent = url; });
      else copied.textContent = url;
    });

    // A shared link: #p47 opens photo 47.
    var m = /^#p(\d+)$/.exec(location.hash);
    if (m) { var a = root.querySelector('.gal a[data-n="' + m[1] + '"]'); if (a) open(a); }
  }

  function init() {
    initTheme();
    initReveal();
    initArrows();
    initToTop();
    initPeoplePhotos();
    Array.prototype.forEach.call(
      document.querySelectorAll('.roster-block'),
      initRoster
    );
    Array.prototype.forEach.call(
      document.querySelectorAll('.journey-explorer'),
      initExplorer
    );
    Array.prototype.forEach.call(document.querySelectorAll('.reel'), initReel);
    Array.prototype.forEach.call(document.querySelectorAll('.gallery'), initGallery);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
