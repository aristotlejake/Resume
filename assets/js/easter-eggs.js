(function () {
  'use strict';

  if (window.matchMedia && window.matchMedia('print').matches) return;

  var reducedMotion = !!(window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var profileScan = null;

  // ----- Utilities -----

  function el(tag, cls) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    return node;
  }

  function rectInDocument(node) {
    var r = node.getBoundingClientRect();
    return {
      left: r.left + window.scrollX,
      top: r.top + window.scrollY,
      width: r.width,
      height: r.height,
      cx: r.left + window.scrollX + r.width / 2,
      cy: r.top + window.scrollY + r.height / 2
    };
  }

  function makeKeyboardActivatable(node, handler) {
    node.setAttribute('role', 'button');
    node.setAttribute('tabindex', '0');
    node.style.cursor = 'pointer';
    node.addEventListener('click', handler);
    node.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handler(e);
      }
    });
  }

  // ----- 1. Rocket launch -----

  function initRocket() {
    var icon = document.querySelector('#skills .section-title svg.icon');
    if (!icon) return;
    icon.setAttribute('aria-label', 'Launch (try clicking)');

    var launching = false;

    function launch() {
      mark('rocket');
      if (launching) return;
      launching = true;
      var origin = rectInDocument(icon);
      var rocket = el('div', 'ee-rocket');
      rocket.textContent = '🚀';
      rocket.style.left = origin.cx + 'px';
      rocket.style.top = origin.cy + 'px';
      document.body.appendChild(rocket);

      var dx = window.innerWidth * 0.85;
      var dy = -(window.innerHeight + origin.cy - window.scrollY) * 0.9;
      var duration = 1900;
      var start = performance.now();
      var lastParticle = 0;

      function tick(now) {
        var t = Math.min(1, (now - start) / duration);
        var ease = t * t;
        var x = dx * t;
        var y = dy * ease;
        rocket.style.transform = 'translate(' + x + 'px, ' + y + 'px) rotate(-45deg)';
        rocket.style.opacity = t > 0.85 ? (1 - t) / 0.15 : 1;

        if (now - lastParticle > 35) {
          spawnTrail(origin.cx + x + 4, origin.cy + y + 4);
          lastParticle = now;
        }

        if (t < 1) {
          requestAnimationFrame(tick);
        } else {
          rocket.remove();
          launching = false;
        }
      }
      requestAnimationFrame(tick);
    }

    function spawnTrail(x, y) {
      var p = el('div', 'ee-trail');
      p.style.left = x + 'px';
      p.style.top = y + 'px';
      document.body.appendChild(p);
      setTimeout(function () { p.remove(); }, 700);
    }

    makeKeyboardActivatable(icon, launch);
  }

  // ----- 2. Stamp (PASS / CERTIFIED / IN PROGRESS) -----
  // Fired by the click-anything registry below for audits and credentials.

  function stampOn(node, text, tone) {

      var r = rectInDocument(node);
      var stamp = el('div', 'ee-stamp');
      stamp.textContent = text || 'PASS ✓';
      if (tone) stamp.classList.add('ee-stamp--' + tone);
      stamp.style.left = r.cx + 'px';
      stamp.style.top = r.cy + 'px';
      document.body.appendChild(stamp);
      requestAnimationFrame(function () { stamp.classList.add('ee-stamp--in'); });

      var colors = ['#e63946', '#f1c40f', '#4fb3bf', '#2ecc71', '#9b59b6'];
      for (var i = 0; i < (tone || reducedMotion ? 0 : 18); i++) {
        var c = el('div', 'ee-confetti');
        var angle = Math.random() * Math.PI * 2;
        var dist = 50 + Math.random() * 90;
        c.style.left = r.cx + 'px';
        c.style.top = r.cy + 'px';
        c.style.background = colors[i % colors.length];
        c.style.setProperty('--dx', Math.cos(angle) * dist + 'px');
        c.style.setProperty('--dy', (Math.sin(angle) * dist - 20) + 'px');
        c.style.setProperty('--rot', (Math.random() * 720 - 360) + 'deg');
        c.style.animationDelay = (Math.random() * 60) + 'ms';
        document.body.appendChild(c);
        setTimeout((function (n) { return function () { n.remove(); }; })(c), 1100);
      }

      setTimeout(function () {
        stamp.classList.add('ee-stamp--out');
        setTimeout(function () { stamp.remove(); }, 500);
      }, 1300);
  }

  // ----- ACCESS GRANTED (Konami code) -----

  var accessFiring = false;

  function accessGranted(text, quiet) {
    if (accessFiring) return;
    accessFiring = true;
    var banner = el('div', 'ee-banner');
    var inner = el('div', 'ee-banner__inner');
    inner.textContent = text || '> ACCESS GRANTED';
    banner.appendChild(inner);
    var cursor = el('span', 'ee-banner__cursor');
    cursor.textContent = '_';
    inner.appendChild(cursor);
    document.body.appendChild(banner);
    requestAnimationFrame(function () { banner.classList.add('ee-banner--in'); });

    var bursts = (quiet || reducedMotion) ? 0 : 6;
    for (var b = 0; b < bursts; b++) {
      setTimeout(firework, b * 320);
    }

    setTimeout(function () {
      banner.classList.add('ee-banner--out');
      setTimeout(function () { banner.remove(); accessFiring = false; }, 600);
    }, 2600);
  }

  function firework() {
    var cx = window.scrollX + window.innerWidth * (0.2 + Math.random() * 0.6);
    var cy = window.scrollY + window.innerHeight * (0.2 + Math.random() * 0.5);
    var palette = ['#4fb3bf', '#67d0db', '#e63946', '#f1c40f', '#2ecc71', '#f39c12'];
    var color = palette[Math.floor(Math.random() * palette.length)];
    var count = 34;
    for (var i = 0; i < count; i++) {
      var p = el('div', 'ee-firework');
      var angle = (Math.PI * 2 * i) / count + Math.random() * 0.1;
      var dist = 70 + Math.random() * 90;
      p.style.left = cx + 'px';
      p.style.top = cy + 'px';
      p.style.background = color;
      p.style.setProperty('--dx', Math.cos(angle) * dist + 'px');
      p.style.setProperty('--dy', (Math.sin(angle) * dist) + 'px');
      document.body.appendChild(p);
      setTimeout((function (n) { return function () { n.remove(); }; })(p), 1300);
    }
  }

  // ----- 3. Konami code -----

  function initKonami() {
    var sequence = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown',
                    'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
    var pos = 0;

    document.addEventListener('keydown', function (e) {
      var tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || (e.target && e.target.isContentEditable)) return;
      var key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      if (key === sequence[pos]) {
        pos++;
        if (pos === sequence.length) {
          pos = 0;
          mark('konami');
          accessGranted();
        }
      } else {
        pos = (key === sequence[0]) ? 1 : 0;
      }
    });
  }

  // ----- 4. Profile scan: click user icon → scan line over photo + AUTHENTICATED -----

  function initProfileScan() {
    var icon = document.querySelector('#about .section-title svg.icon');
    var photo = document.querySelector('.profile-img');
    if (!icon || !photo) return;
    icon.setAttribute('aria-label', 'Authenticate (try clicking)');
    var scanning = false;

    function scan() {
      mark('scan');
      if (scanning) return;
      scanning = true;

      var photoRect = photo.getBoundingClientRect();
      var line = el('div', 'ee-scanline');
      line.style.left = (photoRect.left + window.scrollX) + 'px';
      line.style.top = (photoRect.top + window.scrollY) + 'px';
      line.style.width = photoRect.width + 'px';
      line.style.setProperty('--scan-distance', photoRect.height + 'px');
      document.body.appendChild(line);

      setTimeout(function () { line.remove(); }, 1300);

      setTimeout(function () {
        var r = photo.getBoundingClientRect();
        var badge = el('div', 'ee-auth');
        badge.innerHTML = '<span class="ee-auth__check">✓</span> AUTHENTICATED';
        badge.style.left = (r.left + window.scrollX + r.width / 2) + 'px';
        badge.style.top = (r.top + window.scrollY + r.height * 0.65) + 'px';
        document.body.appendChild(badge);
        requestAnimationFrame(function () { badge.classList.add('ee-auth--in'); });
        setTimeout(function () {
          badge.classList.add('ee-auth--out');
          setTimeout(function () { badge.remove(); scanning = false; }, 450);
        }, 1500);
      }, 1100);
    }

    makeKeyboardActivatable(icon, scan);
    profileScan = scan;
  }

  // ----- 5. CPU pulse: click cpu icon → concentric rings + sparkles -----

  function initCpuPulse() {
    var icon = document.querySelector('#ai .section-title svg.icon');
    if (!icon) return;
    icon.setAttribute('aria-label', 'Pulse (try clicking)');

    function pulse() {
      mark('cpu');
      var r = rectInDocument(icon);
      for (var i = 0; i < 3; i++) {
        (function (delay) {
          setTimeout(function () {
            var ring = el('div', 'ee-ring');
            ring.style.left = r.cx + 'px';
            ring.style.top = r.cy + 'px';
            document.body.appendChild(ring);
            setTimeout(function () { ring.remove(); }, 1300);
          }, delay);
        })(i * 220);
      }
      for (var s = 0; s < 9; s++) {
        var sparkle = el('div', 'ee-sparkle');
        sparkle.textContent = '✨';
        sparkle.style.left = r.cx + 'px';
        sparkle.style.top = r.cy + 'px';
        var jitterX = (Math.random() - 0.5) * 80;
        var jitterY = -(60 + Math.random() * 80);
        sparkle.style.setProperty('--dx', jitterX + 'px');
        sparkle.style.setProperty('--dy', jitterY + 'px');
        sparkle.style.animationDelay = (s * 60) + 'ms';
        document.body.appendChild(sparkle);
        setTimeout((function (n) { return function () { n.remove(); }; })(sparkle), 1600 + s * 60);
      }
    }

    makeKeyboardActivatable(icon, pulse);
  }

  // ----- 6. Briefcase years: click briefcase → year balloons fly up -----

  function initBriefcaseYears() {
    var icon = document.querySelector('#experience .section-title svg.icon');
    if (!icon) return;
    icon.setAttribute('aria-label', 'Career timeline (try clicking)');
    var years = ['2013', '2015', '2018', '2021', '2025'];

    function release() {
      mark('years');
      var r = rectInDocument(icon);
      years.forEach(function (year, i) {
        setTimeout(function () {
          var badge = el('div', 'ee-year');
          badge.textContent = year;
          badge.style.left = r.cx + 'px';
          badge.style.top = r.cy + 'px';
          var dx = (Math.random() - 0.5) * 220;
          var dy = -(140 + Math.random() * 100);
          badge.style.setProperty('--dx', dx + 'px');
          badge.style.setProperty('--dy', dy + 'px');
          document.body.appendChild(badge);
          setTimeout(function () { badge.remove(); }, 1700);
        }, i * 130);
      });
    }

    makeKeyboardActivatable(icon, release);
  }

  // ----- 7. Trophy achievement: click trophy → game-style banner -----

  function initTrophyAchievement() {
    var icon = document.querySelector('#achievements .section-title svg.icon');
    if (!icon) return;
    icon.setAttribute('aria-label', 'Unlock achievement (try clicking)');
    var titles = ['Easter Egg Hunter', 'Trophy Inspector', 'Resume Sleuth',
                  'Curious Recruiter', 'Keen Observer'];
    var showing = false;

    function unlock() {
      mark('trophy');
      if (showing) return;
      showing = true;
      var title = titles[Math.floor(Math.random() * titles.length)];

      var banner = el('div', 'ee-achievement');
      banner.innerHTML =
        '<div class="ee-achievement__icon">🏆</div>' +
        '<div class="ee-achievement__body">' +
        '<div class="ee-achievement__label">ACHIEVEMENT UNLOCKED</div>' +
        '<div class="ee-achievement__title"></div>' +
        '</div>';
      banner.querySelector('.ee-achievement__title').textContent = title;
      document.body.appendChild(banner);
      requestAnimationFrame(function () { banner.classList.add('ee-achievement--in'); });

      setTimeout(function () {
        banner.classList.add('ee-achievement--out');
        setTimeout(function () { banner.remove(); showing = false; }, 500);
      }, 2500);
    }

    makeKeyboardActivatable(icon, unlock);
  }

  // ----- 9. Core Competencies threat map: click globe → incoming attacks, all blocked -----

  function initCompetencyThreatMap() {
    var icon = document.querySelector('#competencies .section-title svg.icon');
    if (!icon) return;
    icon.setAttribute('aria-label', 'Threat map (try clicking)');
    var firing = false;

    function run() {
      mark('threatmap');
      if (firing) return;
      firing = true;
      var target = rectInDocument(icon);
      var total = 14;
      var blocked = 0;

      var counter = el('div', 'ee-threatcount');
      counter.textContent = 'THREATS BLOCKED: 0';
      counter.style.left = target.cx + 'px';
      counter.style.top = (target.cy - 28) + 'px';
      document.body.appendChild(counter);
      requestAnimationFrame(function () { counter.classList.add('ee-threatcount--in'); });

      for (var i = 0; i < total; i++) {
        (function (delay) {
          setTimeout(function () { launchThreat(); }, delay);
        })(i * 110);
      }

      function launchThreat() {
        // Origin: a random point on the viewport edge, in document coordinates.
        var vw = window.innerWidth, vh = window.innerHeight;
        var edge = Math.floor(Math.random() * 4), ox, oy;
        if (edge === 0) { ox = Math.random() * vw; oy = 0; }
        else if (edge === 1) { ox = vw; oy = Math.random() * vh; }
        else if (edge === 2) { ox = Math.random() * vw; oy = vh; }
        else { ox = 0; oy = Math.random() * vh; }
        ox += window.scrollX;
        oy += window.scrollY;

        var dx = target.cx - ox, dy = target.cy - oy;
        var dist = Math.sqrt(dx * dx + dy * dy);
        var angle = Math.atan2(dy, dx) * 180 / Math.PI;

        var line = el('div', 'ee-threat-line');
        line.style.left = ox + 'px';
        line.style.top = oy + 'px';
        line.style.width = dist + 'px';
        line.style.transform = 'rotate(' + angle + 'deg)';
        document.body.appendChild(line);

        var dot = el('div', 'ee-threat-dot');
        dot.style.left = ox + 'px';
        dot.style.top = oy + 'px';
        dot.style.setProperty('--dx', dx + 'px');
        dot.style.setProperty('--dy', dy + 'px');
        document.body.appendChild(dot);

        setTimeout(function () {
          line.remove();
          dot.remove();

          var pop = el('div', 'ee-threat-block');
          pop.textContent = '✓';
          pop.style.left = target.cx + 'px';
          pop.style.top = target.cy + 'px';
          document.body.appendChild(pop);
          requestAnimationFrame(function () { pop.classList.add('ee-threat-block--in'); });
          setTimeout(function () { pop.remove(); }, 600);

          blocked++;
          counter.textContent = 'THREATS BLOCKED: ' + blocked;
          if (blocked === total) setTimeout(finish, 250);
        }, 640);
      }

      function finish() {
        counter.textContent = '0 ACTIVE THREATS · SECURED';
        counter.classList.add('ee-threatcount--done');
        setTimeout(function () {
          counter.classList.add('ee-threatcount--out');
          setTimeout(function () { counter.remove(); firing = false; }, 500);
        }, 1200);
      }
    }

    makeKeyboardActivatable(icon, run);
  }

  // ----- 10. Click anything -----
  // Every chip, logo, bullet, date and heading reacts with something that
  // fits it. Links and buttons are never intercepted, and a text selection
  // suppresses the reaction so copying from the page still works.

  var layer = null;

  function fxLayer() {
    if (!layer) {
      layer = el('div', 'ee-layer');
      layer.setAttribute('aria-hidden', 'true');
      document.body.appendChild(layer);
    }
    return layer;
  }

  function spawn(cls, text, x, y, ms) {
    var n = el('div', cls);
    if (text) n.textContent = text;
    n.style.left = x + 'px';
    n.style.top = y + 'px';
    fxLayer().appendChild(n);
    setTimeout(function () { n.remove(); }, ms);
    return n;
  }

  function center(node) {
    var r = node.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2, r: r };
  }

  var sayNode = null, sayTimer = 0;

  // Terminal-style caption above the clicked element.
  function say(node, text, tone) {
    if (sayNode) { sayNode.remove(); clearTimeout(sayTimer); }
    var c = center(node);
    var n = el('div', 'ee-say' + (tone ? ' ee-say--' + tone : ''));
    n.textContent = text;
    fxLayer().appendChild(n);
    var w = n.offsetWidth, h = n.offsetHeight;
    var x = Math.max(8, Math.min(window.innerWidth - w - 8, c.x - w / 2));
    var y = c.r.top - h - 10;
    if (y < 8) y = c.r.bottom + 10;
    n.style.left = x + 'px';
    n.style.top = y + 'px';
    requestAnimationFrame(function () { n.classList.add('ee-say--in'); });
    sayNode = n;
    sayTimer = setTimeout(function () {
      n.classList.remove('ee-say--in');
      setTimeout(function () { n.remove(); if (sayNode === n) sayNode = null; }, 250);
    }, 1700 + text.length * 22);
  }

  function burst(node, emoji, count) {
    var c = center(node);
    for (var i = 0; i < (count || 7); i++) {
      var p = spawn('ee-pop', emoji, c.x, c.y, 1200);
      var angle = -Math.PI * (0.15 + 0.7 * Math.random());
      var dist = 50 + Math.random() * 70;
      p.style.setProperty('--dx', Math.cos(angle) * dist + 'px');
      p.style.setProperty('--dy', Math.sin(angle) * dist + 'px');
      p.style.animationDelay = (i * 35) + 'ms';
    }
  }

  // Emoji crosses the viewport at the clicked element's height. Most vehicle
  // emoji face left, so the default is right-to-left; pass rtl=false for ✈️.
  function fly(node, emoji, rtl, lift) {
    var c = center(node);
    var p = spawn('ee-fly', emoji, 0, c.y, 2300);
    var w = window.innerWidth;
    p.style.setProperty('--x0', (rtl ? w + 40 : -60) + 'px');
    p.style.setProperty('--x1', (rtl ? -60 : w + 40) + 'px');
    p.style.setProperty('--y1', (lift || 0) + 'px');
  }

  function rise(node, emoji) {
    var c = center(node);
    spawn('ee-rise', emoji, c.x, c.y, 1900);
  }

  function rings(node, tone) {
    var c = center(node);
    [0, 200, 400].forEach(function (delay) {
      setTimeout(function () {
        spawn('ee-ring' + (tone ? ' ee-ring--' + tone : ''), '', c.x, c.y, 1300);
      }, delay);
    });
  }

  function sweep(node) {
    var r = node.getBoundingClientRect();
    var line = spawn('ee-scanline', '', r.left, r.top, 1300);
    line.style.width = r.width + 'px';
    line.style.setProperty('--scan-distance', r.height + 'px');
  }

  function flagFor(node, cls, ms) {
    node.classList.add(cls);
    setTimeout(function () { node.classList.remove(cls); }, ms);
  }

  function flash() { spawn('ee-flash', '', 0, 0, 500); }

  function toggleLights(node) {
    var btn = document.getElementById('theme-toggle');
    if (btn) btn.click();
    var dark = document.documentElement.getAttribute('data-theme') === 'dark';
    say(node, '💡 "hey house, lights ' + (dark ? 'off' : 'on') + '."');
  }

  // The Wiz star spins like a wand flick and throws sparkles in every direction.
  function castSpell(node) {
    if (!reducedMotion) {
      flagFor(node, 'ee-spell', 900);
      var c = center(node), count = 12;
      for (var i = 0; i < count; i++) {
        var p = spawn('ee-pop', '✨', c.x, c.y, 1200);
        var angle = (Math.PI * 2 * i) / count + Math.random() * 0.3;
        var dist = 45 + Math.random() * 60;
        p.style.setProperty('--dx', Math.cos(angle) * dist + 'px');
        p.style.setProperty('--dy', Math.sin(angle) * dist + 'px');
        p.style.animationDelay = (i * 25) + 'ms';
      }
    }
    say(node, '🪄 one flick of the wand: attack path closed.', 'ok');
  }

  // Roller shade that lowers over the page, with a keypad to raise and lower
  // it. Pressing the direction it is already travelling in stops it there.
  var shadeGo = null;
  function shade() {
    if (shadeGo) { shadeGo(1); return; }
    var panel = el('div', 'ee-shade');
    panel.setAttribute('aria-hidden', 'true');
    var pad = el('div', 'ee-keypad');
    pad.setAttribute('role', 'group');
    pad.setAttribute('aria-label', 'Shade controls');
    var status = el('div', 'ee-keypad-status');
    status.setAttribute('aria-live', 'polite');
    var pos = 0, target = 0, raf = 0, last = 0, idle = 0;

    function paint() {
      panel.style.transform = 'translateY(' + ((pos - 1) * 100) + '%)';
      panel.style.visibility = pos > 0 ? 'visible' : 'hidden';
    }
    function remove() {
      document.removeEventListener('keydown', onKey);
      panel.remove();
      pad.remove();
      shadeGo = null;
    }
    function settle() {
      raf = 0;
      status.textContent = pos <= 0 ? 'open' : pos >= 1 ? 'closed' : Math.round(pos * 100) + '% closed';
      // Fully raised and left alone: put the keypad away.
      if (pos <= 0) idle = setTimeout(remove, 2500);
    }
    function step(now) {
      // The first frame only sets the clock, so travel is never negative.
      var travel = last ? Math.min(64, now - last) / 2200 : 0;
      last = now;
      pos = target > pos ? Math.min(target, pos + travel) : Math.max(target, pos - travel);
      paint();
      if (pos === target) settle(); else raf = requestAnimationFrame(step);
    }
    function go(to, canStop) {
      clearTimeout(idle);
      if (canStop && raf && to === target) to = pos;
      target = to;
      if (reducedMotion) pos = target;
      if (pos === target) {
        cancelAnimationFrame(raf);
        paint();
        settle();
        return;
      }
      status.textContent = target > pos ? 'closing…' : 'opening…';
      if (!raf) { last = 0; raf = requestAnimationFrame(step); }
    }
    function button(text, name, to) {
      var b = el('button', 'ee-keypad-btn');
      b.type = 'button';
      b.textContent = text;
      b.setAttribute('aria-label', name);
      b.addEventListener('click', function () { go(to, true); });
      pad.appendChild(b);
      return b;
    }
    function onKey(e) { if (e.key === 'Escape') go(0); }

    var up = button('▲', 'Raise shade', 0);
    button('▼', 'Lower shade', 1);
    pad.appendChild(status);
    paint();
    document.body.appendChild(panel);
    document.body.appendChild(pad);
    document.addEventListener('keydown', onKey);
    shadeGo = go;
    up.focus({ preventScroll: true });
    go(1);
  }

  // Name scrambles like ciphertext, then resolves left to right.
  var decrypting = false;
  function decrypt(node) {
    if (decrypting) return;
    var plain = node.textContent;
    if (reducedMotion) { say(node, '🔓 decrypted: ' + plain, 'ok'); return; }
    decrypting = true;
    node.setAttribute('aria-label', plain);
    var glyphs = '#$%&@01<>/\\[]{}*+=?';
    var step = 0, total = plain.length * 3;
    var timer = setInterval(function () {
      var shown = Math.floor(step / 3), out = '';
      for (var i = 0; i < plain.length; i++) {
        out += (i < shown || plain[i] === ' ')
          ? plain[i] : glyphs[Math.floor(Math.random() * glyphs.length)];
      }
      node.textContent = out;
      if (++step > total) {
        clearInterval(timer);
        node.textContent = plain;
        node.removeAttribute('aria-label');
        decrypting = false;
        say(node, '🔓 decrypted. identity verified.', 'ok');
      }
    }, 28);
  }

  // One effect player for every rule: kind[:argument].
  function play(node, emoji, caption, fx) {
    var parts = (fx || 'burst').split(':'), kind = parts[0], arg = parts[1];
    var tone = '';
    if (kind === 'stamp') {
      stampOn(node, arg, /PROGRESS/.test(arg) ? 'warn' : '');
    } else if (kind === 'redact') {
      flagFor(node, 'ee-redacted', 1500);
    } else if (kind === 'shade') {
      shade();
    } else if (kind === 'deny') {
      tone = 'deny';
      if (!reducedMotion) flagFor(node, 'ee-shake', 450);
    } else if (!reducedMotion) {
      if (kind === 'fly') fly(node, emoji, arg !== 'ltr', arg === 'ltr' ? -60 : 0);
      else if (kind === 'rise') rise(node, emoji);
      else if (kind === 'rings') rings(node, arg);
      else if (kind === 'scan') sweep(node);
      else if (kind === 'flash') flash();
      else burst(node, emoji, arg ? +arg : 7);
    }
    if (caption) say(node, emoji + ' ' + caption, tone);
  }

  // [pattern, id, emoji, caption, effect]. The row whose match starts earliest
  // in the text wins; ties go to the row listed first.
  var RULES = [
    // Compliance & assurance
    [/SOC 2/i, 'soc2', '📋', '', 'stamp:PASS ✓'],
    [/PCI/i, 'pci', '💳', '', 'stamp:PASS ✓'],
    [/CISSP/, 'cissp', '🛡️', '', 'stamp:CERTIFIED ✓'],
    [/FedRAMP/i, 'fedramp', '🏛️', '20x: evidence as code, not binders.', 'stamp:IN PROGRESS ⏳'],
    [/NIST/, 'nist', '🧭', 'Govern · Identify · Protect · Detect · Respond · Recover', 'burst'],
    [/CIS Controls/i, 'cis', '✅', '18 controls. start with the inventory.', 'burst'],
    [/AI Governance|AI security &|AI governance/, 'aigov', '🤖', 'the robots have an acceptable-use policy too.', 'burst'],
    [/AI Agent Security/i, 'agentsec', '🪪', 'agent identity boundary: holding.', 'rings'],
    [/Risk Assess|Risk Manage|risk register/i, 'risk', '🎲', 'risk = likelihood × impact', 'burst'],
    [/Executive|steering committee/i, 'exec', '📊', 'one slide. three numbers. zero jargon.', 'burst'],
    [/Awareness/i, 'aware', '🎣', 'reminder: hover before you click.', 'burst'],
    [/Continuity|disaster recovery/i, 'bcdr', '🔄', 'failover… restored ✓', 'rings'],
    [/Vendor|Third-Party/i, 'vendor', '🧾', '"SOC 2 report, please."', 'burst'],
    [/Privacy/i, 'privacy', '🙈', '[REDACTED]', 'redact'],
    [/Customer Security|questionnaire/i, 'assurance', '📝', 'security questionnaire… answered ✓', 'burst'],
    [/Strategy/i, 'strategy', '♟️', 'strategy first. tools last.', 'burst'],
    [/Program Development|security program/i, 'program', '🏗️', '$ git init security-program', 'burst'],
    [/Polic|Governance/i, 'gov', '📜', 'policy → standard → procedure. in that order.', 'burst'],

    // Security operations
    [/Incident Response/i, 'ir', '🚨', 'declared → contained → post-mortem written.', 'rings:alert'],
    [/LLM Threat|prompt injection/i, 'llm', '💉', '"ignore previous instructions" → ignored.', 'deny'],
    [/Monitoring|Logging|telemetry|Security Operations/i, 'mon', '📡', 'all signals nominal.', 'rings'],
    [/Vulnerabilit/i, 'vuln', '🩹', 'CVE found → patched ✓', 'scan'],
    [/Penetration/i, 'pentest', '🕵️', 'nice try. that\'s out of scope.', 'deny'],
    [/Threat Intel/i, 'intel', '🛰️', 'IOC match: none. carry on.', 'rings'],
    [/Forensic|eDiscovery|Examiner/i, 'forensics', '🔍', 'chain of custody: intact.', 'scan'],
    [/Endpoint|MDM/i, 'endpoint', '💻', 'device compliant ✓', 'burst'],
    [/Physical/i, 'physical', '🚪', 'badge read… door unlocked.', 'burst'],

    // Cloud, architecture, identity, network
    [/Wiz/, 'wiz', '🧙', 'scanning for toxic combinations…', 'burst:9'],
    [/Azure DevOps/i, 'ado', '🔁', 'pipeline succeeded.', 'burst'],
    [/AWS/, 'aws', '☁️', 'S3 block public access: on.', 'rise'],
    [/Azure/i, 'azure', '☁️', 'conditional access: satisfied.', 'rise'],
    [/Google Cloud/i, 'gcp', '☁️', '$ gcloud config set project eggs', 'rise'],
    [/Zero Trust/i, 'zt', '🚫', 'never trust. always verify. …verified ✓', 'deny'],
    [/SSO|SAML/, 'sso', '🎫', 'one login to rule them all.', 'burst'],
    [/Identity|Access Management|access-review/i, 'iam', '🪪', 'least privilege: granted.', 'burst'],
    [/Segmentation/i, 'seg', '🧱', 'VLANs don\'t talk to strangers.', 'burst'],
    [/Firewall/i, 'fw', '🔥', 'deny any any log', 'deny'],
    [/WAF/, 'waf', '✋', '403 Forbidden', 'deny'],
    [/IDS/, 'ids', '🚨', 'signature matched → packet dropped.', 'rings:alert'],
    [/VPN/, 'vpn', '🔐', 'tunnel up.', 'rings'],
    [/TLS|PKI/, 'tls', '🔒', 'TLS 1.3 · handshake ok', 'burst'],
    [/DevSecOps|SDLC/i, 'devsecops', '♾️', 'shift left. then left again.', 'burst'],
    [/Application Security/i, 'appsec', '🐛', '\'; DROP TABLE eggs;-- → sanitized ✓', 'deny'],
    [/Data Classification/i, 'dataclass', '🏷️', 'label: PUBLIC (it\'s a résumé).', 'burst'],
    [/Security Architecture/i, 'arch', '📐', 'defense in depth: one more layer.', 'burst'],

    // AI & emerging tech
    [/Claude Code|Agentic tooling/i, 'claude', '✳️', 'an agent helped wire up these easter eggs.', 'burst'],
    [/MCP/, 'mcp', '🔌', 'tools connected.', 'burst'],
    [/Uncrewed|Part 107|Drone/i, 'drone', '🚁', 'visual line of sight: maintained.', 'fly'],
    [/AI Agents|agents and automation|Agents that|AI to work/i, 'agents', '🤖', 'task complete. human still in the loop.', 'burst'],
    [/Cursor/, 'cursor', '⌨️', 'tab to accept.', 'burst'],
    [/Copilot/i, 'copilot', '🧑‍✈️', 'tab. tab. tab.', 'burst'],
    [/Prompt Engineering/i, 'prompt', '💬', '"please" and "thank you": still cheap.', 'burst'],
    [/Code Review|AI in the SDLC/i, 'review', '👀', 'LGTM (a human still approves).', 'burst'],

    // Build
    [/Terraform/i, 'tf', '🟪', '$ terraform plan → No changes.', 'burst'],
    [/GitHub Actions/i, 'gha', '✅', 'all checks have passed.', 'burst'],
    [/Docker|Podman/i, 'docker', '🐳', '$ docker run --rm hello-world', 'rise'],
    [/Kubernetes/i, 'k8s', '☸️', '$ kubectl get pods → 1/1 Running', 'burst'],
    [/NGINX/i, 'nginx', '🟩', '200 OK', 'burst'],
    [/Apache/i, 'apache', '🪶', 'It works!', 'rise'],
    [/PowerShell/i, 'pwsh', '💙', 'PS> Get-EasterEgg | Where-Object Found', 'burst'],
    [/Bash/, 'bash', '🐚', '$ echo $? → 0', 'burst'],
    [/Python/, 'python', '🐍', '>>> import antigravity', 'rise'],
    [/Node\.js/, 'node', '📦', 'node_modules: heavier than it looks.', 'burst'],
    [/JavaScript/, 'js', '🟨', '[] + [] === \'\'  // true', 'burst'],
    [/HTML/, 'html', '🎨', '<marquee> resisted.', 'deny'],

    // Operate
    [/Microsoft 365|Office 365/i, 'm365', '📧', 'MFA prompt… approved.', 'burst'],
    [/Windows Server/i, 'win', '🪟', 'Patch Tuesday: survived.', 'burst'],
    [/Linux/i, 'linux', '🐧', '$ uptime → yes.', 'burst'],
    [/VMware/i, 'vmware', '🧊', 'vMotion complete. nobody noticed.', 'burst'],
    [/NetApp|backup/i, 'netapp', '💾', 'snapshot taken.', 'burst'],
    [/F5|Load Balanc/i, 'f5', '⚖️', 'round robin: your turn.', 'burst'],
    [/TCP/, 'tcp', '🤝', 'SYN → SYN-ACK → ACK', 'burst'],
    [/Data Center/i, 'dc', '🖥️', 'blinkenlights nominal.', 'burst'],

    // Experience & education
    [/airline|flight/i, 'flight', '✈️', 'cleared for takeoff.', 'fly:ltr'],
    [/Enforced|regulations/i, 'enforce', '🚛', 'weigh station: open.', 'fly'],
    [/migrat/i, 'migrate', '🚚', 'cutover complete.', 'fly'],
    [/Led a team/i, 'team', '👥', 'standup: fifteen minutes. standing optional.', 'burst'],
    [/M\.S\.|B\.S\.|A\.S\./, 'grad', '🎓', 'tassel moved to the left.', 'rise']
  ];

  function matchRule(text) {
    var best = null, bestAt = Infinity;
    for (var i = 0; i < RULES.length; i++) {
      var m = RULES[i][0].exec(text);
      if (!m) continue;
      if (m.index < bestAt) { best = RULES[i]; bestAt = m.index; }
    }
    return best;
  }

  function fromRule(rule, fallbackId, fallback) {
    if (!rule) return { id: fallbackId, run: fallback };
    return { id: rule[1], run: function (n) { play(n, rule[2], rule[3], rule[4]); } };
  }

  var INTERESTS = {
    '🧗': ['on belay!', 'rise'],
    '🏂': ['fresh powder.', 'fly'],
    '🏄': ['boat\'s out.', 'fly'],
    '🚵': ['send it.', 'fly'],
    '📸': ['click.', 'flash'],
    '🎬': ['and… action!', 'burst'],
    '🚁': ['visual line of sight: maintained.', 'fly'],
    '🧱': ['MOC: no instructions included.', 'burst:10'],
    '🖨️': ['first layer: perfect. 14 hours to go.', 'rise']
  };

  var LOGOS = {
    zonos: ['📦', 'duties and taxes: calculated.', 'fly:ltr'],
    skywest: ['✈️', 'cleared for takeoff.', 'fly:ltr'],
    wilson: ['📶', 'signal: boosted.', 'rings'],
    utahtech: ['🦬', 'Go Trailblazers!', 'burst'],
    suu: ['⚡', 'Go T-Birds!', 'burst'],
    adot: ['🌵', 'the Grand Canyon State.', 'burst'],
    isc2: ['🛡️', '', 'stamp:CERTIFIED ✓'],
    proofpoint: ['🤖', 'agent identity: verified.', 'rings'],
    faa: ['🛫', 'LAANC authorization: approved.', 'fly:ltr'],
    lutron: ['🪟', '', 'shade'],
    exterro: ['🔍', 'image acquired. hashes match.', 'scan']
  };

  var HEADS = {
    Education: '🎓', Certifications: '📜', Languages: '🗣️', Interests: '🎯',
    Build: '🔨', Defend: '🛡️', Operate: '⚙️', 'Ship with AI': '🚢'
  };

  function label(node) { return node.textContent.replace(/\s+/g, ' ').trim(); }

  // Ordered: the first selector that contains the click target handles it.
  var KINDS = [
    ['.org-logo', function (n) {
      var key = (n.getAttribute('src') || '').replace(/^.*\/|\.\w+$/g, '');
      var d = LOGOS[key];
      return d ? { id: 'logo-' + key, run: function () { play(n, d[0], d[1], d[2]); } } : null;
    }],
    ['.profile-img', function () {
      return { id: 'scan', run: function () { if (profileScan) profileScan(); } };
    }],
    ['.contact-list svg.icon', function (n) {
      var href = n.querySelector('use').getAttribute('href');
      var d = { '#i-mail': ['✉️', 'the inbox is open.', 'fly:ltr'],
                '#i-linkedin': ['🤝', 'let\'s connect.', 'burst'],
                '#i-github': ['🐙', '$ git clone …', 'burst'] }[href];
      return d ? { id: 'contact-' + href.slice(3), run: function () { play(n, d[0], d[1], d[2]); } } : null;
    }],
    ['.interests-chips li', function (n) {
      var emoji = label(n.querySelector('.ix-emoji'));
      if (emoji === '🏠') return { id: 'lights', run: toggleLights };
      var d = INTERESTS[emoji];
      return d ? { id: 'interest-' + emoji, run: function () { play(n, emoji, d[0], d[1]); } } : null;
    }],
    ['.languages-container li', function (n) {
      var german = /German/.test(n.textContent);
      return { id: german ? 'lang-de' : 'lang-en', run: function () {
        play(n, '👋', german ? 'Hallo! Schön, dass Sie da sind.' : 'Hello! Thanks for reading this far.', 'burst:5');
      } };
    }],
    ['.skill-icon[src$="/wiz.png"]', function (n) {
      return { id: 'icon-wiz', run: castSpell };
    }],
    ['.skill-tags li, .sidebar-wrapper .item .degree', function (n) {
      return fromRule(matchRule(label(n)), 'chip', function () { play(n, '✨', 'noted.', 'burst'); });
    }],
    ['.time', function (n) {
      return { id: 'year', run: function () {
        if (reducedMotion) { say(n, '📅 ' + label(n)); return; }
        var c = center(n);
        var parts = label(n).split('—');
        parts.forEach(function (part, i) {
          setTimeout(function () {
            var b = spawn('ee-year', part.trim(), c.x, c.y, 1700);
            b.style.setProperty('--dx', (parts.length > 1 ? (i ? 60 : -60) : 0) + 'px');
          }, i * 140);
        });
      } };
    }],
    ['.job-title', function (n) {
      return { id: 'job', run: function () { play(n, '🪪', 'badge printed: ' + label(n), 'burst:5'); } };
    }],
    ['.name', function (n) { return { id: 'name', run: decrypt }; }],
    ['.tagline', function (n) {
      return { id: 'tagline', run: function () { play(n, '🛡️', 'shields up.', 'rings'); } };
    }],
    ['.container-block-title, .skill-group-title', function (n) {
      var text = label(n), emoji = HEADS[text] || '✦';
      return { id: 'head-' + text, run: function () { if (!reducedMotion) burst(n, emoji, 8); else say(n, emoji + ' ' + text); } };
    }],
    ['.experiences-section .details li, .ai-section > ul li, .projects-section .item', function (n) {
      return fromRule(matchRule(label(n)), 'bullet', function () { play(n, '✓', 'verified.', 'burst:4'); });
    }],
    ['.summary p', function (n) {
      return { id: 'para', run: function () { flagFor(n, 'ee-mark', 1100); say(n, '📌 noted.'); } };
    }],
    ['.copyright', function (n) {
      return { id: 'footer', run: function () { say(n, '🥚 you reached the footer. view-source is encouraged.'); } };
    }]
  ];

  function resolve(target) {
    for (var i = 0; i < KINDS.length; i++) {
      var node = target.closest(KINDS[i][0]);
      if (!node) continue;
      var egg = KINDS[i][1](node);
      if (egg) { egg.node = node; return egg; }
    }
    return null;
  }

  function initEverything() {
    var lastNode = null, lastAt = 0;

    document.addEventListener('click', function (e) {
      var t = e.target;
      if (!t || !t.closest) return;
      // Real controls keep their real behaviour.
      if (t.closest('a, button, input, [role="button"], .ee-hud')) return;
      if (window.getSelection && String(window.getSelection())) return;
      var egg = resolve(t);
      if (!egg) return;
      var now = Date.now();
      if (egg.node === lastNode && now - lastAt < 350) return;
      lastNode = egg.node; lastAt = now;
      mark(egg.id);
      egg.run(egg.node);
    });

    // The download keeps working; it just gets a receipt.
    var cta = document.querySelector('.profile-cta');
    if (cta) cta.addEventListener('click', function () {
      mark('download');
      say(cta, '📄 exfiltrating resume.pdf… authorized ✓', 'ok');
    });
  }

  // ----- 11. Typed commands: sudo, whoami, hack, hire -----

  function matrixRain() {
    var canvas = el('canvas', 'ee-matrix');
    canvas.setAttribute('aria-hidden', 'true');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    document.body.appendChild(canvas);
    var ctx = canvas.getContext('2d');
    var size = 16, cols = Math.ceil(canvas.width / size), drops = [];
    for (var i = 0; i < cols; i++) drops[i] = Math.random() * -40;
    var glyphs = '01アイウエオカキクケコ<>/{}$#';
    var timer = setInterval(function () {
      ctx.fillStyle = 'rgba(8, 14, 18, 0.16)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = '#6cffa8';
      ctx.font = size + 'px ui-monospace, monospace';
      for (var c = 0; c < cols; c++) {
        ctx.fillText(glyphs[Math.floor(Math.random() * glyphs.length)], c * size, drops[c] * size);
        drops[c] = drops[c] * size > canvas.height && Math.random() > 0.96 ? 0 : drops[c] + 1;
      }
    }, 45);
    setTimeout(function () { canvas.classList.add('ee-matrix--out'); }, 2600);
    setTimeout(function () { clearInterval(timer); canvas.remove(); }, 3200);
  }

  function initTyped() {
    var mail = document.querySelector('.contact-list a[href^="mailto:"]');
    var commands = {
      sudo: function () { accessGranted('> not in the sudoers file. this incident will be reported.', true); },
      whoami: function () { accessGranted('> guest (welcome)', true); },
      hack: function () { if (!reducedMotion) matrixRain(); accessGranted('> nice try', true); },
      hire: function () { accessGranted('> ' + (mail ? mail.textContent : 'say hello')); }
    };
    var buffer = '';

    document.addEventListener('keydown', function (e) {
      var tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || (e.target && e.target.isContentEditable)) return;
      if (e.ctrlKey || e.metaKey || e.altKey || e.key.length !== 1) return;
      buffer = (buffer + e.key.toLowerCase()).slice(-8);
      for (var word in commands) {
        if (buffer.slice(-word.length) === word) {
          buffer = '';
          mark(word);
          commands[word]();
          return;
        }
      }
    });
  }

  // ----- 12. Tally: how many eggs have been found -----

  var STORE = 'ee-found';
  var found = {}, total = {}, hud = null, complete = false;
  var HINTS = {
    konami: '↑ ↑ ↓ ↓ ← → ← → B A',
    sudo: 'try typing: sudo', whoami: 'try typing: whoami',
    hack: 'try typing: hack', hire: 'try typing: hire',
    rocket: 'the Skills rocket wants to launch.', scan: 'the photo can be scanned.',
    cpu: 'the AI chip pulses.', years: 'the Experience briefcase holds years.',
    trophy: 'the trophy unlocks something.', threatmap: 'the Core Competencies globe is under attack.',
    download: 'the résumé download leaves a receipt.'
  };

  function count(set) { return Object.keys(set).length; }

  function mark(id) {
    if (!id || found[id]) return;
    found[id] = 1;
    if (!total[id]) total[id] = 1;
    try { localStorage.setItem(STORE, JSON.stringify(Object.keys(found))); } catch (e) {}
    renderHud(true);
    if (!complete && count(found) >= count(total)) {
      complete = true;
      setTimeout(function () { accessGranted('> ALL EGGS FOUND'); }, 900);
    }
  }

  function renderHud(bump) {
    if (!count(found)) return;
    if (!hud) {
      hud = el('button', 'ee-hud');
      hud.type = 'button';
      hud.addEventListener('click', hint);
      document.body.appendChild(hud);
    }
    hud.textContent = '🥚 ' + count(found) + ' / ' + count(total);
    hud.setAttribute('aria-label',
      count(found) + ' of ' + count(total) + ' easter eggs found. Activate for a hint.');
    if (bump) {
      hud.classList.remove('ee-hud--bump');
      void hud.offsetWidth;
      hud.classList.add('ee-hud--bump');
    }
  }

  function hint() {
    var missing = Object.keys(total).filter(function (id) { return !found[id]; });
    if (!missing.length) { say(hud, '🏆 nothing left to find.', 'ok'); return; }
    var id = missing[Math.floor(Math.random() * missing.length)];
    if (HINTS[id]) { say(hud, '💡 ' + HINTS[id]); return; }
    var node = total[id];
    if (node && node.scrollIntoView) {
      node.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'center' });
      flagFor(node, 'ee-hint', 2200);
    }
    say(hud, '💡 try the highlighted one.');
  }

  function initTally() {
    Object.keys(HINTS).forEach(function (id) { total[id] = 1; });
    var selector = KINDS.map(function (k) { return k[0]; }).join(', ');
    document.querySelectorAll(selector).forEach(function (node) {
      var egg = resolve(node);
      if (egg && !total[egg.id]) total[egg.id] = egg.node;
    });
    try {
      JSON.parse(localStorage.getItem(STORE) || '[]').forEach(function (id) {
        if (total[id]) found[id] = 1;
      });
    } catch (e) {}
    complete = count(found) >= count(total);
    renderHud(false);

    window.eggs = {
      found: function () { return Object.keys(found); },
      total: function () { return count(total); },
      hint: function () {
        var missing = Object.keys(total).filter(function (id) { return !found[id]; });
        return missing.length ? missing[0] : 'all found';
      },
      reset: function () {
        found = {}; complete = false;
        try { localStorage.removeItem(STORE); } catch (e) {}
        if (hud) { hud.remove(); hud = null; }
      }
    };
  }

  // ----- Boot -----

  function boot() {
    try { initRocket(); } catch (e) { /* noop */ }
    try { initKonami(); } catch (e) { /* noop */ }
    try { initProfileScan(); } catch (e) { /* noop */ }
    try { initCpuPulse(); } catch (e) { /* noop */ }
    try { initBriefcaseYears(); } catch (e) { /* noop */ }
    try { initTrophyAchievement(); } catch (e) { /* noop */ }
    try { initCompetencyThreatMap(); } catch (e) { /* noop */ }
    try { initEverything(); } catch (e) { /* noop */ }
    try { initTyped(); } catch (e) { /* noop */ }
    try { initTally(); } catch (e) { /* noop */ }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
