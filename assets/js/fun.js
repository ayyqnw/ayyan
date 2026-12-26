/* fun.js: running dino, pull-cord theme switch, smooth back-to-top, one small F1 car on buttons */
(() => {
  const root = document.documentElement;
  const $ = (s, r = document) => r.querySelector(s);

  /* pull cord theme switch */
  const setTheme = (t) => {
    t === "dark" ? root.setAttribute("data-theme", "dark") : root.removeAttribute("data-theme");
    try { localStorage.setItem("theme", t); } catch (e) {}
    const m = $('meta[name="theme-color"]'); if (m) m.content = t === "dark" ? "#1a1a1a" : "#f3e8d4";
  };
  const isDark = () => root.getAttribute("data-theme") === "dark";
  const toggleTheme = (x, y) => {
    const next = isDark() ? "light" : "dark";
    if (document.startViewTransition) {
      root.style.setProperty("--tx", x + "px"); root.style.setProperty("--ty", y + "px");
      document.startViewTransition(() => setTheme(next));
    } else {
      root.classList.add("theme-fade"); setTheme(next);
      setTimeout(() => root.classList.remove("theme-fade"), 650);
    }
    setTimeout(sync, 0);
  };

  window.AyyanTheme = { toggle: (x, y) => toggleTheme(x, y), isDark: () => isDark() };
  const cord = document.createElement("div");
  cord.className = "cord"; cord.setAttribute("role", "switch"); cord.tabIndex = 0;
  cord.setAttribute("aria-label", "Switch light or dark theme");
  const rays = [0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<line x1="0" y1="-7.5" x2="0" y2="-10" transform="rotate(${a})"/>`).join("");
  cord.innerHTML = '<svg viewBox="0 0 36 240" aria-hidden="true"><defs><clipPath id="mclip"><circle r="7"/></clipPath></defs><path class="c-line" d="M18 0 L18 70"/>' +
    '<circle class="c-bead" cx="18" cy="82" r="12"/><circle class="c-hit" cx="18" cy="82" r="24" fill="transparent"/>' +
    '<g class="c-ico"><g class="c-sun"><g class="c-rays">' + rays + '</g><circle r="5" fill="#f0836a" stroke="#1e2548" stroke-width="1.4"/></g>' +
    '<g class="c-moon" clip-path="url(#mclip)"><circle r="7" fill="#f3e8d4"/><circle class="c-shadow" r="7"/></g></g></svg>';
  document.body.appendChild(cord);
  const line = $(".c-line", cord), bead = $(".c-bead", cord), hit = $(".c-hit", cord), ico = $(".c-ico", cord);
  const base = window.innerWidth < 861 ? 52 : 70;
  const draw = (dx, dy) => {
    const len = base + dy;
    line.setAttribute("d", `M18 0 Q${18 + dx * 0.15} ${len * 0.5} ${18 + dx} ${len}`);
    bead.setAttribute("cx", 18 + dx); bead.setAttribute("cy", len + 12);
    hit.setAttribute("cx", 18 + dx); hit.setAttribute("cy", len + 12);
    ico.setAttribute("transform", `translate(${18 + dx},${len + 12})`);
  };
  /* mobile menu: theme button */
  const navEl = $(".site-nav"); let navBtn = null;
  if (navEl) {
    navBtn = document.createElement("button"); navBtn.type = "button"; navBtn.className = "nav-theme";
    navBtn.innerHTML = '<span class="nt-i"></span><span class="nt-t"></span>';
    navBtn.addEventListener("click", () => { const r = navBtn.getBoundingClientRect(); toggleTheme(r.left + 30, r.top + r.height / 2); });
    navEl.appendChild(navBtn);
  }
  function sync() {
    cord.setAttribute("aria-checked", isDark());
    if (navBtn) { $(".nt-i", navBtn).textContent = isDark() ? "☀" : "☾"; $(".nt-t", navBtn).textContent = isDark() ? "Light mode" : "Dark mode"; }
  }
  let raf = 0;
  const spring = (dx, dy) => {
    cancelAnimationFrame(raf);
    let vx = 0, vy = 0;
    const step = () => {
      vx += (-dx * 0.14); vy += (-dy * 0.14); vx *= 0.82; vy *= 0.82; dx += vx; dy += vy;
      draw(dx, dy);
      if (Math.abs(dx) + Math.abs(dy) + Math.abs(vx) + Math.abs(vy) > 0.2) raf = requestAnimationFrame(step); else draw(0, 0);
    };
    step();
  };
  let sx = 0, sy = 0, down = false, moved = 0;
  cord.addEventListener("pointerdown", (e) => { down = true; moved = 0; sx = e.clientX; sy = e.clientY; cancelAnimationFrame(raf); cord.setPointerCapture(e.pointerId); cord.classList.add("pulling"); });
  cord.addEventListener("pointermove", (e) => {
    if (!down) return;
    const dx = Math.max(-18, Math.min(18, (e.clientX - sx) * 0.4)), dy = Math.max(0, Math.min(95, e.clientY - sy));
    moved = Math.max(moved, dy); draw(dx, dy);
  });
  const release = (e) => {
    if (!down) return; down = false; cord.classList.remove("pulling");
    const dy = Math.max(0, Math.min(95, e.clientY - sy)), dx = Math.max(-18, Math.min(18, (e.clientX - sx) * 0.4));
    if (dy > 30 || moved < 6) { const r = bead.getBoundingClientRect(); toggleTheme(r.left + r.width / 2, r.top + r.height / 2); }
    spring(dx, Math.max(dy, 14));
  };
  cord.addEventListener("pointerup", release); cord.addEventListener("pointercancel", release);
  cord.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggleTheme(innerWidth - 20, 90); spring(0, 40); } });
  draw(0, 0); sync();

  /* back to top */
  let scrolling = false;
  const goTop = () => {
    if (scrolling) return;
    const from = scrollY; if (from < 2) return;
    const dur = Math.min(1600, 650 + from * 0.22), t0 = performance.now();
    const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
    const prev = root.style.scrollBehavior; root.style.scrollBehavior = "auto"; scrolling = true;
    document.querySelectorAll(".to-top").forEach((b) => { b.classList.remove("fly"); void b.offsetWidth; b.classList.add("fly"); });
    const step = (now) => {
      if (!scrolling) return;
      const p = Math.min(1, (now - t0) / dur); scrollTo(0, from * (1 - ease(p)));
      if (p < 1) requestAnimationFrame(step); else { root.style.scrollBehavior = prev; scrolling = false; }
    };
    requestAnimationFrame(step);
  };
  document.addEventListener("click", (e) => { if (e.target.closest("[data-top]")) goTop(); });
  addEventListener("wheel", () => { if (scrolling) { scrolling = false; root.style.scrollBehavior = ""; } }, { passive: true });

  /* smooth wheel scrolling on desktop (native pass-through for laptop trackpads) */
  if (!matchMedia("(pointer: coarse)").matches) {
    let tgt = 0, cur = 0, raf = 0, lastT = 0, lastWheelT = 0;
    const maxY = () => Math.max(0, root.scrollHeight - innerHeight);
    const innerScroll = (el, dy) => { for (; el && el !== document.body && el !== root; el = el.parentElement) { const o = getComputedStyle(el).overflowY; if (/(auto|scroll)/.test(o) && el.scrollHeight > el.clientHeight + 1 && ((dy < 0 && el.scrollTop > 0) || (dy > 0 && el.scrollTop + el.clientHeight < el.scrollHeight - 1))) return true; } return false; };
    const isTrackpad = (e, now) => {
      if (e.deltaMode !== 0) return false;
      const absY = Math.abs(e.deltaY);
      const dt = now - lastWheelT;
      if (absY === 0) return true;
      if (typeof e.wheelDeltaY === "number" && e.wheelDeltaY !== 0 && Math.abs(e.wheelDeltaY) % 120 !== 0) return true;
      if (!Number.isInteger(e.deltaY)) return true;
      if (absY < 48) return true;
      if (dt < 38 && absY < 96) return true;
      return false;
    };
    const tick = (now) => {
      const dt = Math.min(0.05, (now - lastT) / 1000); lastT = now;
      cur += (tgt - cur) * (1 - Math.pow(0.002, dt));
      if (Math.abs(tgt - cur) < 0.5) { cur = tgt; scrollTo(0, cur); raf = 0; root.style.scrollBehavior = ""; return; }
      scrollTo(0, cur); raf = requestAnimationFrame(tick);
    };
    addEventListener("wheel", (e) => {
      if (e.ctrlKey || e.defaultPrevented || Math.abs(e.deltaX) > Math.abs(e.deltaY) || innerScroll(e.target, e.deltaY)) return;
      if (getComputedStyle(root).overflow === "hidden" || getComputedStyle(document.body).overflow === "hidden") return;
      const now = performance.now();
      const pad = isTrackpad(e, now);
      lastWheelT = now;
      if (pad) {
        if (raf) { cancelAnimationFrame(raf); raf = 0; root.style.scrollBehavior = ""; }
        cur = tgt = scrollY;
        return;
      }
      e.preventDefault(); scrolling = false;
      const d = e.deltaMode === 1 ? e.deltaY * 32 : e.deltaMode === 2 ? e.deltaY * innerHeight : e.deltaY;
      if (!raf) { cur = tgt = scrollY; root.style.scrollBehavior = "auto"; lastT = now; raf = requestAnimationFrame(tick); }
      tgt = Math.max(0, Math.min(maxY(), tgt + d));
    }, { passive: false });
  }

  /* footer dino canvas */
  const cv = document.createElement("canvas"); cv.className = "dino-bg"; cv.setAttribute("aria-hidden", "true");
  const foot = document.querySelector(".site-footer, footer"); if (foot) foot.prepend(cv);
  const ctx = cv.getContext("2d");
  const DINO = [
    "..........XXXXXXXX", ".........XXXXXXXXXX", ".........XX.XXXXXXX", ".........XXXXXXXXXX", ".........XXXXXXXXXX",
    ".........XXXXXXX...", ".........XXXXXX....", "X.......XXXXXX.....", "X.......XXXXXXX....", "XX.....XXXXXXXXXX..",
    "XXX...XXXXXXXXXXXX.", "XXXXXXXXXXXXXXXX.X.", ".XXXXXXXXXXXXXX....", "..XXXXXXXXXXXXX....", "...XXXXXXXXXXX.....", ".....XXXXXXXX......",
  ];
  const LEGS = [
    ["......XXX..XXX....", "......XX....XX.....", "......XXX..........", "......XXX.........."],
    ["......XXX..XXX....", "......XX....XX.....", "...........XXX.....", "...........XXX....."],
    ["......XXX..XXX....", "......XX....XX.....", "......XXX...XXX....", "......XXX...XXX...."],
  ];
  let W = 0, H = 140, P = 2, dpr = 1;
  const fit = () => {
    dpr = Math.min(2, devicePixelRatio || 1); W = (foot ? foot.clientWidth : innerWidth) || innerWidth;
    cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  fit(); addEventListener("resize", fit);
  const G = 28; // ground height from bottom of canvas
  const dino = { x: 70, y: 0, vy: 0, air: false };
  let cacti = [], speed = 280, nextGap = 500, dist = 0, last = 0, ground = 0;
  const color = () => getComputedStyle(foot || document.body).color;
  const spawn = () => {
    const n = 1 + Math.floor(Math.random() * 2), h = (9 + Math.floor(Math.random() * 5)) * P;
    cacti.push({ x: W + 40, n, h, w: n * 7 * P });
    nextGap = 420 + Math.random() * 380;
  };
  const drawCactus = (c) => {
    for (let i = 0; i < c.n; i++) {
      const x = c.x + i * 7 * P, y = H - G - c.h;
      ctx.fillRect(x + 2 * P, y, 3 * P, c.h);
      ctx.fillRect(x, y + 3 * P, P, 4 * P); ctx.fillRect(x, y + 6 * P, 3 * P, P);
      ctx.fillRect(x + 6 * P, y + 2 * P, P, 4 * P); ctx.fillRect(x + 4 * P, y + 5 * P, 3 * P, P);
    }
  };
  const drawDino = (t) => {
    const rows = DINO.concat(LEGS[dino.air ? 2 : (Math.floor(t / 90) % 2)]);
    const top = H - G - rows.length * P - dino.y;
    rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] === "X") ctx.fillRect(dino.x + i * P, top + j * P, P, P); });
  };
  let footSeen = !window.IntersectionObserver;
  if (foot && window.IntersectionObserver) new IntersectionObserver((e) => { footSeen = e[0].isIntersecting; }).observe(foot);
  const frame = (t) => {
    requestAnimationFrame(frame);
    if (document.hidden || !foot || !footSeen) { last = t; return; }
    const dt = Math.min(0.05, (t - last) / 1000 || 0); last = t;
    speed = Math.min(420, speed + dt * 2);
    const mv = speed * dt; ground = (ground + mv) % 24; dist += mv;
    cacti.forEach((c) => (c.x -= mv)); cacti = cacti.filter((c) => c.x + c.w > -20);
    const lastC = cacti[cacti.length - 1];
    if (!lastC || W - lastC.x - lastC.w > nextGap) spawn();
    // auto jump
    const dw = 19 * P, nxt = cacti.find((c) => c.x + c.w > dino.x);
    if (!dino.air && nxt && nxt.x - (dino.x + dw) < speed * 0.2) { dino.air = true; dino.vy = 520; }
    if (dino.air) { dino.vy -= 2100 * dt; dino.y += dino.vy * dt; if (dino.y <= 0) { dino.y = 0; dino.vy = 0; dino.air = false; } }
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = ctx.strokeStyle = color();
    ctx.fillRect(0, H - G, W, 2);
    for (let x = -ground; x < W; x += 24) ctx.fillRect(x + 6, H - G + 8, 6, 2), ctx.fillRect(x + 18, H - G + 14, 3, 2);
    cacti.forEach(drawCactus); drawDino(t);
  };
  requestAnimationFrame(frame);

  const FUN_KEY = "ayyan-fun-mode";
  let funOn = (() => { try { return localStorage.getItem(FUN_KEY) !== "off"; } catch (e) { return true; } })();
  if (!funOn) root.setAttribute("data-fun", "off");
  const isFunOn = () => funOn;

  /* fx layer for page-attached elements */
  const fx = document.createElement("div"); fx.id = "fx"; fx.setAttribute("aria-hidden", "true"); document.body.appendChild(fx);
  const fitFx = () => { fx.style.height = Math.max(innerHeight, Math.ceil(document.body.getBoundingClientRect().bottom + scrollY)) + "px"; };
  fitFx(); addEventListener("resize", fitFx); addEventListener("load", fitFx); if (window.ResizeObserver) new ResizeObserver(fitFx).observe(document.body);
  /* button car animation */
  const wheel = (cx, cy, r) => `<g class="spin"><circle cx="${cx}" cy="${cy}" r="${r}" fill="#1e2548"/><circle cx="${cx}" cy="${cy}" r="${r * 0.4}" fill="#f6c551"/><rect x="${cx - 0.7}" y="${cy - r + 1.5}" width="1.4" height="${r * 0.6}" fill="#f6c551"/></g>`;
  const car = document.createElement("div"); car.className = "f1"; car.setAttribute("aria-label", "Little F1 car. Drag me!");
  car.innerHTML = '<svg viewBox="0 0 100 36"><path class="flame" d="M12 22 Q-6 18 -26 24 Q-6 30 12 27Z" fill="#f0836a"/><path class="flame" d="M12 23 Q0 21 -12 24.5 Q0 28 12 26Z" fill="#fff3b0"/>' +
    '<rect x="2" y="3" width="3" height="13" rx="1" fill="#1e2548"/><rect x="2" y="4" width="17" height="3.4" rx="1.3" fill="#f0836a" stroke="#1e2548" stroke-width="1.2"/><rect x="9" y="7" width="2" height="9" fill="#1e2548"/>' +
    '<path d="M10 25 L15 17 H34 L45 12 H60 L68 16 L82 21 L97 24 L97 27 L10 28Z" fill="#f0836a" stroke="#1e2548" stroke-width="1.4" stroke-linejoin="round"/>' +
    '<path d="M24 21 H62 L72 24 H24Z" fill="#f6c551"/>' +
    '<path d="M50 13 Q58 3 67 14" stroke="#1e2548" stroke-width="2" fill="none" stroke-linecap="round"/>' +
    '<path class="wave" d="M56 12 L60 2" stroke="#1e2548" stroke-width="2.4" stroke-linecap="round"/>' +
     '<g class="figure"><rect x="53" y="10" width="8" height="9" rx="2" fill="#2d4a93" stroke="#1e2548" stroke-width="1.2"/><path class="arm" d="M61 12 L68 5" stroke="#1e2548" stroke-width="2.4" stroke-linecap="round" fill="none"/><circle class="hd" cx="57" cy="7" r="4.4" fill="#f6c551" stroke="#1e2548" stroke-width="1.4"/><path d="M57 5.4 h4.6 v3 h-4.6z" fill="#1e2548"/></g>' +
    '<circle class="helmet" cx="57" cy="11" r="4.4" fill="#f6c551" stroke="#1e2548" stroke-width="1.4"/><path d="M57 9 h4.5 v3 h-4.5z" fill="#1e2548"/>' +
    '<rect x="83" y="30" width="17" height="3" rx="1.2" fill="#1e2548"/><rect x="97" y="26" width="2.6" height="8" fill="#1e2548"/>' +
    wheel(24, 27.5, 8) + wheel(79, 28.5, 7) + '</svg>';
  fx.appendChild(car);
  const tow = document.createElement("div"); tow.className = "tow"; tow.setAttribute("aria-hidden", "true");
  tow.innerHTML = '<svg viewBox="0 0 130 40"><rect x="2" y="22" width="96" height="5" rx="1.5" fill="#fcf6e9" stroke="#1e2548" stroke-width="1.6"/><rect x="2" y="27" width="124" height="6" fill="#2d4a93" stroke="#1e2548" stroke-width="1.4"/>' +
    '<path d="M98 12 H114 L126 24 V33 H98Z" fill="#f6c551" stroke="#1e2548" stroke-width="1.6" stroke-linejoin="round"/><path d="M104 16 H112 L120 24 H104Z" fill="#c2d5e9" stroke="#1e2548" stroke-width="1.2"/>' +
    '<rect x="98" y="8" width="8" height="3" fill="#f0836a" stroke="#1e2548" stroke-width="1"/>' +
    wheel(22, 32, 7) + wheel(44, 32, 7) + wheel(110, 32, 7) + '</svg>';
  fx.appendChild(tow);

  const rnd = (a, b) => a + Math.random() * (b - a);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const eIO = (p) => (p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2);
  const eIn = (p) => p * p * p;
  const eOut = (p) => 1 - Math.pow(1 - p, 3);
  const eBack = (p) => 1 + 2.7 * Math.pow(p - 1, 3) + 1.7 * Math.pow(p - 1, 2);
  const eBounce = (p) => { const n = 7.5625, d = 2.75; if (p < 1 / d) return n * p * p; if (p < 2 / d) return n * (p -= 1.5 / d) * p + 0.75; if (p < 2.5 / d) return n * (p -= 2.25 / d) * p + 0.9375; return n * (p -= 2.625 / d) * p + 0.984375; };
  let tok = 0, held = false, dropping = false, busyTow = false;
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const sleep = (ms, my) => new Promise((res, rej) => setTimeout(() => (my === tok ? res() : rej("x")), ms));
  const tw = (ms, fn, my) => new Promise((res, rej) => { const t0 = performance.now(); const f = (n) => { if (my !== tok) return rej("x"); const p = Math.min(1, (n - t0) / ms); try { fn(p); } catch (e) { return rej(e); } p < 1 ? requestAnimationFrame(f) : res(); }; requestAnimationFrame(f); });
  const carPos = { x: 0, y: 0 };
  const place = (el, x, y, rot = 0, dir = 1, sc = 1) => {
    if (el === car) { carPos.x = x; carPos.y = y; } const o = el.parentNode === fx ? 1 : 0; el.style.transform = `translate(${x + o * scrollX}px,${y + o * scrollY}px) rotate(${rot}deg) scaleX(${dir}) scale(${sc})`;
    if (el === hero && bub) bub.style.transform = `translate(${x + o * scrollX + hero.offsetWidth / 2}px,${y + o * scrollY - 30}px) translateX(-50%)`; };
  const poof = (x, y, n = 7) => {
    const o = document.createElement("div"); o.className = "poof"; o.style.left = x + scrollX + "px"; o.style.top = y + scrollY + "px";
    for (let i = 0; i < n; i++) { const f = document.createElement("i"), a = (i / n) * Math.PI * 2, r = rnd(18, 46); f.style.setProperty("--dx", Math.cos(a) * r + "px"); f.style.setProperty("--dy", Math.sin(a) * r - 18 + "px"); f.style.animationDelay = rnd(0, 0.15) + "s"; o.appendChild(f); }
    for (let i = 0; i < 3; i++) { const s = document.createElement("b"); s.style.setProperty("--dx", rnd(-24, 24) + "px"); s.style.animationDelay = i * 0.1 + "s"; o.appendChild(s); }
    fx.appendChild(o); setTimeout(() => o.remove(), 1300);
  };
  const hide = () => { pHush(); if (snd.stopV) snd.stopV(); car.classList.remove("on", "boost", "chill", "held", "out"); tow.classList.remove("on"); car.style.opacity = ""; };
  const undip = () => document.querySelectorAll(".f1-dip").forEach((b) => b.classList.remove("f1-dip"));
  const thud = (b) => { b.classList.remove("b-thud"); void b.offsetWidth; b.classList.add("b-thud"); setTimeout(() => b.classList.remove("b-thud"), 560); };
  const usable = (b) => {
    if (b.hidden || b.disabled || b.closest("[hidden], #cform, .wz-pop") || b.classList.contains("h-res")) return false;
    const r = b.getBoundingClientRect();
    return r.width >= 90 && r.height > 20 && r.top > 40 && r.bottom < innerHeight - 6 && r.left >= 0 && r.right <= innerWidth && b.offsetParent !== null;
  };
  const alive = (b) => !!b && b.isConnected && !b.hidden && !b.disabled && !b.closest("[hidden]") && b.offsetParent !== null;
  const pick = () => { const l = [...document.querySelectorAll(".btn")].filter((b) => usable(b) && !b.classList.contains("b-dip")); return l.length ? l[Math.floor(Math.random() * l.length)] : null; };

  const pickOther = (cur) => { const l = [...document.querySelectorAll(".btn")].filter((b) => b !== cur && usable(b) && !b.classList.contains("b-dip")); return l.length ? l[Math.floor(Math.random() * l.length)] : null; };

  /* tow truck picks the car up, drives away, both vanish in flames */
  async function towAway(b, my, dir) {
    pSay("driver", car.querySelector(".helmet"), pickOf(PL.carTow), 2400);
    const R = () => { if (!alive(b)) throw "gone"; return b.getBoundingClientRect(); };
    const w = car.offsetWidth, h = car.offsetHeight, tww = tow.offsetWidth, twh = tow.offsetHeight;
    const bedY = (22 / 40) * twh, bedX = dir === 1 ? 4 : tww - w - 4;
    const carX = carPos.x, r0 = R(), sx0 = dir === 1 ? r0.left - tww - 40 : r0.right + 40;
    const tx = dir === 1 ? carX - 4 : carX + w - tww + 4, ty = () => R().top - twh + 1;
    car.classList.remove("boost"); poof(carX + w * 0.2, carPos.y + h * 0.6, 3); await sleep(500, my);
    busyTow = true; tow.classList.add("on"); snd.beep(); snd.rumble(1.6); react("tow");
    await tw(1500, (p) => place(tow, sx0 + (tx - sx0) * eOut(p), ty(), 0, dir), my);
    const cy0 = carPos.y, cyT = () => ty() + bedY - h + 1;
    await tw(550, (p) => { const k = eBack(p); place(car, carX + (tx + bedX - carX) * k, cy0 + (cyT() - cy0) * k, 0, dir); }, my);
    undip();
    const endX = dir === 1 ? Math.max(R().right + 10, tx + 160) : Math.min(R().left - tww - 10, tx - 160);
    await tw(1900, (p) => { const k = eIO(p), x = tx + (endX - tx) * k; place(tow, x, ty(), 0, dir); place(car, x + bedX, cyT(), -dir * 2 * Math.sin(p * 20), dir); }, my);
    poof(clamp(endX + tww / 2, 30, innerWidth - 30), ty() + twh / 2, 8); snd.pop();
    const ex = tx + (endX - tx), ey = ty() + scrollY;
    await tw(900, (p) => { const k = eIn(p), sc = 1 - 0.8 * k; place(tow, ex + dir * k * 220, ey - scrollY - k * 30, 0, dir, sc); place(car, ex + dir * k * 220 + bedX * sc, cyT() - k * 30, 0, dir, sc); tow.style.opacity = car.style.opacity = 1 - k; }, my);
    tow.style.opacity = ""; hide(); busyTow = false;
  }

  /* one stay on one button: drop in (or already there), drive, do something funny */
  async function segment(b, my, o) {
    const R = () => { if (!alive(b)) throw "gone"; return b.getBoundingClientRect(); };
    const w = car.offsetWidth, h = car.offsetHeight, dir = o.dir;
    const xs = (q) => { const r = R(); return r.left + 4 + (dir === 1 ? q : 1 - q) * (r.width - w - 8); };
    const topY = () => R().top - h + 1;
    const dur = Math.max(3800, R().width * 16), q0 = o.startQ || 0;
    const drive = (a, z, ms) => { snd.vroom(Math.max(300, ms) / 1000); return tw(Math.max(300, ms), (p) => place(car, xs(a + (z - a) * eIO(p)), topY(), 0, dir), my); };
    car.classList.add("on");
    if (Math.random() < 0.4) pSay("driver", car.querySelector(".helmet"), pickOf(PL.carDrive), 2300);
    if (o.drop) await tw(700, (p) => place(car, xs(0), topY() - (1 - eBounce(p)) * 110, 0, dir), my);
    b.classList.add("f1-dip"); if (o.drop) { thud(b); snd.thump(); } await sleep(300, my);
    const ev = o.last ? "tow" : ["normal", "driver", "driver", "fall"][Math.floor(Math.random() * 4)];
    if (ev === "normal") await drive(q0, 1, dur * (1 - q0));
    else if (ev === "driver") {
      const m = q0 + (1 - q0) * 0.45;
      await drive(q0, m, dur * (m - q0)); await sleep(300, my);
      car.classList.add("out"); pSay("driver", car.querySelector(".figure .hd"), pickOf(PL.carOut), 2000); setTimeout(() => pSay("driver", car.querySelector(".figure .hd"), pickOf(PL.carOut2), 1600), 2100); await sleep(3400, my); car.classList.remove("out"); await sleep(600, my);
      await drive(m, 1, dur * (1 - m));
    } else if (ev === "fall") {
      await drive(q0, 1, dur * (1 - q0));
      const x1 = xs(1), y1 = topY() + scrollY; b.classList.remove("f1-dip");
      await tw(850, (p) => place(car, x1 + dir * p * 34, y1 - scrollY + p * p * 75, dir * p * 105, dir), my);
      poof(x1 + dir * 34 + w / 2, y1 - scrollY + 80, 4); snd.crash(); react("crash"); pSay("driver", car.querySelector(".helmet"), pickOf(PL.carFall), 1800); await sleep(800, my);
      await tw(800, (p) => { const k = eBack(p); place(car, x1 + dir * 34 - dir * 56 * k, y1 - scrollY + 75 - 75 * k, dir * 105 * (1 - k), dir); }, my);
      b.classList.add("f1-dip"); pSay("driver", car.querySelector(".helmet"), pickOf(PL.carOk), 1800); await sleep(500, my);
    } else {
      const m = q0 + (1 - q0) * 0.5; await drive(q0, m, dur * (m - q0)); await towAway(b, my, dir);
    }
  }

  /* car jumps from one button to another, no vanishing */
  async function jump(from, to, my) {
    const w = car.offsetWidth, h = car.offsetHeight, a = { x: carPos.x, y: carPos.y };
    const r1 = to.getBoundingClientRect(), dir2 = r1.left + r1.width / 2 > a.x + w / 2 ? 1 : -1, sgn = dir2;
    const dir1 = prevDir, ay = a.y + scrollY; undip(); snd.whoosh(1); car.classList.add("boost");
    const dist = Math.hypot(r1.left - a.x, r1.top - a.y);
    await tw(750 + dist * 0.7, (p) => {
      if (!alive(to)) throw "gone";
      const r = to.getBoundingClientRect(), tx = dir2 === 1 ? r.left + 4 : r.right - w - 4, ty = r.top - h + 1;
      const x = a.x + (tx - a.x) * p, y = ay + (ty + scrollY - ay) * p - 4 * 95 * p * (1 - p) - scrollY;
      place(car, x, y, sgn * (2 * p - 1) * 20, dir1 + (dir2 - dir1) * eIO(p));
    }, my);
    car.classList.remove("boost"); to.classList.add("f1-dip"); thud(to); prevDir = dir2; return dir2;
  }
  let prevDir = 1;

  async function visit(my, b, startQ) {
    let dir = startQ == null ? (Math.random() < 0.5 ? 1 : -1) : 1, drop = startQ == null, first = true;
    const segs = startQ == null ? 1 + Math.floor(Math.random() * 3) : 2;
    prevDir = dir;
    for (let i = 0; i < segs; i++) {
      const last = i === segs - 1;
      await segment(b, my, { dir, drop, last: last && startQ == null, startQ: first ? startQ : 0 }); drop = false; first = false;
      if (last) { if (startQ != null) { car.classList.add("chill"); await sleep(15000, my); car.classList.remove("chill"); await towAway(b, my, dir); } return; }
      const nb = pickOther(b);
      if (!nb) { await towAway(b, my, dir); return; }
      dir = await jump(b, nb, my); b = nb;
    }
  }

  /* drag the car with the mouse or finger, drop it on a button */
  car.addEventListener("pointerdown", (e) => {
    if (busyTow || !car.classList.contains("on")) return;
    e.preventDefault(); held = true; tok++; undip(); if (snd.stopV) snd.stopV(); snd.tick(); car.setPointerCapture(e.pointerId);
    car.classList.remove("boost", "chill", "out"); car.classList.add("held"); car.style.opacity = "";
    const r0 = car.getBoundingClientRect(), gx = clamp(e.clientX - r0.left, 0, r0.width), gy = clamp(e.clientY - r0.top, 0, r0.height), cd = prevDir; let lx = e.clientX;
    const mv = (ev) => { const tilt = clamp((ev.clientX - lx) * 1.2, -22, 22); lx = ev.clientX; place(car, ev.clientX - gx, ev.clientY - gy, tilt, cd); };
    const up = async (ev) => {
      car.removeEventListener("pointermove", mv); car.removeEventListener("pointerup", up); car.removeEventListener("pointercancel", up);
      car.classList.remove("held"); held = false; dropping = true;
      const my = ++tok, w = car.offsetWidth, h = car.offsetHeight;
      let x = ev.clientX - gx, y = ev.clientY - gy, vy = 0, t0 = performance.now(), landed = null;
      await new Promise((res) => {
        const f = (n) => {
          if (my !== tok) return res();
          const dt = Math.min(0.04, (n - t0) / 1000); t0 = n; vy += 2000 * dt; const py = y + h; y += vy * dt;
          for (const b of document.querySelectorAll(".btn")) {
            if (!usable(b)) continue; const r = b.getBoundingClientRect(), cx = x + w / 2;
            if (cx > r.left + 10 && cx < r.right - 10 && py <= r.top + h * 0.7 && y + h >= r.top) { landed = b; y = r.top - h + 1; break; }
          }
          place(car, x, y, 0, cd);
          if (landed) return res();
          if (y > innerHeight + 40) return res();
          requestAnimationFrame(f);
        };
        requestAnimationFrame(f);
      });
      if (my !== tok) return; /* grabbed again while falling: the new grab owns the car */
      try {
        if (landed) {
          const r = landed.getBoundingClientRect(), q = clamp((x - r.left - 4) / Math.max(1, r.width - w - 8), 0, 1);
          thud(landed); await visit(my, landed, q);
        } else { poof(clamp(x + w / 2, 20, innerWidth - 20), innerHeight - 20, 8); const nb = pick(); if (nb) await visit(my, nb); else hide(); }
      } catch (er) { if (er !== "x") hide(); }
      if (my === tok) dropping = false;
    };
    car.addEventListener("pointermove", mv); car.addEventListener("pointerup", up); car.addEventListener("pointercancel", up);
    mv(e);
  });

  async function carRun() {
    while (held || dropping) await wait(300);
    const b = pick(); if (!b) return;
    react("car"); carHitWatch();
    const my = ++tok;
        try { await visit(my, b); } catch (er) { if (er === "gone" && !held && !dropping) { poof(carPos.x + car.offsetWidth / 2, carPos.y + car.offsetHeight / 2, 8); hide(); undip(); busyTow = false; } }
  }

  /* plane and parachute sequence */
  const plane = document.createElement("div"); plane.className = "plane"; plane.setAttribute("aria-hidden", "true");
  plane.innerHTML = '<svg viewBox="0 0 96 42"><path d="M2 6 L14 9 L20 20 L6 20Z" fill="#f6c551" stroke="#1e2548" stroke-width="1.4" stroke-linejoin="round"/>' +
    '<path d="M10 21 Q13 12 32 12 H66 Q86 14 90 22 Q86 30 66 30 H32 Q13 30 10 21Z" fill="#f0836a" stroke="#1e2548" stroke-width="1.5"/>' +
    '<path d="M36 22 H56 L44 38 H32Z" fill="#f6c551" stroke="#1e2548" stroke-width="1.4" stroke-linejoin="round"/>' +
    '<rect x="30" y="29" width="30" height="3" fill="#2d4a93"/><circle cx="62" cy="17" r="6" fill="#c2d5e9" stroke="#1e2548" stroke-width="1.3"/><circle class="hd" cx="62" cy="17.5" r="2.8" fill="#f6c551" stroke="#1e2548" stroke-width="1"/>' +
    '<g class="prop"><ellipse cx="92" cy="22" rx="2" ry="11" fill="#1e2548"/></g></svg>';
  const chute = document.createElement("div"); chute.className = "chute"; chute.setAttribute("aria-hidden", "true");
  chute.innerHTML = '<svg viewBox="0 0 52 72"><path class="canopy" d="M3 26 Q26 -8 49 26Z" fill="#f0836a" stroke="#1e2548" stroke-width="1.5"/><path class="canopy" d="M17 20 Q26 6 35 20 Q26 28 17 20Z" fill="#f6c551"/>' +
    '<g class="strings" stroke="#1e2548" stroke-width="1"><line x1="3" y1="26" x2="26" y2="50"/><line x1="26" y1="22" x2="26" y2="50"/><line x1="49" y1="26" x2="26" y2="50"/></g>' +
    '<rect x="21" y="55" width="10" height="14" rx="3" fill="#2d4a93" stroke="#1e2548" stroke-width="1.2"/><path class="parm" d="M31 58 L38 50" stroke="#1e2548" stroke-width="2.4" stroke-linecap="round"/><circle class="hd" cx="26" cy="51" r="5" fill="#f6c551" stroke="#1e2548" stroke-width="1.3"/></svg>';
  document.body.append(plane, chute);
  const smoke = (x, y) => { const s = document.createElement("div"); s.className = "smk"; s.style.left = x + scrollX + "px"; s.style.top = y + scrollY + "px"; fx.appendChild(s); setTimeout(() => s.remove(), 1400); };
  const free = (ms, fn) => new Promise((res, rej) => { const t0 = performance.now(); const f = (n) => { const p = Math.min(1, (n - t0) / ms); let r; try { r = fn(p); } catch (e) { return rej(e); } if (p < 1 && r !== "stop") requestAnimationFrame(f); else res(p); }; requestAnimationFrame(f); });
  /* audio synth (unlocks on first gesture) */
  let AC = null, nbuf = null;
  const unlock = () => { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === "suspended") AC.resume(); } catch (e) {} };
  ["pointerdown", "pointerup", "mousedown", "keydown", "touchstart", "touchend", "click"].forEach((ev) => addEventListener(ev, unlock, { passive: true }));
  let MG = null, muted = false; try { muted = localStorage.getItem("ayyan-mute") === "1"; } catch (e) {}
  const MGN = () => { if (!MG) { MG = AC.createGain(); MG.gain.value = 0.4; MG.connect(AC.destination); } return MG; };
  const sOn = () => AC && AC.state === "running" && !muted;
  const sEnv = (g, t, peak, dur, att) => { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + att); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); };
  const sNoise = (dur, f0, f1, peak, delay = 0, att = 0.02) => { if (!sOn()) return; try {
    if (!nbuf) { nbuf = AC.createBuffer(1, AC.sampleRate, AC.sampleRate); const d = nbuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const t = AC.currentTime + delay, src = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain();
    src.buffer = nbuf; src.loop = true; f.type = "lowpass"; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur); sEnv(g, t, peak, dur, att);
    src.connect(f); f.connect(g); g.connect(MGN()); src.start(t); src.stop(t + dur + 0.05); } catch (e) {} };
  const sTone = (f0, f1, dur, peak, type = "sine", delay = 0, att = 0.02) => { if (!sOn()) return; try {
    const t = AC.currentTime + delay, o = AC.createOscillator(), g = AC.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur); sEnv(g, t, peak, dur, att);
    o.connect(g); g.connect(MGN()); o.start(t); o.stop(t + dur + 0.05); } catch (e) {} };
  const snd = {
    engine: (sec) => { sTone(70, 95, sec, 0.022, "sawtooth", 0, sec * 0.4); },
    boom: () => { sNoise(1.1, 1100, 60, 0.2); sTone(120, 38, 0.8, 0.17); },
    pop: () => { sNoise(0.15, 3500, 700, 0.09); sTone(350, 900, 0.12, 0.05, "triangle"); },
    flump: () => { sNoise(0.4, 1400, 300, 0.05); },
    ding: () => { sTone(880, 880, 0.5, 0.06); sTone(1318, 1318, 0.8, 0.05, "sine", 0.13); },
    rumble: (sec) => { sNoise(sec, 500, 220, 0.09, 0, sec * 0.6); },
    whoosh: (sec) => { sNoise(sec, 250, 2600, 0.07, 0, sec * 0.5); },
    thump: () => { sTone(110, 46, 0.18, 0.08, "sawtooth"); sNoise(0.12, 350, 120, 0.04); },
  };

  let vr = null;
  const stopV = () => { if (vr && AC) { try { const t = AC.currentTime; vr.g.gain.cancelScheduledValues(t); vr.g.gain.setTargetAtTime(0.0001, t, 0.05); vr.o.stop(t + 0.3); vr.o2.stop(t + 0.3); } catch (e) {} } vr = null; };
  Object.assign(snd, {
    stopV,
    vroom: (sec) => { stopV(); if (!sOn()) return; try {
      const t = AC.currentTime, o = AC.createOscillator(), o2 = AC.createOscillator(), f = AC.createBiquadFilter(), g = AC.createGain();
      o.type = "sawtooth"; o2.type = "square"; f.type = "lowpass"; f.frequency.value = 900;
      o.frequency.setValueAtTime(70, t); o.frequency.linearRampToValueAtTime(190, t + sec * 0.55); o.frequency.linearRampToValueAtTime(130, t + sec);
      o2.frequency.setValueAtTime(35, t); o2.frequency.linearRampToValueAtTime(95, t + sec * 0.55); o2.frequency.linearRampToValueAtTime(65, t + sec);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.045, t + 0.2); g.gain.setValueAtTime(0.045, t + Math.max(0.25, sec - 0.3)); g.gain.exponentialRampToValueAtTime(0.0001, t + sec);
      o.connect(f); o2.connect(f); f.connect(g); g.connect(MGN()); o.start(t); o2.start(t); o.stop(t + sec + 0.05); o2.stop(t + sec + 0.05); vr = { o, o2, g };
    } catch (e) {} },
    beep: () => { sTone(660, 660, 0.12, 0.04, "square"); sTone(660, 660, 0.12, 0.04, "square", 0.24); },
    crash: () => { sNoise(0.5, 900, 100, 0.12); sTone(90, 40, 0.4, 0.1, "sawtooth"); },
    hop: () => { sTone(320, 760, 0.11, 0.03, "square"); },
    tick: () => { sTone(200, 120, 0.07, 0.04, "square"); },
  });
  /* calmer sounds: short, never more than one every 0.4 s, long ones cut to 0.7 s */
  { let lastS = 0; const LONG = { vroom: 1, rumble: 1, engine: 1, whoosh: 1 };
    Object.keys(snd).forEach((k) => { if (k === "stopV") return; const f = snd[k];
      snd[k] = (a) => { if (muted) return; const n = performance.now(); if (n - lastS < 400 && k !== "boom") return; lastS = n; return f(k in LONG ? Math.min(a || 0.7, 0.7) : a); }; });
    window.AyyanSound = { isMuted: () => muted, ctx: () => AC, unlock, out: () => (AC ? MGN() : null),
      toggle: () => { muted = !muted; try { localStorage.setItem("ayyan-mute", muted ? "1" : "0"); } catch (e) {} if (muted) stopV(); else unlock(); return muted; } }; }

  /* explosion effect */
  function boom(x, y, big = 1) {
    const mk = (c) => { const e = document.createElement("div"); e.className = c; e.style.left = x + scrollX + "px"; e.style.top = y + scrollY + "px"; return e; };
    const f = mk("fire"), r = mk("ring"), d = mk("deb"); f.style.scale = big; r.style.scale = big;
    const cols = ["#1e2548", "#f0836a", "#f6c551", "#fcf6e9"];
    for (let i = 0; i < 10; i++) { const q = document.createElement("i"); q.style.setProperty("--dx", rnd(-130, 130) * big + "px"); q.style.setProperty("--dy", rnd(50, 140) * big + "px"); q.style.animationDelay = rnd(0, 0.08) + "s"; q.style.background = cols[i % 4]; d.appendChild(q); }
    fx.append(f, r, d); setTimeout(() => { f.remove(); r.remove(); d.remove(); }, 1600);
    poof(x, y, 12); snd.boom();
  }

  /* pilot parachute rescue */
  const amb = document.createElement("div"); amb.className = "amb"; amb.setAttribute("aria-hidden", "true");
  amb.innerHTML = '<svg viewBox="0 0 112 50"><rect class="l1" x="30" y="1" width="10" height="6" rx="1.5" fill="#f0455a"/><rect class="l2" x="50" y="1" width="10" height="6" rx="1.5" fill="#3b82f6"/><rect x="4" y="7" width="76" height="31" rx="4" fill="#fcf6e9" stroke="#1e2548" stroke-width="1.6"/><path d="M80 15 H98 L108 26 V38 H80Z" fill="#fcf6e9" stroke="#1e2548" stroke-width="1.6" stroke-linejoin="round"/><path d="M85 19 H96 L103 27 H85Z" fill="#c2d5e9" stroke="#1e2548" stroke-width="1.2"/><rect x="4" y="28" width="76" height="4" fill="#f0836a"/><path d="M36 12 h6 v5 h5 v6 h-5 v5 h-6 v-5 h-5 v-6 h5z" fill="#e5384f"/><circle cx="24" cy="39" r="7" fill="#1e2548"/><circle cx="24" cy="39" r="2.5" fill="#c2d5e9"/><circle cx="90" cy="39" r="7" fill="#1e2548"/><circle cx="90" cy="39" r="2.5" fill="#c2d5e9"/></svg>';
  document.body.appendChild(amb);
  /* the ambulance drives in, the pilot climbs in, it drives away */
  async function rescue(lx, ly, pw, dir) {
    const W = innerWidth, aw = amb.offsetWidth, ah = amb.offsetHeight, ay = innerHeight - ah - 4, cxm = lx + pw / 2, d = cxm < W / 2 ? -1 : 1;
    const stopX = d === -1 ? cxm + 34 : cxm - aw - 34, startX = d === -1 ? W + aw : -aw * 2;
    amb.classList.add("on", "siren"); snd.beep();
    await free(1900, (p) => place(amb, startX + (stopX - startX) * eOut(p), ay, 0, d));
    pSay("pilot", chute, pickOf(PL.pThanks), 1700); await wait(450);
    const tx = stopX + aw / 2 - pw / 2;
    await free(750, (p) => { place(chute, lx + (tx - lx) * p, ly, 0, dir, 1 - 0.6 * p); chute.style.opacity = 1 - p * 0.8; });
    chute.classList.remove("on"); chute.style.opacity = ""; await wait(500);
    const endX = d === -1 ? -aw * 2 : W + aw; snd.beep();
    await free(1700, (p) => place(amb, stopX + (endX - stopX) * p * p, ay, 0, d));
    amb.classList.remove("on", "siren");
  }
  async function pilotEject(px, py, dir) {
    const pw = chute.offsetWidth, ph = chute.offsetHeight, sx = px - pw / 2, sy = py - ph * 0.6;
    chute.classList.remove("landed"); chute.classList.add("pre", "on"); snd.pop(); pSay("pilot", chute, pickOf(PL.pEject), 1500);
    await free(800, (p) => place(chute, sx + dir * p * 55, sy - Math.sin(p * Math.PI / 2) * 150, dir * p * 400, 1));
    const cx0 = sx + dir * 55, cy0 = sy - 150;
    chute.classList.remove("pre"); snd.flump(); pSay("pilot", chute, pickOf(PL.pChute), 2300);
    const land = innerHeight - chute.offsetHeight - 14;
    await free(2500, (p) => { const k = eOut(p); place(chute, cx0 + dir * 60 * k + Math.sin(p * 9) * 18, cy0 + (Math.max(land, cy0) - cy0) * k, Math.sin(p * 9) * 9, 1); });
    chute.classList.add("landed"); pSay("pilot", chute, pickOf(PL.pLand), 2400); await wait(2600);
    const lx = cx0 + dir * 60;
    await rescue(lx, Math.max(land, cy0), pw, dir); await wait(300); chute.classList.remove("landed", "pre");
  }

  /* plane flight path */
  async function planeRun() {
    react("plane");
    const W = innerWidth, H = innerHeight, w = plane.offsetWidth, h = plane.offsetHeight, crash = Math.random() < 0.6;
    let tb = null, dir = Math.random() < 0.5 ? 1 : -1;
    if (crash) { const l = [...document.querySelectorAll(".btn")].filter((b) => usable(b) && b.getBoundingClientRect().top > 230); tb = l.length ? l[Math.floor(Math.random() * l.length)] : null; }
    let gx = rnd(W * 0.3, W * 0.7), loopX;
    if (tb) { const r = tb.getBoundingClientRect(); dir = r.left + r.width / 2 > W / 2 ? 1 : -1; loopX = clamp(r.left + r.width / 2 - dir * rnd(280, 420), 70, W - 70); }
    else loopX = clamp(gx - (crash ? dir * 260 : 0), 70, W - 70);
    const y0 = rnd(150, Math.max(180, H * 0.36)), R = Math.min(56, (y0 - 24) / 2), v = Math.max(0.17, W / 6500);
    const startX = dir === 1 ? -w : W + w, d1 = Math.max(600, Math.abs(loopX - startX) / v);
    const put = (cx, cy, rot, dd) => place(plane, cx - w / 2, cy - h / 2, rot, dd);
    plane.classList.remove("ej"); plane.classList.add("on"); snd.engine(crash ? 7 : 11); pSay("pilot", plane, pickOf(PL.pFly), 2600);
    await free(d1, (p) => { const t = p * d1; put(startX + dir * v * t, y0 + Math.sin(t / 260) * 8, Math.sin(t / 260) * 3, dir); });
    /* stunts: loop and/or barrel roll (roll = the plane turns over around its own nose-tail line) */
    const psvg = plane.firstElementChild, roll = (a) => { psvg.style.transform = a ? `perspective(320px) rotateX(${a}deg)` : ""; };
    const trail = (cx, cy) => { if (Math.random() < 0.3) smoke(cx - dir * w * 0.35, cy); };
    let px = loopX;
    const sLoop = () => free(2300, (p) => { const th = p * Math.PI * 2, cx = px + dir * R * Math.sin(th), cy = y0 + R * (Math.cos(th) - 1); put(cx, cy, -dir * th * 180 / Math.PI, dir); trail(cx, cy); });
    const sRoll = async (turns) => {
      const x0 = px, len = dir * clamp(dir === 1 ? W - 70 - x0 : x0 - 70, 100, 190);
      await free(turns === 1 ? 1500 : 2300, (p) => { const cx = x0 + len * p, cy = y0 + Math.sin(p * Math.PI * 2) * 4; put(cx, cy, 0, dir); roll(360 * turns * eIO(p)); trail(cx, cy); });
      roll(0); px = x0 + len;
    };
    const first = Math.random() < 0.5 ? "loop" : "roll", seq = [first];
    if (!crash && Math.random() < 0.55) seq.push(first === "loop" ? (Math.random() < 0.5 ? "roll" : "roll2") : "loop");
    if (seq.includes("loop")) pSay("pilot", plane, pickOf(PL.pLoop), 2200);
    try { for (const st of seq) { if (st === "loop") await sLoop(); else await sRoll(st === "roll2" ? 2 : 1); } } finally { roll(0); }
    loopX = px;
    if (!crash) {
      const endX = dir === 1 ? W + w : -w, d3 = Math.abs(endX - loopX) / v;
      await free(d3, (p) => { const t = p * d3; put(loopX + (endX - loopX) * p, y0 + Math.sin(t / 260) * 8, Math.sin(t / 260) * 3, dir); });
      plane.classList.remove("on"); await wait(600); return;
    }
    /* crash: dive at the target (button follows the page if it scrolls) */
    const T = () => { if (tb && alive(tb)) { const r = tb.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + 2 }; } return { x: gx, y: H - 26 }; };
    if ((T().x - loopX) * dir < 0) dir = -dir;
    let ej = false, said = false, pilot = null, tgt = T();
    await free(2100, (p) => {
      tgt = T(); const dx = tgt.x - loopX, dy = tgt.y - y0, cx = loopX + dx * p, cy = y0 + dy * p * p;
      put(cx, cy, Math.atan2(2 * dy * p * dir, dx * dir) * 180 / Math.PI, dir);
      if (Math.random() < 0.5) smoke(cx - dir * 20, cy);
      if (!said && p >= 0.06) { said = true; pSay("pilot", plane, pickOf(PL.pTrouble), 1900); }
      if (!ej && p >= 0.28) { ej = true; plane.classList.add("ej"); pilot = pilotEject(cx, cy, dir); }
    });
    plane.classList.remove("on", "ej"); boom(tgt.x, tgt.y, 1.15); smoke(tgt.x, tgt.y); react("crash");
    if (tb) { tb.classList.add("b-hit"); setTimeout(() => tb.classList.remove("b-hit"), 900); for (let i = 0; i < 6; i++) setTimeout(() => { if (alive(tb)) { const r = tb.getBoundingClientRect(); smoke(r.left + r.width * rnd(0.3, 0.7), r.top); } }, 300 + i * 380); }
    if (pilot) await pilot;
  }

  /* rocket launch */
  const rocket = document.createElement("div"); rocket.className = "rocket"; rocket.setAttribute("aria-hidden", "true");
  rocket.innerHTML = '<svg viewBox="0 0 28 78"><g class="rflame"><path d="M8 53 Q14 96 20 53Z" fill="#f0836a"/><path d="M11 53 Q14 80 17 53Z" fill="#fff3b0"/></g>' +
    '<path d="M5 36 L-3 55 L5 50Z" fill="#f6c551" stroke="#1e2548" stroke-width="1.3" stroke-linejoin="round"/><path d="M23 36 L31 55 L23 50Z" fill="#f6c551" stroke="#1e2548" stroke-width="1.3" stroke-linejoin="round"/>' +
    '<path d="M14 2 Q25 16 23 46 H5 Q3 16 14 2Z" fill="#fcf6e9" stroke="#1e2548" stroke-width="1.5" stroke-linejoin="round"/><path d="M14 2 Q20 9 21.5 17 H6.5 Q8 9 14 2Z" fill="#f0836a" stroke="#1e2548" stroke-width="1.4"/>' +
    '<circle class="hd" cx="14" cy="28" r="4.5" fill="#c2d5e9" stroke="#1e2548" stroke-width="1.4"/><rect x="6" y="45" width="16" height="8" rx="1.5" fill="#2d4a93" stroke="#1e2548" stroke-width="1.3"/></svg>';
  fx.appendChild(rocket);
  async function rocketRun() {
    react("rocket");
    const l = [...document.querySelectorAll(".btn")].filter((b) => usable(b) && !b.classList.contains("f1-dip") && !b.classList.contains("b-dip") && b.getBoundingClientRect().top > 200);
    if (!l.length) return;
    const b = l[Math.floor(Math.random() * l.length)], rw = rocket.offsetWidth, rh = rocket.offsetHeight, baseY = (53 / 78) * rh, frac = rnd(0.3, 0.7);
    const stand = () => { if (!alive(b)) throw "gone"; const r = b.getBoundingClientRect(); return { x: r.left + r.width * frac - rw / 2, y: r.top - baseY + 2 }; };
    const fail = Math.random() < 0.4, pf = rnd(0.35, 0.6), pb = pf + 0.2; let rsaid = false;
    try {
      rocket.classList.add("on"); b.classList.add("b-dip");
      await free(600, (p) => { const s = stand(); place(rocket, s.x, s.y - (1 - eBounce(p)) * 90, 0, 1); });
      rocket.classList.add("lit"); thud(b); snd.rumble(2.4); pSay("astro", rocket, pickOf(PL.rCount), 2300); let n = 0;
      await free(2400, (p) => { const s = stand(); place(rocket, s.x + Math.sin(p * 90) * p * 1.8, s.y, 0, 1); if (++n % 9 === 0) smoke(s.x + rw / 2, s.y + baseY); });
      const s0 = stand(), sy0 = scrollY, D = s0.y + rh + 70; let boomed = false, m = 0; snd.whoosh(3.2); b.classList.remove("b-dip");
      let pos = { x: s0.x, y: s0.y };
      await free(3800, (p) => {
        const k = Math.pow(p, 2.2); let rot = Math.sin(p * 30) * 1.2, dx = 0;
        if (fail && p > pf) { if (!rsaid) { rsaid = true; pSay("astro", rocket, pickOf(PL.rFail), 1500); } const q = Math.min(1, (p - pf) / (pb - pf)); rot = q * q * 120 * (fail ? 1 : 0); dx = q * 40; }
        pos = { x: s0.x + dx, y: s0.y - D * k };
        place(rocket, pos.x, pos.y - (scrollY - sy0), rot, 1);
        if (++m % 3 === 0) smoke(pos.x + rw / 2, pos.y - (scrollY - sy0) + baseY);
        if (fail && p >= pb) { boomed = true; return "stop"; }
      });
      const vx = pos.x + rw / 2, vy = pos.y - (scrollY - sy0) + rh / 2;
      rocket.classList.remove("on", "lit");
      if (boomed) { boom(vx, vy, 1.3); react("crash"); await wait(700); await pilotEject(clamp(vx, 90, innerWidth - 90), vy, Math.random() < 0.5 ? 1 : -1); }
      else { const ty = Math.max(40, Math.min(110, innerHeight * 0.12)); snd.ding(); pSay("astro", rocket, pickOf(PL.rWin), 2200); for (let i = 0; i < 4; i++) setTimeout(() => poof(clamp(vx + rnd(-90, 90), 30, innerWidth - 30), ty + rnd(-10, 40), 7), i * 260); await wait(1500); }
    } catch (e) { /* button vanished */ }
    rocket.classList.remove("on", "lit"); b.classList.remove("b-dip");
  }

  /* boat and water scene */
  const boat = document.createElement("div"); boat.className = "boat"; boat.setAttribute("aria-hidden", "true");
  boat.innerHTML = '<svg viewBox="0 0 96 50"><path d="M4 30 H92 Q86 44 72 44 H22 Q10 44 4 30Z" fill="#f0836a" stroke="#1e2548" stroke-width="1.6" stroke-linejoin="round"/><rect x="8" y="33" width="80" height="3" fill="#fcf6e9"/>' +
    '<g class="cap"><rect x="30" y="14" width="12" height="16" rx="3" fill="#2d4a93" stroke="#1e2548" stroke-width="1.3"/><circle class="hd" cx="36" cy="9" r="5" fill="#f6c551" stroke="#1e2548" stroke-width="1.3"/><path d="M26 4 H46 L44 8 H28Z" fill="#f6c551" stroke="#1e2548" stroke-width="1.2"/></g>' +
    '<path d="M40 20 L88 4" stroke="#1e2548" stroke-width="2" stroke-linecap="round"/></svg>';
  const fline = document.createElement("div"); fline.className = "fline";
  const bob = document.createElement("div"); bob.className = "bobber";
  fx.append(boat, fline, bob);
  const swimmer = document.createElement("div"); swimmer.className = "swimmer"; swimmer.setAttribute("aria-hidden", "true");
  swimmer.innerHTML = '<svg viewBox="0 0 30 26"><ellipse cx="15" cy="21" rx="13" ry="3.4" fill="rgba(255,255,255,.55)" stroke="#1e2548" stroke-width="1"/><path class="sa" d="M7 16 L2 8" stroke="#1e2548" stroke-width="2.4" stroke-linecap="round"/><path class="sb" d="M23 16 L28 8" stroke="#1e2548" stroke-width="2.4" stroke-linecap="round"/><circle class="hd" cx="15" cy="12" r="5.4" fill="#f6c551" stroke="#1e2548" stroke-width="1.3"/><path d="M8.6 9 H21.4 L19.6 5.4 H10.4Z" fill="#f6c551" stroke="#1e2548" stroke-width="1.2"/><path d="M5 22 Q10 18.5 15 22 Q20 25.5 25 22" fill="none" stroke="#1e2548" stroke-width="1.2"/></svg>';
  fx.appendChild(swimmer);
  const FISH = '<svg viewBox="0 0 22 12"><path d="M2 6 Q9 -1 16 6 Q9 13 2 6Z" fill="#f6c551" stroke="#1e2548" stroke-width="1"/><path d="M15 6 L21 1 V11Z" fill="#f0836a" stroke="#1e2548" stroke-width="1"/><circle cx="6" cy="5" r="1" fill="#1e2548"/></svg>';
  async function boatVisit() {
    const pickFree = (cur) => { const l = [...document.querySelectorAll(".btn")].filter((b) => b !== cur && usable(b) && !b.classList.contains("f1-dip") && !b.classList.contains("b-dip")); return l.length ? l[Math.floor(Math.random() * l.length)] : null; };
    let b = pickFree(null); if (!b) return;
    await dodge(b); react("boat");
    const W = innerWidth, bw = boat.offsetWidth, bh = boat.offsetHeight;
    let dir = Math.random() < 0.5 ? 1 : -1, cx = dir === 1 ? -bw - 20 : W + 20, cy = b.getBoundingClientRect().top - bh + 8;
    const water = document.createElement("div"); water.className = "water"; water.innerHTML = '<div class="wl"><i class="fish">' + FISH + '</i><i class="fish">' + FISH + '</i><i class="fish">' + FISH + '</i></div>';
    water.querySelectorAll(".fish").forEach((f) => (f.style.fontStyle = "normal"));
    fx.appendChild(water);
    const jfs = new Set(); let cur = null, sit = false, bobY = 0, t0 = performance.now(), nib = 0;
    const R = () => { if (!cur || !alive(cur)) throw "gone"; return cur.getBoundingClientRect(); };
    let sailing = false, lastSY = scrollY;
    const sync = () => {
      const t = (performance.now() - t0) / 1000, bb = Math.sin(t * 2.2) * 1.6, dSY = scrollY - lastSY; lastSY = scrollY;
      if (cur && alive(cur)) { const r0 = cur.getBoundingClientRect(); cx = r0.left + r0.width / 2 - bw / 2; cy = r0.top - bh + 8; } /* glued to the button, even while scrolling */
      else if (!sailing && dSY) cy -= dSY; /* sailing away: stay fixed to the page, not the screen */
      place(boat, cx, cy + bb, Math.sin(t * 1.7) * 2, dir);
      if (cur && alive(cur)) {
        const r = cur.getBoundingClientRect();
        Object.assign(water.style, { left: r.left + scrollX + "px", top: r.top + scrollY + "px", width: r.width + "px", height: r.height + "px", borderRadius: getComputedStyle(cur).borderRadius });
        if (sit) {
          const tipX = dir === 1 ? cx + 88 * (bw / 96) : cx + bw - 88 * (bw / 96), tipY = cy + bb + 4 * (bh / 50), by = r.top + r.height * 0.5 + nib + Math.sin(t * 3) * 1.2;
          Object.assign(fline.style, { left: tipX + scrollX + "px", top: tipY + scrollY + "px", height: Math.max(4, by - tipY) + "px", opacity: 1 });
          Object.assign(bob.style, { left: tipX + scrollX + "px", top: by + scrollY + "px", opacity: 1 });
        }
      }
    };
    let running = true; const loop = () => { if (!running) return; try { sync(); } catch (e) {} requestAnimationFrame(loop); }; loop();
    const sailTo = (nb) => new Promise((res, rej) => {
      sailing = true;
      const x0 = cx, y0p = cy + scrollY, ts = performance.now(), dur = Math.max(3500, Math.abs(nb.getBoundingClientRect().left - cx) * 6);
      const f = (n) => { if (!alive(nb)) { sailing = false; return rej("gone"); } const p = Math.min(1, (n - ts) / dur), r = nb.getBoundingClientRect(); const sy = scrollY; cx = x0 + (r.left + r.width / 2 - bw / 2 - x0) * eIO(p); cy = y0p + (r.top + sy - bh + 8 - y0p) * eIO(p) - sy; if (p < 1) requestAnimationFrame(f); else { sailing = false; res(); } };
      requestAnimationFrame(f);
    });
    try {
      boat.classList.add("on"); pSay("captain", boat, pickOf(PL.bSail), 2400);
      const hops = 1 + (Math.random() < 0.25 ? 1 : 0);
      for (let i = 0; i < hops && b; i++) {
        const r0 = b.getBoundingClientRect(); dir = r0.left + r0.width / 2 > cx + bw / 2 ? 1 : -1;
        await sailTo(b); cur = b; cur.classList.add("b-dip"); thud(cur); sit = true;
        await wait(400); water.classList.add("full"); await wait(1500);
        const stay = rnd(8000, 11000), tS = performance.now(); let n = 0;
        while (performance.now() - tS < stay) {
          await wait(rnd(2500, 3800)); R();
          if (Math.random() < 0.5) pSay("captain", boat, pickOf(PL.bWait), 2100);
          nib = 6; if (n % 2 === 1) pSay("captain", boat, pickOf(PL.bNib), 1400); await wait(260); nib = 0; n++;
          if (n % 2 === 0) { // a fish jumps out
            pSay("captain", boat, pickOf(PL.bJump), 1800); const r = R(), jf = document.createElement("div"); jf.className = "jfish"; jf.innerHTML = FISH; fx.appendChild(jf); jfs.add(jf);
            const bx = parseFloat(bob.style.left), by = r.top + scrollY + r.height * 0.5;
            await free(900, (p) => { jf.style.left = bx + dir * p * 40 + "px"; jf.style.top = by - Math.sin(p * Math.PI) * 55 + "px"; jf.style.transform = `rotate(${(p - 0.5) * 220 * dir}deg) scaleX(${-dir})`; });
            poof(bx + dir * 40 - scrollX, by - scrollY, 3); jf.remove(); jfs.delete(jf);
          }
        }
        if (Math.random() < 0.3) { /* the captain falls in the water, swims, and climbs back in */
          const sw = swimmer; boat.classList.add("over"); sw.classList.add("on"); snd.pop(); sit = false; fline.style.opacity = bob.style.opacity = 0;
          const where = () => cx + (dir === 1 ? 0.375 : 0.625) * bw - sw.offsetWidth / 2;
          poof(where() + 14, R().top + R().height * 0.4, 5);
          pSay("captain", sw, pickOf(PL.bSwim), 1500); setTimeout(() => pSay("captain", sw, pickOf(PL.bSwim2), 1400), 1600);
          await free(3400, (p) => { const r2 = R(); place(sw, where(), r2.top + r2.height * 0.42 + Math.sin(p * 22) * 2, Math.sin(p * 14) * 6, 1); });
          poof(where() + 14, R().top + R().height * 0.4, 4); sw.classList.remove("on"); boat.classList.remove("over"); snd.thump();
          pSay("captain", boat, pickOf(PL.bBack), 1800); await wait(900);
        }
        water.classList.remove("full"); sit = false; fline.style.opacity = bob.style.opacity = 0; await wait(1400);
        cur.classList.remove("b-dip"); cur = null;
        b = i < hops - 1 ? pickFree(b) : null;
      }
      const goRight = cx + bw / 2 > W / 2; dir = goRight ? 1 : -1;
      const x0 = cx, tgt = goRight ? W + 30 : -bw - 30;
      await free(3200, (p) => { cx = x0 + (tgt - x0) * eIn(p); });
    } catch (e) { /* button went away: just sail off */ }
    running = false; boat.classList.remove("on", "over"); swimmer.classList.remove("on"); fline.style.opacity = bob.style.opacity = 0;
    if (cur) cur.classList.remove("b-dip"); water.remove(); if (jfs) jfs.forEach((j) => j.remove());
  }

  /* bike animation */
  const bkWheel = (cx, cy, front) => {
    let sp = ""; for (let a = 0; a < 180; a += 36) sp += `<line x1="${cx - 10.2}" y1="${cy}" x2="${cx + 10.2}" y2="${cy}" transform="rotate(${a} ${cx} ${cy})"/>`;
    return `<circle cx="${cx}" cy="${cy}" r="12.4" fill="none" stroke="#1e2548" stroke-width="3.2"/><circle cx="${cx}" cy="${cy}" r="10.4" fill="none" stroke="#dfe6f2" stroke-width="1.1"/>` +
      `<g class="bk-spin" stroke="#aab4cc" stroke-width=".6">${sp}</g>` +
      (front ? `<circle cx="${cx}" cy="${cy}" r="5.2" fill="none" stroke="#c2d5e9" stroke-width="1.1"/>` : `<circle cx="${cx}" cy="${cy}" r="4.6" fill="#c2d5e9" stroke="#1e2548" stroke-width=".7"/>`) +
      `<circle cx="${cx}" cy="${cy}" r="2" fill="#dfe6f2" stroke="#1e2548" stroke-width=".8"/>`;
  };
  const bike = document.createElement("div"); bike.className = "bike"; bike.setAttribute("aria-hidden", "true");
  bike.innerHTML = '<svg viewBox="0 -4 110 64"><g class="bk-rot"><g class="bk-body">' +
    bkWheel(22, 46, false) +
    '<path d="M5.5 37 Q8 28 20 28.5 Q33 29 38.5 37" fill="none" stroke="#1e2548" stroke-width="3" stroke-linecap="round"/><rect x="3.2" y="31" width="3.6" height="4.8" rx="1" fill="#f0836a" stroke="#1e2548" stroke-width=".8"/>' +
    '<path d="M17 26 L12.5 19 Q12 15.8 16.5 15.8 L23 16.6" fill="none" stroke="#1e2548" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<path d="M27.5 28.5 L23.5 43.5" stroke="#1e2548" stroke-width="3" stroke-linecap="round"/><path d="M27.5 28.5 L23.5 43.5" stroke="#dfe6f2" stroke-width="1.6" stroke-dasharray="1.5 1"/>' +
    '<path d="M15 21.5 Q15.5 18 22 18.2 L40 19.6 Q47.5 20.4 49 24.2 L47.5 27 L18.5 27 Q14 26.5 15 21.5Z" fill="#1e2548"/><path d="M18 20.6 Q30 19.8 44 21.6" fill="none" stroke="#4a5486" stroke-width=".8" stroke-linecap="round"/>' +
    '<path d="M31 30.5 Q37 28 44 29.5 L45 36 Q39 41 32.5 38.5Z" fill="#1e2548" stroke="#f6c551" stroke-width=".6"/><ellipse cx="38" cy="33.8" rx="3" ry="1.2" fill="#f6c551"/>' +
    '<rect x="52.5" y="25.5" width="11" height="14" rx="1" fill="#c9d3e3" stroke="#1e2548" stroke-width="1"/><g stroke="#1e2548" stroke-width=".7"><line x1="52.5" y1="29" x2="63.5" y2="29"/><line x1="52.5" y1="32" x2="63.5" y2="32"/><line x1="52.5" y1="35" x2="63.5" y2="35"/></g>' +
    '<path d="M49.5 40 H66.5 Q68 46 64 51 Q58 55 52.5 51 Q48.5 46 49.5 40Z" fill="#e9eef5" stroke="#1e2548" stroke-width="1.1"/><circle cx="58" cy="46" r="3.6" fill="#c9d3e3" stroke="#1e2548" stroke-width=".8"/>' +
    '<path d="M34 47.6 L58 49.2 Q66.4 49.4 67.6 42 Q68.6 34.4 64.4 31.4" fill="none" stroke="#1e2548" stroke-width="3.8" stroke-linecap="round"/><path d="M34 47.6 L58 49.2 Q66.4 49.4 67.6 42 Q68.6 34.4 64.4 31.4" fill="none" stroke="#e9eef5" stroke-width="2" stroke-linecap="round"/>' +
    '<rect x="8.5" y="44.6" width="27" height="5.6" rx="2.8" fill="#e9eef5" stroke="#1e2548" stroke-width="1.1"/><path d="M12 46.2 H32" stroke="#fff" stroke-width=".8" stroke-linecap="round"/>' +
    '<path d="M48 22.5 Q49 16.2 57 15.6 Q66 15 70.5 18.5 Q72 22.5 68 25.3 L52 25.3 Q48 25.3 48 22.5Z" fill="#1e2548"/><path d="M50.4 22.3 Q51.5 17.9 57.5 17.4 Q65 17 68.6 19.4 Q69.6 22 66.6 23.8 L52.4 23.8 Q50.4 23.8 50.4 22.3Z" fill="none" stroke="#f6c551" stroke-width=".7"/><ellipse cx="59.5" cy="20.6" rx="4.6" ry="1.9" fill="#f6c551" stroke="#f0836a" stroke-width=".5"/><path d="M52.5 18.6 Q58 16.7 64 17.1" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width=".8" stroke-linecap="round"/>' +
    '<path d="M29 21 Q42 22 43.5 33 L42.5 42.5" fill="none" stroke="#2d4a93" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><ellipse cx="43.6" cy="44.4" rx="3.2" ry="1.6" fill="#1e2548"/>' +
    '<path d="M29 20.5 L36.5 8.5" stroke="#2d4a93" stroke-width="6.4" stroke-linecap="round"/><path d="M36 10.5 Q50 11 62.5 11.5" fill="none" stroke="#2d4a93" stroke-width="3" stroke-linecap="round"/><circle cx="62.8" cy="11.6" r="1.7" fill="#f6c551" stroke="#1e2548" stroke-width=".7"/>' +
    '<circle class="hd" cx="38.8" cy="3.4" r="4.5" fill="#f6c551" stroke="#1e2548" stroke-width="1.3"/><path d="M38.8 1.9 h4.9 v3.1 h-4.9z" fill="#1e2548"/>' +
    bkWheel(88, 46, true) +
    '<path d="M73.5 38 Q80 27 91 28 Q101 29 104 38" fill="none" stroke="#1e2548" stroke-width="3" stroke-linecap="round"/>' +
    '<path d="M76 14 L88 46" stroke="#1e2548" stroke-width="3.4" stroke-linecap="round"/><path d="M82.5 30 L88 45" stroke="#e9eef5" stroke-width="2" stroke-linecap="round"/><circle cx="83.2" cy="26.5" r="1.9" fill="#f5a742" stroke="#1e2548" stroke-width=".6"/>' +
    '<path d="M64 11.4 L76 13.4" stroke="#1e2548" stroke-width="2.4" stroke-linecap="round"/><line x1="70.5" y1="12.4" x2="68" y2="3" stroke="#1e2548" stroke-width="1.2"/><ellipse cx="67" cy="2.2" rx="2.8" ry="2" fill="#e9eef5" stroke="#1e2548" stroke-width=".9"/>' +
    '<circle cx="80" cy="16.5" r="5.4" fill="#e9eef5" stroke="#1e2548" stroke-width="1.3"/><circle cx="81.2" cy="16.5" r="3" fill="#fff3b0" stroke="#1e2548" stroke-width=".8"/>' +
    '</g></g></svg>';
  fx.appendChild(bike);
  const bkRot = bike.querySelector(".bk-rot"), wheelie = (deg) => bkRot.setAttribute("transform", deg ? `rotate(${-deg} 22 60)` : "");
  async function bikeRide() {
    const w = bike.offsetWidth, h = bike.offsetHeight, dir = Math.random() < 0.5 ? 1 : -1;
    const l = [...document.querySelectorAll(".btn")].filter((b) => usable(b) && !b.classList.contains("f1-dip") && !b.classList.contains("b-dip") && b.getBoundingClientRect().width >= w + 36 && b.getBoundingClientRect().top > 120);
    if (!l.length) return;
    const b = l[Math.floor(Math.random() * l.length)];
    await dodge(b); react("bike");
    const R = () => { if (!alive(b)) throw "gone"; return b.getBoundingClientRect(); };
    const xs = (q) => { const r = R(); return r.left + 4 + (dir === 1 ? q : 1 - q) * (r.width - w - 8); };
    const topY = () => R().top - h + 1;
    let bx = 0, by = 0, n = 0;
    const put = (x, y, rot = 0) => { bx = x; by = y; place(bike, x, y, rot, dir); };
    const puff = () => smoke(bx + (dir === 1 ? w * 0.1 : w * 0.9), by + h * 0.8);
    try {
      bike.classList.add("on");
      await free(750, (p) => put(xs(0), topY() - (1 - eBounce(p)) * 130));
      b.classList.add("b-dip", "b-heavy"); thud(b); snd.thump(); bike.classList.add("rev"); pSay("rider", bike, pickOf(PL.kRev), 1500);
      await free(1400, (p) => { put(xs(0), topY()); if (++n % 10 === 0) { puff(); snd.thump(); } }); /* revving: dhak dhak, bike sits on the button even if you scroll */
      bike.classList.remove("rev"); pSay("rider", bike, pickOf(PL.kRide), 2600);
      await free(Math.max(3200, R().width * 14), (p) => {
        const a = p > 0.25 && p < 0.75 ? 26 * Math.sin(Math.PI * (p - 0.25) / 0.5) : 0;
        wheelie(a); put(xs(eIO(p)), topY());
        if (++n % 9 === 0) { puff(); if (n % 18 === 0) snd.thump(); }
      });
      wheelie(0);
      const x1 = xs(1), y1 = topY() + scrollY; b.classList.remove("b-dip", "b-heavy"); snd.whoosh(1); pSay("rider", bike, pickOf(PL.kJump), 1400);
      await free(1100, (p) => { put(x1 + dir * p * 230, y1 - scrollY - Math.sin(p * Math.PI) * 80 + p * p * 40, -dir * 16 * Math.cos(p * Math.PI)); bike.style.opacity = p > 0.7 ? 1 - (p - 0.7) / 0.3 : 1; });
      poof(clamp(bx + w / 2, 20, innerWidth - 20), by + h / 2, 6);
    } catch (e) { /* button went away: just leave */ }
    bike.classList.remove("on", "rev"); bike.style.opacity = ""; wheelie(0); b.classList.remove("b-dip", "b-heavy", "b-thud");
  }

  /* pixel runner */
  var bub = null, htok = 0, hheld = false, hdrop = false, toyBusy = false, lastWorld = Date.now() - 15000;
  const hero = document.createElement("div"); hero.className = "pxhero"; hero.setAttribute("aria-hidden", "true");
  const HP = { c: "#e52521", k: "#3b2314", s: "#f6c9a0", h: "#2d4aa8", y: "#f6c551", w: "#fcf6e9" };
  const HB = ["...cccccc...", "..cccccccc..", "..kkkssks...", ".kskssskss..", ".kskkssskss.", ".kkssssskkk.", "...ssssss...", "..cchhhhcc..", ".cchhyhhycc.", ".wwhhhhhhww.", "..hhhhhhhh..", "..hhh..hhh.."];
  const HA = ["..kkk..kkk..", "..kkk..kkk..", ".kkkk..kkkk."], HBf = ["...kkkkkk...", "...kkkkkk...", "..kkkkkkkk.."], HJ = [".kkk....kkk.", "kkk......kkk", "kk........kk"];
  const hr = (rows, y0) => rows.map((r, j) => [...r].map((ch, i) => (ch === "." ? "" : `<rect x="${i}" y="${y0 + j}" width="1.04" height="1.04" fill="${HP[ch]}"/>`)).join("")).join("");
  hero.innerHTML = `<svg viewBox="0 0 12 15" shape-rendering="crispEdges">${hr(HB, 0)}<g class="hf a">${hr(HA, 12)}</g><g class="hf b">${hr(HBf, 12)}</g><g class="hf j">${hr(HJ, 12)}</g></svg>`;
  fx.appendChild(hero);
  const hw = () => hero.offsetWidth, hh = () => hero.offsetHeight;
  let hx = 0, hy = 0, hmode = "none", hbtn = null, hq = 0.5;
  const hput = (x, y, rot = 0, dir = 1, sc = 1) => { hx = x; hy = y; place(hero, x, y, rot, dir, sc); };
  const hfr = (ms, fn) => { const my = htok; return free(ms, (p) => { if (my !== htok) throw "x"; return fn(p); }); };
  bub = document.createElement("div"); bub.className = "hbub"; bub.setAttribute("aria-hidden", "true"); fx.appendChild(bub);
  const pickOf = (a) => a[Math.floor(Math.random() * a.length)];
  const mix = (ex, s) => s.concat(ex.flatMap((e) => s.map((t) => e + " " + t)));
  const EXS = ["Oh no!", "Whoa!", "Yikes!", "Uh-oh!", "Mamma mia!", "Oh my!", "Oops!", "Gosh!"], EXH = ["Wow!", "Yay!", "Wahoo!", "Look!", "Hey!", "Cool!", "Nice!", "Super!"];
  const EMERG = (() => {
    let tz = "", reg = "";
    try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch (e) {}
    try { reg = ((navigator.language || "").split("-")[1] || "").toUpperCase(); } catch (e) {}
    if (/Karachi/i.test(tz) || reg === "PK") return "1122";
    if (/New_York|Chicago|Denver|Los_Angeles|Phoenix|Anchorage|Honolulu|Toronto|Vancouver|Montreal|Edmonton|Winnipeg/i.test(tz) || reg === "US" || reg === "CA") return "911";
    if (/London|Dubai|Singapore|Kuala_Lumpur|Hong_Kong|Dublin|Kuwait|Bahrain|Qatar|Muscat/i.test(tz) || /^(GB|AE|SG|MY|HK|IE|KW|BH|QA|OM)$/.test(reg)) return "999";
    if (/Riyadh/i.test(tz) || reg === "SA") return "997";
    if (/Sydney|Melbourne|Brisbane|Perth|Adelaide/i.test(tz) || reg === "AU") return "000";
    if (/Tokyo|Seoul/i.test(tz) || reg === "JP" || reg === "KR") return "119";
    return "112";
  })();
  const SAY = {
    idle: mix(EXH, ["Click here!", "Click me!", "Press this!", "Try me!", "Tap here!", "Psst, over here!", "Don't be shy!", "It's-a me, Mario!", "I like this one!", "Hello, visitor!", "Nice website, right?", "Ayyan built this!", "Need a website? Say hi in Contact!", "This button looks yummy!", "Is this a trampoline?", "I need more coins!", "Let's-a go!", "Boing boing!", "Watch me jump!", "This is my house now.", "Look, no hands!", "Who moved my mushroom?", "I'm not lost, I'm exploring!", "Try the dark mode!", "Any pasta here?", "Free hugs for buttons!", "I love this page!", "Can I get a high five?", "Stay a while, friend!", "My feet hurt a bit...", "Is it lunch yet?", "Scroll down, there is more!", "Check the Projects page!", "I jumped 100 times today!", "Another button, another jump!", "I wonder what is below...", "Pizza or burger?", "I can see your mouse!", "Do you like this website?", "Try clicking a button!", "Keep scrolling, friend!", "Buttons are my trampoline!", "I could use a coin or two!"]),
    car: mix(EXH, ["A car is coming!", "Beep beep, here it comes!", "Is that a taxi?", "That car is so shiny!", "Please drive slowly, driver!", "Is that a Suzuki?", "I hope the driver can see me!", "Vroom vroom, so loud!", "Who is driving that car?", "Where is it going so fast?", "I need a ride too!", "Mind the road, please!", "The car is parking on a button!", "Can I sit inside?"]),
    collide: mix(EXS, ["The car hit me!", "That car did not stop!", "Ouch, my head!", "Watch where you drive!", "I am flying!", "That was not a parking spot!", `Somebody call ${EMERG}!`, "My hat is gone!", "I need a doctor!", "The driver forgot the brakes!", "Is the driver okay?", `Please call ${EMERG}!`, "I saw stars!", "That was a big bump!"]),
    back: mix(EXH, ["I am okay!", "Just a small bump!", "I am back!", "That was a close one!", "Nothing broken, I think!", "Watch the road, driver!", "I am fine, thanks!", "Please drive safely!", "My hat is still here!", "I need an ice pack!", "What a day!", "Let's-a try again!", "No more cars for me today!"]),
    crash: mix(EXS, [`Can I call ${EMERG}?`, `Should I call ${EMERG}?`, `Calling ${EMERG} right now!`, `${EMERG}, please come fast!`, "Is everyone okay?", "Please stay calm!", "Is anybody hurt?", "Help is coming!", `I am dialing ${EMERG}!`, "That was a big crash!", "We need help here!", `Rescue ${EMERG} is on the way!`, "Please move away, it is dangerous!", "Let me check on the driver!", "Stay back, everyone!"]),
    tow: mix(EXH, ["The tow truck is here!", "Tow truck to the rescue!", "Thank you, tow truck!", "Good job, helpers!", "That truck is so strong!", "It will take the car away!", "Nice teamwork!", "The road will be clear soon!", "Look at that big hook!", "Heroes of the road!", "What a fast rescue!", "Safe at last!", "Well done, everyone!"]),
    bike: mix(EXH, ["A bike is coming!", "Dhak dhak, I hear it!", "Please wear a helmet!", "That bike is so fast!", "Make way for the bike!", "Excuse me, rider!", "What a loud engine!", "Can I have a ride?", "Slow down a little, rider!", "Is that a Bullet bike?", "Nice wheelie!", "Hold on tight, rider!", "That bike is heavy!"]),
    dodge: mix(EXS, ["Moving over, sorry!", "I will step aside!", "That was my spot, but okay!", "Excuse me, coming through!", "Let me jump away!", "Safety first!", "I am out of here!", "Better safe than sorry!", "See you on the next button!", "Making some room for you!", "Not today, vehicle!", "I will wait over there!", "Jumping away now!"]),
    plane: mix(EXH, ["A plane is flying!", "Hello, pilot!", "Fly safe, pilot!", "That plane is so low!", "Is the pilot okay?", "Wave to the pilot!", "Where is it going?", "I want to fly too!", "Look at those wings!", "I can hear the engine!", "What a nice flight!", "Careful up there!", "Is it going to land?"]),
    rocket: mix(EXH, ["A rocket is on this button!", "Three, two, one, go!", "Go rocket, go!", "Houston, we have a button!", "To the moon!", "Hold on tight, astronaut!", "Look at that fire!", "I want to be an astronaut!", "It is shaking a lot!", "Is it ready to launch?", "Please be careful, rocket!", "That is a big engine!", "Do not forget your space food!"]),
    boat: mix(EXH, ["A boat on a button!", "Ahoy, captain!", "Are you going fishing?", "Catch a big fish!", "Any fish today?", "Smooth sailing, captain!", "The water is shiny!", "I hope you have a fishing rod!", "That fish is tiny!", "Do not fall in the water!", "I love boats!", "Row, row, row your boat!", "Is the fish biting?"]),
    heli: mix(EXH, ["A helicopter is here!", "Hello up there!", "That is my button!", "Please be careful with it!", "Where are you taking it?", "Look at the rope!", "It is so loud!", "Can I fly too?", "That button is heavy!", "Hold on, button!", "Please do not drop it!", "Is it going on a trip?", "What a strong helicopter!"]),
    drop: mix(EXS, ["The button fell down!", "I told you not to drop it!", "Poor little button!", "That was a long fall!", "Is the button okay?", "Somebody help the button!", "The rope was too weak!", "That is a big mess!", "The button needs a hug!", "Is it broken?", "The pilot dropped it!", "Please put it back!", "That went wrong fast!"]),
    fallen: mix(EXH, ["Will somebody help the button?", "Tap the button to put it back!", "It wants to go home!", "Be kind, help the button!", "It looks a bit sad!", "Can you put it back?", "Please pick it up!", "Poor button, so lonely!", "Let us help it together!", "It is lying on the floor!", "Do you have a minute to help?", "It is waiting for you!", "It says thank you in advance!"]),
    dance: mix(EXH, ["Dance time!", "Let's boogie!", "Watch my moves!", "I love dancing!", "Five, six, seven, eight!", "Dancing is my hobby!", "Nobody is watching, right?", "Feel the rhythm!", "Shake it, Mario!", "This is my best move!", "Dance with me!", "I have music in my head!", "Tap tap tap!"]),
    spin: mix(EXH, ["Watch this flip!", "Wheee, so dizzy!", "Spin, spin, spin!", "Mario twist!", "Look, I can fly!", "Double spin!", "A perfect landing!", "I practiced this one!", "Round and round!", "Ta-da!", "Mario show time!", "Did you see that?", "Nailed it!"]),
    stomp: mix(EXH, ["Take that, button!", "Stomp stomp stomp!", "I am strong!", "Feel my power!", "Boom, boom, boom!", "This button is tough!", "Is the floor strong enough?", "That felt good!", "Stomping is fun!", "Mario smash!", "I am heavy today!", "One more time!", "Test, test, test!"]),
    look: mix(EXH, ["Is somebody there?", "Where is everyone?", "I heard something...", "Anybody home?", "Looking for coins...", "Is it going to rain?", "I think I am lost...", "Where did the car go?", "I smell pizza...", "Just checking around...", "All clear!", "Nothing to see here...", "Hello? Hello?"]),
    sleepStart: ["I am so sleepy...", "Time for a nap...", "Just five more minutes...", "Zzz... good night!", "Shhh, I am sleeping...", "A little nap, please...", "I need some rest...", "My eyes are heavy...", "Nap time on a button...", "Do not wake me up...", "So comfy here...", "Sweet dreams, everyone...", "Zzz... zzz... zzz..."],
    sleepZ: ["Zzz...", "Zzz... zzz...", "Zzzzz...", "Snore... zzz...", "Mmm... pizza... zzz..."],
    wake: mix(EXH, ["I am awake!", "Who woke me up?", "Good morning!", "Hello again!", "That was a nice nap!", "I feel great!", "Did I miss something?", "I'm ready!", "Back to work!", "Five more minutes? No!", "I had a funny dream!", "Time to jump again!", "Where were we?"]),
  };
  SAY.van = mix(EXH, ["A van is coming!", "Is that a school van?", "So many passengers!", "Where are they going?", "Everybody is getting out!", "Hello, passengers!", "Is there a seat for me?", "That van is so full!", "Let me wave at them!", "The van is parked on a button!"]);
  let nudge = 0; addEventListener("pointermove", () => { nudge = performance.now(); }, { passive: true });
  let lastSay = 0, sayT = 0;
  const hsay = (t, force) => { if (!isFunOn()) return; const n = performance.now(); if (!force && n - lastSay < 6000) return; lastSay = n;
    const msg = t || pickOf(SAY.idle);
    bub.textContent = msg;
    if (/\b(theme|paint button|dark mode)\b/i.test(msg)) window.dispatchEvent(new Event("ayyan-theme-hint"));
    bub.classList.add("on"); clearTimeout(sayT); sayT = setTimeout(() => bub.classList.remove("on"), 2600); };
  /* quick hints for first-time visitors */
  (() => {
    const KEY = "ayyan-tour", root = document.documentElement;
    let seen = {};
    try { seen = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {}
    const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(seen)); } catch (e) {} };
    const say = (text) => { if (!isFunOn() || document.hidden) return; hsay(text, true); clearTimeout(sayT); sayT = setTimeout(() => bub.classList.remove("on"), 4500); lastSay = performance.now(); };
    const found = (key, text) => { if (seen[key]) return; seen[key] = 1; keep(); setTimeout(() => say(text), 700); };
    const page = document.body.dataset.page;
    seen["p-" + page] = 1; keep();
    const HINTS = [
      ["skin", "Did you try a new theme? Tap the paint button!"],
      ["dark", "Pull the cord at the top to switch the light!"],
      ["p-services", "Have you seen the Services page?"],
      ["p-projects", "Go and see the Projects page!"],
      ["p-about", "Who is Ayyan? Check the About page."],
      ["p-contact", "Have you seen the Contact page?"],
      ["drag", "You can drag me and drop me anywhere!"],
      ["end", "Scroll to the very end for a surprise!"],
    ];
    new MutationObserver((list) => list.forEach((m) => {
      if (m.attributeName === "data-skin") found("skin", "Wow, nice theme! You found it!");
      else found("dark", "Lights switched! Great job!");
    })).observe(root, { attributes: true, attributeFilter: ["data-skin", "data-theme"] });
    let from = null;
    hero.addEventListener("pointerdown", (e) => { from = [e.clientX, e.clientY]; });
    addEventListener("pointerup", (e) => { if (from && Math.hypot(e.clientX - from[0], e.clientY - from[1]) > 30) found("drag", "Wheee! That was fun!"); from = null; });
    addEventListener("scroll", () => { if (!seen.end && scrollY + innerHeight >= root.scrollHeight - 4) found("end", "You reached the end. Well done!"); }, { passive: true });
    let i = 0;
    const next = () => {
      const left = HINTS.filter(([k]) => !seen[k]);
      say(left.length ? left[i++ % left.length][1] : "You explored everything. You are a pro!");
      if (left.length) setTimeout(next, 18000);
    };
    setTimeout(next, 4000);
  })();
  /* Mario activities on a button: dance, spin, stomp, look around, sleep (wakes up when the mouse moves) */
  const moves = async (gx, gy, dir, b) => {
    const r = Math.random();
    if (r < 0.28) {
      hsay(pickOf(SAY.dance), true);
      for (let i = 0; i < 5; i++) { snd.hop(); await hfr(280, (p) => { hput(gx(), gy() - Math.sin(p * Math.PI) * 16, 0, i % 2 ? 1 : -1); }); }
    } else if (r < 0.5) {
      hsay(pickOf(SAY.spin), true); hero.classList.add("air"); snd.hop();
      await hfr(800, (p) => { hput(gx(), gy() - Math.sin(p * Math.PI) * 48, dir * p * 720, dir); });
      hero.classList.remove("air"); snd.tick();
    } else if (r < 0.7) {
      hsay(pickOf(SAY.stomp), true);
      for (let i = 0; i < 3; i++) { await hfr(260, (p) => { hput(gx(), gy() - Math.sin(p * Math.PI) * 24, 0, dir); }); thud(b); snd.thump(); }
    } else if (r < 0.86) {
      hsay(pickOf(SAY.look), true);
      for (const d of [-1, 1, -1, 1]) await hfr(420, () => { hput(gx(), gy(), 0, d); });
    } else {
      hsay(pickOf(SAY.sleepStart), true);
      const t0 = performance.now(); let lastZ = t0;
      await hfr(500, (p) => { hput(gx(), gy() + 6 * p, -dir * 80 * p, dir); });
      await hfr(8000, () => { const n = performance.now(); hput(gx(), gy() + 6, -dir * 80, dir); if (n - lastZ > 2000) { lastZ = n; hsay(pickOf(SAY.sleepZ), true); } if (n - t0 > 2500 && nudge > t0 + 1000) return "stop"; });
      hsay(pickOf(SAY.wake), true); hero.classList.add("air"); snd.hop();
      await hfr(450, (p) => { hput(gx(), gy() + 6 - Math.sin(p * Math.PI) * 30 - 6 * p, -dir * 80 * (1 - p), dir); }); hero.classList.remove("air");
    }
    hput(gx(), gy(), 0, dir);
  };
  /* the car drives into Mario: accident, Mario flies away and comes back later */
  async function marioHit() {
    hheld = true; htok++;
    try {
      await wait(60);
      const x0 = hx, y0 = hy, dir = Math.random() < 0.5 ? 1 : -1, cw = car.offsetWidth;
      document.querySelectorAll(".h-on, .h-res").forEach((e) => e.classList.remove("h-on", "h-res")); hbtn = null; hmode = "none";
      hero.classList.remove("walk"); hero.classList.add("air");
      snd.crash(); poof(x0 + hw() / 2, y0 + hh() / 2, 10); smoke(carPos.x + cw / 2, carPos.y + 6);
      car.classList.add("hitfx"); setTimeout(() => car.classList.remove("hitfx"), 700);
      react("collide");
      await hfr(1000, (p) => { hput(x0 + dir * p * 220, y0 - Math.sin(p * Math.PI) * 110 + p * p * 160, dir * p * 540, dir); });
      hero.classList.remove("air", "on");
      await wait(rnd(1500, 2500));
    } catch (e) {} finally { if (!hero.classList.contains("held")) hheld = false; setTimeout(() => react("back"), 2500); }
  }
  async function carHitWatch() {
    const t0 = performance.now(); let seen = false;
    while (performance.now() - t0 < 40000) {
      await wait(120);
      if (car.classList.contains("on")) seen = true; else if (seen) return;
      if (!seen || hmode !== "btn" || hheld || hdrop || !hero.classList.contains("on")) continue;
      const cw = car.offsetWidth, ch = car.offsetHeight;
      if (Math.abs(carPos.x + cw / 2 - (hx + hw() / 2)) < cw / 2 + hw() / 2 - 8 && Math.abs(carPos.y + ch - (hy + hh())) < 30) { await marioHit(); return; }
    }
  }
  const react = (k) => { if (hero.classList.contains("on") && SAY[k]) hsay(pickOf(SAY[k]), true); };
  /* when a vehicle comes to Mario's button, he says something and jumps to another button */
  const dodge = async (b) => {
    if (!b || hmode !== "btn" || hbtn !== b || hheld || hdrop) return;
    const d = (x) => { const r = x.getBoundingClientRect(); return Math.hypot(r.left - hx, r.top - hy); };
    const o = [...document.querySelectorAll(".btn")].filter((x) => x !== b && hfree(x) && x.getBoundingClientRect().width >= hw() + 24).sort((p, q) => d(p) - d(q));
    hheld = true; htok++;
    try {
      await wait(200);
      document.querySelectorAll(".h-on, .h-res").forEach((e) => e.classList.remove("h-on", "h-res")); hbtn = null; hmode = "none"; hero.classList.remove("walk", "air");
      hsay(pickOf(SAY.dodge), true); await wait(350);
      const t = o[0];
      if (t && hfree(t)) {
        const r0 = t.getBoundingClientRect(), dq = rnd(0.2, 0.8), R = () => (t.isConnected && t.offsetParent !== null ? t.getBoundingClientRect() : r0);
        await hopTo(() => R().left + 6 + dq * Math.max(1, R().width - hw() - 12), () => R().top - hh() + 2);
        hbtn = t; hmode = "btn"; hq = dq; t.classList.add("h-on");
      } else { const x0 = hx, y0 = hy; hero.classList.add("air"); snd.hop(); await hfr(500, (p) => hput(x0, y0 - Math.sin(p * Math.PI) * 30, 0, 1)); hero.classList.remove("air"); }
    } catch (e) {} finally { if (!hero.classList.contains("held")) hheld = false; }
  };
  const hvis = (b) => { if (!b || !b.isConnected || b.hidden || b.disabled || b.closest("[hidden], #cform, .wz-pop") || b.offsetParent === null) return false; const r = b.getBoundingClientRect(); return r.width >= 70 && r.height > 20 && r.top > 70 && r.bottom < innerHeight - 6 && r.left >= 0 && r.right <= innerWidth; };
  const hfree = (b) => hvis(b) && !b.classList.contains("f1-dip") && !b.classList.contains("b-dip") && !b.classList.contains("h-res");
  const gndY = () => cv.getBoundingClientRect().top + H - G + 1;
  const footVisible = () => { if (!foot) return false; const r = cv.getBoundingClientRect(); const g = r.top + H - G; return r.width > 0 && g > 90 && g < innerHeight - 4; };

  async function hopTo(tx, ty) {
    const ax = hx, y0 = hy, ay = hy + scrollY, dist = Math.hypot(tx() - ax, ty() + scrollY - ay), dir = tx() >= ax ? 1 : -1;
    hero.classList.remove("walk");
    await hfr(170, (p) => { const k = 1 - 0.2 * Math.sin(p * Math.PI); hput(ax, y0 + hh() * (1 - k) / 2, 0, dir, k); });
    hero.classList.add("air"); snd.hop();
    const flip = dist > 280; if (flip) hsay("Wahoo!", true);
    await hfr(520 + dist * 0.9, (p) => { const sy = scrollY, k = 1 + 0.1 * Math.sin(p * Math.PI);
      hput(ax + (tx() - ax) * p, ay + (ty() + sy - ay) * p - Math.sin(p * Math.PI) * Math.min(150, 60 + dist * 0.25) - sy, flip ? dir * p * 360 : dir * (p - 0.5) * 14, dir, k); });
    hero.classList.remove("air"); snd.tick(); poof(hx + hw() / 2, hy + hh(), 4);
    await hfr(170, (p) => { const k = 1 - 0.16 * Math.sin(p * Math.PI); hput(tx(), ty() + hh() * (1 - k) / 2, 0, dir, k); });
  }
  async function dropIn(tx, ty) {
    hput(tx(), -hh() - 60); hero.classList.add("on", "air"); hero.classList.remove("walk");
    await hfr(900, (p) => { const k = eBounce(p); hput(tx(), ty() - (1 - k) * (ty() + hh() + 60), 0, 1); });
    hero.classList.remove("air"); snd.tick();
  }
  async function stroll(b, ms) {
    const R = () => { if (!b.isConnected || b.offsetParent === null) throw "gone"; return b.getBoundingClientRect(); };
    const span = () => Math.max(1, R().width - hw() - 12), topY = () => R().top - hh() + 2, X = (q) => R().left + 6 + q * span();
    let q = hq, dir = q > 0.5 ? -1 : 1; const t0 = performance.now();
    while (performance.now() - t0 < ms) {
      hq = q; if (!hvis(b)) return; if (Math.random() < 0.5) hsay();
      const goal = clamp(q + dir * rnd(0.25, 0.7), 0, 1), q0 = q, dur = Math.max(350, (Math.abs(goal - q0) * span() / 55) * 1000);
      hero.classList.add("walk"); hero.classList.remove("air");
      await hfr(dur, (p) => { q = q0 + (goal - q0) * p; hput(X(q), topY(), 0, dir); });
      hero.classList.remove("walk");
      await hfr(rnd(500, 1200), () => { hput(X(q), topY(), 0, dir); });
      if (Math.random() < 0.3 && hvis(b)) await moves(() => X(q), topY, dir, b);
      if (Math.random() < 0.35) { hero.classList.add("air"); snd.hop(); await hfr(480, (p) => hput(X(q), topY() - Math.sin(p * Math.PI) * 26, 0, dir)); hero.classList.remove("air"); }
      if (q > 0.85) dir = -1; else if (q < 0.15) dir = 1; else if (Math.random() < 0.4) dir = -dir;
    }
    hq = q; hero.classList.remove("walk");
  }
  /* runs along the dino's ground and jumps the same cacti */
  async function runGround() {
    hero.classList.add("walk"); hero.classList.remove("air");
    const left = () => cv.getBoundingClientRect().left, endX = () => Math.min(innerWidth, W) - hw() - 40;
    let x = clamp(hx - left(), 140, endX()), y = 0, vy = 0, air = false, last = performance.now();
    const vx = 95;
    await hfr(60000, () => {
      if (!footVisible()) return "stop";
      const now = performance.now(), dt = Math.min(0.05, (now - last) / 1000); last = now;
      x += vx * dt;
      const nxt = cacti.find((c) => c.x + c.w > x - 4);
      if (!air && nxt && nxt.x - (x + hw()) < (speed + vx) * 0.19 && nxt.x + nxt.w > x - 4) { air = true; vy = 520; snd.hop(); hero.classList.remove("walk"); hero.classList.add("air"); }
      if (air) { vy -= 2100 * dt; y += vy * dt; if (y <= 0) { y = 0; vy = 0; air = false; hero.classList.remove("air"); hero.classList.add("walk"); } }
      hput(left() + x, gndY() - hh() - y, 0, 1);
      if (x >= endX() && !air) return "stop";
    });
    hero.classList.remove("walk", "air");
  }
  /* Minecraft-style parkour: only 3 outline blocks in the air. Mario jumps to the next one and the one behind him vanishes. */
  const mblks = new Set();
  const bmk = (xv, yv) => { const el = document.createElement("div"); el.className = "mblk"; el.setAttribute("aria-hidden", "true");
    el.innerHTML = '<svg viewBox="0 0 44 44"><rect x="1.5" y="1.5" width="41" height="41" rx="2"/><rect x="10" y="10" width="24" height="24"/><path d="M1.5 1.5 10 10M42.5 1.5 34 10M1.5 42.5 10 34M42.5 42.5 34 34"/></svg>';
    el.insertAdjacentHTML("beforeend", '<i class="mcoin"></i>'); el._coin = 1; fx.appendChild(el); place(el, xv, yv); el._x = xv; el._y = yv + scrollY; mblks.add(el); requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add("on"))); return el; };
  const bvan = (el) => { if (!el || !mblks.has(el)) return; mblks.delete(el); el.classList.remove("on"); poof(el._x + el.offsetWidth / 2, el._y - scrollY + el.offsetHeight / 2, 4); setTimeout(() => el.remove(), 450); };
  const coinGet = (b) => { if (!b || !b._coin) return; b._coin = 0; const c = b.querySelector(".mcoin"); if (c) c.classList.add("got"); window.dispatchEvent(new CustomEvent("mario-coin", { detail: { x: b._x + b.offsetWidth / 2, y: b._y - scrollY } })); };
  async function blockRun() {
    const W = innerWidth, H = innerHeight, bs = W < 560 ? 34 : 44;
    const nextPos = (b, dd) => { let d = dd, xv = b._x + d * rnd(bs + 70, bs + 130); if (xv > W - bs - 24 || xv < 24) { d = -d; xv = b._x + d * rnd(bs + 70, bs + 130); }
      return { xv: clamp(xv, 24, W - bs - 24), yv: clamp(b._y - scrollY + rnd(-70, 70), 120, H - bs - 90), d }; };
    const x0 = rnd(W * 0.2, W * 0.7); let d = x0 < W / 2 ? 1 : -1;
    let A = bmk(x0, rnd(H * 0.3, H * 0.6)), p = nextPos(A, d); d = p.d; let B = bmk(p.xv, p.yv); p = nextPos(B, d); d = p.d; let C = bmk(p.xv, p.yv), ok = false;
    const sx = (b) => b._x + bs / 2 - hw() / 2, sy = (b) => b._y - scrollY - hh() + 2;
    try {
      if (hbtn) hbtn.classList.remove("h-on", "h-res"); hbtn = null; hsay("Parkour time!", true);
      if (hmode === "none") await dropIn(() => sx(A), () => sy(A)); else await hopTo(() => sx(A), () => sy(A));
      hmode = "blocks"; coinGet(A);
      const n = 7 + Math.floor(Math.random() * 5);
      for (let i = 0; i < n; i++) {
        await hfr(rnd(250, 500), () => hput(sx(A), sy(A)));
        const prev = A, tgt = B; setTimeout(() => bvan(prev), 220); if (i % 4 === 2) hsay("Wahoo!");
        await hopTo(() => sx(tgt), () => sy(tgt)); coinGet(tgt);
        A = B; B = C; p = nextPos(C, d); d = p.d; C = bmk(p.xv, p.yv);
      }
      await hfr(500, () => hput(sx(A), sy(A)));
      hmode = "floor"; hsay("Easy!", true); bvan(B); bvan(C); const last = A; setTimeout(() => bvan(last), 1100); ok = true;
    } finally { if (!ok) [...mblks].forEach(bvan); }
  }
  async function heroStep() {
    while (document.hidden || hheld || hdrop) await wait(300);
    if (Date.now() - lastWorld > 30000 && !toyBusy && Math.random() < 0.35) { lastWorld = Date.now(); return blockRun(); }
    const lost = (hmode === "btn" && !hvis(hbtn)) || (hmode === "ground" && !footVisible());
    const bl = [...document.querySelectorAll(".btn")].filter((b) => b !== hbtn && hfree(b));
    let dest = null;
    if (footVisible() && (!bl.length || Math.random() < 0.4)) dest = "ground"; else if (bl.length) dest = bl[Math.floor(Math.random() * bl.length)];
    if (!dest) { if (hmode === "btn" && !lost) return stroll(hbtn, 2500); await wait(600); return; }
    let tx, ty, dq = 0.5;
    if (dest === "ground") { tx = () => cv.getBoundingClientRect().left + 140; ty = () => gndY() - hh(); }
    else {
      dest.classList.add("h-res"); let lr = dest.getBoundingClientRect(); dq = rnd(0.15, 0.85);
      const R = () => { if (dest.isConnected && dest.offsetParent !== null) lr = dest.getBoundingClientRect(); return lr; };
      tx = () => R().left + 6 + dq * Math.max(1, R().width - hw() - 12); ty = () => R().top - hh() + 2;
    }
    if (hbtn) hbtn.classList.remove("h-on", "h-res");
    if (hmode === "none" || lost) await dropIn(tx, ty); else await hopTo(tx, ty);
    if (dest === "ground") { hmode = "ground"; hbtn = null; await runGround(); }
    else { hmode = "btn"; hbtn = dest; hq = dq; dest.classList.add("h-on"); await stroll(dest, rnd(3500, 7000)); }
  }
  /* drag Mario with the mouse or finger and drop him anywhere: he falls, lands on a button, the dino ground or the screen bottom */
  hero.addEventListener("pointerdown", (e) => {
    if (e.button > 0) return; e.preventDefault(); hheld = true; hdrop = false; htok++; snd.tick();
    document.querySelectorAll(".h-on, .h-res").forEach((el) => el.classList.remove("h-on", "h-res")); hbtn = null; hmode = "held";
    hero.classList.add("on", "air", "held"); hero.classList.remove("walk"); hero.setPointerCapture(e.pointerId); hsay(["Put me down!", "Hey! Where are we going?", "Wheee!", "Hold tight!"][Math.floor(Math.random() * 4)], true);
    const r0 = hero.getBoundingClientRect(), gx = clamp(e.clientX - r0.left, 0, r0.width), gy = clamp(e.clientY - r0.top, 0, r0.height); let lx = e.clientX, dir = 1;
    const mv = (ev) => { const dx = ev.clientX - lx; if (Math.abs(dx) > 1) dir = dx > 0 ? 1 : -1; lx = ev.clientX; hero.classList.add("air"); hput(ev.clientX - gx, ev.clientY - gy, clamp(dx * 1.4, -20, 20), dir); };
    const up = async () => {
      hero.removeEventListener("pointermove", mv); hero.removeEventListener("pointerup", up); hero.removeEventListener("pointercancel", up);
      hero.classList.remove("held"); hheld = false; hdrop = true; const my = ++htok, y0 = hy; if (hy < innerHeight * 0.4) hsay("Oh no!!!", true);
      let x = hx, y = hy, vy = 0, t0 = performance.now(), kind = null, landed = null;
      await new Promise((res) => {
        const f = (n) => {
          if (my !== htok) return res();
          const dt = Math.min(0.04, (n - t0) / 1000); t0 = n; vy += 2000 * dt; const py = y + hh(); y += vy * dt; const cx = x + hw() / 2;
          for (const b of document.querySelectorAll(".btn")) { if (!hvis(b)) continue; const r = b.getBoundingClientRect();
            if (cx > r.left + 6 && cx < r.right - 6 && py <= r.top + hh() * 0.6 && y + hh() >= r.top) { landed = b; kind = "btn"; y = r.top - hh() + 2; break; } }
          if (!kind && footVisible()) { const g = gndY(); if (py <= g + 4 && y + hh() >= g) { kind = "ground"; y = g - hh(); } }
          if (!kind) { const fl = innerHeight - hh() - 6; if (y >= fl) { kind = "floor"; y = fl; } }
          hput(x, y, 0, dir);
          if (kind) return res();
          requestAnimationFrame(f);
        };
        requestAnimationFrame(f);
      });
      if (my !== htok) return;
      hero.classList.remove("air"); snd.tick(); poof(x + hw() / 2, y + hh(), 5);
      if (kind === "btn") { const r = landed.getBoundingClientRect(); hbtn = landed; hmode = "btn"; hq = clamp((x - r.left - 6) / Math.max(1, r.width - hw() - 12), 0, 1); landed.classList.add("h-on"); hsay(y - y0 > 380 ? "Ouch! Still okay!" : "Yay!", true); }
      else if (kind === "ground") { hmode = "ground"; hbtn = null; hsay(y - y0 > 380 ? "Oof! That was high!" : "Let's-a go!", true); }
      else { hmode = "floor"; hbtn = null; hsay(y - y0 > 380 ? "Ouch! That hurt!" : "Oops!", true); }
      await wait(900); hdrop = false;
    };
    hero.addEventListener("pointermove", mv); hero.addEventListener("pointerup", up); hero.addEventListener("pointercancel", up); mv(e);
  });
  /* Mario loop is started via startHeroLoop() when Fun Mode is on */
  /* extra toys */
  const mkToy = (cls, svg) => { const e = document.createElement("div"); e.className = "toy " + cls; e.setAttribute("aria-hidden", "true"); e.innerHTML = svg; fx.appendChild(e); return e; };
  const mkFx = (cls) => { const e = document.createElement("div"); e.className = cls; e.setAttribute("aria-hidden", "true"); fx.appendChild(e); return e; };
  const heli = mkToy("heli", '<svg viewBox="0 0 96 54"><g class="rot"><rect x="14" y="2" width="68" height="4" rx="2" fill="#1e2548"/></g><rect x="46" y="6" width="4" height="8" fill="#1e2548"/><path d="M66 22 L92 17 L92 27 L66 32 Z" fill="#f0836a" stroke="#1e2548" stroke-width="3" stroke-linejoin="round"/><ellipse cx="44" cy="27" rx="26" ry="15" fill="#f0836a" stroke="#1e2548" stroke-width="3"/><path class="hd" d="M26 22 Q30 13 44 13 L44 26 L24 26 Z" fill="#c2d5e9" stroke="#1e2548" stroke-width="2"/><circle class="spin" cx="92" cy="22" r="7" fill="none" stroke="#1e2548" stroke-width="2" stroke-dasharray="5 4"/><path d="M20 47 H68 M30 41 V47 M58 41 V47" stroke="#1e2548" stroke-width="3" stroke-linecap="round" fill="none"/></svg>');
  const rope = mkFx("hrope"), hfall = mkFx("hfall");
  const pickBtns = (minTop) => [...document.querySelectorAll(".btn")].filter((b) => {
    if (!hvis(b) || ["h-on", "h-res", "b-dip", "f1-dip"].some((c) => b.classList.contains(c))) return false;
    const r = b.getBoundingClientRect(); return r.top > minTop && r.bottom < innerHeight - 30; });
  const geo = (b) => { const r0 = b.getBoundingClientRect(), sx0 = scrollX, sy0 = scrollY; return { r0, B: () => ({ cx: r0.left + r0.width / 2 + sx0 - scrollX, top: r0.top + sy0 - scrollY }) }; };
  const btnReset = (b) => { b.style.translate = ""; b.style.rotate = ""; b.style.scale = ""; b.style.opacity = ""; b.style.transition = ""; b.classList.remove("h-res"); };

  /* helicopter: hangs a button on a rope, carries it left and right, puts it back */
  async function heliRun() {
    const l = pickBtns(150); if (!l.length) return;
    const b = l[Math.floor(Math.random() * l.length)], g = geo(b), B = g.B, w = heli.offsetWidth, h = heli.offsetHeight;
    const dir = Math.random() < 0.5 ? 1 : -1, face = dir === 1 ? -1 : 1, st = { sw: 0, up: 0, ext: 0, rot: 0 };
    react("heli"); pSay("pilot", heli, pickOf(PL.hPilot), 2600);
    const pose = () => { b.style.translate = `${st.sw}px ${-st.up}px`; b.style.rotate = `${st.rot}deg`; };
    const draw = (xo, rot) => {
      const bt = B().top, cx = B().cx, y = Math.max(6, bt - h - 120) + Math.sin(performance.now() / 160) * 3, x = xo === undefined ? cx + st.sw - w / 2 : xo;
      place(heli, x, y, rot || 0, face);
      const hk = y + h * 0.86, end = bt - st.up + 3;
      rope.style.transform = `translate(${cx + st.sw + scrollX}px,${hk + scrollY}px)`; rope.style.height = Math.max(0, (end - hk) * st.ext) + "px";
      pose();
    };
    const label = () => { hfall.style.transform = `translate(${B().cx + st.sw + scrollX}px,${B().top - 46 + scrollY}px) translateX(-50%)`; };
    let tapped = false;
    const tap = (e) => { e.preventDefault(); e.stopImmediatePropagation(); tapped = true; };
    try {
      b.classList.add("h-res"); b.style.transition = "none"; heli.classList.add("on"); snd.rumble(1);
      const x0 = dir === 1 ? -w - 20 : innerWidth + 20;
      await free(2200, (p) => draw(x0 + (B().cx - w / 2 - x0) * eOut(p), -dir * (1 - p) * 8));
      rope.classList.add("on");
      await free(800, (p) => { st.ext = eIO(p); draw(); });
      snd.tick();
      await free(900, (p) => { st.up = 70 * eIO(p); draw(); });
      const reach = clamp(dir === 1 ? innerWidth - B().cx - 60 : B().cx - 60, 40, 130);
      await free(2200, (p) => { st.sw = dir * reach * eIO(p); draw(undefined, -dir * Math.sin(p * Math.PI) * 6); });
      /* the hook slips: the button falls on the way */
      react("drop"); snd.crash();
      const sw0 = st.sw, up0 = st.up, tilt = dir * rnd(18, 34);
      await Promise.all([
        free(450, (p) => { st.ext = 1 - eIO(p); draw(); }),
        free(800, (p) => { st.up = up0 * (1 - eBounce(p)); st.sw = sw0 + dir * 18 * p; st.rot = tilt * eOut(p); draw(); }),
      ]);
      st.up = 0; pose(); poof(B().cx + st.sw, B().top + 10, 6); snd.thump();
      rope.classList.remove("on");
      const xs = B().cx + st.sw - w / 2, xe = dir === 1 ? innerWidth + w + 20 : -w - 20;
      await free(1800, (p) => draw(xs + (xe - xs) * eIn(p), dir * p * 8));
      heli.classList.remove("on");
      /* the button waits: it goes home alone after 3 to 10 seconds, or the visitor taps it */
      react("fallen");
      hfall.textContent = "Will you put me back?"; hfall.classList.add("on");
      b.addEventListener("click", tap, true); hfall.addEventListener("click", tap);
      await free(rnd(3000, 10000), () => { label(); if (tapped) return "stop"; });
      hfall.textContent = tapped ? "Thank you!" : "I will go home myself!";
      const sw1 = st.sw, rot1 = st.rot;
      await free(750, (p) => { st.sw = sw1 * (1 - eOut(p)); st.up = Math.sin(p * Math.PI) * 36; st.rot = rot1 * (1 - eOut(p)); pose(); label(); });
      st.sw = 0; st.up = 0; st.rot = 0; pose(); snd.tick(); poof(B().cx, B().top + 10, 5);
      await wait(500);
    } catch (e) {} finally {
      b.removeEventListener("click", tap, true); hfall.removeEventListener("click", tap);
      hfall.classList.remove("on"); heli.classList.remove("on"); rope.classList.remove("on"); btnReset(b);
    }
  }


  /* character speech bubbles */
  const PROLE = { pilot: ["Pilot", "#c2d5e9"], driver: ["Driver", "#f6c551"], captain: ["Captain", "#f0836a"], rider: ["Rider", "#d3e2c5"], astro: ["Astronaut", "#c2d5e9"], p0: ["Ali", "#c2d5e9"], p1: ["Sara", "#f0b8cf"], p2: ["Bilal", "#d3e2c5"], drv: ["Driver", "#f6c551"] };
  const PL = {
    carDrive: ["Vroom! Nice road today!", "Beep beep! Please move!", "This button is a good road.", "I am late for chai!", "Wow, this car is fast!", "Who needs a map?"],
    carOut: ["Hmm, a strange sound...", "Let me check the engine.", "Is the tyre okay?", "Hello, visitor!", "I need some chai.", "Is the petrol finished?"],
    carOut2: ["Everything is fine!", "Wait for me, car!", "It was only a small sound.", "Okay, back to work!"],
    carFall: ["Aaaah! The road ended!", "Hold on tight!", "Not again!", "Who moved the road?"],
    carOk: ["Phew! I am okay.", "That was a big jump!", "Who built this road?", "My car is fine!"],
    carTow: ["My car needs help!", "Thank you, tow truck!", "Please be gentle!", "It is only a small problem."],
    pFly: ["Control tower, I am flying!", "What a nice view!", "Look at the clouds!", "Good morning, everybody!", "I can see the whole page!"],
    pLoop: ["Loop time! Hold tight!", "Wheee, upside down!", "Watch this trick!"],
    pTrouble: ["Mayday! Engine trouble!", "The plane is going down!", "Control, we have a problem!", "I cannot fix it!"],
    pEject: ["I am jumping out!", "Eject! Eject!", "Goodbye, my plane!", "Out I go!"],
    pChute: ["Wheee! I am flying!", "The parachute opened!", "Nice view from here!", "Please catch me!"],
    pLand: ["I am safe!", "My poor plane...", "Where is my hat?", "I will take the bus next time."],
    pThanks: [`Thank you, ${EMERG}!`, "Take me home, please!", "You are real heroes!"],
    rCount: ["Ten, nine, eight...", "Start the engine!", "To the moon!", "Ground control, I am ready!"],
    rFail: ["Oh no, engine trouble!", "Abort! Abort!", "Something is wrong!"],
    rWin: ["I reached space!", "Hello, stars!", "Mission done!"],
    hPilot: ["Rescue helicopter here!", "Hold on, little button!", "Lifting it up!", "I have got it!"],
    kRev: ["Dhak dhak dhak!", "Listen to that sound!", "Bullet is the king!"],
    kRide: ["Wheelie time!", "Hold on, here we go!", "Nobody can stop me!", "No hands... just kidding!"],
    kJump: ["Wheeeee!", "Big jump!", "See you later!"],
    bSail: ["Ahoy! Good morning!", "Time to catch a fish!", "The water is calm today.", "Row, row, row!"],
    bWait: ["Come on, little fish...", "Shh, the fish are sleeping.", "I am very patient.", "Fish, fish, where are you?"],
    bNib: ["Something is pulling!", "I got a bite!", "Is that a big one?"],
    bJump: ["Got one! Big fish!", "Dinner is ready!", "Oh, it got away...", "Look, it is dancing!"],
    bSwim: ["I fell in the water!", "It is cold!", "Help, I am wet!"],
    bSwim2: ["Throw me the rope!", "Where is my boat?", "I can swim, I think..."],
    bBack: ["Back on the boat!", "I am all wet now.", "No more fishing today... maybe."],
    vArrive: ["We are here!", "Who is hungry?", "Everybody out, please!"],
    vChat: ["This button is so big!", "I can see the whole website!", "Can I click it?", "Look at that view!", "I love this place.", "Nice website, right?", "Let us take a photo!", "Is there some chai here?", "Do not push me!"],
    vBack: ["Okay, time to go!", "Home, sweet home!", "Seat belt, please!"],
    vWait: ["Wait for me!", "Please wait, driver!", "I forgot my bag!", "Do not leave me here!"],
    vGo: ["Hold on, everybody!", "Let us go!", "Beep beep!"],
  };
  const pb = {};
  let pbRaf = 0;
  const headOf = (el) => (el && (el.querySelector(".hd") || el));
  function pSay(role, host, text, ms) {
    if (!isFunOn() || !host) return;
    let o = pb[role];
    if (!o) { const e = document.createElement("div"); e.className = "pbub"; e.setAttribute("aria-hidden", "true"); fx.appendChild(e); o = pb[role] = { e }; }
    const r = PROLE[role] || [role, "#fff"];
    o.e.style.setProperty("--pc", r[1]); o.e.textContent = "";
    const nm = document.createElement("b"); nm.textContent = r[0]; const tx = document.createElement("span"); tx.textContent = text;
    o.e.append(nm, tx); o.host = host; o.until = performance.now() + (ms || 2400); o.e.classList.add("on");
    if (!pbRaf) pbRaf = requestAnimationFrame(pbLoop);
  }
  function pbLoop() {
    const n = performance.now(); let any = false;
    for (const k in pb) {
      const o = pb[k]; if (!o.host) continue;
      const h = headOf(o.host);
      if (n > o.until || !h || !h.isConnected) { o.e.classList.remove("on"); o.host = null; continue; }
      any = true;
      const r = h.getBoundingClientRect();
      o.e.style.transform = `translate(${r.left + r.width / 2 + scrollX}px,${r.top + scrollY - 10}px) translate(-50%,-100%)`;
    }
    pbRaf = any ? requestAnimationFrame(pbLoop) : 0;
  }
  function pHush() { for (const k in pb) { pb[k].host = null; pb[k].e.classList.remove("on"); } }

  /* van drop-off */
  const van = document.createElement("div"); van.className = "van"; van.setAttribute("aria-hidden", "true");
  van.innerHTML = '<svg viewBox="0 0 120 46"><path d="M6 12 Q6 7 11 7 H78 Q84 7 88 12 L100 20 Q112 22 114 28 V35 H6Z" fill="#fcf6e9" stroke="#1e2548" stroke-width="1.6" stroke-linejoin="round"/>' +
    '<rect x="6" y="27" width="108" height="5" fill="#f0836a"/><path d="M80 12 L91 21 H80Z" fill="#c2d5e9" stroke="#1e2548" stroke-width="1.2" stroke-linejoin="round"/>' +
    '<rect x="12" y="12" width="14" height="10" rx="2" fill="#c2d5e9" stroke="#1e2548" stroke-width="1.2"/><rect x="30" y="12" width="14" height="10" rx="2" fill="#c2d5e9" stroke="#1e2548" stroke-width="1.2"/><rect x="48" y="12" width="14" height="10" rx="2" fill="#c2d5e9" stroke="#1e2548" stroke-width="1.2"/><rect x="66" y="12" width="11" height="10" rx="2" fill="#c2d5e9" stroke="#1e2548" stroke-width="1.2"/>' +
    '<rect class="vdoor" x="29" y="9" width="30" height="26" rx="2" fill="none" stroke="#1e2548" stroke-width="1"/><rect x="108" y="26" width="6" height="3" fill="#f6c551" stroke="#1e2548" stroke-width="1"/>' +
    '<path d="M4 20 H1 V32 H6" fill="none" stroke="#1e2548" stroke-width="1.4"/>' +
    wheel(28, 36, 7.5) + wheel(92, 36, 7.5) + '</svg>';
  fx.appendChild(van);
  const PAXC = [["#2d4a93", "#3b2314"], ["#e8708b", "#1e2548"], ["#4c9a63", "#8a5a2a"]];
  const pax = PAXC.map((c, i) => {
    const e = document.createElement("div"); e.className = "pax"; e.setAttribute("aria-hidden", "true");
    e.innerHTML = '<svg viewBox="0 0 18 32"><path class="lga" d="M7 21 V30" stroke="#1e2548" stroke-width="2.6" stroke-linecap="round"/><path class="lgb" d="M11 21 V30" stroke="#1e2548" stroke-width="2.6" stroke-linecap="round"/>' +
      '<rect x="4" y="11" width="10" height="12" rx="3" style="fill:' + c[0] + '" stroke="#1e2548" stroke-width="1.2"/><path class="paa" d="M4.5 13 L1 20" stroke="#1e2548" stroke-width="2.2" stroke-linecap="round"/><path class="pab" d="M13.5 13 L17 20" stroke="#1e2548" stroke-width="2.2" stroke-linecap="round"/>' +
      '<circle class="hd" cx="9" cy="6.5" r="5" fill="#f6c9a0" stroke="#1e2548" stroke-width="1.3"/><path d="M4 6 Q4.5 0.8 9 0.8 Q13.5 0.8 14 6 Q9 4 4 6Z" style="fill:' + c[1] + '"/>' + (i === 1 ? '<path d="M3.6 5 Q2.4 12 5 14 M14.4 5 Q15.6 12 13 14" fill="none" style="stroke:' + c[1] + '" stroke-width="2"/>' : "") + '</svg>';
    fx.appendChild(e); return e;
  });
  const paxRoles = ["p0", "p1", "p2"];
  async function vanRun() {
    const w = van.offsetWidth, h = van.offsetHeight, W = innerWidth, dir = Math.random() < 0.5 ? 1 : -1;
    const l = [...document.querySelectorAll(".btn")].filter((b) => { if (!usable(b) || b.classList.contains("f1-dip") || b.classList.contains("b-dip")) return false; const r = b.getBoundingClientRect(); return r.width >= 120 && r.top > 100; });
    if (!l.length) return;
    const b = pickOf(l);
    await dodge(b); react("van");
    const R = () => { if (!alive(b)) throw "gone"; return b.getBoundingClientRect(); };
    const topY = () => R().top - h + 3, xs = (q) => { const r = R(); return r.left + 4 + (dir === 1 ? q : 1 - q) * Math.max(0, r.width - w - 8); };
    const ph = pax[0].offsetHeight, pw = pax[0].offsetWidth, gy = () => R().top - ph + 3;
    const doorX = (vx) => vx + (dir === 1 ? 0.42 : 0.58) * w - pw / 2;
    const gap = () => clamp((R().width - w - 16) / 3, 13, 26);
    const spot = (i) => doorX(xs(0)) + dir * (w * 0.5 + 8 + i * gap());
    let vx = 0, vy = 0;
    const putV = (x, y, rot = 0) => { vx = x; vy = y; place(van, x, y, rot, dir); };
    const out = [false, false, false];
    try {
      van.classList.add("on");
      await free(750, (p) => putV(xs(0), topY() - (1 - eBounce(p)) * 120));
      b.classList.add("b-dip", "b-heavy"); thud(b); snd.thump(); snd.beep();
      pSay("drv", van, pickOf(PL.vArrive), 1700); await wait(900);
      /* passengers jump out one by one */
      for (let i = 0; i < 3; i++) {
        const e = pax[i], x0 = doorX(xs(0)); e.classList.add("on", "walk"); out[i] = true; snd.pop();
        await free(520, (p) => { const tx = spot(i); place(e, x0 + (tx - x0) * eOut(p), gy() - Math.sin(p * Math.PI) * 24 - (1 - p) * 8, 0, 1); putV(xs(0), topY()); });
        e.classList.remove("walk"); thud(b); await wait(250);
        pSay(paxRoles[i], e, pickOf(PL.vChat), 1800); await wait(600);
      }
      /* they hang around: hop, look, talk */
      const t0 = performance.now(), dur = rnd(5200, 6800); let lastTalk = 0;
      await free(dur, (p) => {
        const t = performance.now() - t0; putV(xs(0), topY());
        pax.forEach((e, i) => { const hop = Math.max(0, Math.sin((t / 420) + i * 2.1)) ** 6 * 10; place(e, spot(i), gy() - hop, 0, Math.sin(t / 1900 + i * 1.7) > 0 ? 1 : -1); });
        if (t - lastTalk > 1900) { lastTalk = t; const i = Math.floor(Math.random() * 3); pSay(paxRoles[i], pax[i], pickOf(PL.vChat), 1700); }
      });
      /* first two hop back in */
      for (let i = 0; i < 2; i++) {
        const e = pax[i], x0 = spot(i), tx = doorX(xs(0)); pSay(paxRoles[i], e, pickOf(PL.vBack), 1300); e.classList.add("walk");
        await free(520, (p) => { place(e, x0 + (tx - x0) * eIO(p), gy() - Math.sin(p * Math.PI) * 22, 0, 1, 1 - 0.7 * eIn(p)); e.style.opacity = 1 - eIn(p); putV(xs(0), topY()); });
        e.classList.remove("on", "walk"); e.style.opacity = ""; out[i] = false; poof(tx + pw / 2, gy() + ph * 0.4, 3);
      }
      /* the van starts to leave, the last passenger is late */
      pSay("drv", van, pickOf(PL.vGo), 1500); snd.beep(); b.classList.remove("b-dip", "b-heavy");
      const e = pax[2], sx = spot(2), sy0 = gy() + scrollY, x1 = xs(0);
      await free(1500, (p) => { putV(x1 + dir * p * 120 * eIn(p), topY() + scrollY - scrollY); place(e, sx, sy0 - scrollY, 0, -dir); if (p > 0.3 && !e._said) { e._said = 1; pSay("p2", e, pickOf(PL.vWait), 1700); } });
      e._said = 0; e.classList.add("walk"); snd.tick();
      const vx0 = vx, vy0 = vy + scrollY;
      await free(1500, (p) => {
        const gone = dir * eIn(p) * 120 + dir * p * 60; putV(vx0 + gone, vy0 - scrollY);
        const tx = vx0 + gone + (dir === 1 ? 0.42 : 0.58) * w - pw / 2;
        place(e, sx + (tx - sx) * eIO(p), sy0 - scrollY - Math.sin(p * Math.PI) * 18 * (p > 0.8 ? 1 : 0), 0, dir);
      });
      e.classList.remove("on", "walk"); out[2] = false; poof(vx + w / 2, vy + h * 0.5, 4);
      const xe = dir === 1 ? W + w + 30 : -w - 30, xa = vx, ya = vy;
      snd.vroom(0.7); await free(1500, (p) => putV(xa + (xe - xa) * eIn(p), ya));
    } catch (er) { /* button went away: just leave */ }
    van.classList.remove("on"); pax.forEach((e) => { e.classList.remove("on", "walk"); e.style.opacity = ""; }); b.classList.remove("b-dip", "b-heavy", "b-thud"); pHush();
  }

  /* run one toy at a time */
  const acts = {
    car: carRun,
    plane: async () => { try { await planeRun(); } catch (e) { plane.classList.remove("on"); chute.classList.remove("on"); } },
    bike: async () => { try { await bikeRide(); } catch (e) { bike.classList.remove("on", "rev"); } },
    rocket: async () => { try { await rocketRun(); } catch (e) { rocket.classList.remove("on", "lit"); } },
    boat: async () => { try { await boatVisit(); } catch (e) {} },
    heli: heliRun,
    van: async () => { try { await vanRun(); } catch (e) { van.classList.remove("on"); pax.forEach((x) => x.classList.remove("on", "walk")); pHush(); } },
  };
  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  let heroLoopStarted = false;
  let toyLoopStarted = false;

  const stopAllFun = () => {
    tok++; htok++;
    held = false; dropping = false; busyTow = false; hheld = false; hdrop = false; toyBusy = false;
    hide();
    if (bub) bub.classList.remove("on");
    clearTimeout(sayT);
    plane.classList.remove("on", "ej");
    chute.classList.remove("on", "landed", "pre"); chute.style.opacity = "";
    amb.classList.remove("on", "siren");
    rocket.classList.remove("on", "lit");
    boat.classList.remove("on", "over");
    swimmer.classList.remove("on");
    fline.style.opacity = 0; bob.style.opacity = 0;
    bike.classList.remove("on", "rev"); bike.style.opacity = "";
    heli.classList.remove("on");
    rope.classList.remove("on");
    hfall.classList.remove("on");
    van.classList.remove("on");
    pax.forEach((e) => { e.classList.remove("on", "walk"); e.style.opacity = ""; });
    hero.classList.remove("on", "walk", "air", "held");
    hbtn = null; hmode = "none";
    [...mblks].forEach((el) => { mblks.delete(el); el.remove(); });
    document.querySelectorAll(".water, .jfish").forEach((el) => el.remove());
    document.querySelectorAll(".f1-dip, .b-dip, .b-heavy, .b-thud, .b-hit, .h-on, .h-res").forEach((el) => {
      el.classList.remove("f1-dip", "b-dip", "b-heavy", "b-thud", "b-hit", "h-on", "h-res");
      if (el.classList.contains("btn")) {
        el.style.translate = ""; el.style.rotate = ""; el.style.scale = ""; el.style.opacity = ""; el.style.transition = "";
      }
    });
    pHush();
    if (snd.stopV) snd.stopV();
  };

  const startHeroLoop = () => {
    if (heroLoopStarted) return;
    heroLoopStarted = true;
    (async () => {
      await wait(1500);
      for (;;) {
        while (!isFunOn() || document.hidden) await wait(400);
        try { await heroStep(); } catch (e) { document.querySelectorAll(".h-on, .h-res").forEach((el) => el.classList.remove("h-on", "h-res")); hbtn = null; hmode = "none"; hero.classList.remove("walk", "air"); }
        await wait(rnd(250, 700));
      }
    })();
  };

  const startToyLoop = () => {
    if (toyLoopStarted) return;
    if (matchMedia("(max-width: 860px), (pointer: coarse)").matches) return; /* no vehicles on phones */
    toyLoopStarted = true;
    (async () => {
      await wait(3000);
      let bag = ["boat", "rocket", "van", "heli", "car", "plane", "bike"], last = "";
      for (;;) {
        while (!isFunOn() || held || dropping || document.hidden || hmode === "blocks") await wait(400);
        if (!bag.length) bag = shuffle(["car", "plane", "bike", "rocket", "boat", "heli", "van"]);
        let k = bag.pop(); if (k === last && bag.length) { bag.unshift(k); k = bag.pop(); }
        last = k;
        toyBusy = true; try { await Promise.race([acts[k](), wait(150000)]); } catch (e) {} toyBusy = false;
        await wait(rnd(5000, 9000)); /* rest between two toys */
      }
    })();
  };

  const setFunMode = (on) => {
    funOn = !!on;
    if (funOn) {
      root.removeAttribute("data-fun");
      startHeroLoop();
      startToyLoop();
    } else {
      root.setAttribute("data-fun", "off");
      stopAllFun();
    }
  };
  window.AyyanFun = { isOn: isFunOn, set: setFunMode };
  addEventListener("ayyan-fun-mode", (e) => {
    const on = e && e.detail ? !!e.detail.on : (localStorage.getItem(FUN_KEY) !== "off");
    setFunMode(on);
  });

  if (funOn) {
    startHeroLoop();
    startToyLoop();
  }
})();
