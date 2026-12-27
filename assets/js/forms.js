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
    const GEO_KEY = "ayyan-geo";
    const GEO_TTL = 24 * 60 * 60 * 1000;
    const tz = (() => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch (e) { return ""; } })();
    const TZ_ISO = [
      [/Karachi/i, "PK"], [/Dubai/i, "AE"], [/Riyadh/i, "SA"],
      [/London/i, "GB"], [/Toronto|Vancouver|Montreal|Edmonton|Winnipeg|Halifax|Regina/i, "CA"],
      [/New_York|Chicago|Denver|Los_Angeles|Phoenix|Anchorage|Honolulu|Detroit|Indiana/i, "US"],
      [/Kolkata|Calcutta/i, "IN"], [/Sydney|Melbourne|Brisbane|Perth|Adelaide|Hobart|Darwin/i, "AU"],
      [/Berlin|Munich/i, "DE"], [/Paris/i, "FR"], [/Istanbul/i, "TR"],
      [/Qatar/i, "QA"], [/Kuwait/i, "KW"], [/Muscat/i, "OM"], [/Bahrain/i, "BH"],
      [/Kuala_Lumpur/i, "MY"], [/Singapore/i, "SG"], [/Rome/i, "IT"],
      [/Madrid/i, "ES"], [/Amsterdam/i, "NL"], [/Zurich/i, "CH"],
      [/Stockholm/i, "SE"], [/Oslo/i, "NO"], [/Copenhagen/i, "DK"],
      [/Dublin/i, "IE"], [/Auckland/i, "NZ"], [/Tokyo/i, "JP"],
      [/Seoul/i, "KR"], [/Shanghai|Beijing|Chongqing|Urumqi/i, "CN"], [/Dhaka/i, "BD"],
      [/Cairo/i, "EG"], [/Johannesburg/i, "ZA"], [/Sao_Paulo|Manaus|Fortaleza/i, "BR"],
      [/Mexico_City|Monterrey|Tijuana/i, "MX"], [/Jakarta|Makassar|Jayapura/i, "ID"], [/Manila/i, "PH"],
    ];
    const readGeo = () => {
      try {
        const g = JSON.parse(localStorage.getItem(GEO_KEY));
        return g && typeof g === "object" ? g : null;
      } catch (e) { return null; }
    };
    const saveGeo = (patch) => {
      try {
        const prev = readGeo() || {};
        localStorage.setItem(GEO_KEY, JSON.stringify(Object.assign(prev, patch)));
      } catch (e) {}
    };
    const tzToIso = () => {
      for (const [re, iso] of TZ_ISO) if (re.test(tz)) return iso;
      return "";
    };
    const blank = () => ({ name: "", email: "", pcode: "", phone: "", country: "", city: "", reply: "", items: {}, which: "", cur: "", bud: "", unsure: false, flex: "", pay: "", dl: "", dlu: "weeks", nohurry: false, start: "", matter: "", details: "", link: "", content: "", dom: "" });
    let S = blank(), step = 0;
    try { const d = JSON.parse(localStorage.getItem(DRAFT)); if (d && d.v === 1) { S = Object.assign(blank(), d.s); step = Math.max(0, Math.min(d.step || 0, 5)); } } catch (e) {}
    let userPickedCountry = false, userPickedCur = false;
    const savedGeo = readGeo();
    if (savedGeo) {
      if (savedGeo.manualCountry) { userPickedCountry = true; if (!S.country && savedGeo.country) S.country = savedGeo.country; }
      if (savedGeo.manualCur) { userPickedCur = true; if (!S.cur && savedGeo.cur) S.cur = savedGeo.cur; }
    }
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
      ["🇵🇰", "Pakistan", "+92", "PK", "PKR"], ["🇦🇪", "United Arab Emirates", "+971", "AE", "AED"], ["🇸🇦", "Saudi Arabia", "+966", "SA", "SAR"],
      ["🇬🇧", "United Kingdom", "+44", "GB", "GBP"], ["🇺🇸", "United States", "+1", "US", "USD"], ["🇨🇦", "Canada", "+1", "CA", "CAD"],
      ["🇮🇳", "India", "+91", "IN", "INR"], ["🇦🇺", "Australia", "+61", "AU", "AUD"], ["🇩🇪", "Germany", "+49", "DE", "EUR"],
      ["🇫🇷", "France", "+33", "FR", "EUR"], ["🇹🇷", "Turkey", "+90", "TR", "TRY"], ["🇶🇦", "Qatar", "+974", "QA", "QAR"],
      ["🇰🇼", "Kuwait", "+965", "KW", "KWD"], ["🇴🇲", "Oman", "+968", "OM", "OMR"], ["🇧🇭", "Bahrain", "+973", "BH", "BHD"],
      ["🇲🇾", "Malaysia", "+60", "MY", "MYR"], ["🇸🇬", "Singapore", "+65", "SG", "SGD"], ["🇮🇹", "Italy", "+39", "IT", "EUR"],
      ["🇪🇸", "Spain", "+34", "ES", "EUR"], ["🇳🇱", "Netherlands", "+31", "NL", "EUR"], ["🇨🇭", "Switzerland", "+41", "CH", "CHF"],
      ["🇸🇪", "Sweden", "+46", "SE", "SEK"], ["🇳🇴", "Norway", "+47", "NO", "NOK"], ["🇩🇰", "Denmark", "+45", "DK", "DKK"],
      ["🇮🇪", "Ireland", "+353", "IE", "EUR"], ["🇳🇿", "New Zealand", "+64", "NZ", "NZD"], ["🇯🇵", "Japan", "+81", "JP", "JPY"],
      ["🇰🇷", "South Korea", "+82", "KR", "KRW"], ["🇨🇳", "China", "+86", "CN", "CNY"], ["🇧🇩", "Bangladesh", "+880", "BD", "BDT"],
      ["🇪🇬", "Egypt", "+20", "EG", "EGP"], ["🇿🇦", "South Africa", "+27", "ZA", "ZAR"], ["🇧🇷", "Brazil", "+55", "BR", "BRL"],
      ["🇲🇽", "Mexico", "+52", "MX", "MXN"], ["🇮🇩", "Indonesia", "+62", "ID", "IDR"], ["🇵🇭", "Philippines", "+63", "PH", "PHP"],
    ];
    /* code -> [symbol, name, approxRatePerUSD] */
    const CURRENCIES = {
      PKR: ["Rs", "Pakistani Rupee", 278], USD: ["$", "US Dollar", 1], GBP: ["£", "British Pound", 0.79],
      EUR: ["€", "Euro", 0.92], AED: ["AED", "UAE Dirham", 3.67], SAR: ["SAR", "Saudi Riyal", 3.75],
      INR: ["₹", "Indian Rupee", 84], CAD: ["CA$", "Canadian Dollar", 1.38], AUD: ["A$", "Australian Dollar", 1.52],
      TRY: ["₺", "Turkish Lira", 34], QAR: ["QAR", "Qatari Riyal", 3.64], KWD: ["KD", "Kuwaiti Dinar", 0.31],
      OMR: ["OMR", "Omani Rial", 0.38], BHD: ["BD", "Bahraini Dinar", 0.38], MYR: ["RM", "Malaysian Ringgit", 4.4],
      SGD: ["S$", "Singapore Dollar", 1.34], CHF: ["CHF", "Swiss Franc", 0.88], SEK: ["kr", "Swedish Krona", 10.6],
      NOK: ["kr", "Norwegian Krone", 10.9], DKK: ["kr", "Danish Krone", 6.85], NZD: ["NZ$", "New Zealand Dollar", 1.66],
      JPY: ["¥", "Japanese Yen", 150], KRW: ["₩", "South Korean Won", 1370], CNY: ["¥", "Chinese Yuan", 7.15],
      BDT: ["৳", "Bangladeshi Taka", 119], EGP: ["E£", "Egyptian Pound", 49], ZAR: ["R", "South African Rand", 18],
      BRL: ["R$", "Brazilian Real", 5.6], MXN: ["MX$", "Mexican Peso", 19.8], IDR: ["Rp", "Indonesian Rupiah", 15700],
      PHP: ["₱", "Philippine Peso", 57],
    };
    const ALIAS = { pk: "pakistan", uae: "united arab emirates", dubai: "united arab emirates", ksa: "saudi arabia", saudi: "saudi arabia", uk: "united kingdom", england: "united kingdom", britain: "united kingdom", usa: "united states", us: "united states", america: "united states", turkiye: "turkey" };
    const findCountry = (country) => {
      const k = String(country || "").trim().toLowerCase();
      if (!k) return null;
      const name = ALIAS[k] || k;
      return COUNTRIES.find((c) => c[1].toLowerCase() === name || c[3].toLowerCase() === name) || null;
    };
    const findByIso = (iso) => {
      const k = String(iso || "").trim().toUpperCase();
      return k ? (COUNTRIES.find((c) => c[3] === k) || null) : null;
    };
    const findByCode = (code) => COUNTRIES.find((c) => c[2] === code) || COUNTRIES[0];
    const dialFor = (country) => { const f = findCountry(country); return f ? f[2] : ""; };
    const curForCountry = (country) => { const m = findCountry(country); return m ? m[4] : ""; };
    const syncDial = (forceFromCountry) => {
      const matched = findCountry(S.country);
      if (forceFromCountry && matched) S.pcode = matched[2];
      else if (!S.pcode) S.pcode = matched ? matched[2] : "+92";
      const cur = (matched && matched[2] === S.pcode) ? matched : findByCode(S.pcode);
      const el = $("#cpcode");
      if (el) el.textContent = `${cur[0]} ${S.pcode} ▾`;
    };
    /* clickable + searchable country dropdown (button + panel with search bar) */
    const cco = $("#cco"), ccoBtn = $("#ccobtn"), ccoPanel = $("#ccopanel"), ccoSearch = $("#ccosearch"), ccol = $("#ccolist");
    const syncCountryBtn = () => {
      if (cco) cco.value = S.country || "";
      if (!ccoBtn) return;
      const m = findCountry(S.country);
      if (m) {
        ccoBtn.textContent = `${m[0]} ${m[1]}`;
        ccoBtn.classList.remove("is-empty");
      } else if (S.country.trim()) {
        ccoBtn.textContent = S.country;
        ccoBtn.classList.remove("is-empty");
      } else {
        ccoBtn.textContent = "Select country";
        ccoBtn.classList.add("is-empty");
      }
    };
    const drawCountries = (q) => {
      if (!ccol) return;
      const s = String(q || "").trim().toLowerCase();
      const list = s ? COUNTRIES.filter(([fl, n, dial, iso, cur]) => {
        const ci = CURRENCIES[cur];
        return n.toLowerCase().includes(s) || dial.includes(s) || iso.toLowerCase() === s ||
          cur.toLowerCase().includes(s) || (ci && ci[0].toLowerCase().includes(s)) ||
          (ALIAS[s] && n.toLowerCase() === ALIAS[s]);
      }) : COUNTRIES;
      ccol.innerHTML = list.length
        ? list.map(([fl, n, c]) => `<li role="option" data-cn="${esc(n)}" aria-selected="${S.country.toLowerCase() === n.toLowerCase()}"><span>${fl} ${esc(n)}</span><small>${esc(c)}</small></li>`).join("")
        : '<li class="wz-empty">No match found</li>';
    };
    const setCOpen = (v) => {
      if (!ccoPanel || !ccoBtn) return;
      ccoPanel.hidden = !v;
      ccoBtn.setAttribute("aria-expanded", String(v));
      if (v && ccoSearch) {
        ccoSearch.value = "";
        drawCountries("");
        setTimeout(() => ccoSearch.focus({ preventScroll: true }), 10);
      }
    };
    /* searchable currency dropdown */
    const ccurIn = $("#ccur"), ccurBtn = $("#ccurbtn"), ccurPanel = $("#ccurpanel"), ccurSearch = $("#ccursearch"), ccurList = $("#ccurlist");
    const drawCurrencies = (q) => {
      if (!ccurList) return;
      const s = String(q || "").trim().toLowerCase();
      const keys = Object.keys(CURRENCIES).filter((code) => {
        if (!s) return true;
        const [sym, name] = CURRENCIES[code];
        return code.toLowerCase().includes(s) || name.toLowerCase().includes(s) || sym.toLowerCase().includes(s);
      });
      ccurList.innerHTML = keys.length
        ? keys.map((code) => {
            const [sym, name] = CURRENCIES[code];
            return `<li role="option" data-cur="${esc(code)}" aria-selected="${S.cur === code}"><span><b>${esc(code)}</b> <small>${esc(name)}</small></span><small>${esc(sym)}</small></li>`;
          }).join("")
        : '<li class="wz-empty">No match found</li>';
    };
    const setCurOpen = (v) => {
      if (!ccurPanel || !ccurBtn) return;
      ccurPanel.hidden = !v;
      ccurBtn.setAttribute("aria-expanded", String(v));
      if (v && ccurSearch) {
        ccurSearch.value = "";
        drawCurrencies("");
        setTimeout(() => ccurSearch.focus({ preventScroll: true }), 10);
      }
    };
    const syncCurBtn = () => {
      if (ccurIn) ccurIn.value = S.cur || "";
      if (!ccurBtn) return;
      if (S.cur && CURRENCIES[S.cur]) {
        ccurBtn.textContent = S.cur;
        ccurBtn.classList.remove("is-empty");
      } else {
        ccurBtn.textContent = "Select";
        ccurBtn.classList.add("is-empty");
      }
    };
    const applyCountry = (name, isManual) => {
      S.country = name || "";
      syncCountryBtn();
      const matchedCur = curForCountry(S.country);
      if (matchedCur && (isManual || !userPickedCur)) {
        S.cur = matchedCur;
      }
      if (isManual) {
        userPickedCountry = true;
        saveGeo({ country: S.country, cur: S.cur, manualCountry: true, manualCur: userPickedCur, ts: Date.now() });
        syncDial(true);
      }
      syncCurBtn();
      paintBudget();
      save();
    };
    if (ccoBtn && ccoPanel && ccol) {
      ccoBtn.addEventListener("click", (e) => {
        e.preventDefault(); e.stopPropagation();
        setCurOpen(false); setDOpen(false);
        setCOpen(ccoPanel.hidden);
      });
      ccoSearch?.addEventListener("input", () => drawCountries(ccoSearch.value));
      ccoSearch?.addEventListener("keydown", (e) => {
        if (e.key === "Escape") { setCOpen(false); ccoBtn.focus(); }
      });
      ccol.addEventListener("click", (e) => {
        const li = e.target.closest("li[data-cn]"); if (!li) return;
        applyCountry(li.dataset.cn, true);
        setCOpen(false);
      });
    }
    if (ccurBtn && ccurPanel && ccurList) {
      ccurBtn.addEventListener("click", (e) => {
        e.preventDefault(); e.stopPropagation();
        setCOpen(false); setDOpen(false);
        setCurOpen(ccurPanel.hidden);
      });
      ccurSearch?.addEventListener("input", () => drawCurrencies(ccurSearch.value));
      ccurSearch?.addEventListener("keydown", (e) => {
        if (e.key === "Escape") { setCurOpen(false); ccurBtn.focus(); }
      });
      ccurList.addEventListener("click", (e) => {
        const li = e.target.closest("li[data-cur]"); if (!li) return;
        S.cur = li.dataset.cur;
        userPickedCur = true;
        saveGeo({ cur: S.cur, manualCur: true, ts: Date.now() });
        syncCurBtn(); paintBudget(); save(); setCurOpen(false);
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
        setCOpen(false); setCurOpen(false);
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
      if (!e.target.closest(".wz-cobox")) setCOpen(false);
      if (!e.target.closest(".wz-curbox:not(.wz-cobox)")) setCurOpen(false);
      if (!e.target.closest(".wz-dbox")) setDOpen(false);
    });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") { setCOpen(false); setCurOpen(false); setDOpen(false); hideReplyPop(); } });
    /* inputs & chips */
    $$("[data-k]", f).forEach((el) => {
      el.value = S[el.dataset.k] ?? "";
      el.addEventListener("input", () => {
        S[el.dataset.k] = el.value;
        if (el.dataset.k === "country") {
          const matched = findCountry(el.value);
          if (matched) {
            userPickedCountry = true;
            if (!userPickedCur) S.cur = matched[4];
            syncDial(true); syncCurBtn(); paintBudget();
            saveGeo({ country: matched[1], cur: S.cur, manualCountry: true, manualCur: userPickedCur, ts: Date.now() });
          }
        }
        save();
      });
      el.addEventListener("change", () => {
        S[el.dataset.k] = el.value;
        if (el.dataset.k === "country") {
          const matched = findCountry(el.value);
          if (matched) {
            userPickedCountry = true;
            if (!userPickedCur) S.cur = matched[4];
            syncDial(true); syncCurBtn(); paintBudget();
            saveGeo({ country: matched[1], cur: S.cur, manualCountry: true, manualCur: userPickedCur, ts: Date.now() });
          }
        }
        save();
      });
    });
    syncDial(false);
    syncCountryBtn();
    syncCurBtn();
    const chipGroups = $$("[data-chip]", f);
    chipGroups.forEach((g) => {
      const k = g.dataset.chip;
      g.addEventListener("click", (e) => {
        const b = e.target.closest("button"); if (!b) return;
        const v = b.dataset.v;
        if (k === "quick") {
          S.bud = v; S.unsure = false;
          const bi = $("#cbud");
          bi.value = bi.type === "number" ? String(num(v)) : fmt(num(v));
          paintBudget(); save(); return;
        }
        S[k] = S[k] === v ? "" : v; paintChips(); save();
      });
    });
    function paintChips() {
      chipGroups.forEach((g) => { const k = g.dataset.chip; if (k === "quick") return; $$("button", g).forEach((b) => b.setAttribute("aria-pressed", String(S[k] === b.dataset.v))); });
      $("#cnohurry").setAttribute("aria-pressed", String(S.nohurry));
    }
    $("#cnohurry").addEventListener("click", () => { S.nohurry = !S.nohurry; if (S.nohurry) { S.dl = ""; $("#cdl").value = ""; } paintChips(); save(); });

    /* budget */
    const QUICK = {
      PKR: [20000, 50000, 100000, 250000, 500000],
      USD: [300, 750, 1500, 3000, 5000],
      GBP: [250, 600, 1200, 2500, 4000],
      EUR: [300, 700, 1400, 2800, 5000],
      AED: [1000, 2500, 5000, 10000, 20000],
      SAR: [1000, 2500, 5000, 10000, 20000],
      INR: [10000, 25000, 50000, 100000, 250000],
      CAD: [400, 1000, 2000, 4000, 7000],
      AUD: [400, 1000, 2000, 4000, 7000],
    };
    const QUICK_PRE = { USD: "$", GBP: "£", EUR: "€" };
    const cleanRound = (n) => {
      if (n < 500) return Math.max(50, Math.round(n / 50) * 50);
      if (n < 2000) return Math.round(n / 100) * 100;
      if (n < 10000) return Math.round(n / 500) * 500;
      if (n < 100000) return Math.round(n / 1000) * 1000;
      return Math.round(n / 5000) * 5000;
    };
    const tiersFor = (cur) => {
      if (!cur) return [];
      if (QUICK[cur]) return QUICK[cur];
      const rate = (CURRENCIES[cur] && CURRENCIES[cur][2]) || 1;
      return QUICK.USD.map((usd) => cleanRound(usd * rate));
    };
    function paintBudget() {
      const cur = S.cur || "";
      syncCurBtn();
      const qBox = $("#cquick");
      const list = tiersFor(cur);
      if (!cur || !list.length) {
        qBox.hidden = true;
        qBox.innerHTML = "";
      } else {
        const pre = QUICK_PRE[cur] || "";
        qBox.hidden = false;
        qBox.innerHTML = list.map((n, i) => `<button type="button" data-v="${n}" aria-pressed="${num(S.bud) === n}">${pre}${fmt(n)}${i === list.length - 1 ? "+" : ""}</button>`).join("");
      }
      $("#cunsure").setAttribute("aria-pressed", String(S.unsure));
      $("#cbud").disabled = S.unsure;
      const n = num(S.bud);
      $("#cbudsay").textContent = S.unsure ? "No problem. We can talk about the price together." : n ? (cur ? `${fmt(n)} ${cur} in total` : `${fmt(n)} in total`) : "";
      const sp = $("#csplit"), ids = Object.keys(S.items);
      if (!ids.length) { sp.dataset.ids = ""; sp.innerHTML = "<p class=\"wz-help\" style=\"margin:0\">Choose what you need in step 2, then you can split the money here.</p>"; return; }
      if (sp.dataset.ids !== ids.join(",")) {
        sp.dataset.ids = ids.join(",");
        sp.innerHTML = ids.map((id) => { const it = itemById(id); return `<div><label for="sp-${id}">${it.ico} ${it.t} (${S.items[id].n} ${it.u})</label><input id="sp-${id}" data-sp="${id}" type="text" inputmode="numeric" placeholder="optional" value="${esc(S.items[id].b || "")}"></div>`; }).join("") + "<p class=\"wz-say\" id=\"csum\"></p>";
      }
      let tot = 0; ids.forEach((id) => { tot += num(S.items[id].b); });
      const sm = $("#csum"); if (sm) sm.textContent = tot ? `Split so far: ${fmt(tot)}${cur ? " " + cur : ""}` + (n && tot > n ? " (more than your total, please check it)" : "") : "";
    }
    $("#csplit").addEventListener("input", (e) => { const i = e.target.closest("[data-sp]"); if (!i || !S.items[i.dataset.sp]) return; S.items[i.dataset.sp].b = i.value; save(); paintBudget(); });
    $("#cbud").addEventListener("input", (e) => {
      const raw = e.target.value.replace(/[^\d.]/g, ""); S.bud = raw; S.unsure = false;
      const n = num(raw); e.target.value = n ? fmt(n) + (raw.endsWith(".") ? "." : "") : raw;
      paintBudget(); save();
    });
    $("#cunsure").addEventListener("click", () => { S.unsure = !S.unsure; if (S.unsure) { S.bud = ""; $("#cbud").value = ""; } paintBudget(); save(); });
    $("#cbud").value = num(S.bud) ? fmt(num(S.bud)) : "";

    /* silent auto country & currency detection (localStorage -> IP cascade -> timezone -> empty) */
    const fetchJsonTimeout = (url, ms = 2500) => {
      const ctrl = typeof AbortController === "function" ? new AbortController() : null;
      const timer = ctrl ? setTimeout(() => ctrl.abort(), ms) : 0;
      return fetch(url, ctrl ? { signal: ctrl.signal } : undefined)
        .then((r) => (r.ok ? r.json() : null))
        .catch(() => null)
        .finally(() => { if (timer) clearTimeout(timer); });
    };
    const applyDetected = (iso, apiCur) => {
      const matched = findByIso(iso);
      const nextCountry = matched ? matched[1] : "";
      const nextCur = (apiCur && CURRENCIES[String(apiCur).toUpperCase()]) ? String(apiCur).toUpperCase() : (matched ? matched[4] : "");
      if (nextCountry || nextCur) saveGeo({ country: nextCountry, cur: nextCur, ts: Date.now() });
      if (!userPickedCountry && !S.country.trim() && nextCountry) {
        S.country = nextCountry;
        syncCountryBtn();
      }
      if (!userPickedCur && !S.cur && nextCur) {
        S.cur = nextCur;
      }
      syncCurBtn(); paintBudget(); save();
    };
    const runGeoDetect = async () => {
      if (userPickedCountry && userPickedCur) return;
      const cached = readGeo();
      if (cached && cached.ts && Date.now() - cached.ts < GEO_TTL && (cached.country || cached.cur)) {
        if (!userPickedCountry && !S.country.trim() && cached.country) {
          S.country = cached.country;
          syncCountryBtn();
        }
        if (!userPickedCur && !S.cur && cached.cur) S.cur = cached.cur;
        syncCurBtn(); paintBudget(); save();
        return;
      }
      let iso = "", apiCur = "";
      const r1 = await fetchJsonTimeout("https://ipwho.is/", 2500);
      if (r1 && r1.success !== false && r1.country_code) {
        iso = r1.country_code;
        apiCur = r1.currency && r1.currency.code ? r1.currency.code : "";
      }
      if (!iso) {
        const r2 = await fetchJsonTimeout("https://get.geojs.io/v1/ip/geo.json", 2500);
        if (r2 && r2.country_code) iso = r2.country_code;
      }
      if (!iso) {
        const r3 = await fetchJsonTimeout("https://api.country.is/", 2500);
        if (r3 && r3.country) iso = r3.country;
      }
      if (!iso) iso = tzToIso();
      if (iso || apiCur) applyDetected(iso, apiCur);
    };

    /* reuse existing reply modal style for reply + step-aware country/currency warnings */
    let replyPop = null, replyPopAfter = null, locPop = null, locPopFocus = null;
    const hideReplyPop = () => {
      if (replyPop) replyPop.classList.remove("on");
      if (locPop) locPop.classList.remove("on");
    };
    const openLocPop = (title, msg, focusEl) => {
      if (!locPop) {
        locPop = document.createElement("div");
        locPop.className = "wz-pop-bg";
        locPop.setAttribute("role", "dialog");
        locPop.setAttribute("aria-modal", "true");
        locPop.innerHTML = `<div class="wz-pop"><button type="button" class="wz-pop-x" aria-label="Close">×</button><h4></h4><p></p><div class="wz-pop-btns"><button type="button" data-loc-go>Select now</button></div></div>`;
        document.body.appendChild(locPop);
        const closeAndFocus = () => {
          locPop.classList.remove("on");
          const el = locPopFocus; locPopFocus = null;
          if (el) {
            el.scrollIntoView({ behavior: "smooth", block: "center" });
            setTimeout(() => el.focus({ preventScroll: true }), 220);
          }
        };
        locPop.addEventListener("click", (e) => {
          if (e.target === locPop || e.target.closest(".wz-pop-x") || e.target.closest("[data-loc-go]")) closeAndFocus();
        });
      }
      locPop.setAttribute("aria-label", title);
      locPop.querySelector("h4").textContent = title;
      locPop.querySelector("p").textContent = msg;
      locPopFocus = focusEl || null;
      locPop.classList.add("on");
    };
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
      else if (m === "Please choose your country and currency to continue.") { openLocPop("Country & currency", m, ccoBtn || ccurBtn); }
      else if (m === "Please select your country to continue.") { openLocPop("Select your country", m, ccoBtn); }
      else if (m === "Please select your currency to continue.") { openLocPop("Select your currency", m, ccurBtn); }
      st.textContent = m; st.style.color = "#b3402a";
    };
    const clr = () => {
      if (isLocked()) return showLock();
      st.textContent = ""; st.style.color = "";
    };
    const checkLocOnStep = (i) => {
      const box = steps[i]; if (!box) return "";
      const hasCountry = !!box.querySelector("#cco");
      const hasCur = !!box.querySelector("#ccur");
      const missCountry = hasCountry && !S.country.trim();
      const missCur = hasCur && !S.cur;
      if (missCountry && missCur) return "Please choose your country and currency to continue.";
      if (missCountry) return "Please select your country to continue.";
      if (missCur) return "Please select your currency to continue.";
      return "";
    };
    function check(i) {
      if (i === 0) {
        if (S.name.trim().length < 2) return "Please write your name.";
        if (!/^\S+@\S+\.\S+$/.test(S.email.trim())) return "Please write a correct email.";
        const lm = checkLocOnStep(0); if (lm) return lm;
        if (!S.reply) return "Please choose the best way to reply.";
      }
      if (i === 1 && !Object.keys(S.items).length) return "Please choose at least one thing you need.";
      if (i === 2) {
        const lm = checkLocOnStep(2); if (lm) return lm;
        if (!num(S.bud) && !S.unsure) return "Please write your budget, or choose \"Not sure yet\".";
      }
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
      syncCountryBtn();
      syncCurBtn();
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
    const RATE_WIN = 24 * 60 * 60 * 1000;
    const LIMIT_MSG = "Submission limit reached to prevent spam and flooding. Please try again later.";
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
    const isLocked = () => getRecentSubs().length >= RATE_MAX;
    const showLock = () => {
      if (sendBtn) sendBtn.disabled = true;
      st.textContent = LIMIT_MSG;
      st.style.color = "#b3402a";
    };
    const syncLockUI = () => {
      if (isLocked()) showLock();
      else if (sendBtn) sendBtn.disabled = false;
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
      if (isLocked()) {
        showLock();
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
        if (sendBtn) { sendBtn.textContent = origLabel; }
        syncLockUI();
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

    paintItems(); paintChips(); paintBudget(); syncLockUI(); go(step, true, true); runGeoDetect();
  }
})();
