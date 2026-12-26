/* mario.js: sound button (shows if sound really works) and the coin sound */
(() => {
  const SND = window.AyyanSound; if (!SND) return;
  const isFunOn = () => { try { return localStorage.getItem("ayyan-fun-mode") !== "off"; } catch (e) { return true; } };
  const dock = document.createElement("div");
  dock.className = "mx-dock";
  dock.innerHTML = '<button class="mx-snd" type="button"></button>';
  if (!isFunOn()) dock.hidden = true;
  document.body.append(dock);
  const b = dock.querySelector(".mx-snd");
  addEventListener("ayyan-fun-mode", (e) => {
    const on = e && e.detail ? !!e.detail.on : isFunOn();
    dock.hidden = !on;
  });
  /* on = sound works, off = user muted, lock = the browser still waits for the first tap */
  const state = () => (SND.isMuted() ? "off" : SND.ctx() && SND.ctx().state === "running" ? "on" : "lock");
  let shown = "";
  const label = () => {
    const s = state(); if (s === shown) return; shown = s;
    b.textContent = s === "on" ? "🔊" : "🔇"; b.classList.toggle("lock", s === "lock");
    b.setAttribute("aria-label", s === "on" ? "Sound is on. Turn off" : s === "lock" ? "Tap to turn sound on" : "Sound is off. Turn on");
  };
  let wasLock = false;
  const mark = () => { wasLock = state() === "lock"; }; /* runs before the page-wide unlock, so the first tap never mutes */
  b.addEventListener("pointerdown", mark); b.addEventListener("keydown", mark);
  b.addEventListener("click", () => {
    if (wasLock) { SND.unlock(); setTimeout(() => window.dispatchEvent(new Event("mario-coin")), 200); } else SND.toggle();
    wasLock = false; setTimeout(label, 150);
  });
  ["pointerdown", "keydown", "touchend", "click"].forEach((ev) => addEventListener(ev, () => setTimeout(label, 200), { passive: true }));
  setInterval(label, 500); label();
  /* Mario-style coin "ding": a short note, then a longer higher one */
  window.addEventListener("mario-coin", () => {
    try {
      if (!isFunOn() || SND.isMuted()) return;
      const ac = SND.ctx(), out = SND.out(); if (!ac || !out || ac.state !== "running") return;
      const t = ac.currentTime;
      [988, 1319].forEach((f, i) => {
        const o = ac.createOscillator(), g = ac.createGain(), s = t + i * 0.07;
        o.type = "square"; o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, s); g.gain.exponentialRampToValueAtTime(0.05, s + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, s + (i ? 0.3 : 0.08));
        o.connect(g); g.connect(out); o.start(s); o.stop(s + 0.32);
      });
    } catch (e) {}
  });
})();
