(async () => {
  const C = window.CONFIG || {};
  const DONE_COLORED = true;
  const TEST = false;
  const PER_TREE = 5;  
  const DAILY = 5;    
  const MAX_TREES_DAY = 3; 


  function dev() {
    try {
      let i = localStorage.getItem("hayaDev");
      if (!i) {
        i = crypto.randomUUID
          ? crypto.randomUUID()
          : Date.now() + "-" + Math.random();
        localStorage.setItem("hayaDev", i);
      }
      return i;
    } catch (e) {
      return "x";
    }
  }

  function ping(ev, extra = {}) {
  if (TEST || !C.COUNTER_URL) return;

  try {
    fetch(C.COUNTER_URL, {
      method: "POST",
      mode: "no-cors",
      headers: { "Content-Type": "text/plain" },
      body: JSON.stringify({
        id: dev(),
        ev,
        ...extra
      })
    });
  } catch (e) {}
}

  let LS, AZ, MSG;

  try {
    [LS, AZ, MSG] = await Promise.all(
      ["lessons", "adhkar", "messages"].map(n =>
        fetch("data/" + n + ".json").then(r => {
          if (!r.ok) throw new Error("تعذر تحميل " + n);
          return r.json();
        })
      )
    );
  } catch (e) {
    document.getElementById("app").textContent =
      "تعذّر تحميل الملفات. افتحي المشروع عبر Live Server أو عبر الرابط المنشور.";
    return;
  }

  const IMG = {
    wave: "images/haya-wave.webp",
    clap: "images/haya-clap.webp",
    plant: "images/haya-plant.webp",
    think: "images/haya-think.webp",
    thumb: "images/haya-thumb.webp",
    point: "images/haya-point.webp",
    love1: "images/haya-love1.webp",
    love2: "images/haya-love2.webp",
    love3: "images/haya-love3.webp"
  };

  let FA = { regions: [], grow: [], exp: [] };
  try {
    FA = await fetch("data/farming.json").then(r => r.json());
  } catch (e) {}

    let CH = [];
  try {
    CH = await fetch("data/challenges.json", { cache: "no-cache" }).then(r => r.json());
  } catch (e) {}

  const app = document.getElementById("app");

  
  function today() {
    return new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Riyadh",
      year: "numeric",
      month: "2-digit",
      day: "2-digit"
    }).format(new Date());
  }

  let S = {
    name: "",
    seen: [],
    gd: [],
    fruits: 0,
    trees: 0,
    gardens: 0,
    total: 0,
    day: today(),
    dailyCount: 0,
    usedQuestions: [],
    activeQuestion: null,
    answer: null,
    lastTreeDay: "",
    challengeNo: 0,
    last: ""
  };

  try {
    const old = JSON.parse(localStorage.getItem("hayaKhair") || "{}");
    Object.assign(S, old);
  } catch (e) {}

  if (!Array.isArray(S.gd)) S.gd = [];
  if (!Array.isArray(S.seen)) S.seen = [];
  if (!Array.isArray(S.usedQuestions)) S.usedQuestions = [];

 
  if (!Number.isFinite(S.trees)) S.trees = 0;
  if (!Number.isFinite(S.gardens)) S.gardens = 0;
  if (!Number.isFinite(S.total)) S.total = 0;
  if (!Number.isFinite(S.dailyCount)) S.dailyCount = 0;
  if (!Number.isFinite(S.fruits)) S.fruits = 0;
    if (!Number.isFinite(S.challengeNo)) S.challengeNo = 0;
 
if (S.treeRuleVersion !== 2) {
   
  while (S.fruits >= PER_TREE) {
    S.fruits -= PER_TREE;
    S.trees++;
    if (S.trees >= 12) {
      S.trees = 0;
      S.gardens++;
    }
  }
  const completedTrees = Math.floor(S.total / 5);

  S.gardens = Math.floor(completedTrees / 12);
  S.trees = completedTrees % 12;
  S.fruits = S.total % 5;

  S.treeRuleVersion = 2;
}

  if (!S.day) {
    S.day = today();
    S.dailyCount = 0;
    
    S.usedQuestions = [];
    S.activeQuestion = null;
    S.answer = null;
  }

  
  if (S.trees >= 12) {
    S.gardens += Math.floor(S.trees / 12);
    S.trees = S.trees % 12;
  }

  
  function refreshDay() {
    const d = today();
    if (S.day !== d) {
      S.day = d;
      S.dailyCount = 0;
      S.fruits = 0;
      S.activeQuestion = null;
      S.answer = null;
      S.last = "";
      S.treeFull = false;
      S.extraToday = 0;
      S.declinedDay = "";
      save();
     
    }
  }

  function save() {
    try {
      localStorage.setItem("hayaKhair", JSON.stringify(S));
    } catch (e) {}
  }

  refreshDay();

  let view = "main";
  let ans = S.answer;
  let lastMsg = -1;
  let farmTab = "map";
  let lastWhy = "";
  let just = false;
  let extraAskedDay = "";
  let azC = Object.keys(AZ)[0];
  let azI = 0;
  let azN = 0;

 
  function getQuestionIndex() {
    refreshDay();

    if (S.activeQuestion !== null && LS[S.activeQuestion]) {
      return S.activeQuestion;
    }

    if (S.usedQuestions.length >= LS.length) {
      S.usedQuestions = [];
    }

    const available = [];
    for (let i = 0; i < LS.length; i++) {
      if (!S.usedQuestions.includes(i)) available.push(i);
    }

    if (!available.length) {
      S.usedQuestions = [];
      for (let i = 0; i < LS.length; i++) available.push(i);
    }

    const index = available[0];
    S.activeQuestion = index;
    save();
    return index;
  }

  function chooseAnswer(index) {
    refreshDay();

    if (S.dailyCount >= DAILY || S.answer !== null) return;

    const qIndex = getQuestionIndex();
    const q = LS[qIndex];

    
    S.answer = index;
    ans = index;

    if (!S.usedQuestions.includes(qIndex)) {
      S.usedQuestions.push(qIndex);
    }

    S.dailyCount++;
    S.total++;
    S.fruits++;

    ping("quiz");

    
     if (S.fruits >= PER_TREE) {
      completeTree();
    }

    save();
    render();
  }

  function completeTree() {
  S.treeFull = true;
  S.trees++;
  S.lastTreeDay = today();
  just = true;

  
  ping("deed");

  
  if (S.trees >= 12) {
    S.trees = 0;
    S.gardens++;
    S.gardenCompletedDay = today();
  }
}

    function continueAfterAnswer() {
    const qIndex = S.activeQuestion;
    if (qIndex !== null && LS[qIndex]) {
      lastWhy = LS[qIndex].why || "";
    }

    
    if (S.dailyCount >= DAILY) S.challengeNo++;

    S.answer = null;
    ans = null;
    S.activeQuestion = null;
    save();

    if (S.dailyCount >= DAILY) {
      go("done");
    } else {
      go("main");
    }
  }
    function canExtra() {
    return S.treeFull && S.dailyCount >= DAILY &&
      S.declinedDay !== today() &&
      (1 + (S.extraToday || 0)) < MAX_TREES_DAY;
  }

  function startExtra() {
    S.extraToday = (S.extraToday || 0) + 1;
    S.fruits = 0;
    S.treeFull = false;
    S.dailyCount = 0;
    S.activeQuestion = null;
    S.answer = null;
    ans = null;
    save();
    go("main");
  }

  function askExtra() {
    if (document.querySelector(".mbg.xtra")) return;
    const bg = el("div", "mbg xtra");
    const m = el("div", "modal");
    m.setAttribute("role", "dialog");
    m.setAttribute("aria-modal", "true");
    const close = () => { bg.remove(); document.body.style.overflow = ""; };
    const hd = el("div", "hd");
    hd.append(el("h2", 0, "اكتملت شجرتك! 🌳"), img("thumb", 0, "هيا"));
    const bd = el("div", "bd");
    bd.append(
      el("p", 0, "برافو يا " + S.name + "! هل تريد زراعة شجرة أخرى اليوم مع 5 أسئلة جديدة؟"),
      btn("نعم، شجرة أخرى 🌱", () => { close(); startExtra(); }, "g"),
      btn("لا، لنكمل غدًا", () => { S.declinedDay = today(); save(); close(); render(); })
    );
    m.append(hd, bd);
    bg.append(m);
    bg.onclick = e => { if (e.target === bg) close(); };
    document.body.append(bg);
    document.body.style.overflow = "hidden";
  }

  function el(t, c, x) {
    const e = document.createElement(t);
    if (c) e.className = c;
    if (x != null) e.textContent = x;
    return e;
  }

  function btn(t, f, c) {
    const b = el("button", "btn" + (c ? " " + c : ""), t);
    b.onclick = f;
    return b;
  }

  function img(k, c, alt) {
    const i = el("img", c);
    i.src = IMG[k];
    i.alt = alt;
    return i;
  }
function go(v) {
  const leavingMessages = view === "msg" && v !== "msg";

  view = v;
  render();

  if (leavingMessages) {
    showFeedback();
  }
}
    function showFeedback() {
    try {
      if (
        localStorage.getItem("hayaFeedbackSent") ||
        localStorage.getItem("hayaFeedbackSkipped")
      ) return;
    } catch (e) {}

    if (document.querySelector(".fbk")) return;

    let rating = 0;
    let helpfulness = "";

    const box = el("div", "fbk");
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-label", "تقييم التجربة");

    const close = () => box.remove();
    const skip = () => {
      try { localStorage.setItem("hayaFeedbackSkipped", "1"); } catch (e) {}
      close();
    };

    const er = el("div", "er");

    const x = el("button", "x", "✕");
    x.type = "button";
    x.setAttribute("aria-label", "إغلاق");
    x.onclick = skip;

    const fh = el("div", "fh");
    fh.append(img("love2", 0, "هيا"), el("p", 0, "ما رأيكِ في تجربتك مع هيا؟"));

    const sts = el("div", "sts");
    const sb = [];
    const paint = () => sb.forEach((b, i) => b.classList.toggle("on", i < rating));

    for (let n = 1; n <= 5; n++) {
      const b = el("button", 0, "★");
      b.type = "button";
      b.setAttribute("aria-label", n + " من 5");
      b.onclick = () => {
        rating = n;
        er.textContent = "";
        paint();
      };
      sb.push(b);
      sts.append(b);
    }

    const ch = el("div", "ch");
    [
      ["نعم، استفدت", "yes"],
      ["إلى حد ما", "somewhat"],
      ["أرغب بالمزيد", "more"]
    ].forEach(([label, value]) => {
      const b = el("button", 0, label);
      b.type = "button";
      b.onclick = () => {
        helpfulness = value;
        er.textContent = "";
        [...ch.children].forEach(c => c.classList.toggle("on", c === b));
      };
      ch.append(b);
    });

    const sendBtn = el("button", "send", "إرسال");
    sendBtn.type = "button";
    sendBtn.onclick = () => {
      if (!rating) {
        er.textContent = "اختاري عدد النجوم أولًا";
        return;
      }
      if (!helpfulness) {
        er.textContent = "اختاري إجابتك عن السؤال";
        return;
      }

      ping("feedback", { rating, helpfulness });
      try { localStorage.setItem("hayaFeedbackSent", "1"); } catch (e) {}

      box.textContent = "";
      box.append(el("p", "fth", "شكرًا لكِ يا " + S.name + "! 🌷"));
      setTimeout(close, 1700);
    };

    const no = el("button", "no", "ليس الآن");
    no.type = "button";
    no.onclick = skip;

    box.append(
      x, fh, sts,
      el("small", 0, "هل استفدتِ من التجربة؟"),
      ch, er, sendBtn, no
    );
    document.body.append(box);
  }

 

  const DEFS =
    '<linearGradient id="hkW" x1="0" x2="1"><stop offset="0" stop-color="#6E432C"/><stop offset=".45" stop-color="#A8704A"/><stop offset="1" stop-color="#7C4C32"/></linearGradient>' +
    '<radialGradient id="hkF" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#FFC4D4"/><stop offset=".45" stop-color="#EE6F93"/><stop offset="1" stop-color="#B83A63"/></radialGradient>' +
    '<path id="hkL" d="M0 0C8-13 24-13 34 0C24 13 8 13 0 0Z"/>';

  const SLOTS = [
    [350, 95], [225, 185], [475, 180], [160, 300], [545, 290],
    [285, 270], [430, 285], [285, 130], [440, 125], [350, 205]
  ];

  const BASE = (() => {
    let seed = 7;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const B = [
      [350, 150, 135], [215, 215, 115], [485, 215, 115],
      [150, 300, 85], [550, 300, 85], [290, 285, 120], [420, 285, 120]
    ];
    const SUM = B.reduce((a, b) => a + b[2] * b[2], 0);

    const canopy = (col, dy, k) =>
      '<g fill="' + col + '">' +
      B.map(([x, y, r]) =>
        '<circle cx="' + x + '" cy="' + (y + dy) + '" r="' + r * k + '"/>'
      ).join("") +
      "</g>";

    const leaves = (n, cols, up) => {
      let o = "";
      for (let i = 0; i < n; i++) {
        let t = rnd() * SUM;
        const b = B.find(v => (t -= v[2] * v[2]) <= 0) || B[0];
        const a = rnd() * 6.283;
        const d = Math.sqrt(rnd()) * b[2] * 1.02;
        o += '<use href="#hkL" fill="' + cols[Math.floor(rnd() * cols.length)] +
          '" transform="translate(' +
          Math.round(b[0] + d * Math.cos(a)) + " " +
          Math.round(b[1] + d * Math.sin(a) - up) +
          ") rotate(" + Math.round(rnd() * 359) +
          ") scale(" + (0.7 + rnd() * 0.45).toFixed(2) + ')"/>';
      }
      return o;
    };

    return canopy("#6F9A45", 14, 1) +
      canopy("#8DBA5A", 0, .96) +
      leaves(230, ["#7BA84B", "#9CC768", "#86B454"], 0) +
      '<path fill="url(#hkW)" d="M285 540C318 520 325 470 322 420C320 385 290 350 235 315L248 303C295 325 322 345 335 370C338 320 325 270 295 225L312 218C345 260 357 300 358 340C368 290 395 258 440 232L450 246C405 280 380 320 378 372C395 345 425 325 475 312L480 327C420 355 385 390 380 430C376 480 385 522 418 540C390 533 372 534 358 542C338 532 312 533 285 540Z"/>' +
      leaves(170, ["#A9D273", "#B8DB80", "#CDE89C", "#94C25F"], 8);
  })();

  const fruit = ([x, y]) =>
    '<g transform="translate(' + x + " " + y + ')"><path d="M0-30Q-4-44 4-52" fill="none" stroke="#6E432C" stroke-width="4"/><circle r="31" fill="url(#hkF)"/><path d="M-11 27L-13 42L-5 35L0 44L5 35L13 42L11 27Z" fill="#B83A63"/><ellipse cx="-11" cy="-12" rx="8" ry="5" fill="#fff" opacity=".7"/></g>';

  const bud = ([x, y]) =>
    '<g transform="translate(' + x + " " + y + ')" fill="#FFE4EF">' +
    [0, 72, 144, 216, 288].map(a =>
      '<ellipse cy="-9" rx="7" ry="10" transform="rotate(' + a + ')"/>'
    ).join("") +
    '<circle r="5" fill="#F2C14E"/></g>';

  const FS = PER_TREE >= 10 ? SLOTS : [SLOTS[0], SLOTS[1], SLOTS[2], SLOTS[5], SLOTS[6]];

  const fruits = n =>
    FS.map((p, i) => i < n ? fruit(p) : bud(p)).join("");

  const flower = (x, y, c) =>
    '<g transform="translate(' + x + " " + y + ')" fill="' + c + '">' +
    '<circle cx="-6" r="6"/><circle cx="6" r="6"/><circle cy="-6" r="6"/><circle cy="6" r="6"/><circle r="4" fill="#F7F6D3"/></g>';

  function art(vb, html, label) {
    const d = el("div");
    d.innerHTML =
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + vb +
      '" class="art" width="100%" style="display:block" role="img" aria-label="' +
      label + '">' + html + "</svg>";
    return d.firstChild;
  }

  function tree() {
    return art(
      "0 0 700 580",
      "<defs>" + DEFS + "</defs>" +
      '<ellipse cx="350" cy="540" rx="300" ry="30" fill="#B8DB80"/>' +
      '<ellipse cx="350" cy="536" rx="140" ry="14" fill="#86AE55"/>' +
      BASE + fruits(S.fruits) +
      flower(105, 535, "#F39EB6") +
      flower(255, 550, "#F39EB6") +
      flower(450, 552, "#F39EB6") +
      flower(600, 534, "#F39EB6"),
      "شجرة الخير: " + S.fruits + " من " + PER_TREE + " ثمار"
    );
  }



    function garden(complete) {
    const cur = complete ? 12 : S.trees;
    const N = 12;
    const H = 94 + (N / 3) * 84;
    const X = [290, 175, 60];
    const P = [];

    for (let i = 0; i < N; i++) {
      const r = Math.floor(i / 3);
      const c = i % 3;
      P.push([r % 2 ? X[2 - c] : X[c], H - 52 - r * 84]);
    }

    let d = "M" + P[0][0] + " " + P[0][1];
    for (let i = 1; i < N; i++) {
      const [a, b] = P[i - 1];
      const [x, y] = P[i];
      if (b === y) d += "H" + x;
      else {
        const e = a + (a > 175 ? 48 : -48);
        d += "C" + e + " " + b + " " + e + " " + y + " " + x + " " + y;
      }
    }

    let o =
      "<defs>" + DEFS +
      '<g id="hkT">' + BASE + '</g>' +
      '<filter id="hkD"><feColorMatrix type="saturate" values=".4"/></filter></defs>' +
      '<rect width="350" height="' + H + '" rx="26" fill="#CBEAF7"/>' +
      '<circle class="gsn" cx="48" cy="40" r="22" fill="#FFD84D"/>' +
      '<g class="gcd"><g transform="translate(0 34)" fill="#fff" opacity=".9"><ellipse rx="34" ry="9"/><circle cx="-10" cy="-8" r="11"/><circle cx="10" cy="-12" r="13"/></g></g>' +
      '<path d="M0 90Q90 45 190 85T350 70V' + (H - 26) +
      'Q350 ' + H + ' 324 ' + H + 'H26Q0 ' + H + ' 0 ' + (H - 26) +
      'Z" fill="#B8DB80"/>' +
      '<path d="' + d + '" fill="none" stroke="#E9D3A1" stroke-width="20" stroke-linecap="round"/>' +
      '<path d="' + d + '" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="2 10" stroke-linecap="round"/>';

    let nums = "";

    for (let i = N - 1; i >= 0; i--) {
      const [x, y] = P[i];
      const on = i === cur;
      const done = i < cur && DONE_COLORED;
      const k = on ? .125 : .11;

      o += '<g transform="translate(' + x + " " + y + ')">' +
        (on
          ? '<ellipse class="ghl" cy="-32" rx="44" ry="40" fill="#FFF6B8" opacity=".7" stroke="#F39EB6" stroke-width="4"/>'
          : "") +
        '<ellipse cy="6" rx="38" ry="15" fill="#7C9F4C"/>' +
        '<ellipse rx="38" ry="15" fill="#D9D2C3"/>' +
        '<ellipse rx="31" ry="11" fill="#8A5A3B"/>' +
        '<g class="gtr" style="animation-delay:-' + (i * .7).toFixed(1) + 's">' +
        '<g' + (on || done ? "" : ' filter="url(#hkD)" opacity=".7"') + '>' +
        '<g transform="scale(' + k + ') translate(-350 -540)">' +
        '<use href="#hkT"/>' +
                (on ? fruits(S.treeFull ? 0 : S.fruits) : done ? FS.map(fruit).join("") : "") +
        "</g></g></g></g>";

      nums += '<g transform="translate(' + x + " " + (y + 17) + ')">' +
        '<circle r="10" fill="' + (on ? "#F39EB6" : "#fff") +
        '" stroke="#4A2540" stroke-width="1.5"/>' +
        '<text y="4" text-anchor="middle" font-size="12" font-weight="bold" fill="#4A2540">' +
        (i + 1) + "</text></g>";
    }

       return art(
      "0 0 350 " + H,
      o + nums,
      complete ? "بستان مكتمل من 12 شجرة" : "بستاني: الشجرة الحالية رقم " + (cur + 1)
    );
  }


  const font = el("link");
  font.rel = "stylesheet";
  font.href = "https://fonts.googleapis.com/css2?family=Baloo+Bhaijaan+2:wght@500;700;800&display=swap";
  document.head.append(font);

  const LOGO =
    '<svg viewBox="0 0 48 48" width="46" height="46" aria-hidden="true"><circle cx="24" cy="24" r="23" fill="#B8DB80"/><path d="M24 39V22" stroke="#4A2540" stroke-width="3" stroke-linecap="round"/><path d="M23 25C11 26 9 17 10 12C20 11 24 17 23 25Z" fill="#3F8A3A"/><path d="M25 21C25 12 31 8 39 9C39 18 33 22 25 21Z" fill="#F39EB6"/></svg>';

  function header() {
    document.getElementById("top")?.remove();
    const h = el("header");
    h.id = "top";

    const logo = el("div", "logo");
    const mark = el("span");
    const name = el("div");
    mark.innerHTML = LOGO;

    const t = el("div", "name", "بيئتي ");
    t.append(el("em", 0, "أمانة"));
    name.append(t, el("small", 0, "نتعلّم ونطبّق ونُثمر"));
    logo.append(mark, name);
    h.append(logo);

    if (S.name && view !== "done") {
      const n = el("nav", "tabs");
      [["main", "شجرتي"], ["tips", "بيئتي"], ["farm", "مزرعتي"], ["msg", "ركن هيا"]]
        .forEach(([k, v]) => {
          const b = el("button", view === k ? "on" : "", v);
          b.onclick = () => go(k);
          n.append(b);
        });
      h.append(n);
    }

    document.body.prepend(h);
  }

  function render() {
    refreshDay();
    app.textContent = "";
    document.body.dataset.s = S.name ? view : "main";
    app.dataset.v = S.name ? view : "welcome";
    header();
    decor(S.name && (view === "done" || view === "az") ? view : "");

    if (!S.name) {
      welcome();
      return;
    }

    const screens = { main, done, orch, msg, farm, tips };
    (screens[view] || main)();
  }

  function full(k, alt) {
    const a = el("div", "arch");
    const i = img(k, 0, alt);
    a.style.cssText =
      "height:auto;width:auto;max-width:100%;padding:40px 24px 0;overflow:hidden;align-self:center;justify-self:center";
    i.style.cssText =
      "height:var(--haya-done,56vh);width:auto;max-width:100%;max-height:none;object-fit:contain;display:block";
    a.append(i);
    return a;
  }

  

  const svgBox = (body, size, css) => {
    const e = el("span");
    e.setAttribute("aria-hidden", "true");
    e.style.cssText =
      "position:absolute;pointer-events:none;width:" + size + "px;height:" + size + "px;" + css;
    e.innerHTML =
      '<svg viewBox="-50 -50 100 100" width="100%" height="100%">' + body + "</svg>";
    return e;
  };

  const bloom = c =>
    [0, 72, 144, 216, 288].map(a =>
      '<ellipse cy="-24" rx="18" ry="24" fill="' + c + '" transform="rotate(' + a + ')"/>'
    ).join("") + '<circle r="13" fill="#F2C14E"/>';

  const leaf = c =>
    '<path d="M-44 20C-24-36 24-40 44-30C34 14-4 40-44 20Z" fill="' + c + '"/>' +
    '<path d="M-40 18Q0 0 38-26" stroke="#fff" stroke-width="3" fill="none"/>';

  const fly = c =>
    '<g fill="' + c + '"><ellipse cx="-20" cy="-12" rx="20" ry="24"/><ellipse cx="20" cy="-12" rx="20" ry="24"/><ellipse cx="-14" cy="20" rx="14" ry="16"/><ellipse cx="14" cy="20" rx="14" ry="16"/></g><rect x="-4" y="-28" width="8" height="58" rx="4" fill="#4A2540"/>';

  const star = c =>
    '<g fill="' + c + '"><rect x="-28" y="-28" width="56" height="56" rx="6"/><rect x="-28" y="-28" width="56" height="56" rx="6" transform="rotate(45)"/></g><circle r="17" fill="#fff"/><circle r="8" fill="' + c + '"/>';

  function decor(kind) {
    document.getElementById("decor")?.remove();
    if (!kind) return;

    const d = el("div");
    d.id = "decor";
    d.style.cssText =
      "position:fixed;inset:0;z-index:-1;overflow:hidden;pointer-events:none;opacity:.5";

    const P = "#F39EB6", G = "#8FBF55", W = "#fff", Y = "#F2C14E";

    const list = {
      done: [
        [4, 22, 80, bloom(P)], [90, 24, 60, fly(Y)],
        [93, 74, 90, bloom(W)], [3, 82, 70, leaf(G)],
        [94, 48, 48, bloom(P)], [48, 16, 42, bloom(P)],
        [47, 88, 54, leaf(G)]
      ],
      az: [
        [4, 22, 80, star(G)], [92, 30, 60, star(P)],
        [5, 78, 60, star(P)], [91, 80, 80, star(G)],
        [3, 50, 46, bloom(W)], [93, 54, 50, bloom(P)],
        [20, 14, 34, star(Y)], [76, 14, 34, star(Y)],
        [22, 90, 44, leaf(G)]
      ],
      msg: [
        [4, 24, 80, bloom(P)], [91, 22, 56, fly(P)],
        [5, 78, 64, leaf(G)], [91, 76, 80, bloom(W)],
        [8, 50, 46, bloom(W)], [93, 49, 50, bloom(P)],
        [22, 14, 42, fly(Y)], [76, 14, 38, bloom(P)],
        [24, 89, 54, bloom(P)]
      ]
    }[kind];

    list.forEach(([x, y, z, b]) =>
      d.append(svgBox(b, z, "left:" + x + "%;top:" + y + "%"))
    );
    document.body.append(d);
  }
   
      function welcome() {
    app.append(full("wave", "هيا تلوّح بيدها"));

    const c = el("div", "card");
    c.append(el("p", "title", "أهلًا! أنا هيا. بماذا أناديك؟"));

    const i = el("input");
    i.maxLength = 20;
    i.placeholder = "اكتبي اسمك ";

    const er = el("div", "err");
    i.oninput = () => er.textContent = "";

    c.append(
      i,
      er,
      btn("هيّا نبدأ", () => {
        const v = i.value.trim();
        if (!v) {
          er.textContent = "اكتبي اسمك أولًا";
          return;
        }
        S.name = v;
        save();
        render();
      })
    );

    app.append(c);

   
    const stats = el("div", "hstats");

       const IC = (body) =>
      '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#4A2540" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + body + "</svg>";

    const statItems = [
      [IC('<circle cx="9" cy="8" r="3.2" fill="#B8DB80"/><path d="M3 19c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5z" fill="#B8DB80"/><circle cx="17" cy="9" r="2.6" fill="#F39EB6"/><path d="M16 14c3 0 5 1.8 5 4.6h-4.5" fill="#F39EB6"/>'), "الزيارات", "visits"],
      [IC('<circle cx="12" cy="12" r="9" fill="#F39EB6"/><path d="M9.5 9.6a2.6 2.6 0 1 1 3.7 2.3c-.8.4-1.2.9-1.2 1.8" stroke="#fff"/><circle cx="12" cy="16.8" r=".7" fill="#fff" stroke="#fff"/>'), "الأسئلة المحلولة", "quizzes"],
      [IC('<path d="M12 21v-6.5"/><circle cx="12" cy="9" r="6" fill="#8FC15A"/><circle cx="10" cy="8" r="1.1" fill="#F39EB6" stroke="none"/><circle cx="14" cy="10.5" r="1.1" fill="#F39EB6" stroke="none"/>'), "الأشجار المنجزة", "deeds"],
      [IC('<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z" fill="#F2B33D"/>'), "تقييم التجربة", "ratingAverage"]
    ];

    const statValues = {};

    statItems.forEach(([icon, label, key]) => {
      const box = el("div", "hs");
      const value = el("b", "", "—");
      const ic = el("span", "hi");
      ic.innerHTML = icon;
      box.append(ic, value, el("small", "", label));
      stats.append(box);
      statValues[key] = value;
    });

    app.append(stats);

    
    if (C.COUNTER_URL) {
      window.hayaStatsCallback = data => {
        statValues.visits.textContent = Number(data.visits || 0).toLocaleString("ar-SA");
        statValues.quizzes.textContent = Number(data.quizzes || 0).toLocaleString("ar-SA");
        statValues.deeds.textContent = Number(data.deeds || 0).toLocaleString("ar-SA");

        const avg = Number(data.ratingAverage || 0);
        statValues.ratingAverage.textContent =
          avg > 0 ? avg.toFixed(1) + " ★" : "لا يوجد";
      };

      const script = document.createElement("script");
      script.src =
        C.COUNTER_URL +
        (C.COUNTER_URL.includes("?") ? "&" : "?") +
        "callback=hayaStatsCallback";

      script.onerror = () => {
        Object.values(statValues).forEach(v => {
          v.textContent = "—";
        });
      };

      document.body.append(script);
    }
  }

  function main() {
    refreshDay();

        const finished = S.dailyCount >= DAILY && S.answer === null;
    const qIndex = finished ? null : getQuestionIndex();
    const x = qIndex === null ? null : LS[qIndex];

    const row = el("div", "hero");
    row.style.cssText =
      "display:flex;align-items:center;justify-content:center;gap:10px;width:100%";

    const pose = finished
      ? "clap"
      : S.answer === null
        ? "think"
        : S.answer === x.a
          ? "thumb"
          : "point";

    const say = finished
      ? "عمل رائع، " + S.name + "! اكتمل تحدّي اليوم 🌟"
      : S.answer === null
        ? "لنفكر معا يا " + S.name + "… ما الجواب؟"
        : S.answer === x.a
          ? "رائع، " + S.name + "! إجابة صحيحة 🌟"
          : "معلومة جديدة، " + S.name + "! ";

    const h = img(pose, 0, "هيا");
    h.style.setProperty("width", "var(--haya-main,170px)", "important");
    h.style.setProperty("max-width", "48%", "important");
    h.style.height = "auto";
    h.style.flex = "none";
    h.style.margin = "0";

    const p = el("div", "pill", say);
    p.style.cssText = "flex:1;margin:0";
    row.append(h, p);
    row.style.cssText += ";position:relative;z-index:0;margin-bottom:calc(-1 * var(--haya-behind,0px))";

    const A = el("div", "side");
    const B = el("div", "stage");
    app.append(A, B);
    A.append(row);

    const dt = el("div", "dots");
    for (let i = 0; i < PER_TREE; i++) {
      dt.append(el("i", i < S.fruits ? "on" : ""));
    }

    B.append(
      tree(),
           el("div", "cap", S.treeFull
        ? "اكتملت شجرتك! 🌳"
        : S.fruits + " من " + PER_TREE + " ثمار، باقي " + (PER_TREE - S.fruits) + " لشجرة جديدة"),
    );

    const c = el("div", "card");
    c.style.order = 1;
    c.style.position = "relative";
    c.style.zIndex = 1;

        if (finished) {
      c.append(
        el("p", "title", "اكتملت شجرة اليوم 🌳"),
        el("p", 0, "موعدنا غدًا بإذن الله، مع أسئلة جديدة."),
        btn("جولة في بستانك 🌳", () => go("orch"), "g"),
        ...(canExtra() ? [btn("زراعة شجرة أخرى 🌱", startExtra)] : [])
      );
    } else if (S.answer === null) {
      c.append(
        el("small", 0, "سؤال اليوم 🌍"),
        el("p", "title", x.q)
      );

      x.o.forEach((o, k) => {
        c.append(btn(o, () => chooseAnswer(k), "g"));
      });
    } else {
      c.append(
        el("p", "title", S.answer === x.a ? "ممتاز! إجابة صحيحة 🌟" : "معلومة جديدة لك 💡"),
        el("p", 0, "الجواب: " + x.o[x.a] + ". " + x.why)
      );

      if (S.dailyCount >= DAILY && CH.length) {
        const ch = el("div", "chbox");
        ch.append(
          el("small", 0, "تحدّي اليوم 💚"),
          el("p", "chal", CH[S.challengeNo % CH.length])
        );
        c.append(ch);
      }

      c.append(btn(
        S.dailyCount >= DAILY ? "إنهاء تحدّي اليوم" : "متابعة",
        continueAfterAnswer
      ));
    }

    A.append(c);
    if (finished && canExtra() && extraAskedDay !== today()) {
      extraAskedDay = today();
      setTimeout(askExtra, 400);
    }
  }

    function done() {
    const orchardComplete = S.gardenCompletedDay === today();

    const col = el("div");
    col.style.cssText =
      "display:flex;flex-direction:column;justify-content:center;gap:18px;grid-column:1;grid-row:1;width:100%;text-align:center";

    col.append(
      el("p", "title", orchardComplete ? "بستان مكتمل! 🎉" : "برافو، " + S.name + "!"),
      el(
        "p",
        "cap",
        orchardComplete
          ? "اكتملت 12 شجرة! بدأ بستان جديد، والزراعة مستمرة غدًا."
          : "اكتملت شجرتك اليوم! نلتقي غدًا مع تحدٍّ جديد."
      )
    );

    const box = el("div", "arch");
    box.style.cssText =
      "position:relative;grid-column:2;grid-row:1;background:none;border:0;box-shadow:none;border-radius:0;height:auto;width:auto;overflow:visible;padding:0;align-self:center;justify-self:center;margin:0 auto";

    const ar = full("clap", "هيا تصفّق فرحًا");
    ar.style.cssText =
      "box-sizing:border-box;width:min(560px,90vw);height:min(calc(100vh - 150px),820px);display:flex;justify-content:center;align-items:flex-end;overflow:hidden;padding:0;margin:0;background:#F7F6D3;border-radius:280px 280px 32px 32px";
    ar.firstChild.style.height = "calc(var(--haya-done,56vh) * 1.2)";
    box.append(ar);

    [
      [2, 40, 56, bloom("#F39EB6")],
      [86, 68, 52, leaf("#8FBF55")]
    ].forEach(([x, y, z, b]) =>
      box.append(svgBox(b, z, "left:" + x + "%;top:" + y + "%"))
    );

    const dt = el("div", "dots");
    for (let i = 0; i < PER_TREE; i++) dt.append(el("i", "on"));
    col.append(dt);

    if (lastWhy) {
      const c = el("div", "card");
      c.append(
        el("small", 0, "للتذكير دائمًا 🌿"),
        el("p", 0, lastWhy)
      );
      col.append(c);
    }

   col.append(btn(orchardComplete ? "جولة في البستان المكتمل 🎉" : "جولة في بستانك", () => go("orch"), "g"));
    app.append(box, col);
  }

    function orch() {
    const complete = S.gardenCompletedDay === today() && S.trees === 0;
    const h = img("plant", "gardener", "هيا تزرع نبتة");
    const c = el("div", "card");
    const st = el("div", "st");

    [
      [S.total, "معلومات مكتسبة"],
      [complete ? 12 : S.trees, "أشجار في البستان"],
      [S.gardens, "بساتين مكتملة"]
    ].forEach(([n, l]) => {
      const d = el("div");
      d.append(el("b", 0, String(n)), document.createTextNode(l));
      st.append(d);
    });

    c.append(st);

    const wrap = el("div", "ogrid");
    const R = el("div", "ocol");
    const L = el("div", "ocol");

        const title = el("h1", "gtitle", complete ? "بستان مكتمل!" : "بستاني");

    if (complete) {
      title.style.cssText = "display:flex;align-items:center;justify-content:center;gap:12px";
      title.insertAdjacentHTML("beforeend",
        '<svg viewBox="0 0 64 64" width="1.2em" height="1.2em" aria-hidden="true">' +
        '<path d="M20 40L14 62L23 57L29 63L33 44Z" fill="#F39EB6"/>' +
        '<path d="M44 40L50 62L41 57L35 63L31 44Z" fill="#D9588A"/>' +
        '<circle cx="32" cy="27" r="25" fill="#F2C14E" stroke="#4A2540" stroke-width="3"/>' +
        '<circle cx="32" cy="27" r="18" fill="#FFF6D5"/>' +
        '<rect x="29.5" y="28" width="5" height="13" rx="2" fill="#8A5A3B"/>' +
        '<circle cx="32" cy="21" r="10" fill="#8FC15A"/>' +
        '<circle cx="25" cy="27" r="7" fill="#8FC15A"/>' +
        '<circle cx="39" cy="27" r="7" fill="#8FC15A"/>' +
        '<g fill="#D9588A"><circle cx="28" cy="21" r="2.5"/><circle cx="37" cy="23" r="2.5"/><circle cx="31" cy="28" r="2.5"/></g>' +
        '</svg>'
      );
    }

    R.append(title, garden(complete));

    L.append(
      h,
      el("div", "cap", complete
        ? "12 شجرة مكتملة! بستان جديد يبدأ مع الشجرة القادمة 🌱"
        : "الشجرة الحالية: رقم " + (S.trees + 1) + "، ثمارها " + (S.treeFull ? 0 : S.fruits) + " من " + PER_TREE),
      c,
      btn("العودة لشجرتي", () => go("main"), "g")
    );

    wrap.append(R, L);
    app.append(wrap);
  }
 

  

  const FCSS = `
#top .tabs button{white-space:nowrap}
@media(max-width:560px){#top .tabs{gap:4px;padding:8px}#top .tabs button{font-size:14px;padding:0 2px;height:50px}}
#app .card,#app .box,#app .pill{box-shadow:0 6px 0 #4A2540,0 18px 30px rgba(74,37,64,.16)}
#bgfx{--sx:120px;--sy:108px;position:fixed;inset:0;z-index:-1;overflow:hidden;pointer-events:none}
#bgfx .ray{position:absolute;top:calc(var(--sy) - 70vmax);right:calc(var(--sx) - 70vmax);width:140vmax;height:140vmax;border-radius:50%;background:repeating-conic-gradient(rgba(255,255,255,.28) 0 5deg,transparent 5deg 16deg);-webkit-mask-image:radial-gradient(circle,#000 0,transparent 62%);mask-image:radial-gradient(circle,#000 0,transparent 62%);animation:fxspin 160s linear infinite}
#bgfx .cl{position:absolute;left:-260px;opacity:.75;animation:fxdrift linear infinite}
#bgfx .pt{position:absolute;top:-40px;animation:fxfall linear infinite}
@keyframes fxspin{to{transform:rotate(360deg)}}
@keyframes fxdrift{to{transform:translateX(calc(100vw + 560px))}}
@keyframes fxfall{0%{transform:translate(0,-6vh) rotate(0)}50%{transform:translate(40px,55vh) rotate(200deg)}100%{transform:translate(-25px,112vh) rotate(380deg)}}
#decor>span{animation:fxfloat 7s ease-in-out infinite alternate}
#decor>span:nth-child(2n){animation-delay:-2.5s}#decor>span:nth-child(3n){animation-delay:-4.5s;animation-duration:9s}
@keyframes fxfloat{to{transform:translateY(-16px) rotate(8deg)}}
.farm{grid-column:1/-1;width:100%;display:flex;flex-direction:column;align-items:center;gap:16px}
.farm h1{margin:0;font-size:clamp(36px,5vw,56px);color:#4A2540}
.farm .chips{display:flex;flex-wrap:wrap;justify-content:center;gap:10px}
.farm .prog{font-weight:700;color:#4A2540;background:#fff;border:3px solid #4A2540;border-radius:20px;padding:6px 18px}
.mapbox{width:100%;max-width:820px;border:4px solid #4A2540;border-radius:36px;padding:6px;position:relative;overflow:hidden;background:linear-gradient(#69C6EE,#B9E4F7);box-shadow:0 8px 0 #4A2540,0 26px 44px rgba(74,37,64,.25)}
.mapstage{perspective:1000px}
.mapbox svg{width:100%;height:auto;display:block;transform:rotateX(14deg);transition:transform .25s ease-out;transform-origin:50% 60%;overflow:visible}
.wv{animation:fxwave 7s linear infinite}.wv2{animation:fxwave 11s linear infinite reverse}
@keyframes fxwave{to{transform:translateX(120px)}}
.tw{animation:fxtw 2.6s ease-in-out infinite alternate}@keyframes fxtw{from{opacity:.1}to{opacity:.9}}
.rg{cursor:pointer;outline:none;transition:transform .3s cubic-bezier(.2,.9,.3,1.4)}
.rg .s2{opacity:0;transition:.25s}
.rg .nm{font:800 15px 'Baloo Bhaijaan 2',sans-serif;fill:#fff;stroke:#2C5A28;stroke-width:4px;paint-order:stroke;stroke-linejoin:round;text-anchor:middle;pointer-events:none;transition:.25s;transform-box:fill-box;transform-origin:center;opacity:.92}
.rg:hover,.rg:focus{transform:translateY(-13px)}
.rg:hover .s2,.rg:focus .s2{opacity:1}
.rg:hover .top,.rg:focus .top{filter:brightness(1.1) drop-shadow(0 0 9px rgba(255,255,255,.95))}
.rg:hover .nm,.rg:focus .nm{transform:scale(1.28);opacity:1;stroke:#F39EB6;filter:drop-shadow(0 0 5px #fff) drop-shadow(0 0 12px #F39EB6) drop-shadow(0 0 22px #F39EB6)}
.fcard .adult{background:#FFF1B8;border-radius:14px;padding:6px 12px;margin:8px 0}
.mbg{position:fixed;inset:0;z-index:50;background:rgba(44,20,40,.6);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;padding:16px;animation:fxfade .2s}
@keyframes fxfade{from{opacity:0}}
.modal{background:#fff;border:4px solid #4A2540;border-radius:32px;max-width:540px;width:100%;max-height:90vh;overflow:auto;color:#4A2540;position:relative;animation:pop .3s cubic-bezier(.2,.9,.3,1.3);box-shadow:0 10px 0 #4A2540,0 30px 60px rgba(0,0,0,.35)}
@keyframes pop{from{transform:translateY(30px) scale(.92);opacity:0}}
.modal .hd{background:linear-gradient(135deg,#B8DB80,#8FC15A);padding:22px 24px 0;display:flex;align-items:flex-end;justify-content:space-between;gap:10px;border-bottom:4px solid #4A2540;overflow:hidden}
.modal .hd h2{margin:0 0 18px;font-size:clamp(30px,6vw,44px);color:#fff;text-shadow:0 3px 0 #2C5A28,0 0 18px rgba(255,255,255,.6)}
.modal .hd img{height:140px;width:auto;flex:none;margin-bottom:-2px}
.modal .bd{padding:18px 22px 24px;display:grid;gap:12px}
.modal .x{position:absolute;top:10px;inset-inline-start:10px;width:44px;height:44px;border-radius:50%;border:3px solid #4A2540;background:#fff;font-size:20px;cursor:pointer;z-index:2;box-shadow:0 3px 0 #4A2540}
.modal .row{background:#F7F6D3;border-radius:18px;padding:12px 16px;line-height:1.9;border-inline-start:8px solid #B8DB80}
.modal .row b{display:block;color:#3F8A3A;font-size:15px}
.modal .row.k2{border-color:#F39EB6;background:#FFF0F5}.modal .row.k3{border-color:#F2C14E;background:#FFFBE6}
@media(max-width:560px){.mbg{align-items:flex-end;padding:0}.modal{border-radius:32px 32px 0 0;max-height:86vh}}
@media(max-width:560px){.rg .nm{font-size:21px!important}}
@media(prefers-reduced-motion:reduce){#bgfx *,#decor>span,.wv,.wv2,.tw,.modal{animation:none!important}.rg,.rg .nm,.mapbox svg{transition:none!important}}
.gbox{background:linear-gradient(180deg,#8ED3F2 0,#D4F0FA 50%,#CFE9A0 100%);padding:22px 18px 28px}
.ftiles{display:grid;grid-template-columns:repeat(3,1fr);gap:18px;perspective:1000px}
.ftile{position:relative;display:flex;flex-direction:column;align-items:center;gap:8px;background:#fff;border:3px solid #4A2540;border-radius:28px;padding:10px 10px 14px;cursor:pointer;font-family:inherit;color:#4A2540;box-shadow:0 7px 0 #4A2540,0 20px 30px rgba(74,37,64,.18);transform:perspective(700px) rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg)) translateY(var(--ty,0px));transition:transform .12s ease-out,box-shadow .25s,background .25s;animation:fxrise .5s backwards;animation-delay:var(--d,0s)}
.ftile:hover,.ftile:focus-visible{--ty:-10px;outline:none;box-shadow:0 7px 0 #4A2540,0 0 0 4px #F39EB6,0 0 30px 8px rgba(243,158,182,.75)}
.ftile.seen{background:#FFF0F5}
@keyframes fxrise{from{opacity:0;transform:translateY(26px) scale(.92)}}
.fscene{position:relative;width:100%;height:136px;border-radius:20px;border:3px solid #4A2540;background:radial-gradient(circle at 50% 35%,#FFFDF2,#E3F2C4);display:flex;align-items:center;justify-content:center;overflow:hidden}
.fped{position:absolute;bottom:10px;left:50%;width:70%;height:28px;transform:translateX(-50%);background:#D9D2C3;border-radius:50%;box-shadow:0 7px 0 #7C9F4C,0 13px 14px rgba(44,90,40,.3)}
.fped::after{content:"";position:absolute;inset:5px 14%;border-radius:50%;background:#8A5A3B}
.fscene .fpic{position:relative;z-index:1;margin-bottom:22px;animation:fxbob 3s ease-in-out infinite;animation-delay:calc(var(--d,0s) * -1)}
.ftile:hover .fpic{animation-duration:1.2s}
.fpic.em{font-size:76px;line-height:1;filter:drop-shadow(0 8px 5px rgba(44,90,40,.35))}
img.fpic{height:96px;width:auto;object-fit:contain}
@keyframes fxbob{50%{transform:translateY(-9px) rotate(3deg)}}
.fsp{position:absolute;color:#F2C14E;font-size:18px;animation:fxtwk 1.8s ease-in-out infinite alternate;pointer-events:none}
.fsp.s1{top:12px;inset-inline-start:16px}
.fsp.s2{bottom:34px;inset-inline-end:18px;color:#F39EB6;animation-delay:-.9s}
@keyframes fxtwk{from{opacity:.2;transform:scale(.6)}to{opacity:1;transform:scale(1.2) rotate(20deg)}}
.ftn{font-weight:800;font-size:clamp(16px,2.3vw,22px);text-align:center;transition:text-shadow .25s}
.ftile:hover .ftn{text-shadow:0 0 10px #F39EB6,0 0 20px #F39EB6}
.ftile small{background:#FFE4EF;border-radius:12px;padding:2px 10px;font-size:13px;text-align:center}
.fck{position:absolute;top:8px;inset-inline-end:8px;z-index:2;width:30px;height:30px;border-radius:50%;background:#8FC15A;color:#fff;border:3px solid #4A2540;display:grid;place-items:center;font-weight:800;font-size:15px}
.modal .hd .fpic.em{font-size:88px;margin-bottom:4px;animation:fxbob 3s ease-in-out infinite}
.flbl{font-weight:800;color:#3F8A3A;font-size:16px;margin:4px 0 -4px}
.fsteps{display:grid;gap:8px}
.fstp{display:flex;align-items:center;gap:12px;background:#F7F6D3;border-radius:18px;padding:10px 14px;line-height:1.8;animation:fxrise .4s backwards;animation-delay:var(--d,0s)}
.fstp b{flex:none;width:38px;height:38px;border-radius:50%;background:#F39EB6;color:#fff;border:3px solid #4A2540;display:grid;place-items:center;box-shadow:0 3px 0 #4A2540}
.fchip{display:inline-block;background:#fff;border:3px solid #4A2540;border-radius:16px;padding:2px 12px;margin:3px;box-shadow:0 3px 0 #4A2540;font-weight:700}
.modal .adult{background:#FFF1B8;border-radius:14px;padding:8px 14px;font-weight:700}
@media(max-width:700px){.gbox{padding:14px 10px 20px}.ftiles{grid-template-columns:repeat(2,1fr);gap:12px}.fscene{height:112px}.fpic.em{font-size:58px}.ftn{font-size:16px}}
#app .box.k3d{transform:perspective(900px) rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg)) translateY(var(--ty,0px));transition:transform .12s ease-out,box-shadow .25s}
#app .box.k3d:hover{--ty:-8px;box-shadow:0 6px 0 #4A2540,0 0 0 4px #F39EB6,0 0 30px 8px rgba(243,158,182,.6)}
#app .kduo{display:grid;grid-template-columns:1fr 1fr;gap:18px;width:100%;max-width:900px;align-items:stretch}
@media(max-width:700px){#app .kduo{grid-template-columns:1fr}}
.fremind{width:100%;max-width:900px;display:flex;align-items:center;gap:14px;background:linear-gradient(135deg,#FFF0F5,#FFFBE6);border:3px solid #4A2540;border-radius:28px;padding:14px 20px;box-shadow:0 6px 0 #4A2540,0 18px 30px rgba(74,37,64,.16);font-weight:800;font-size:clamp(17px,2.4vw,22px);color:#4A2540;line-height:1.8}
#app .cnt{transition:transform .15s,box-shadow .2s}
#app .cnt:hover{transform:translateY(-6px) scale(1.04);box-shadow:0 0 0 5px #F39EB6,0 0 28px 8px rgba(243,158,182,.7)}
#app .cnt:active{transform:scale(.93)}
#app .box.hbox{padding:8px 8px 0;display:flex;align-items:flex-end;justify-content:center;overflow:hidden}
#app .box.hbox .haya{margin:0 auto;display:block}
#top .logo{gap:12px;align-items:center}
#top .logo>span{display:grid;place-items:center;width:54px;height:54px;border-radius:18px;background:linear-gradient(145deg,#F7FBE9,#DDEFC0);border:3px solid #4A2540;box-shadow:0 4px 0 #4A2540}
#top .logo>span svg{width:40px;height:40px}
#top .name{font-family:'Baloo Bhaijaan 2',sans-serif;font-weight:800;font-size:clamp(26px,3vw,36px);line-height:1.05;letter-spacing:-.5px;background:linear-gradient(90deg,#3F8A3A,#8FC15A);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;color:transparent}
#top .name em{display:inline-block;font-style:normal;background:linear-gradient(90deg,#F39EB6,#D9588A);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;color:transparent}
#top .logo small{display:block;margin-top:2px;font-size:12px;font-weight:700;letter-spacing:.5px;color:#8A6A82}
#app .ogrid{grid-column:1/-1;width:100%;max-width:1100px;margin:0 auto;display:grid;grid-template-columns:1fr 1fr;gap:28px;align-items:center}
#app .ocol{display:flex;flex-direction:column;align-items:center;gap:14px;min-width:0}
#app .ogrid .art{width:100%;max-width:500px;margin:0 auto}
#app .ogrid .card{width:100%;max-width:400px}
#app .ogrid .btn{width:100%;max-width:400px}
#app .ogrid img.gardener{height:min(calc(100vh - 420px),440px);min-height:260px;width:auto;max-width:100%;max-height:none;margin:0;object-fit:contain;display:block}
@media(max-width:800px){#app .ogrid{grid-template-columns:1fr}}
.art .gtr{transform-origin:0 0;animation:fxsway 4s ease-in-out infinite alternate}
.art .gtr:hover{filter:drop-shadow(0 0 8px #fff) drop-shadow(0 0 16px #F39EB6);animation-duration:1.2s}
.art .ghl,.art .gsn{transform-box:fill-box;transform-origin:center;animation:fxpulse 2.2s ease-in-out infinite}
.art .gcd{animation:fxgcl 40s linear infinite}
@keyframes fxsway{from{transform:rotate(-1.6deg)}to{transform:rotate(1.6deg)}}
@keyframes fxpulse{50%{transform:scale(1.12);opacity:.95}}
@keyframes fxgcl{from{transform:translateX(-80px)}to{transform:translateX(430px)}}
@media(prefers-reduced-motion:reduce){.ftile,.fpic,.fsp,.fremind,.fremind i,#app .haya,#app .box.k3d,#app .cnt,.fstp,.art .gtr,.art .ghl,.art .gsn,.art .gcd{animation:none!important}.ftile{transition:none!important}}
#app .kcorner{display:grid;grid-template-columns:minmax(0,.8fr) minmax(0,1.2fr);gap:22px;width:100%;max-width:1100px;margin:0 auto;align-items:stretch}
#app .kcol{background:#fff;border:3px solid #4A2540;border-radius:32px;padding:22px;box-shadow:0 6px 0 #4A2540,0 18px 30px rgba(74,37,64,.16);display:flex;flex-direction:column;align-items:center;gap:14px;min-width:0}
#app .khd{margin:0;font-size:clamp(24px,3vw,32px);color:#4A2540}
#app .kpic{width:100%;display:flex;justify-content:center;align-items:flex-end;background:#FFF0F5;border-radius:24px;padding:10px 10px 0;overflow:hidden}
#app .kpic .haya{height:min(32vh,250px)!important;width:auto!important;max-width:100%!important;margin:0!important;object-fit:contain;display:block}
#app .kmsgtxt{margin:0;flex:1;display:flex;align-items:center;text-align:center;font-size:clamp(20px,2.3vw,26px);font-weight:800;line-height:1.7;color:#4A2540}
#app .kmsg .btn{width:100%}
#app .kaz .chips{gap:8px}
#app .kaz .seg{width:100%}
#app .kbody{display:grid;grid-template-columns:minmax(0,1fr) 170px;gap:14px;width:100%;align-items:stretch}
#app .kzk{background:#FDFEF6;border:2px solid #E3F2C4;border-radius:22px;padding:16px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;text-align:center}
#app .kcount{background:#FFF0F5;border-radius:22px;padding:14px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;text-align:center}
#app .kaz .fremind{max-width:none;font-size:16px;padding:10px 16px;box-shadow:none;border-width:2px;border-radius:20px}
#app .hstats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;width:100%}
#app .hs{display:flex;flex-direction:column;align-items:center;gap:2px;padding:10px 4px 9px;background:rgba(255,255,255,.8);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);border:1.5px solid rgba(255,255,255,.95);border-radius:18px;box-shadow:0 6px 16px rgba(44,90,40,.12);text-align:center;transition:transform .2s}
#app .hs:hover{transform:translateY(-3px)}
#app .hs .hi{font-size:16px;line-height:1}
#app .hs b{font-size:20px;font-weight:800;line-height:1.2;color:#3F8A3A;font-variant-numeric:tabular-nums}
#app .hs small{font-size:11px;font-weight:700;color:#6B5668;line-height:1.3}
html body.is-welcome #app>.arch{grid-row:1 / span 2!important}
html body.is-welcome #app>.card{align-self:end!important}
html body.is-welcome #app>.hstats{grid-column:1;grid-row:2;align-self:start;margin-top:12px}
@media(max-width:899px){
html body.is-welcome #app>.arch{grid-row:1!important}
html body.is-welcome #app>.card{align-self:auto!important}
html body.is-welcome #app>.hstats{grid-row:3;margin-top:0}
}
@media(max-width:360px){#app .hstats{grid-template-columns:repeat(2,minmax(0,1fr))}}
.fbk{position:fixed;left:0;right:0;bottom:16px;margin:0 auto;z-index:70;width:min(92vw,340px);box-sizing:border-box;padding:14px 16px 12px;background:#fff;border:3px solid #4A2540;border-radius:26px;box-shadow:0 6px 0 #4A2540,0 18px 34px rgba(74,37,64,.22);color:#4A2540;direction:rtl;text-align:center;font-family:'Baloo Bhaijaan 2',system-ui,sans-serif;animation:fbkin .35s cubic-bezier(.2,.9,.3,1.3)}
@keyframes fbkin{from{transform:translateY(30px);opacity:0}}
.fbk .x{position:absolute;top:8px;inset-inline-start:10px;width:28px;height:28px;padding:0;border-radius:50%;border:2px solid #4A2540;background:#fff;color:#4A2540;font-size:12px;line-height:1;cursor:pointer;box-shadow:none}
.fbk .fh{display:flex;align-items:center;justify-content:center;gap:8px;margin:0 22px 4px}
.fbk .fh img{height:54px;width:auto;flex:none}
.fbk .fh p{margin:0;font-size:16px;font-weight:800;line-height:1.5}
.fbk .sts{display:flex;justify-content:center;gap:2px;margin:2px 0 6px}
.fbk .sts button{width:auto;height:auto;border:0;background:none;box-shadow:none;padding:0 3px;font-size:30px;line-height:1;color:#E6D9E0;cursor:pointer;transition:transform .15s,color .15s}
.fbk .sts button:hover{transform:scale(1.18)}
.fbk .sts button.on{color:#F2B33D}
.fbk small{display:block;margin-bottom:6px;font-size:13px;font-weight:700;color:#8A6A82}
.fbk .ch{display:flex;flex-wrap:wrap;justify-content:center;gap:6px}
.fbk .ch button{width:auto;height:auto;border:2px solid #4A2540;background:#fff;color:#4A2540;border-radius:14px;padding:4px 11px;font:700 13px 'Baloo Bhaijaan 2',system-ui,sans-serif;cursor:pointer;box-shadow:none;transition:.15s}
.fbk .ch button.on{background:#F39EB6;color:#fff}
.fbk .er{min-height:18px;margin:4px 0 2px;font-size:12px;font-weight:700;color:#C93D66}
.fbk .send{width:100%;height:42px;border:0;border-radius:14px;background:linear-gradient(180deg,#FF8FB0,#F2557F);color:#fff;font:800 16px 'Baloo Bhaijaan 2',system-ui,sans-serif;box-shadow:0 4px 0 #C93D66;cursor:pointer}
.fbk .send:active{transform:translateY(2px);box-shadow:0 2px 0 #C93D66}
.fbk .no{width:auto;height:auto;margin-top:6px;border:0;background:none;box-shadow:none;color:#8A6A82;font:700 12px 'Baloo Bhaijaan 2',system-ui,sans-serif;text-decoration:underline;cursor:pointer}
.fbk .fth{margin:10px 0;font-size:18px;font-weight:800}
.gbox.g10{max-width:1180px}
.gbox.g10 .ftiles{grid-template-columns:repeat(5,minmax(0,1fr));gap:14px}
.gbox.g10 .fscene{height:120px}
.gbox.g10 .ftn{font-size:18px}
.gbox.g10 .fpic.em{font-size:64px}
#app .chbox{width:100%;box-sizing:border-box;background:#FFF1B8;border:3px solid #4A2540;border-radius:20px;padding:10px 16px 12px;text-align:center}
#app .chbox small{display:block;margin-bottom:2px;font-size:15px;font-weight:800;color:#3F8A3A}
#app .chal{margin:0;font-size:clamp(20px,2.4vw,24px);font-weight:800;line-height:1.7;color:#4A2540}
html:has(body[data-s="done"]),body[data-s="done"]{background:linear-gradient(180deg,#FFF0F5 0%,#FFE0EB 50%,#F9BFD3 100%)!important;background-attachment:fixed!important}
body[data-s="done"] #bgfx .ray{opacity:.6}
@media(max-width:1100px){.gbox.g10 .ftiles{grid-template-columns:repeat(3,minmax(0,1fr))}}
@media(max-width:700px){.gbox.g10 .ftiles{grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.gbox.g10 .fscene{height:104px}.gbox.g10 .fpic.em{font-size:52px}}
@media(prefers-reduced-motion:reduce){.fbk{animation:none!important}}
@media(max-width:800px){#app .kcorner{grid-template-columns:1fr}#app .kbody{grid-template-columns:1fr}}
`;

  const st = el("style");
  st.textContent = FCSS;
  document.head.append(st);

  function bgfx() {
    if (document.getElementById("bgfx")) return;

    const f = el("div");
    f.id = "bgfx";
    f.setAttribute("aria-hidden", "true");
    f.append(el("div", "ray"));

    const cloud = (w, top, dur, delay, op) => {
      const c = el("div", "cl");
      c.style.cssText =
        "top:" + top + "%;animation-duration:" + dur + "s;animation-delay:-" +
        delay + "s;opacity:" + op;
      c.innerHTML =
        '<svg viewBox="0 0 200 70" width="' + w +
        '"><g fill="#fff"><ellipse cx="100" cy="48" rx="86" ry="18"/><circle cx="70" cy="34" r="24"/><circle cx="108" cy="26" r="28"/><circle cx="142" cy="38" r="18"/></g></svg>';
      return c;
    };

    f.append(
      cloud(240, 8, 120, 10, .7),
      cloud(170, 26, 170, 80, .55),
      cloud(300, 60, 210, 40, .45)
    );

    const cols = ["#F39EB6", "#B8DB80", "#FFE4EF", "#8FC15A", "#F2C14E"];

    for (let i = 0; i < 12; i++) {
      const p = el("span", "pt");
      const c = cols[i % 5];
      const sz = 14 + (i * 7) % 14;

      p.style.cssText =
        "left:" + ((i * 8.3 + 3) % 96) +
        "%;animation-duration:" + (16 + (i * 5) % 14) +
        "s;animation-delay:-" + ((i * 3.7) % 20) +
        "s;opacity:" + (.45 + (i % 3) * .15);

      p.innerHTML = i % 2
        ? '<svg width="' + sz + '" height="' + sz + '" viewBox="-50 -50 100 100"><path d="M-44 20C-24-36 24-40 44-30C34 14-4 40-44 20Z" fill="' + c + '"/></svg>'
        : '<svg width="' + sz + '" height="' + sz + '" viewBox="-50 -50 100 100">' +
          [0, 72, 144, 216, 288].map(a =>
            '<ellipse cy="-22" rx="16" ry="24" fill="' + c + '" transform="rotate(' + a + ')"/>'
          ).join("") + "</svg>";

      f.append(p);
    }

    document.body.prepend(f);
  }

  bgfx();

  const RC = {
    northern: "#A5CE6F", jouf: "#C9E58F", tabuk: "#B8DB80",
    hail: "#D6EBA8", qassim: "#9CCB66", madinah: "#B3D97A",
    riyadh: "#C4E48C", eastern: "#DCEEB5", makkah: "#A5CE6F",
    baha: "#CBE79B", asir: "#8FC15A", jazan: "#B8DB80",
    najran: "#A9D470"
  };

  function farm() {
    const w = el("div", "farm");
    w.append(el("h1", 0, "مزرعتي"));

    const ch = el("div", "chips");
    [["map", "خريطة المملكة"], ["grow", "كيف نزرع؟"], ["exp", "تجارب زراعية"]]
      .forEach(([k, t]) => {
        const b = el("button", k === farmTab ? "on" : "", t);
        b.onclick = () => {
          farmTab = k;
          render();
        };
        ch.append(b);
      });

    w.append(ch);

    if (farmTab === "map") {
      const R = FA.regions;
      const n = R.filter(r => S.seen.includes(r.id)).length;

      w.append(el(
        "div",
        "prog",
        n >= R.length && n
          ? "اكتشفتِ كل مناطق المملكة!"
          : "اكتشفتِ " + n + " من " + R.length + " منطقة، مرّري على الخريطة واضغطي على أي منطقة"
      ));

      const box = el("div", "mapbox");
      const stage = el("div", "mapstage");
      const sorted = [...R].sort((a, b) => a.ly - b.ly);

      let o =
        '<defs><filter id="blur"><feGaussianBlur stdDeviation="9"/></filter>' +
        '<pattern id="wvp" width="120" height="34" patternUnits="userSpaceOnUse"><path d="M0 17Q30 3 60 17T120 17" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="2"/></pattern>' +
        '<linearGradient id="shn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".38"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>';

      o +=
        '<rect x="-130" y="-20" width="960" height="620" fill="url(#wvp)" class="wv"/>' +
        '<rect x="-130" y="14" width="960" height="620" fill="url(#wvp)" class="wv2" opacity=".6" transform="translate(-40 0)"/>';

      for (let i = 0; i < 14; i++) {
        o += '<circle class="tw" cx="' + ((i * 97) % 690 + 5) +
          '" cy="' + ((i * 61) % 560 + 8) +
          '" r="2.4" fill="#fff" style="animation-delay:-' +
          (i * .37).toFixed(2) + 's"/>';
      }

      o += '<path d="' + FA.outline +
        '" transform="translate(0 34)" fill="#0B3C5D" opacity=".38" filter="url(#blur)"/>';

      sorted.forEach(r => {
        const seen = S.seen.includes(r.id);
        const fill = seen ? "#F8CADA" : (RC[r.id] || "#B8DB80");
        const fs = (r.area > 20000 ? 18 : r.area > 9000 ? 15 : r.area > 3500 ? 13 : 12) -
          (r.name.length > 11 ? 2 : 0);
        const lx = r.lo ? r.lx + r.lo[0] : r.lx;
        const ly = r.lo ? r.ly + r.lo[1] : r.ly;

        o += '<g class="rg" data-id="' + r.id +
          '" tabindex="0" role="button" aria-label="' + r.name + '">' +
          '<path class="s2" d="' + r.d + '" transform="translate(0 26)" fill="#2C5A28"/>' +
          '<path class="s1" d="' + r.d + '" transform="translate(0 13)" fill="#3F7A36" stroke="#3F7A36" stroke-width="2" stroke-linejoin="round"/>' +
          '<path class="top" d="' + r.d + '" fill="' + fill + '" stroke="#fff" stroke-width="2.6" stroke-linejoin="round"/>' +
          '<path d="' + r.d + '" fill="url(#shn)" pointer-events="none"/>' +
          (r.lo
            ? '<path d="M' + r.lx + " " + r.ly + "L" + lx + " " + ly +
              '" stroke="#fff" stroke-width="2" stroke-dasharray="3 4"/>'
            : "") +
          '<text class="nm" x="' + lx + '" y="' + ly +
          '" style="font-size:' + fs + 'px">' + r.name + "</text></g>";
      });

      o +=
        '<text x="38" y="300" font-size="19" font-weight="700" fill="#fff" fill-opacity=".8" transform="rotate(-62 38 300)">البحر الأحمر</text>' +
        '<text x="600" y="110" font-size="19" font-weight="700" fill="#fff" fill-opacity=".8">الخليج العربي</text>';

      stage.innerHTML =
        '<svg viewBox="0 0 700 600" role="group" aria-label="خريطة المملكة">' + o + "</svg>";

      box.append(stage);
      const sv = stage.firstChild;

      stage.querySelectorAll(".rg").forEach(g => {
        const r = R.find(v => v.id === g.dataset.id);
        g.onclick = () => region(r);
        g.onkeydown = e => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            region(r);
          }
        };
      });

      if (matchMedia("(hover:hover)").matches &&
          !matchMedia("(prefers-reduced-motion:reduce)").matches) {
        box.onmousemove = e => {
          const b = box.getBoundingClientRect();
          const x = (e.clientX - b.left) / b.width - .5;
          const y = (e.clientY - b.top) / b.height - .5;
          sv.style.transform =
            "rotateX(" + (14 - y * 7) + "deg) rotateY(" + (x * 9) + "deg)";
        };
        box.onmouseleave = () => sv.style.transform = "";
      }

      w.append(box);
    } else {
      const list = farmTab === "grow" ? FA.grow : FA.exp;
      const pre = farmTab === "grow" ? "g:" : "e:";
      const n = list.filter(x => S.gd.includes(pre + x.name)).length;

      w.append(el(
        "div",
        "prog",
        n >= list.length && n
          ? "أنهيتِ كل البطاقات! 🌟"
          : "فتحتِ " + n + " من " + list.length + "، اضغطي على أي بطاقة"
      ));

      w.append(gallery(list, pre));
    }

    app.append(w);
  }

  const pic = (x, c) => {
    if (x.img) {
      const i = el("img", c);
      i.src = x.img;
      i.alt = x.name;
      return i;
    }
    return el("span", c + " em", x.icon);
  };

  function gallery(list, pre) {
        const box = el("div", "mapbox gbox" + (list.length >= 10 ? " g10" : ""));
    const g = el("div", "ftiles");
    const tilt = matchMedia("(hover:hover)").matches &&
      !matchMedia("(prefers-reduced-motion:reduce)").matches;

    list.forEach((x, i) => {
      const seen = S.gd.includes(pre + x.name);
      const k = el("button", "ftile" + (seen ? " seen" : ""));
      k.style.setProperty("--d", (i * .12).toFixed(2) + "s");

      const sc = el("div", "fscene");
      sc.append(
        el("span", "fsp s1", "✦"),
        el("span", "fsp s2", "✦"),
        el("div", "fped"),
        pic(x, "fpic")
      );

      k.append(
        sc,
        el("div", "ftn", x.name),
        el("small", 0, x.time || x.days || x.cat)
      );

      if (seen) k.append(el("span", "fck", "✓"));

      k.onclick = () => detail(x, pre);

      if (tilt) {
        k.onmousemove = e => {
          const b = k.getBoundingClientRect();
          k.style.setProperty("--ry", (((e.clientX - b.left) / b.width - .5) * 16).toFixed(1) + "deg");
          k.style.setProperty("--rx", (-((e.clientY - b.top) / b.height - .5) * 14).toFixed(1) + "deg");
        };
        k.onmouseleave = () => {
          k.style.removeProperty("--ry");
          k.style.removeProperty("--rx");
        };
      }

      g.append(k);
    });

    box.append(g);
    return box;
  }

  function detail(x, pre) {
    const key = pre + x.name;
    if (!S.gd.includes(key)) {
      S.gd.push(key);
      save();
    }

    const bg = el("div", "mbg");
    const m = el("div", "modal");
    m.setAttribute("role", "dialog");
    m.setAttribute("aria-modal", "true");
    m.setAttribute("aria-label", x.name);

    const close = () => {
      bg.remove();
      document.body.style.overflow = "";
      document.removeEventListener("keydown", esc);
      render();
    };

    const esc = e => {
      if (e.key === "Escape") close();
    };

    const xb = el("button", "x", "✕");
    xb.setAttribute("aria-label", "إغلاق");
    xb.onclick = close;

    const hd = el("div", "hd");
    hd.append(el("h2", 0, x.name), pic(x, "fpic mpic"));

    const bd = el("div", "bd");

    const row = (h, c, k) => {
      const d = el("div", "row" + (k ? " " + k : ""));
      d.append(el("b", 0, h), document.createTextNode(c));
      return d;
    };

    const lbl = t => el("div", "flbl", t);

    const steps = a => {
      const o = el("div", "fsteps");
      a.forEach((t, i) => {
        const s = el("div", "fstp");
        s.style.setProperty("--d", (i * .09).toFixed(2) + "s");
        s.append(el("b", 0, String(i + 1)), el("span", 0, t));
        o.append(s);
      });
      return o;
    };

    if (pre === "g:") {
      bd.append(
        row("متى نزرع؟", x.when),
        row("كم تحتاج؟", x.time, "k3"),
        lbl("الخطوات"),
        steps(x.steps),
        row("💡 نصيحة", x.tip, "k2")
      );
    } else if (pre === "e:") {
      const tl = el("div");
      x.tools.forEach(t => tl.append(el("span", "fchip", t)));
      bd.append(
        lbl("نحتاج"),
        tl,
        lbl("نجرّب"),
        steps(x.steps),
        row("🔍 نلاحظ", x.notice, "k2"),
        row("⏱️ المدة", x.days, "k3")
      );
      if (x.adult) {
        bd.append(el("div", "adult", "🙋 اطلبي مساعدة أحد الكبار في هذه التجربة."));
      }
    } else {
      bd.append(
        row("لماذا؟", x.why),
        lbl("ماذا أفعل؟"),
        steps(x.how)
      );
    }

    m.append(xb, hd, bd);
    bg.append(m);
    bg.onclick = e => {
      if (e.target === bg) close();
    };

    document.body.append(bg);
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", esc);
    xb.focus();
  }

  

    const TIPS = [
    { name: "توفير الماء", icon: "💧", cat: "الماء", why: "الماء العذب قليل في بلادنا، وكل قطرة لها قيمة.", how: ["إغلاق الصنبور أثناء تنظيف الأسنان.", "إخبار الأهل عن أي صنبور يقطر لإصلاحه.", "سقي النباتات بكوب بدل الخرطوم."] },
    { name: "إطفاء الأنوار", icon: "💡", cat: "الطاقة", why: "الكهرباء تحتاج وقودًا لإنتاجها، وكلما وفّرنا قلّ التلوث.", how: ["إطفاء الضوء عند مغادرة الغرفة.", "فتح الستارة نهارًا لتدخل الشمس.", "فصل الشاحن بعد انتهاء الشحن."] },
    { name: "فرز النفايات", icon: "♻️", cat: "النفايات", why: "الورق والبلاستيك والزجاج يمكن أن تتحوّل إلى أشياء جديدة.", how: ["وضع كل نوع في حاوية التدوير المناسبة.", "شطف العبوات قبل رميها.", "لا مكان للنفايات في الشارع أو البر."] },
    { name: "حقيبتي تتكرر", icon: "🛍️", cat: "البلاستيك", why: "البلاستيك يبقى في الطبيعة مئات السنين ويؤذي الحيوانات.", how: ["حمل حقيبة قماش عند التسوّق.", "استعمال قارورة ماء تُعاد تعبئتها.", "اختيار ما يمكن استعماله مرات كثيرة."] },
    { name: "زراعة شجرة", icon: "🌳", cat: "النباتات", why: "الأشجار تعطينا الظل والأكسجين وتخفف حرارة الجو.", how: ["زراعة بذرة أو شتلة مع الأهل.", "سقيها بانتظام دون نسيان.", "الحفاظ على الأغصان الخضراء دون قطع."] },
    { name: "الطعام لا يُرمى", icon: "🍎", cat: "الطعام", why: "عندما نرمي الطعام نضيّع الماء والجهد الذي صُرف لإنتاجه.", how: ["أخذ قدر الحاجة فقط.", "حفظ الباقي في الثلاجة.", "مشاركة الفائض مع المحتاجين."] },
    { name: "المشي أكثر", icon: "🚶", cat: "التنقل", why: "عادم السيارات يلوّث الهواء الذي نتنفسه.", how: ["المشي مع الأهل للأماكن القريبة.", "اقتراح مشاركة السيارة مع الأصدقاء.", "التذكير بإطفاء المحرك عند الانتظار الطويل."] },
    { name: "الرفق بالكائنات", icon: "🐦", cat: "الحيوانات", why: "الطيور والقطط والحشرات جزء من توازن الطبيعة.", how: ["وضع ماء نظيف للطيور في الصيف.", "عدم إيذاء أي حيوان.", "ترك الأزهار البرية دون قطف."] },
    { name: "استعمال مرة ثانية", icon: "🫙", cat: "إعادة الاستعمال", why: "إعادة الاستعمال تقلّل ما نرميه وما نشتريه.", how: ["تحويل البرطمانات إلى أصائص للزرع.", "الكتابة على وجهي الورقة.", "التبرع بالألعاب والملابس الزائدة عن الحاجة."] },
    { name: "نظافة أماكننا", icon: "🏞️", cat: "النظافة", why: "المتنزهات والشواطئ أماكن نتشاركها، والنفايات تؤذي النباتات والحيوانات.", how: ["حمل كيس صغير للنفايات في الرحلات.", "عدم ترك بقايا الطعام والعبوات في المكان.", "تشجيع الأسرة على ترك المكان أنظف مما كان."] }
  ];

  function tips() {
    const w = el("div", "farm");
    w.append(el("h1", 0, "بيئتي"));

    const n = TIPS.filter(x => S.gd.includes("t:" + x.name)).length;
    w.append(el(
      "div",
      "prog",
      n >= TIPS.length
        ? "قرأتِ كل النصائح! 🌟"
        : "قرأتِ " + n + " من " + TIPS.length + "، اضغطي على أي نصيحة"
    ));

    w.append(gallery(TIPS, "t:"));
    app.append(w);
  }

  function region(r) {
    if (!S.seen.includes(r.id)) {
      S.seen.push(r.id);
      save();
    }

    const bg = el("div", "mbg");
    const m = el("div", "modal");
    m.setAttribute("role", "dialog");
    m.setAttribute("aria-modal", "true");
    m.setAttribute("aria-label", r.name);

    const close = () => {
      bg.remove();
      document.body.style.overflow = "";
      document.removeEventListener("keydown", esc);
      render();
    };

    const esc = e => {
      if (e.key === "Escape") close();
    };

    const x = el("button", "x", "✕");
    x.setAttribute("aria-label", "إغلاق");
    x.onclick = close;

    const hd = el("div", "hd");
    hd.append(el("h2", 0, r.name), img("point", 0, "هيا تشير بإصبعها"));

    const bd = el("div", "bd");
    const row = (h, c, k) => {
      const d = el("div", "row" + (k ? " " + k : ""));
      d.append(el("b", 0, h), document.createTextNode(c));
      return d;
    };

    bd.append(
      row("تشتهر بـ", r.famous),
      row("لماذا هناك؟", r.why, "k2"),
      row("هل تعلمين؟", r.fact, "k3")
    );

    m.append(x, hd, bd);
    bg.append(m);
    bg.onclick = e => {
      if (e.target === bg) close();
    };

    document.body.append(bg);
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", esc);
    x.focus();
  }

  

  const rr = () => {
    const y = window.scrollY;
    render();
    window.scrollTo(0, y);
  };

  const tiltOn = (k, a = 8) => {
    k.classList.add("k3d");

    if (!(matchMedia("(hover:hover)").matches &&
          !matchMedia("(prefers-reduced-motion:reduce)").matches)) {
      return k;
    }

    k.onmousemove = e => {
      const b = k.getBoundingClientRect();
      k.style.setProperty("--ry", (((e.clientX - b.left) / b.width - .5) * a).toFixed(1) + "deg");
      k.style.setProperty("--rx", (-((e.clientY - b.top) / b.height - .5) * a * .8).toFixed(1) + "deg");
    };

    k.onmouseleave = () => {
      k.style.removeProperty("--ry");
      k.style.removeProperty("--rx");
    };

    return k;
  };

    const REM = [
    [/استيقاظ|يقظ/, "بداية اليوم بحمد الله على نعمة يوم جديد ☀️"],
    [/نوم|منام/, "أذكار النوم ختام مطمئن لليوم، وما أجمل أن تكون آخر الكلام قبل النوم 🌙"],
    [/طعام|أكل|اكل/, "التسمية قبل الطعام: «بسم الله»، وحمد الله بعد الشبع 🍽️"],
    [/مسجد/, "لدخول المسجد والخروج منه ذكر، فهو بيت من بيوت الله 🕌"],
    [/وضوء/, "ما أجمل ذكر الله عند الوضوء، فهو طهارة للجسد وراحة للقلب 💧"],
    [/سفر|ركوب/, "التسمية وذكر الله عند الركوب رفيق الطريق 🚗"],
    [/خروج|منزل|بيت/, "ذكر الله عند الخروج من البيت أو دخوله بداية خير 🏠"],
    [/صلاة/, "بعد الصلاة وقت جميل للتسبيح والحمد والتكبير قبل القيام 📿"]
  ];

  const remindText = k => {
    const r = REM.find(([re]) => re.test(k));
    return r
      ? r[1]
      : "أذكارك حصنك كل يوم، وفي المحافظة عليها طمأنينة 🌿";
  };

   function az(host, up) {
    host.append(el("h2", "khd", "أذكاري"));

    const ch = el("div", "chips");
    Object.keys(AZ).forEach(k => {
      const b = el("button", k === azC ? "on" : "", "أذكار " + k);
      b.onclick = () => {
        azC = k;
        azI = 0;
        azN = 0;
        up();
      };
      ch.append(b);
    });
    host.append(ch);

    const L = AZ[azC];
    const fin = azI >= L.length;

    const sg = el("div", "seg");
    L.forEach((_, i) => sg.append(el("i", i <= azI ? "on" : "")));
    host.append(sg);

    const body = el("div", "kbody");
    host.append(body);

    if (fin) {
      const done = el("div", "kzk");
      done.style.gridColumn = "1/-1";
      done.append(
        el("p", "title", "ما شاء الله! اكتملت أذكار " + azC + " 🌟"),
        btn("من البداية", () => {
          azI = 0;
          azN = 0;
          up();
        }, "g")
      );
      body.append(done);
      return;
    }

    const z = L[azI];
    const t = parseInt((z[1].match(/\d+/) || [1])[0]);

    const orn = () => {
      const r = el("div");
      r.style.cssText =
        "display:flex;align-items:center;gap:10px;width:80%;justify-content:center";
      const line = () => {
        const l = el("i");
        l.style.cssText = "flex:1;height:3px;border-radius:2px;background:#B8DB80";
        return l;
      };
      r.append(line(), svgBox(star("#F39EB6"), 30, "position:static;flex:none"), line());
      return r;
    };

    const txt = el("div", "kzk");
    txt.append(orn(), el("div", "zk", z[0]), orn());

    if (z[2]) {
      txt.append(btn("استمعي بصوت هيا", () => {
        try {
          new Audio(z[2]).play();
        } catch (e) {}
      }, "g"));
    }

    const side = el("div", "kcount");
    const k = el("button", "cnt", azN + "/" + t);
    k.onclick = () => {
      azN++;
      if (azN >= t) {
        azN = 0;
        azI++;
      }
      up();
    };
    side.append(k, el("div", "cap", "اضغط الدائرة عند كل مرة"));

    body.append(txt, side);

    const rm = el("div", "fremind");
    rm.append(el("span", 0, remindText(azC)));
    host.append(rm);
  }

  function msg() {
    const host = el("div", "farm kcorner");
    app.append(host);

    const pick = () => {
      let n;
      do {
        n = Math.floor(Math.random() * MSG.length);
      } while (MSG.length > 1 && n === lastMsg);
      return lastMsg = n;
    };

    let i = pick();
    let pose = Math.floor(Math.random() * 3);

    const L = el("section", "kcol kmsg");
    const h = img("love" + (pose + 1), "haya", "هيا ترسل لكِ قلبًا");
    const pic = el("div", "kpic");
    pic.append(h);
    const m = el("p", "kmsgtxt", MSG[i]);

    L.append(
      el("h2", "khd", "رسالة من هيا"),
      pic,
      m,
      btn("رسالة أخرى", () => {
        i = pick();
        m.textContent = MSG[i];
        pose = (pose + 1) % 3;
        h.src = IMG["love" + (pose + 1)];
      })
    );

    const R = el("section", "kcol kaz");
    const up = () => {
      R.textContent = "";
      az(R, up);
    };

    host.append(L, R);
    az(R, up);
  }

  ping("visit");
  save();
  render();
})();