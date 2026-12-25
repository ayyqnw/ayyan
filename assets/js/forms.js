/* Contact form: step by step. Opens the visitor's email app with a ready draft. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
  const KEY = "ayyan-msgs", DRAFT = "ayyan-draft";
  const toks = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; } };
  const f = $("#cform");

  if (f) {
    const st = $("#cstat");
    const ITEMS = [
      { id: "web", ico: "🌐", t: "Website", d: "Business, portfolio or company site", u: "pages", def: 5 },
      { id: "shop", ico: "🛒", t: "Online shop", d: "Sell products online", u: "products", def: 20 },
      { id: "app", ico: "⚙️", t: "Web app / software", d: "A system that runs in the browser", u: "main features", def: 5 },
      { id: "mob", ico: "📱", t: "Mobile app", d: "Android or iPhone app", u: "screens", def: 8 },
      { id: "desk", ico: "🖥️", t: "Desktop software", d: "A program for a Windows computer", u: "modules", def: 4 },
      { id: "ui", ico: "🎨", t: "UI/UX design only", d: "Screens and a clean look", u: "screens", def: 6 },
      { id: "logo", ico: "✏️", t: "Logo and branding", d: "Logo, colours, style", u: "logo ideas", def: 3 },
      { id: "fix", ico: "🛠️", t: "Fix or improve", d: "Something I already have", u: "problems", def: 3 },
      { id: "other", ico: "✨", t: "Something else", d: "Tell me in the details step", u: "items", def: 1 },
    ];
    const tz = (() => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch (e) { return ""; } })();
    const blank = () => ({ name: "", email: "", pcode: /Karachi/i.test(tz) ? "+92" : "+1", phone: "", country: /Karachi/i.test(tz) ? "Pakistan" : "", city: "", reply: "Email", items: {}, which: "", cur: /Karachi/i.test(tz) ? "PKR" : "USD", bud: "", unsure: false, flex: "", pay: "", dl: "", dlu: "weeks", nohurry: false, start: "", matter: "", details: "", link: "", content: "", dom: "" });
    let S = blank(), step = 0;
    try { const d = JSON.parse(localStorage.getItem(DRAFT)); if (d && d.v === 1) { S = Object.assign(blank(), d.s); step = Math.max(0, Math.min(d.step || 0, 5)); } } catch (e) {}
    const save = () => { try { localStorage.setItem(DRAFT, JSON.stringify({ v: 1, s: S, step })); } catch (e) {} };
    const num = (v) => { const n = parseFloat(String(v).replace(/,/g, "")); return isFinite(n) && n > 0 ? n : 0; };
    const fmt = (n) => new Intl.NumberFormat("en-US").format(n);
    const itemById = (id) => ITEMS.find((x) => x.id === id);

    const steps = $$(".wz-step", f), tabs = $("#wtabs"), bar = $("#wbar");
    const TITLES = ["You", "What you need", "Budget", "Time", "Details", "Check"];
    tabs.innerHTML = TITLES.map((t, i) => `<li><button type="button" role="tab" data-go="${i}"><span>${i + 1}</span>${t}</button></li>`).join("");

    /* ----- step 2: what you need, with a number for each thing ----- */
    const wi = $("#witems");
    wi.innerHTML = ITEMS.map((it) => `<div class="wz-item" data-id="${it.id}"><button type="button" aria-pressed="false"><b>${it.ico}</b><span>${it.t}<small>${it.d}</small></span></button>
      <div class="wz-qty"><label>How many ${it.u}?</label><button type="button" data-q="-1" aria-label="Less">−</button><input type="number" inputmode="numeric" min="1" max="999" value="${it.def}" data-q-in><button type="button" data-q="1" aria-label="More">+</button></div></div>`).join("");
    wi.addEventListener("click", (e) => {
      const card = e.target.closest(".wz-item"); if (!card) return;
      const id = card.dataset.id, it = itemById(id), q = e.target.closest("[data-q]");
      if (q) {
        const x = S.items[id]; if (!x) return;
        x.n = Math.max(1, Math.min(999, (x.n || 1) + Number(q.dataset.q))); paintItems(); save(); return;
      }
      if (e.target.closest("[data-q-in]")) return;
      if (e.target.closest(".wz-item > button")) {
        if (S.items[id]) delete S.items[id]; else S.items[id] = { n: it.def, b: "" };
        paintItems(); save();
      }
    });
    wi.addEventListener("input", (e) => {
      const inp = e.target.closest("[data-q-in]"); if (!inp) return;
      const id = inp.closest(".wz-item").dataset.id; if (!S.items[id]) return;
      S.items[id].n = Math.max(1, Math.min(999, parseInt(inp.value, 10) || 1)); save();
    });
    function paintItems() {
      $$(".wz-item", wi).forEach((c) => {
        const id = c.dataset.id, on = !!S.items[id];
        c.classList.toggle("sel", on); c.querySelector(":scope > button").setAttribute("aria-pressed", String(on));
        if (on) $("[data-q-in]", c).value = S.items[id].n;
      });
    }

    const CODES = {
      pakistan: "+92", pk: "+92",
      "united arab emirates": "+971", uae: "+971", dubai: "+971",
      "saudi arabia": "+966", ksa: "+966", saudi: "+966",
      "united kingdom": "+44", uk: "+44", england: "+44", britain: "+44",
      "united states": "+1", usa: "+1", us: "+1", america: "+1", canada: "+1",
      india: "+91", australia: "+61", germany: "+49", france: "+33",
      turkey: "+90", turkiye: "+90", qatar: "+974", kuwait: "+965",
      oman: "+968", bahrain: "+973", malaysia: "+60",
    };
    const dialFor = (country) => CODES[String(country || "").trim().toLowerCase()] || "";
    const syncDial = () => {
      const code = dialFor(S.country) || S.pcode || "";
      S.pcode = code;
      const el = $("#cpcode");
      if (el) { el.textContent = code || "+"; el.hidden = !code; }
    };
    /* ----- plain inputs (data-k) and chips ----- */
    $$("[data-k]", f).forEach((el) => {
      el.value = S[el.dataset.k] ?? "";
      el.addEventListener("input", () => { S[el.dataset.k] = el.value; if (el.dataset.k === "country") syncDial(); save(); });
      el.addEventListener("change", () => { S[el.dataset.k] = el.value; if (el.dataset.k === "country") syncDial(); save(); });
    });
    syncDial();
    const chipGroups = $$("[data-chip]", f);
    chipGroups.forEach((g) => {
      const k = g.dataset.chip;
      g.addEventListener("click", (e) => {
        const b = e.target.closest("button"); if (!b) return;
        const v = b.dataset.v;
        if (k === "quick") { S.bud = v; S.unsure = false; $("#cbud").value = fmt(num(v)); paintBudget(); save(); return; }
        S[k] = S[k] === v && k !== "reply" ? "" : v; paintChips(); save();
      });
    });
    function paintChips() {
      chipGroups.forEach((g) => { const k = g.dataset.chip; if (k === "quick") return; $$("button", g).forEach((b) => b.setAttribute("aria-pressed", String(S[k] === b.dataset.v))); });
      $("#cnohurry").setAttribute("aria-pressed", String(S.nohurry));
    }
    $("#cnohurry").addEventListener("click", () => { S.nohurry = !S.nohurry; if (S.nohurry) { S.dl = ""; $("#cdl").value = ""; } paintChips(); save(); });

    /* ----- step 3: budget ----- */
    const QUICK = { PKR: [20000, 50000, 100000, 250000, 500000], USD: [100, 300, 700, 1500, 3000], GBP: [100, 250, 600, 1200, 2500], EUR: [100, 300, 700, 1400, 2800], AED: [400, 1000, 2500, 5000, 10000], SAR: [400, 1000, 2500, 5000, 10000] };
    function paintBudget() {
      const cur = S.cur; $("#ccur").value = cur;
      const list = QUICK[cur] || QUICK.USD;
      $("#cquick").innerHTML = list.map((n, i) => `<button type="button" data-v="${n}" aria-pressed="${num(S.bud) === n}">${fmt(n)}${i === list.length - 1 ? "+" : ""}</button>`).join("");
      $("#cunsure").setAttribute("aria-pressed", String(S.unsure));
      $("#cbud").disabled = S.unsure;
      const n = num(S.bud);
      $("#cbudsay").textContent = S.unsure ? "No problem. We can talk about the price together." : n ? `${fmt(n)} ${cur} in total` : "";
      const sp = $("#csplit"), ids = Object.keys(S.items);
      if (!ids.length) { sp.dataset.ids = ""; sp.innerHTML = "<p class=\"wz-help\" style=\"margin:0\">Choose what you need in step 2, then you can split the money here.</p>"; return; }
      if (sp.dataset.ids !== ids.join(",")) {
        sp.dataset.ids = ids.join(",");
        sp.innerHTML = ids.map((id) => { const it = itemById(id); return `<div><label for="sp-${id}">${it.ico} ${it.t} (${S.items[id].n} ${it.u})</label><input id="sp-${id}" data-sp="${id}" type="text" inputmode="numeric" placeholder="optional" value="${esc(S.items[id].b || "")}"></div>`; }).join("") + "<p class=\"wz-say\" id=\"csum\"></p>";
      }
      let tot = 0; ids.forEach((id) => { tot += num(S.items[id].b); });
      const sm = $("#csum"); if (sm) sm.textContent = tot ? `Split so far: ${fmt(tot)} ${cur}` + (n && tot > n ? " (more than your total, please check it)" : "") : "";
    }
    $("#csplit").addEventListener("input", (e) => { const i = e.target.closest("[data-sp]"); if (!i || !S.items[i.dataset.sp]) return; S.items[i.dataset.sp].b = i.value; save(); paintBudget(); });
    $("#ccur").addEventListener("change", (e) => { S.cur = e.target.value; paintBudget(); save(); });
    $("#cbud").addEventListener("input", (e) => {
      const raw = e.target.value.replace(/[^\d.]/g, ""); S.bud = raw; S.unsure = false;
      const n = num(raw); e.target.value = n ? fmt(n) + (raw.endsWith(".") ? "." : "") : raw;
      paintBudget(); save();
    });
    $("#cunsure").addEventListener("click", () => { S.unsure = !S.unsure; if (S.unsure) { S.bud = ""; $("#cbud").value = ""; } paintBudget(); save(); });
    $("#cbud").value = num(S.bud) ? fmt(num(S.bud)) : "";

    /* ----- moving between steps ----- */
    const warn = (m) => { st.textContent = m; st.style.color = "#b3402a"; };
    const clr = () => { st.textContent = ""; st.style.color = ""; };
    function check(i) {
      if (i === 0) {
        if (S.name.trim().length < 2) return "Please write your name.";
        if (!/^\S+@\S+\.\S+$/.test(S.email.trim())) return "Please write a correct email.";
      }
      if (i === 1 && !Object.keys(S.items).length) return "Please choose at least one thing you need.";
      if (i === 2 && !num(S.bud) && !S.unsure) return "Please write your budget, or choose \"Not sure yet\".";
      return "";
    }
    function go(i, force, quiet) {
      i = Math.max(0, Math.min(5, i));
      const dir = i >= step ? "next" : "back";
      if (!force) for (let k = 0; k < i; k++) { const m = check(k); if (m) { step = k; show("back"); warn(m); return; } }
      step = i; clr(); show(dir); save();
      if (!quiet) { const top = f.getBoundingClientRect().top + scrollY - 90; if (Math.abs(scrollY - top) > 60) scrollTo({ top, behavior: "smooth" }); }
    }
    function show(dir) {
      steps.forEach((s, i) => {
        s.classList.remove("dir-next", "dir-back");
        const on = i === step;
        s.classList.toggle("on", on);
        if (on && dir) s.classList.add(dir === "back" ? "dir-back" : "dir-next");
      });
      $$("#wtabs button").forEach((b, i) => { b.setAttribute("aria-selected", String(i === step)); b.classList.toggle("done", i < step && !check(i)); });
      bar.style.width = (step / 5) * 100 + "%";
      $("#wback").hidden = step === 0; $("#wnext").hidden = step === 5; $("#csend").hidden = step !== 5;
      if (step === 2) paintBudget();
      if (step === 5) $("#csummary").innerHTML = summary();
    }
    f.addEventListener("click", (e) => { const g = e.target.closest("[data-go]"); if (g) { e.preventDefault(); go(Number(g.dataset.go)); } });
    $("#wnext").addEventListener("click", () => { const m = check(step); if (m) return warn(m); go(step + 1, true); });
    $("#wback").addEventListener("click", () => go(step - 1, true));
    f.addEventListener("keydown", (e) => { if (e.key === "Enter" && e.target.tagName === "INPUT" && step < 5) { e.preventDefault(); $("#wnext").click(); } });

    /* ----- the message that is sent ----- */
    const L = (a, b) => (b ? `${a}: ${b}` : null);
    function build() {
      const n = num(S.bud), ids = Object.keys(S.items);
      const items = ids.map((id) => { const it = itemById(id), x = S.items[id]; return `- ${it.t}: ${x.n} ${it.u}` + (num(x.b) ? ` (budget for this: ${fmt(num(x.b))} ${S.cur})` : ""); });
      const dl = S.nohurry ? "No hurry" : num(S.dl) ? `${S.dl} ${S.dlu}` : "";
      const code = dialFor(S.country) || S.pcode;
      const fullPhone = S.phone.trim() ? `${code && code !== "+" && !S.phone.trim().startsWith("+") ? code + " " : ""}${S.phone.trim()}` : "";
      const lines = [
        "NEW PROJECT ENQUIRY", "",
        "ABOUT THE CLIENT", L("Name", S.name.trim()), L("Email", S.email.trim()), L("Phone / WhatsApp", fullPhone), L("City", S.city.trim()), L("Country", S.country.trim()), L("Best way to reply", S.reply), "",
        "WHAT THEY NEED", ...items, L("Which software / website", S.which.trim()), "",
        "BUDGET", n ? `Total: ${fmt(n)} ${S.cur}` : "Total: not sure yet", L("Flexible", S.flex), L("Payment", S.pay), "",
        "TIME", L("Deadline", dl), L("Start", S.start), L("Most important", S.matter), "",
        "DETAILS", L("Idea", S.details.trim()), L("Example links", S.link.trim()), L("Content (text, photos)", S.content), L("Domain / hosting", S.dom),
      ];
      const ok = lines.filter((x) => x !== null); return ok.filter((x, i) => x !== "" || (i && ok[i - 1] !== "")).join("\n").slice(0, 3900);
    }
    function summary() {
      const n = num(S.bud), ids = Object.keys(S.items), p = (t) => (t ? `<p>${t}</p>` : "");
      const sec = (i, h, body) => `<section><h4>${h}<button type="button" data-go="${i}">Edit</button></h4>${body}</section>`;
      const code = dialFor(S.country) || S.pcode;
      const fullPhone = S.phone.trim() ? `${code && code !== "+" && !S.phone.trim().startsWith("+") ? code + " " : ""}${S.phone.trim()}` : "";
      const place = [S.city.trim(), S.country.trim()].filter(Boolean).join(", ");
      return sec(0, "You", p(esc(S.name)) + p(esc(S.email)) + p(esc(fullPhone)) + p(esc(place)) + p("Reply by: " + esc(S.reply))) +
        sec(1, "What you need", ids.map((id) => { const it = itemById(id); return p(`${it.ico} ${it.t}: <b>${S.items[id].n}</b> ${it.u}`); }).join("") + p(esc(S.which))) +
        sec(2, "Budget", p(n ? `<b>${fmt(n)} ${S.cur}</b> in total` : "Not sure yet") + p(esc(S.flex)) + p(esc(S.pay)) + ids.filter((id) => num(S.items[id].b)).map((id) => p(`${itemById(id).t}: ${fmt(num(S.items[id].b))} ${S.cur}`)).join("")) +
        sec(3, "Time", p(S.nohurry ? "No hurry" : num(S.dl) ? `${esc(S.dl)} ${S.dlu}` : "Not told") + p(esc(S.start)) + p(esc(S.matter))) +
        sec(4, "Details", p(esc(S.details)) + p(esc(S.link)) + p(esc(S.content)) + p(esc(S.dom)));
    }

    /* ----- send, and show thank you card ----- */
    let lastMailUrl = "", lastMsgText = "";
    const resetForm = () => {
      S = blank();
      $$("[data-k]", f).forEach((el) => { el.value = S[el.dataset.k] ?? ""; });
      $("#cbud").value = "";
      $("#csplit").dataset.ids = "";
      syncDial();
      save();
      paintItems(); paintChips(); paintBudget();
    };
    const burstConfetti = () => {
      const box = $("#wconfetti"); if (!box) return;
      const cols = ["#f0836a", "#f6c551", "#2d4a93", "#d3e2c5", "#c2d5e9"];
      box.innerHTML = "";
      for (let i = 0; i < 14; i++) {
        const dot = document.createElement("i");
        const ang = (Math.PI * 2 * i) / 14 + (Math.random() - 0.5) * 0.3;
        const dist = 58 + Math.random() * 64;
        dot.style.setProperty("--dx", Math.cos(ang) * dist + "px");
        dot.style.setProperty("--dy", Math.sin(ang) * dist - 18 + "px");
        dot.style.setProperty("--r", Math.floor(Math.random() * 240 - 120) + "deg");
        dot.style.background = cols[i % cols.length];
        if (i % 3 === 0) dot.className = "sq";
        box.appendChild(dot);
      }
    };
    const gmailUrl = (mailto) => {
      try {
        const [path, query = ""] = mailto.slice(7).split("?");
        const q = new URLSearchParams(query.replace(/\+/g, "%2B"));
        return "https://mail.google.com/mail/?view=cm&fs=1&to=" + encodeURIComponent(decodeURIComponent(path)) +
          "&su=" + encodeURIComponent(q.get("subject") || "") + "&body=" + encodeURIComponent(q.get("body") || "");
      } catch (e) { return mailto; }
    };
    const isMob = () => /Android|iPhone|iPad|iPod|Mobi/i.test(navigator.userAgent);
    const openMail = (url) => {
      if (!url) return;
      if (isMob()) { location.href = url; return; }
      const g = gmailUrl(url);
      let tab = null;
      try { tab = window.open(g, "_blank", "noopener"); } catch (e) {}
      if (!tab) { location.href = url; }
    };
    f.addEventListener("submit", (e) => {
      e.preventDefault();
      if (step < 5) return $("#wnext").click();
      for (let k = 0; k < 3; k++) { const m = check(k); if (m) { go(k, true); return warn(m); } }
      clr();
      lastMsgText = build();
      lastMailUrl = "mailto:contact@ayyan.dev?subject=" + encodeURIComponent("Project enquiry from " + S.name.trim()) + "&body=" + encodeURIComponent(lastMsgText.slice(0, 1800).replace(/\r?\n/g, "\r\n"));
      const again = $("#copenagain");
      if (again) again.href = isMob() ? lastMailUrl : gmailUrl(lastMailUrl);
      openMail(lastMailUrl);
      resetForm();
      $("#wmain").hidden = true;
      const done = $("#wdone");
      if (done) {
        done.hidden = false;
        done.classList.remove("play"); void done.offsetWidth; done.classList.add("play");
      }
      burstConfetti();
      window.dispatchEvent(new Event("mario-coin"));
    });
    $("#ccopymsg")?.addEventListener("click", async (e) => {
      const b = e.currentTarget, orig = b.textContent;
      if (!lastMsgText) return;
      try { await navigator.clipboard.writeText(lastMsgText); b.textContent = "Copied! ✓"; b.classList.add("is-copied"); }
      catch (err) { b.textContent = "Copy failed"; }
      setTimeout(() => { b.textContent = orig; b.classList.remove("is-copied"); }, 2200);
    });
    $("#cagain").addEventListener("click", () => {
      resetForm();
      $("#wdone").hidden = true; $("#wmain").hidden = false; go(0, true);
    });

    paintItems(); paintChips(); paintBudget(); go(step, true, true);
  }
})();
