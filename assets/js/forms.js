/* Contact form: step by step. Submits directly via Web3Forms with email chooser fallback. */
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
    const TZ_COUNTRY = [
      [/Karachi/i, "Pakistan"], [/Dubai/i, "United Arab Emirates"], [/Riyadh/i, "Saudi Arabia"],
      [/London/i, "United Kingdom"], [/Toronto|Vancouver|Montreal|Edmonton|Winnipeg/i, "Canada"],
      [/New_York|Chicago|Denver|Los_Angeles|Phoenix|Anchorage|Honolulu/i, "United States"],
      [/Kolkata|Calcutta/i, "India"], [/Sydney|Melbourne|Brisbane|Perth|Adelaide/i, "Australia"],
      [/Berlin/i, "Germany"], [/Paris/i, "France"], [/Istanbul/i, "Turkey"],
      [/Qatar/i, "Qatar"], [/Kuwait/i, "Kuwait"], [/Muscat/i, "Oman"], [/Bahrain/i, "Bahrain"],
      [/Kuala_Lumpur/i, "Malaysia"], [/Singapore/i, "Singapore"], [/Rome/i, "Italy"],
      [/Madrid/i, "Spain"], [/Amsterdam/i, "Netherlands"], [/Zurich/i, "Switzerland"],
      [/Stockholm/i, "Sweden"], [/Oslo/i, "Norway"], [/Copenhagen/i, "Denmark"],
      [/Dublin/i, "Ireland"], [/Auckland/i, "New Zealand"], [/Tokyo/i, "Japan"],
      [/Seoul/i, "South Korea"], [/Shanghai|Beijing/i, "China"], [/Dhaka/i, "Bangladesh"],
      [/Cairo/i, "Egypt"], [/Johannesburg/i, "South Africa"], [/Sao_Paulo/i, "Brazil"],
      [/Mexico_City/i, "Mexico"], [/Jakarta/i, "Indonesia"], [/Manila/i, "Philippines"],
    ];
    const LANG_COUNTRY = { PK: "Pakistan", AE: "United Arab Emirates", SA: "Saudi Arabia", GB: "United Kingdom", US: "United States", CA: "Canada", IN: "India", AU: "Australia", DE: "Germany", FR: "France", TR: "Turkey", QA: "Qatar", KW: "Kuwait", OM: "Oman", BH: "Bahrain", MY: "Malaysia", SG: "Singapore", IT: "Italy", ES: "Spain", NL: "Netherlands", CH: "Switzerland", SE: "Sweden", NO: "Norway", DK: "Denmark", IE: "Ireland", NZ: "New Zealand", JP: "Japan", KR: "South Korea", CN: "China", BD: "Bangladesh", EG: "Egypt", ZA: "South Africa", BR: "Brazil", MX: "Mexico", ID: "Indonesia", PH: "Philippines" };
    const detectCountry = () => {
      for (const [re, name] of TZ_COUNTRY) if (re.test(tz)) return name;
      const reg = ((navigator.language || "").split("-")[1] || "").toUpperCase();
      return LANG_COUNTRY[reg] || "Pakistan";
    };
    const DEF_COUNTRY = detectCountry();
    const DEF_CUR = DEF_COUNTRY === "Pakistan" ? "PKR" : DEF_COUNTRY === "United Kingdom" ? "GBP" : DEF_COUNTRY === "United Arab Emirates" ? "AED" : DEF_COUNTRY === "Saudi Arabia" ? "SAR" : /Germany|France|Italy|Spain|Netherlands|Ireland/.test(DEF_COUNTRY) ? "EUR" : "USD";
    const blank = () => ({ name: "", email: "", pcode: "", phone: "", country: DEF_COUNTRY, city: "", reply: "", items: {}, which: "", cur: DEF_CUR, bud: "", unsure: false, flex: "", pay: "", dl: "", dlu: "weeks", nohurry: false, start: "", matter: "", details: "", link: "", content: "", dom: "" });
    let S = blank(), step = 0;
    try { const d = JSON.parse(localStorage.getItem(DRAFT)); if (d && d.v === 1) { S = Object.assign(blank(), d.s); step = Math.max(0, Math.min(d.step || 0, 5)); } } catch (e) {}
    const save = () => { try { localStorage.setItem(DRAFT, JSON.stringify({ v: 1, s: S, step })); } catch (e) {} };
    const num = (v) => { const n = parseFloat(String(v).replace(/,/g, "")); return isFinite(n) && n > 0 ? n : 0; };
    const fmt = (n) => new Intl.NumberFormat("en-US").format(n);
    const itemById = (id) => ITEMS.find((x) => x.id === id);

    const steps = $$(".wz-step", f), tabs = $("#wtabs"), bar = $("#wbar");
    const TITLES = ["You", "What you need", "Budget", "Time", "Details", "Check"];
    tabs.innerHTML = TITLES.map((t, i) => `<li><button type="button" role="tab" data-go="${i}"><span>${i + 1}</span>${t}</button></li>`).join("");
    let tDown = false, tMoved = false, tStartX = 0, tScroll = 0;
    tabs.addEventListener("pointerdown", (e) => {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      tDown = true; tMoved = false; tStartX = e.clientX; tScroll = tabs.scrollLeft;
    });
    addEventListener("pointermove", (e) => {
      if (!tDown) return;
      const dx = e.clientX - tStartX;
      if (Math.abs(dx) > 5) { tMoved = true; tabs.classList.add("drag"); }
      if (tMoved) tabs.scrollLeft = tScroll - dx;
    });
    addEventListener("pointerup", () => {
      if (!tDown) return;
      tDown = false; tabs.classList.remove("drag");
    });
    tabs.addEventListener("click", (e) => {
      if (tMoved) { e.preventDefault(); e.stopPropagation(); tMoved = false; }
    }, true);
    tabs.addEventListener("wheel", (e) => {
      if (tabs.scrollWidth <= tabs.clientWidth) return;
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
        e.preventDefault();
        tabs.scrollLeft += e.deltaY;
      }
    }, { passive: false });

    /* form sections */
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

    const COUNTRIES = [
      ["🇵🇰", "Pakistan", "+92"], ["🇦🇪", "United Arab Emirates", "+971"], ["🇸🇦", "Saudi Arabia", "+966"],
      ["🇬🇧", "United Kingdom", "+44"], ["🇺🇸", "United States", "+1"], ["🇨🇦", "Canada", "+1"],
      ["🇮🇳", "India", "+91"], ["🇦🇺", "Australia", "+61"], ["🇩🇪", "Germany", "+49"],
      ["🇫🇷", "France", "+33"], ["🇹🇷", "Turkey", "+90"], ["🇶🇦", "Qatar", "+974"],
      ["🇰🇼", "Kuwait", "+965"], ["🇴🇲", "Oman", "+968"], ["🇧🇭", "Bahrain", "+973"],
      ["🇲🇾", "Malaysia", "+60"], ["🇸🇬", "Singapore", "+65"], ["🇮🇹", "Italy", "+39"],
      ["🇪🇸", "Spain", "+34"], ["🇳🇱", "Netherlands", "+31"], ["🇨🇭", "Switzerland", "+41"],
      ["🇸🇪", "Sweden", "+46"], ["🇳🇴", "Norway", "+47"], ["🇩🇰", "Denmark", "+45"],
      ["🇮🇪", "Ireland", "+353"], ["🇳🇿", "New Zealand", "+64"], ["🇯🇵", "Japan", "+81"],
      ["🇰🇷", "South Korea", "+82"], ["🇨🇳", "China", "+86"], ["🇧🇩", "Bangladesh", "+880"],
      ["🇪🇬", "Egypt", "+20"], ["🇿🇦", "South Africa", "+27"], ["🇧🇷", "Brazil", "+55"],
      ["🇲🇽", "Mexico", "+52"], ["🇮🇩", "Indonesia", "+62"], ["🇵🇭", "Philippines", "+63"],
    ];
    const ALIAS = { pk: "pakistan", uae: "united arab emirates", dubai: "united arab emirates", ksa: "saudi arabia", saudi: "saudi arabia", uk: "united kingdom", england: "united kingdom", britain: "united kingdom", usa: "united states", us: "united states", america: "united states", turkiye: "turkey" };
    const findCountry = (country) => {
      const k = String(country || "").trim().toLowerCase();
      const name = ALIAS[k] || k;
      return COUNTRIES.find((c) => c[1].toLowerCase() === name) || null;
    };
    const findByCode = (code) => COUNTRIES.find((c) => c[2] === code) || COUNTRIES[0];
    const dialFor = (country) => { const f = findCountry(country); return f ? f[2] : ""; };
    const syncDial = (forceFromCountry) => {
      const matched = findCountry(S.country);
      if (forceFromCountry && matched) S.pcode = matched[2];
      else if (!S.pcode) S.pcode = matched ? matched[2] : "+92";
      const cur = (matched && matched[2] === S.pcode) ? matched : findByCode(S.pcode);
      const el = $("#cpcode");
      if (el) el.textContent = `${cur[0]} ${S.pcode} ▾`;
    };
    /* clickable + searchable country dropdown */
    const cco = $("#cco"), ccol = $("#ccolist"), ccoarr = $("#ccoarr");
    const drawCountries = (q) => {
      if (!ccol) return;
      const s = String(q || "").trim().toLowerCase();
      const list = s ? COUNTRIES.filter(([f, n, c]) => n.toLowerCase().includes(s) || c.includes(s) || (ALIAS[s] && n.toLowerCase() === ALIAS[s])) : COUNTRIES;
      ccol.innerHTML = list.length
        ? list.map(([fl, n, c]) => `<li role="option" data-cn="${esc(n)}" aria-selected="${S.country.toLowerCase() === n.toLowerCase()}"><span>${fl} ${esc(n)}</span><small>${esc(c)}</small></li>`).join("")
        : '<li class="wz-empty">No match found</li>';
    };
    const setCOpen = (v) => {
      if (!ccol || !cco) return;
      ccol.hidden = !v;
      cco.setAttribute("aria-expanded", String(v));
      if (ccoarr) ccoarr.setAttribute("aria-expanded", String(v));
    };
    if (cco && ccol) {
      cco.addEventListener("focus", () => { drawCountries(cco.value); setCOpen(true); });
      cco.addEventListener("click", () => { drawCountries(cco.value); setCOpen(true); });
      cco.addEventListener("input", () => { drawCountries(cco.value); setCOpen(true); });
      cco.addEventListener("keydown", (e) => { if (e.key === "Escape") setCOpen(false); });
      ccoarr?.addEventListener("click", (e) => {
        e.preventDefault(); e.stopPropagation();
        const open = ccol.hidden;
        if (open) { drawCountries(""); cco.focus(); }
        setCOpen(open);
      });
      ccol.addEventListener("click", (e) => {
        const li = e.target.closest("li[data-cn]"); if (!li) return;
        S.country = li.dataset.cn; cco.value = S.country; syncDial(true); save(); setCOpen(false);
      });
    }
    /* clickable phone dial-code picker (flag + code, changeable anytime) */
    const dbtn = $("#cpcode"), dlist = $("#cpcodelist");
    const setDOpen = (v) => {
      if (!dlist || !dbtn) return;
      dlist.hidden = !v;
      dbtn.setAttribute("aria-expanded", String(v));
    };
    if (dbtn && dlist) {
      dlist.innerHTML = COUNTRIES.map(([fl, n, c]) => `<li role="option" data-code="${esc(c)}" data-flag="${fl}"><span>${fl} ${esc(n)}</span><small>${esc(c)}</small></li>`).join("");
      dbtn.addEventListener("click", (e) => {
        e.preventDefault(); e.stopPropagation();
        setCOpen(false);
        setDOpen(dlist.hidden);
      });
      dlist.addEventListener("click", (e) => {
        const li = e.target.closest("li[data-code]"); if (!li) return;
        S.pcode = li.dataset.code;
        dbtn.textContent = `${li.dataset.flag} ${li.dataset.code} ▾`;
        save(); setDOpen(false);
      });
    }
    document.addEventListener("click", (e) => {
      if (!e.target.closest(".wz-cbox")) setCOpen(false);
      if (!e.target.closest(".wz-dbox")) setDOpen(false);
    });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") { setCOpen(false); setDOpen(false); hideReplyPop(); } });
    /* inputs & chips */
    $$("[data-k]", f).forEach((el) => {
      el.value = S[el.dataset.k] ?? "";
      el.addEventListener("input", () => { S[el.dataset.k] = el.value; if (el.dataset.k === "country") syncDial(true); save(); });
      el.addEventListener("change", () => { S[el.dataset.k] = el.value; if (el.dataset.k === "country") syncDial(true); save(); });
    });
    syncDial(false);
    const chipGroups = $$("[data-chip]", f);
    chipGroups.forEach((g) => {
      const k = g.dataset.chip;
      g.addEventListener("click", (e) => {
        const b = e.target.closest("button"); if (!b) return;
        const v = b.dataset.v;
        if (k === "quick") { S.bud = v; S.unsure = false; $("#cbud").value = fmt(num(v)); paintBudget(); save(); return; }
        S[k] = S[k] === v ? "" : v; paintChips(); save();
      });
    });
    function paintChips() {
      chipGroups.forEach((g) => { const k = g.dataset.chip; if (k === "quick") return; $$("button", g).forEach((b) => b.setAttribute("aria-pressed", String(S[k] === b.dataset.v))); });
      $("#cnohurry").setAttribute("aria-pressed", String(S.nohurry));
    }
    $("#cnohurry").addEventListener("click", () => { S.nohurry = !S.nohurry; if (S.nohurry) { S.dl = ""; $("#cdl").value = ""; } paintChips(); save(); });

    /* budget */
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

    /* subtle custom popup when "Best way to reply" is not selected */
    let replyPop = null, replyPopAfter = null;
    const hideReplyPop = () => { if (replyPop) replyPop.classList.remove("on"); };
    const openReplyPop = (onPick) => {
      if (!replyPop) {
        replyPop = document.createElement("div");
        replyPop.className = "wz-pop-bg";
        replyPop.setAttribute("role", "dialog");
        replyPop.setAttribute("aria-modal", "true");
        replyPop.setAttribute("aria-label", "Choose best way to reply");
        replyPop.innerHTML = `<div class="wz-pop"><button type="button" class="wz-pop-x" aria-label="Close">×</button><h4>How should I reply?</h4><p>Please choose your best way to reply so I can reach you easily.</p><div class="wz-pop-btns"><button type="button" data-rp="Email">Email</button><button type="button" data-rp="WhatsApp">WhatsApp</button><button type="button" data-rp="Phone call">Phone call</button></div></div>`;
        document.body.appendChild(replyPop);
        replyPop.addEventListener("click", (e) => {
          if (e.target === replyPop || e.target.closest(".wz-pop-x")) return hideReplyPop();
          const b = e.target.closest("[data-rp]"); if (!b) return;
          S.reply = b.dataset.rp; paintChips(); save(); clr(); hideReplyPop();
          if (typeof replyPopAfter === "function") { const fn = replyPopAfter; replyPopAfter = null; fn(); }
        });
      }
      replyPopAfter = onPick || null;
      replyPop.classList.add("on");
    };

    /* navigation */
    const warn = (m) => {
      if (m === "Please choose the best way to reply.") { openReplyPop(() => go(1, true)); }
      st.textContent = m; st.style.color = "#b3402a";
    };
    const clr = () => { st.textContent = ""; st.style.color = ""; };
    function check(i) {
      if (i === 0) {
        if (S.name.trim().length < 2) return "Please write your name.";
        if (!/^\S+@\S+\.\S+$/.test(S.email.trim())) return "Please write a correct email.";
        if (!S.reply) return "Please choose the best way to reply.";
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
      $$("#wtabs button").forEach((b, i) => {
        const on = i === step;
        b.setAttribute("aria-selected", String(on));
        b.classList.toggle("done", i < step && !check(i));
        if (on && tabs.scrollWidth > tabs.clientWidth) {
          b.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
        }
      });
      bar.style.width = (step / 5) * 100 + "%";
      $("#wback").hidden = step === 0; $("#wnext").hidden = step === 5; $("#csend").hidden = step !== 5;
      if (step === 2) paintBudget();
      if (step === 5) $("#csummary").innerHTML = summary();
    }
    f.addEventListener("click", (e) => { const g = e.target.closest("[data-go]"); if (g) { e.preventDefault(); go(Number(g.dataset.go)); } });
    $("#wnext").addEventListener("click", () => { const m = check(step); if (m) return warn(m); go(step + 1, true); });
    $("#wback").addEventListener("click", () => go(step - 1, true));
    f.addEventListener("keydown", (e) => { if (e.key === "Enter" && e.target.tagName === "INPUT" && step < 5) { e.preventDefault(); $("#wnext").click(); } });

    /* email draft */
    const L = (a, b) => (b ? `${a}: ${b}` : null);
    function build() {
      const n = num(S.bud), ids = Object.keys(S.items);
      const items = ids.map((id) => { const it = itemById(id), x = S.items[id]; return `- ${it.t}: ${x.n} ${it.u}` + (num(x.b) ? ` (budget for this: ${fmt(num(x.b))} ${S.cur})` : ""); });
      const dl = S.nohurry ? "No hurry" : num(S.dl) ? `${S.dl} ${S.dlu}` : "";
      const code = S.pcode || dialFor(S.country);
      const fullPhone = S.phone.trim() ? `${code && code !== "+" && !S.phone.trim().startsWith("+") ? code + " " : ""}${S.phone.trim()}` : "";
      const lines = [
        "NEW PROJECT ENQUIRY", "",
        "ABOUT THE CLIENT", L("Name", S.name.trim()), L("Email", S.email.trim()), L("Phone / WhatsApp", fullPhone), L("City", S.city.trim()), L("Country", S.country.trim()), L("Best way to reply", S.reply), "",
        "WHAT THEY NEED", ...items, L("Which software / website", S.which.trim()), "",
        "BUDGET", n ? `Total: ${fmt(n)} ${S.cur}` : "Total: not sure yet", L("Flexible", S.flex), L("Payment", S.pay), "",
        "TIME", L("Deadline", dl), L("Start", S.start), L("Most important", S.matter), "",
        "DETAILS", L("Idea", S.details.trim()), L("Example links", S.link.trim()), L("Content (text, photos)", S.content), L("Domain / hosting", S.dom),
      ];
      const ok = lines.filter((x) => x !== null); return ok.filter((x, i) => x !== "" || (i && ok[i - 1] !== "")).join("\n");
    }
    function summary() {
      const n = num(S.bud), ids = Object.keys(S.items), p = (t) => (t ? `<p>${t}</p>` : "");
      const sec = (i, h, body) => `<section><h4>${h}<button type="button" data-go="${i}">Edit</button></h4>${body}</section>`;
      const code = S.pcode || dialFor(S.country);
      const fullPhone = S.phone.trim() ? `${code && code !== "+" && !S.phone.trim().startsWith("+") ? code + " " : ""}${S.phone.trim()}` : "";
      const place = [S.city.trim(), S.country.trim()].filter(Boolean).join(", ");
      return sec(0, "You", p(esc(S.name)) + p(esc(S.email)) + p(esc(fullPhone)) + p(esc(place)) + p("Reply by: " + esc(S.reply))) +
        sec(1, "What you need", ids.map((id) => { const it = itemById(id); return p(`${it.ico} ${it.t}: <b>${S.items[id].n}</b> ${it.u}`); }).join("") + p(esc(S.which))) +
        sec(2, "Budget", p(n ? `<b>${fmt(n)} ${S.cur}</b> in total` : "Not sure yet") + p(esc(S.flex)) + p(esc(S.pay)) + ids.filter((id) => num(S.items[id].b)).map((id) => p(`${itemById(id).t}: ${fmt(num(S.items[id].b))} ${S.cur}`)).join("")) +
        sec(3, "Time", p(S.nohurry ? "No hurry" : num(S.dl) ? `${esc(S.dl)} ${S.dlu}` : "Not told") + p(esc(S.start)) + p(esc(S.matter))) +
        sec(4, "Details", p(esc(S.details)) + p(esc(S.link)) + p(esc(S.content)) + p(esc(S.dom)));
    }

    /* submit & thank you */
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
    const WEB3FORMS_KEY = "67baff2b-68bf-4e75-9db7-05978b4d6935";
    const sendBtn = $("#csend");
    const fallbackBox = $("#cfallback");
    const fallbackMail = $("#cmailto");
    const fallbackCopy = $("#ccopyfail");
    const hideFallback = () => { if (fallbackBox) fallbackBox.hidden = true; };
    const showFallback = () => {
      if (fallbackMail) fallbackMail.href = lastMailUrl || "mailto:contact@ayyan.dev";
      if (fallbackBox) fallbackBox.hidden = false;
    };
    const RATE_KEY = "ayyan-sub-t";
    const RATE_MAX = 2;
    const RATE_WIN = 60 * 60 * 1000;
    const getRecentSubs = () => {
      const now = Date.now();
      try {
        const arr = JSON.parse(localStorage.getItem(RATE_KEY)) || [];
        return Array.isArray(arr) ? arr.filter((t) => typeof t === "number" && now - t < RATE_WIN) : [];
      } catch (e) { return []; }
    };
    const saveSubTime = () => {
      try {
        const arr = getRecentSubs();
        arr.push(Date.now());
        localStorage.setItem(RATE_KEY, JSON.stringify(arr));
      } catch (e) {}
    };
    const waitMins = () => {
      const arr = getRecentSubs();
      if (arr.length < RATE_MAX) return 0;
      const oldest = Math.min(...arr);
      return Math.max(1, Math.ceil((RATE_WIN - (Date.now() - oldest)) / 60000));
    };

    const copyHandler = async (e) => {
      const b = e.currentTarget, orig = b.textContent;
      if (!lastMsgText) return;
      try {
        if (window.ayCopy) await window.ayCopy(lastMsgText);
        else await navigator.clipboard.writeText(lastMsgText);
        b.textContent = "Copied! ✓";
        b.classList.remove("is-copied"); void b.offsetWidth; b.classList.add("is-copied");
      }
      catch (err) { b.textContent = "Copy failed"; }
      setTimeout(() => { b.textContent = orig; b.classList.remove("is-copied"); }, 2200);
    };

    f.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (step < 5) return $("#wnext").click();
      /* Honeypot check: abort silently so bots do not waste Web3Forms quota */
      const hp = $("#cs");
      if (hp && hp.value.trim()) return;
      for (let k = 0; k < 3; k++) { const m = check(k); if (m) { go(k, true); return warn(m); } }
      const mins = waitMins();
      if (mins > 0) {
        const msg = `You've already sent 2 enquiries in the last hour. Please wait about ${mins} min before sending another one, or email contact@ayyan.dev directly.`;
        warn(msg);
        return;
      }
      clr();
      hideFallback();
      const visitorName = S.name.trim();
      const visitorEmail = S.email.trim();
      lastMsgText = build();
      lastMailUrl = "mailto:contact@ayyan.dev?subject=" + encodeURIComponent("New project enquiry from " + visitorName) + "&body=" + encodeURIComponent(lastMsgText.slice(0, 1800).replace(/\r?\n/g, "\r\n"));

      const fd = new FormData();
      fd.append("access_key", WEB3FORMS_KEY);
      fd.append("subject", "New project enquiry from " + visitorName);
      fd.append("from_name", "ayyan.dev Portfolio");
      fd.append("name", visitorName);
      fd.append("email", visitorEmail);
      fd.append("replyto", visitorEmail);
      fd.append("message", lastMsgText);

      const origLabel = sendBtn ? sendBtn.textContent : "Send enquiry →";
      if (sendBtn) { sendBtn.disabled = true; sendBtn.textContent = "Sending..."; }

      try {
        const res = await fetch("https://api.web3forms.com/submit", { method: "POST", body: fd });
        let data = null;
        try { data = await res.json(); } catch (err) {}
        if (!res.ok || !data || !data.success) {
          throw new Error((data && data.message) || "Could not send right now. Please try again.");
        }
        saveSubTime();
        resetForm();
        $("#wmain").hidden = true;
        const done = $("#wdone");
        if (done) {
          done.hidden = false;
          done.classList.remove("play"); void done.offsetWidth; done.classList.add("play");
        }
        burstConfetti();
        window.dispatchEvent(new Event("mario-coin"));
      } catch (err) {
        warn((err && err.message) ? `Couldn't send your enquiry: ${err.message}` : "Couldn't send your enquiry right now. Please copy it or send via email instead.");
        showFallback();
      } finally {
        if (sendBtn) { sendBtn.disabled = false; sendBtn.textContent = origLabel; }
      }
    });
    $("#ccopymsg")?.addEventListener("click", copyHandler);
    fallbackCopy?.addEventListener("click", copyHandler);
    fallbackMail?.addEventListener("click", (e) => {
      e.preventDefault();
      if (window.ayMail) window.ayMail(lastMailUrl || fallbackMail.href);
      else location.href = lastMailUrl || fallbackMail.href;
    });
    $("#cagain").addEventListener("click", () => {
      hideFallback();
      resetForm();
      $("#wdone").hidden = true; $("#wmain").hidden = false; go(0, true);
    });

    paintItems(); paintChips(); paintBudget(); go(step, true, true);
  }
})();
