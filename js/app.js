/* ==========================================================
   THE LIFELINE · app.js
   Vanilla JS, no build step. Reads window.LIFE (data/life.js).
   ========================================================== */
(() => {
  "use strict";
  const L = window.LIFE;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  /* ---------- dates ---------- */
  function dec(d) {
    if (!d || d === "present") return nowDec();
    const [y, m = 6, day = 1] = String(d).split("-").map(Number);
    const hasM = String(d).split("-").length > 1;
    return y + ((hasM ? m - 1 : 5.5) + (day - 1) / 31) / 12;
  }
  function nowDec() { const n = new Date(); return n.getFullYear() + (n.getMonth() + (n.getDate() - 1) / 31) / 12; }
  function fmt(d, approx) {
    if (!d) return "";
    if (d === "present") return "now";
    const p = String(d).split("-");
    const s = p.length === 1 ? p[0] : p.length === 2 ? `${MONTHS[+p[1] - 1]} ${p[0]}` : `${+p[2]} ${MONTHS[+p[1] - 1]} ${p[0]}`;
    return (approx ? "c. " : "") + s;
  }
  const span = (s) => s.tba ? "Date TBA" : s.until ? `${fmt(s.date, s.approx)} – ${fmt(s.until)}` : fmt(s.date, s.approx);

  /* ---------- derived data ---------- */
  const lineById = Object.fromEntries(L.lines.map((l) => [l.id, l]));
  const stations = L.stations.map((s) => ({ ...s, t: dec(s.date) })).sort((a, b) => a.t - b.t);
  const stnById = Object.fromEntries(stations.map((s) => [s.id, s]));
  const byLine = Object.fromEntries(L.lines.map((l) => [l.id, stations.filter((s) => s.lines.includes(l.id))]));
  const codeOf = (s, lineId = s.lines[0]) => `${lineById[lineId].short}·${String(byLine[lineId].indexOf(s) + 1).padStart(2, "0")}`;
  const statusOf = (s) => s.draft ? "Under construction" : s.until === "present" ? "In service" : s.t > nowDec() ? "Scheduled" : "Arrived";
  const live = stations.filter((s) => !s.draft);

  const ROOMS = [
    { id: "tongues", name: "Tongues", glyph: "ع", blurb: "Languages I speak, read, and am still mangling.", color: "#E85D9E" },
    { id: "burrow", name: "The Burrow", glyph: "🐇", blurb: "Head of household. Eats cables. Name TBA.", color: "#B08968" },
    { id: "hall", name: "Lecture Hall", glyph: "§", blurb: "Subjects I studied, with notes when they exist.", color: "#6D3CF0" },
    { id: "garage", name: "Garage", glyph: "’93", blurb: "A 1993 Lancer and a modified KPR.", color: "#3C3A35" }
  ];

  /* ---------- router ---------- */
  const app = $("#app");
  const routes = [
    [/^#?\/?$/, () => viewHome()],
    [/^#\/lines$/, () => viewLines()],
    [/^#\/line\/([\w-]+)$/, (m) => viewLine(m[1])],
    [/^#\/rooms$/, () => viewRooms()],
    [/^#\/room\/([\w-]+)$/, (m) => viewRoom(m[1])],
    [/^#\/timetable$/, () => viewTimetable()],
    [/^#\/pass$/, () => viewPass()],
    [/^#\/s\/([\w-]+)$/, (m) => { viewHome(); openTicket(m[1]); }]
  ];
  let lastRoute = null;
  function route() {
    const h = location.hash || "#/";
    if (h === lastRoute) return;
    lastRoute = h;
    closeTicket(true);
    for (const [re, fn] of routes) {
      const m = h.match(re);
      if (m) { fn(m); break; }
    }
    if (!routes.some(([re]) => re.test(h))) viewHome();
    const nav = h.split("/")[1] || "home";
    $$(".topnav a").forEach((a) => a.classList.toggle("on", a.dataset.nav === (nav === "line" ? "lines" : nav === "room" ? "rooms" : nav === "s" ? "home" : nav || "home")));
    if (!h.startsWith("#/s/")) window.scrollTo({ top: 0, behavior: "instant" });
    setupReveal();
  }
  window.addEventListener("hashchange", route);

  /* ======================================================
     VIEWS
     ====================================================== */
  function viewHome() {
    const p = L.person;
    const nLive = live.length, nDraft = stations.length - nLive;
    app.innerHTML = `
    <div class="view">
      <section class="hero wrap">
        <div class="hero-grid">
          <h1 class="h-display" aria-label="${esc(p.name)}">
            <span class="row"><span>Harris</span></span>
            <span class="row"><span>Basra</span></span>
            <span class="row thin"><span>a life, on rails</span></span>
          </h1>
          ${passCard()}
        </div>
        <div class="hero-sub">
          <p>Software engineer, IoT tinkerer, novelist, slow runner, and someone who keeps building games when bored. This is my whole life drawn as a <span class="serif">transit map</span>, and it's still being built. Pick a line and ride it.</p>
          <div class="stats">
            <div class="stat"><b data-count="${L.lines.length}">0</b><span>Lines</span></div>
            <div class="stat"><b data-count="${nLive}">0</b><span>Stations</span></div>
            <div class="stat"><b data-count="${nDraft}">0</b><span>Being built</span></div>
          </div>
        </div>
        <nav class="mobile-nav">${["lines", "timetable", "rooms", "pass"].map((n) => `<a class="chip" href="#/${n}">${n[0].toUpperCase() + n.slice(1)}</a>`).join("")}</nav>
        ${board()}
      </section>

      <section class="section wrap" id="network">
        <div class="section-head reveal">
          <div>
            <div class="eyebrow">The network · ${L.lines.length} lines</div>
            <h2 class="h-display">The map</h2>
          </div>
          <p>Time runs left to right. Click a station for its ticket, drag to explore, or press <kbd>/</kbd> to search. Dashed stations are still under construction.</p>
        </div>
        <div class="map-tools reveal" id="legend">
          ${L.lines.map((l) => `<button class="chip" style="--c:${l.color}" data-line="${l.id}" aria-pressed="true"><i></i>${esc(l.name)}</button>`).join("")}
        </div>
        <div class="map-shell reveal">
          <div class="map-scroll" id="mapScroll" tabindex="0" aria-label="Network map, scroll horizontally"></div>
          <div class="map-fade l"></div><div class="map-fade r"></div>
          <div class="map-hint">← drag →</div>
        </div>
      </section>

      <section class="section wrap">
        <div class="section-head reveal">
          <div><div class="eyebrow">Line directory</div><h2 class="h-display">Lines</h2></div>
          <p>Every line has its own page and its own way of showing things.</p>
        </div>
        ${lineList()}
      </section>

      <section class="section wrap">
        <div class="section-head reveal">
          <div><div class="eyebrow">Off-network</div><h2 class="h-display">Rooms</h2></div>
          <p>Some things aren't journeys, they're places. These pages sit off the map.</p>
        </div>
        ${roomCards()}
      </section>

      <section class="section wrap">
        <div class="section-head reveal">
          <div><div class="eyebrow">For the busy</div><h2 class="h-display">Quick<br>boarding</h2></div>
          <p>If you're short on time: the full list of everything, or a printable CV.</p>
        </div>
        <div class="rooms reveal">
          <a class="room" href="#/timetable"><div><div class="eyebrow">Index</div><h3>Timetable</h3><p>All ${stations.length} stations in one table you can search and filter. No art, just the list.</p></div><span class="glyph" aria-hidden="true">≡</span></a>
          <a class="room" href="#/pass"><div><div class="eyebrow">CV</div><h3>Travel Pass</h3><p>Experience, education, awards and skills, laid out to print.</p></div><span class="glyph" aria-hidden="true">✎</span></a>
          <a class="room" href="https://github.com/harrisbasra" target="_blank" rel="noopener"><div><div class="eyebrow">Source</div><h3>GitHub</h3><p>@harrisbasra: games, apps, a programming language, and this site.</p></div><span class="glyph" aria-hidden="true">{ }</span></a>
        </div>
      </section>
    </div>`;
    renderMap($("#mapScroll"));
    bindLegend();
    animateBoard();
    countUp();
  }

  function passCard() {
    const p = L.person;
    return `
    <div class="pass" aria-label="Transit pass">
      <div class="pass-top"><span>LIFELINE PASS</span><small>ZONE 1–8</small></div>
      <div class="pass-body">
        <img class="pass-photo" src="${esc(p.photo)}" alt="Portrait of ${esc(p.name)}" width="92" height="116">
        <dl>
          <div><dt>Holder</dt><dd>${esc(p.name)}</dd></div>
          <div><dt>Based</dt><dd>${esc(p.city)}</dd></div>
          <div><dt>Valid</dt><dd>All lines · Any time</dd></div>
        </dl>
      </div>
      <div class="pass-zones">${L.lines.map((l) => `<i style="--c:${l.color}"></i>`).join("")}</div>
      <div class="pass-foot"><span>${esc(p.handle)}</span><span class="barcode" aria-hidden="true"></span></div>
    </div>`;
  }

  function board() {
    return `
    <div class="board reveal" aria-label="What I'm doing now">
      <div class="board-head"><span class="live">Departures · Right now</span><span class="clock" id="clock">--:--</span></div>
      <div class="board-row head"><span>PLAT</span><span>SERVICE</span><span>DESTINATION</span><span>STATUS</span></div>
      ${L.now.map((n, i) => `
        <div class="board-row">
          <span class="plat">${String(i + 1).padStart(2, "0")}</span>
          <span class="flap" data-flap="${esc(n.what)}" aria-label="${esc(n.what)}">${[...n.what].map(() => "<b>&nbsp;</b>").join("")}</span>
          <span class="flap dest">${esc(n.dest)}</span>
          <span class="status" data-s="${esc(n.status)}">${esc(n.status)}</span>
        </div>`).join("")}
    </div>`;
  }

  function animateBoard() {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    $$("[data-flap]").forEach((el, row) => {
      const target = el.dataset.flap, cells = $$("b", el);
      cells.forEach((c, i) => {
        let n = 0; const max = 6 + i + row * 2;
        const tick = () => {
          if (n++ >= max) { c.textContent = target[i] === " " ? " " : target[i]; return; }
          c.textContent = chars[(Math.random() * chars.length) | 0];
          setTimeout(tick, 45);
        };
        setTimeout(tick, 200 + row * 120);
      });
    });
    const clock = $("#clock");
    if (clock) {
      const f = () => { if (!document.body.contains(clock)) return; clock.textContent = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit", timeZone: "Asia/Karachi" }).format(new Date()) + " PKT"; };
      f(); clearInterval(window.__clk); window.__clk = setInterval(f, 1000);
    }
  }

  function countUp() {
    $$("[data-count]").forEach((el) => {
      const to = +el.dataset.count; let v = 0;
      const step = () => { v += Math.max(1, Math.ceil((to - v) / 6)); el.textContent = Math.min(v, to); if (v < to) requestAnimationFrame(step); };
      setTimeout(step, 500);
    });
  }

  function lineList() {
    return `<div class="line-list reveal">${L.lines.map((l) => {
      const st = byLine[l.id], d = st.filter((s) => s.draft).length;
      return `<a class="line-row" href="#/line/${l.id}" style="--c:${l.color}">
        <span class="code-badge" style="--c:${l.color}">${l.short}</span>
        <span class="line-name">${esc(l.name)}</span>
        <span class="line-blurb">${esc(l.blurb)}</span>
        <span class="line-count">${st.length - d} stations${d ? `<br>${d} being built` : ""}</span>
        <span class="line-arrow" aria-hidden="true">→</span>
      </a>`;
    }).join("")}</div>`;
  }

  function roomCards() {
    return `<div class="rooms reveal">${ROOMS.map((r) => `
      <a class="room" href="#/room/${r.id}">
        <div><div class="eyebrow" style="color:${r.color}">Room</div><h3>${esc(r.name)}</h3><p>${esc(r.blurb)}</p></div>
        <span class="glyph" aria-hidden="true">${r.glyph}</span>
      </a>`).join("")}</div>`;
  }

  function viewLines() {
    app.innerHTML = `<div class="view wrap section" style="padding-top:clamp(36px,6vw,80px)">
      <div class="section-head"><div><div class="eyebrow">Line directory</div><h2 class="h-display">All lines</h2></div><p>${L.lines.length} lines, ${stations.length} stations, and a few still being dug out.</p></div>
      ${lineList()}
    </div>`;
  }

  function viewRooms() {
    app.innerHTML = `<div class="view wrap section" style="padding-top:clamp(36px,6vw,80px)">
      <div class="section-head"><div><div class="eyebrow">Off-network</div><h2 class="h-display">Rooms</h2></div><p>Places, not journeys.</p></div>
      ${roomCards()}
    </div>`;
  }

  /* ---------- a single line ---------- */
  function viewLine(id) {
    const l = lineById[id];
    if (!l) return viewHome();
    const st = byLine[id];
    app.innerHTML = `<div class="view">
      <section class="line-hero wrap" style="--c:${l.color}">
        <a class="back" href="#/lines">← All lines</a>
        <div class="eyebrow" style="color:${l.color}">${l.short} · ${st.length} stations</div>
        <h1 class="h-display">${esc(l.name.replace(" Line", ""))}<br><span class="serif" style="color:var(--ink)">line</span></h1>
        <div class="lede"><p>${esc(l.blurb)}</p>${neighbours(id)}</div>
        <div class="bar"></div>
      </section>
      <section class="wrap">
        ${lineModule(l, st)}
        <div class="module"><h2 class="module-title">Stations, oldest first</h2>
          ${strip(st, l)}
        </div>
      </section>
    </div>`;
    $$(".strip .card").forEach((c) => c.addEventListener("click", (e) => { if (e.target.closest("a")) return; openTicket(c.dataset.id, id); }));
    $$(".strip .card").forEach((c) => c.addEventListener("keydown", (e) => { if (e.key === "Enter") openTicket(c.dataset.id, id); }));
    $$(".spine[data-id]").forEach((c) => c.addEventListener("click", () => openTicket(c.dataset.id, id)));
  }

  function neighbours(id) {
    const i = L.lines.findIndex((l) => l.id === id);
    const prev = L.lines[(i - 1 + L.lines.length) % L.lines.length], next = L.lines[(i + 1) % L.lines.length];
    return `<div style="display:flex;gap:8px;flex-wrap:wrap">
      <a class="chip" style="--c:${prev.color}" href="#/line/${prev.id}"><i></i>← ${esc(prev.name)}</a>
      <a class="chip" style="--c:${next.color}" href="#/line/${next.id}"><i></i>${esc(next.name)} →</a></div>`;
  }

  function strip(st, l) {
    return `<ol class="strip" style="--c:${l.color}">${st.map((s) => {
      const others = s.lines.filter((x) => x !== l.id);
      return `<li class="${s.draft ? "draft" : ""} ${s.lines.length > 1 ? "ix" : ""} reveal">
        <div class="when">${esc(span(s))}</div>
        <span class="knob" aria-hidden="true"></span>
        <div class="card" data-id="${s.id}" tabindex="0" role="button" aria-label="Open ticket for ${esc(s.title)}">
          <div style="display:flex;justify-content:space-between;gap:10px;align-items:start">
            <div><h3>${esc(s.title)}</h3><div class="place">${esc(s.place || "")}</div></div>
            <span class="pill">${codeOf(s, l.id)}</span>
          </div>
          ${s.draft ? `<div style="margin-top:10px"><span class="under">⚠ Under construction</span></div>` : ""}
          <p>${esc(s.body)}</p>
          ${s.links?.length ? `<div class="t-links">${s.links.map((k) => `<a class="btn ${/Play/.test(k.label) ? "line" : "outline"}" style="--c:${l.color};padding:8px 12px;font-size:13px" href="${esc(k.href)}" target="_blank" rel="noopener">${esc(k.label)}</a>`).join("")}</div>` : ""}
          ${others.length ? `<div class="xfer">Change here for ${others.map((o) => `<a class="chip" style="--c:${lineById[o].color}" href="#/line/${o}"><i></i>${esc(lineById[o].name)}</a>`).join("")}</div>` : ""}
        </div>
      </li>`;
    }).join("")}</ol>`;
  }

  function lineModule(l, st) {
    const live = st.filter((s) => !s.draft);
    if (l.kind === "arcade") {
      const games = st.filter((s) => s.play);
      return `<div class="module"><h2 class="module-title">Insert cartridge · playable now</h2>
        <div class="carts">${games.map((g, i) => `
          <a class="cart" href="${esc(g.play)}" target="_blank" rel="noopener" style="--c:${["#F0471E", "#2A7DE1", "#00915F"][i % 3]}">
            <span class="insert">▶ PLAY</span>
            <div class="label"><small>${esc(g.place)}</small><b>${esc(g.title)}</b><small>${esc(fmt(g.date))}</small></div>
          </a>`).join("")}</div></div>`;
    }
    if (l.kind === "ink") {
      const books = st.filter((s) => s.tags?.some((t) => /Novel|Manuscript/.test(t)));
      return `<div class="module"><h2 class="module-title">The shelf</h2>
        <div class="shelf">${books.map((b) => `<button class="spine ${b.draft ? "ghost" : "red"}" data-id="${b.id}"><span>${esc(b.title)}</span><small>${b.tba ? "TBA" : esc(fmt(b.date))}</small></button>`).join("")}
        <span class="spine ghost" aria-hidden="true"><span>Book No. 4</span><small>soon™</small></span></div></div>`;
    }
    if (l.kind === "console") {
      const T = L.trophies, n = (v) => v == null ? "?" : v;
      const cup = (c) => `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M14 6h20v10a10 10 0 0 1-20 0z" fill="${c}"/><path d="M14 9H7a7 7 0 0 0 7 9M34 9h7a7 7 0 0 1-7 9" fill="none" stroke="${c}" stroke-width="3"/><rect x="21" y="26" width="6" height="8" fill="${c}"/><rect x="14" y="34" width="20" height="6" rx="2" fill="${c}"/></svg>`;
      return `<div class="module"><h2 class="module-title">Trophy cabinet · ${esc(L.rig || "")}</h2>
        <div class="cabinet">
          ${[["Platinum", T.platinum, "#9FB7D9"], ["Gold", T.gold, "#E0B23A"], ["Silver", T.silver, "#B9BDC4"], ["Bronze", T.bronze, "#C27C4A"]].map(([k, v, c]) => `<div class="trophy">${cup(c)}<b>${n(v)}</b><span>${k}</span></div>`).join("")}
        </div>
        <p style="color:var(--muted);font-size:14px;margin-top:10px">Totals coming once I've counted them. Add your PSN ID and the cabinet can update itself.</p></div>`;
    }
    if (l.kind === "stride") {
      const runs = L.runs || [];
      const tot = runs.reduce((a, r) => a + r.km, 0);
      const best = runs.filter((r) => r.km >= 5).map((r) => { const [m, s] = r.time.split(":").map(Number); return { ...r, pace: (m * 60 + s) / r.km }; }).sort((a, b) => a.pace - b.pace)[0];
      const pace = best ? `${Math.floor(best.pace / 60)}:${String(Math.floor(best.pace % 60)).padStart(2, "0")}` : "—";
      return `<div class="module"><h2 class="module-title">Run log</h2>
        <div class="runstats">
          <div><b>${best ? best.time : "—"}</b><span>5K-ish best</span></div>
          <div><b>${pace}</b><span>Best pace /km</span></div>
          <div><b>5:06</b><span>Fastest 1 km</span></div>
          <div><b>${tot.toFixed(1)}</b><span>km logged here</span></div>
        </div>
        ${heatmap(runs)}
        <p style="color:var(--muted);font-size:14px;margin-top:6px">Last 52 weeks. It fills in as runs get logged, and Strava can sync later.</p></div>`;
    }
    if (l.kind === "study") {
      return `<div class="module"><a class="room" href="#/room/hall" style="min-height:0;flex-direction:row;align-items:center"><div><div class="eyebrow">Also see</div><h3 style="font-size:26px">Lecture Hall →</h3><p>Subjects, electives and notes.</p></div><span class="glyph" aria-hidden="true" style="position:static;font-size:48px">§</span></a></div>`;
    }
    if (l.kind === "work") {
      return `<div class="module"><h2 class="module-title">Toolbelt</h2><div class="skills">${SKILLS.map((s) => `<span>${s}</span>`).join("")}</div></div>`;
    }
    if (l.kind === "build") {
      return `<div class="module"><h2 class="module-title">Bench stats</h2><div class="runstats">
        <div><b>${live.length}</b><span>Builds logged</span></div><div><b>25+</b><span>Store releases</span></div>
        <div><b>50+</b><span>Mobile projects</span></div><div><b>1</b><span>Own language</span></div></div></div>`;
    }
    return "";
  }

  function heatmap(runs) {
    const days = {}; runs.forEach((r) => (days[r.date] = (days[r.date] || 0) + r.km));
    const end = new Date(); const start = new Date(end); start.setDate(end.getDate() - 7 * 52 - end.getDay());
    let cells = "";
    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
      const k = d.toISOString().slice(0, 10), km = days[k] || 0;
      cells += `<i data-l="${km === 0 ? 0 : km < 3 ? 1 : km < 6 ? 2 : 3}" title="${k}${km ? ` · ${km} km` : ""}"></i>`;
    }
    return `<div class="heat" aria-label="Running heatmap">${cells}</div>`;
  }

  const SKILLS = ["Python", "Dart / Flutter", "Kotlin", "Swift / SwiftUI", "C# / .NET", "C / C++", "Java", "SQL", "React", "FastAPI", "Azure", "AWS", "Firebase", "Supabase", "Docker", "Power BI", "n8n", "RAG & agents", "Computer vision", "ESP32 / Arduino", "three.js"];

  /* ---------- rooms ---------- */
  function viewRoom(id) {
    const r = ROOMS.find((x) => x.id === id);
    if (!r) return viewRooms();
    let body = "";
    if (id === "tongues") {
      body = `<div class="tongues">${L.languages.map((g) => `
        <div class="tongue reveal">
          <div><div class="native" ${g.rtl ? 'dir="rtl" lang="ur"' : ""}>${esc(g.native)}</div><div class="en">${esc(g.name)}</div></div>
          <div class="meter" aria-label="${g.level} of 5">${[0, 1, 2, 3, 4].map((i) => `<i style="--f:${Math.max(0, Math.min(1, g.level - i))}"></i>`).join("")}</div>
          <div class="note">${esc(g.note)}</div>
        </div>`).join("")}</div>`;
    }
    if (id === "burrow") {
      const b = L.bunny;
      body = `<div class="burrow">
        <div class="wanted reveal"><h3>WANTED</h3>
          <div class="frame">${$("#bunny svg").outerHTML}</div>
          <div class="name">${esc(b.name)}</div><small>For crimes against charging cables.<br>Reward: one (1) carrot.</small></div>
        <div class="reveal"><p style="font-size:20px;line-height:1.4;margin-top:0">${esc(b.note)}</p>
          <div class="factsheet">${b.stats.map(([k, v]) => `<div><b>${esc(v)}</b><span>${esc(k)}</span></div>`).join("")}</div>
          <p style="color:var(--muted);margin-top:16px"><span class="under">⚠ Under construction</span> A photo gallery is coming.</p></div>
      </div>`;
    }
    if (id === "hall") {
      body = `<div class="hall">${L.subjects.map((c) => `
        <div class="course ${c.draft ? "draft" : ""} reveal"><div class="code">${esc(c.code)}</div><h4>${esc(c.title)}</h4><span>${esc(c.where)}${c.note ? " · " + esc(c.note) : ""}</span></div>`).join("")}</div>
        <p style="color:var(--muted);margin-top:18px">Core coursework, the bachelor's thesis and lecture notes will be added here.</p>`;
    }
    if (id === "garage") {
      body = `<div class="hall">${(L.garage || []).map((g) => `
        <div class="course reveal"><div class="code" style="color:var(--ink)">${esc(g.year || "MOD")}</div><h4>${esc(g.name)}</h4><span>${esc(g.note)}</span></div>`).join("")}</div>
        <p style="color:var(--muted);margin-top:18px">Specs, mods and photos coming. I'm into engines more than is reasonable.</p>`;
    }
    app.innerHTML = `<div class="view">
      <section class="line-hero wrap" style="--c:${r.color}">
        <a class="back" href="#/rooms">← All rooms</a>
        <div class="eyebrow" style="color:${r.color}">Room · off-network</div>
        <h1 class="h-display">${esc(r.name)}</h1>
        <div class="lede"><p>${esc(r.blurb)}</p></div>
        <div class="bar"></div>
      </section>
      <section class="wrap module">${body}</section>
    </div>`;
  }

  /* ---------- timetable ---------- */
  function viewTimetable() {
    app.innerHTML = `<div class="view wrap section" style="padding-top:clamp(36px,6vw,80px)">
      <div class="section-head"><div><div class="eyebrow">Index · ${stations.length} entries</div><h2 class="h-display">Timetable</h2></div>
      <p>Everything on the network in one table, newest first. Filter it, sort it, click a row for its ticket.</p></div>
      <div class="tt-tools">
        <input id="ttq" type="search" placeholder="Filter: Flutter, award, 2023, LUMS…" aria-label="Filter timetable">
        <div class="map-tools" style="margin:0">${L.lines.map((l) => `<button class="chip" style="--c:${l.color}" data-tl="${l.id}" aria-pressed="true"><i></i>${l.short}</button>`).join("")}</div>
        <label class="tt-check"><input type="checkbox" id="ttDraft" checked> show under construction</label>
      </div>
      <div class="tt-wrap"><table class="tt">
        <thead><tr><th data-k="code">Code</th><th data-k="t" class="sorted">When ↓</th><th data-k="title">Station</th><th data-k="place">Where / what</th><th data-k="status">Status</th></tr></thead>
        <tbody></tbody></table></div>
      <p id="ttCount" style="color:var(--muted);font:500 12px var(--f-mono);letter-spacing:.1em;text-transform:uppercase"></p>
    </div>`;
    const off = new Set(); let sortK = "t", dir = -1;
    const draw = () => {
      const q = $("#ttq").value.trim().toLowerCase(), showD = $("#ttDraft").checked;
      const rows = stations.filter((s) => (showD || !s.draft) && s.lines.some((x) => !off.has(x)) && (!q || hay(s).includes(q)))
        .map((s) => ({ s, code: codeOf(s), title: s.title, place: s.place || "", status: statusOf(s), t: s.t }))
        .sort((a, b) => (a[sortK] > b[sortK] ? 1 : a[sortK] < b[sortK] ? -1 : 0) * dir);
      $(".tt tbody").innerHTML = rows.map(({ s, code, status }) => `
        <tr data-id="${s.id}" tabindex="0" class="${s.draft ? "draft" : ""}">
          <td>${s.lines.map((x) => `<span class="code-badge" style="--c:${lineById[x].color};min-width:40px;height:22px;font-size:10px">${lineById[x].short}</span>`).join(" ")} <span class="tt-n">${code.split("·")[1]}</span></td>
          <td class="tt-when">${esc(span(s))}</td>
          <td><b>${esc(s.title)}</b></td>
          <td>${esc(s.place || "")}</td>
          <td><span class="pill">${esc(status)}</span></td>
        </tr>`).join("");
      $("#ttCount").textContent = `${rows.length} of ${stations.length} shown`;
    };
    $("#ttq").addEventListener("input", draw);
    $("#ttDraft").addEventListener("change", draw);
    $$("[data-tl]").forEach((b) => b.addEventListener("click", () => { const k = b.dataset.tl; off.has(k) ? off.delete(k) : off.add(k); b.classList.toggle("off"); b.setAttribute("aria-pressed", !off.has(k)); draw(); }));
    $$(".tt th").forEach((th) => th.addEventListener("click", () => {
      const k = th.dataset.k; dir = sortK === k ? -dir : 1; sortK = k;
      $$(".tt th").forEach((x) => { x.classList.remove("sorted"); x.textContent = x.textContent.replace(/ [↑↓]$/, ""); });
      th.classList.add("sorted"); th.textContent += dir === 1 ? " ↑" : " ↓"; draw();
    }));
    $(".tt tbody").addEventListener("click", (e) => { const tr = e.target.closest("tr"); if (tr) openTicket(tr.dataset.id); });
    $(".tt tbody").addEventListener("keydown", (e) => { const tr = e.target.closest("tr"); if (tr && e.key === "Enter") openTicket(tr.dataset.id); });
    draw();
  }

  /* ---------- pass (CV) ---------- */
  function viewPass() {
    const work = byLine.work.filter((s) => !s.draft && !s.tags?.includes("Award") && !s.tags?.includes("Essay")).reverse();
    const edu = ["lums-ms", "fast-bs"].map((id) => stnById[id]).filter(Boolean);
    const lead = byLine.study.filter((s) => /Society|Leadership|IEEE|Literature/.test((s.tags || []).join(" "))).reverse();
    const awards = stations.filter((s) => s.tags?.includes("Award")).reverse();
    const pubs = byLine.ink.filter((s) => !s.draft);
    const proj = ["gta-lums", "tu95", "pemlim", "smart-agri", "between", "client-apps"].map((id) => stnById[id]).filter(Boolean);
    const item = (s) => `<div class="cv-item"><div class="when">${esc(span(s))}</div><div><h3>${esc(s.title)}</h3><div class="place">${esc(s.place || "")}</div><p>${esc(s.body)}</p></div></div>`;
    app.innerHTML = `<div class="view wrap section" style="padding-top:clamp(36px,6vw,80px)">
      <div class="section-head"><div><div class="eyebrow">Curriculum vitae</div><h2 class="h-display">Travel pass</h2></div>
        <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn" onclick="window.print()">Print / save PDF</button><a class="btn outline" href="mailto:${esc(L.person.email)}">Email me</a></div></div>
      <div class="cv">
        <div>${passCard()}
          <div class="cv-block" style="margin-top:28px"><h2>Languages</h2>${L.languages.filter((g) => g.level >= 1).map((g) => `<div style="display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid var(--rule)"><b>${esc(g.name)}</b><span style="color:var(--muted);font-size:14px">${esc(g.note.split("·")[0])}</span></div>`).join("")}</div>
          <div class="cv-block"><h2>Elsewhere</h2>${L.person.socials.map((s) => `<div style="padding:6px 0;border-bottom:1px solid var(--rule)"><a href="${esc(s.href)}" target="_blank" rel="noopener">${esc(s.label)} ↗</a></div>`).join("")}</div>
        </div>
        <div>
          <p style="font-size:clamp(18px,2vw,22px);line-height:1.45;margin:0 0 36px">Software engineer delivering production systems end to end: AI backends and agents, native and cross-platform mobile apps, cloud architecture on Azure, Power BI analytics, and sensor-driven IoT builds on ESP32 and Arduino. I'm also a published novelist.</p>
          <div class="cv-block"><h2>Experience</h2>${work.map(item).join("")}</div>
          <div class="cv-block"><h2>Education</h2>${edu.map(item).join("")}</div>
          <div class="cv-block"><h2>Selected projects</h2>${proj.map(item).join("")}</div>
          <div class="cv-block"><h2>Publications</h2>${pubs.map(item).join("")}</div>
          <div class="cv-block"><h2>Leadership</h2>${lead.map(item).join("")}</div>
          <div class="cv-block"><h2>Awards</h2>${awards.map(item).join("")}</div>
          <div class="cv-block"><h2>Skills</h2><div class="skills">${SKILLS.map((s) => `<span>${s}</span>`).join("")}</div></div>
        </div>
      </div>
    </div>`;
  }

  /* ======================================================
     THE MAP
     ====================================================== */
  function renderMap(host) {
    const LANE = 96, TOP = 128, X0 = 120, PPY = 240, GAP = 92;
    const minY = Math.floor(stations[0].t);
    const laneOf = Object.fromEntries(L.lines.map((l, i) => [l.id, TOP + i * LANE + 40]));
    const lastX = {}; let shift = 0;
    const pos = {}; const ticks = []; let nextYear = minY;
    const tx = (t) => X0 + (t - minY) * PPY;
    const today = nowDec(); let todayX = null;
    for (const s of stations) {
      while (nextYear <= s.t) { ticks.push([nextYear, tx(nextYear) + shift]); nextYear++; }
      if (todayX == null && s.t > today) todayX = tx(today) + shift;
      const lanes = s.lines;
      const need = Math.max(...lanes.map((id) => (lastX[id] ?? -1e9) + GAP));
      let x = tx(s.t) + shift;
      if (need > x) { shift += need - x; x = need; }
      lanes.forEach((id) => (lastX[id] = x));
      pos[s.id] = { x, y: laneOf[s.lines[0]] };
    }
    if (todayX == null) todayX = tx(today) + shift;
    const endX = Math.max(...Object.values(pos).map((p) => p.x), todayX) + 150;
    while (tx(nextYear) + shift < endX) { ticks.push([nextYear, tx(nextYear) + shift]); nextYear++; }
    const H = TOP + L.lines.length * LANE + 40;

    const path = (pts) => {
      let d = `M${pts[0].x},${pts[0].y}`;
      for (let i = 1; i < pts.length; i++) {
        const p = pts[i - 1], q = pts[i], dy = Math.abs(q.y - p.y), dx = q.x - p.x;
        if (dy === 0 || dx <= dy) { d += ` L${q.x},${q.y}`; continue; }
        if (p.own === false && q.own !== false) d += ` L${p.x + dy},${q.y} L${q.x},${q.y}`;
        else d += ` L${q.x - dy},${p.y} L${q.x},${q.y}`;
      }
      return d;
    };

    let svg = `<svg width="${endX}" height="${H}" viewBox="0 0 ${endX} ${H}" role="img" aria-label="Transit map of Harris Basra's life, ${L.lines.length} lines">`;
    // year grid
    ticks.forEach(([y, x]) => { svg += `<line class="grid-year" x1="${x}" x2="${x}" y1="44" y2="${H - 10}"/><text class="year-label" x="${x + 6}" y="40">${y}</text>`; });
    // today
    svg += `<g class="today"><line x1="${todayX}" x2="${todayX}" y1="52" y2="${H - 10}"/><rect x="${todayX - 46}" y="${H - 30}" width="92" height="18" rx="4"/><text x="${todayX}" y="${H - 17}" text-anchor="middle" style="fill:#fff">YOU ARE HERE</text></g>`;
    // tracks
    L.lines.forEach((l) => {
      const st = byLine[l.id]; if (!st.length) return;
      const y = laneOf[l.id];
      const pts = [{ x: pos[st[0].id].x - 44, y, own: true }, ...st.map((s) => ({ x: pos[s.id].x, y: pos[s.id].y, own: pos[s.id].y === y }))];
      const realEnd = st.filter((s) => !s.draft);
      const lastReal = realEnd.length ? st.indexOf(realEnd[realEnd.length - 1]) + 2 : 1;
      const solid = pts.slice(0, lastReal), dash = pts.slice(lastReal - 1);
      if (solid.length > 1) svg += `<path class="track" data-l="${l.id}" stroke="${l.color}" d="${path(solid)}"/>`;
      const last = pts[pts.length - 1];
      dash.push({ x: endX - 30, y, own: true });
      if (dash.length > 1) svg += `<path class="track-tail" data-l="${l.id}" stroke="${l.color}" d="${path(dash)}"/>`;
      svg += `<g class="line-badge" data-l="${l.id}"><rect x="${pts[0].x - 64}" y="${y - 12}" width="54" height="24" fill="${l.color}"/><text x="${pts[0].x - 37}" y="${y + 4.5}" text-anchor="middle">${l.short}</text></g>`;
      void last;
    });
    // stations
    stations.forEach((s) => {
      const { x, y } = pos[s.id];
      const c = lineById[s.lines[0]].color;
      const name = s.title.length > 24 ? s.title.slice(0, 22) + "…" : s.title;
      svg += `<g class="stn ${s.draft ? "draft" : ""} ${s.lines.length > 1 ? "ix" : ""}" data-id="${s.id}" data-lines="${s.lines.join(" ")}" tabindex="0" role="button" aria-label="${esc(s.title)}, ${esc(fmt(s.date, s.approx))}">
        <circle class="dot" cx="${x}" cy="${y}" r="${s.lines.length > 1 ? 11 : 8.5}" stroke="${c}"/>
        <text class="name" transform="translate(${x + 6},${y - 15}) rotate(-32)">${esc(name)}</text>
        <text class="date" x="${x}" y="${y + 26}" text-anchor="middle">${s.tba ? "TBA" : esc(fmt(s.date).replace(/^\d+ /, ""))}</text>
      </g>`;
    });
    svg += `</svg>`;
    host.innerHTML = svg;
    const svgEl = $("svg", host);
    const shell = host.parentElement;
    $(".lane-tags", shell)?.remove();
    shell.insertAdjacentHTML("beforeend", `<div class="lane-tags" aria-hidden="true">${L.lines.map((l) => `<a href="#/line/${l.id}" tabindex="-1" style="top:${laneOf[l.id] - 11}px;--c:${l.color}">${l.short}</a>`).join("")}</div>`);

    // interactions
    const hot = (ids) => {
      svgEl.classList.toggle("focus", !!ids);
      $$(".track,.track-tail,.stn", svgEl).forEach((n) => {
        const ls = (n.dataset.lines || n.dataset.l || "").split(" ");
        n.classList.toggle("hot", !!ids && ls.some((x) => ids.includes(x)));
      });
    };
    $$(".stn", svgEl).forEach((g) => {
      g.addEventListener("mouseenter", () => hot(g.dataset.lines.split(" ")));
      g.addEventListener("mouseleave", () => hot(null));
      g.addEventListener("focus", () => hot(g.dataset.lines.split(" ")));
      g.addEventListener("blur", () => hot(null));
      g.addEventListener("click", () => { if (!dragged) openTicket(g.dataset.id); });
      g.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openTicket(g.dataset.id); } });
    });
    $$(".line-badge", svgEl).forEach((b) => {
      b.style.cursor = "pointer";
      b.addEventListener("mouseenter", () => hot([b.dataset.l]));
      b.addEventListener("mouseleave", () => hot(null));
      b.addEventListener("click", () => (location.hash = `#/line/${b.dataset.l}`));
    });
    // drag to pan
    let down = false, sx = 0, sl = 0, dragged = false;
    host.addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse") return; down = true; dragged = false; sx = e.clientX; sl = host.scrollLeft; });
    window.addEventListener("pointermove", (e) => { if (!down) return; const dx = e.clientX - sx; if (Math.abs(dx) > 4) { dragged = true; host.classList.add("dragging"); } host.scrollLeft = sl - dx; });
    window.addEventListener("pointerup", () => { down = false; host.classList.remove("dragging"); setTimeout(() => (dragged = false), 0); });
    // start near "today"
    requestAnimationFrame(() => { host.scrollLeft = Math.max(0, todayX - host.clientWidth * 0.72); });
    host.__hot = hot;
  }

  function bindLegend() {
    const off = new Set();
    $$("#legend .chip").forEach((b) => {
      const id = b.dataset.line;
      b.addEventListener("click", () => {
        off.has(id) ? off.delete(id) : off.add(id);
        b.classList.toggle("off", off.has(id)); b.setAttribute("aria-pressed", !off.has(id));
        $$(`#mapScroll [data-l="${id}"]`).forEach((n) => (n.style.display = off.has(id) ? "none" : ""));
        $$("#mapScroll .stn").forEach((g) => (g.style.display = g.dataset.lines.split(" ").every((x) => off.has(x)) ? "none" : ""));
      });
      b.addEventListener("mouseenter", () => $("#mapScroll").__hot?.([id]));
      b.addEventListener("mouseleave", () => $("#mapScroll").__hot?.(null));
    });
  }

  /* ======================================================
     TICKET DRAWER
     ====================================================== */
  const tWrap = $("#ticket"), tEl = $(".ticket", tWrap);
  let lastFocus = null;
  function openTicket(id, lineId) {
    const s = stnById[id]; if (!s) return;
    const l = lineById[lineId && s.lines.includes(lineId) ? lineId : s.lines[0]];
    const st = byLine[l.id], i = st.indexOf(s), prev = st[i - 1], next = st[i + 1];
    const others = s.lines.filter((x) => x !== l.id);
    tEl.style.setProperty("--c", l.color);
    tEl.innerHTML = `
      <div class="t-band"><b>${esc(l.name)}</b><button class="t-close" data-close aria-label="Close ticket">×</button></div>
      <div class="t-body">
        <div class="t-code">${codeOf(s, l.id)} · ADMIT ONE</div>
        <h2 id="ticketTitle">${esc(s.title)}</h2>
        <div class="t-place">${esc(s.place || "")}</div>
        ${s.cover ? `<div class="cover"><small>Harris Khalid</small><b>${esc(s.title)}</b><small>A novel</small></div>` : ""}
        <div class="t-perf"></div>
        <dl class="t-meta">
          <div><dt>Date</dt><dd>${esc(span(s))}</dd></div>
          <div><dt>Status</dt><dd>${esc(statusOf(s))}</dd></div>
          <div><dt>Platform</dt><dd>${i + 1} of ${st.length}</dd></div>
        </dl>
        <div class="t-perf"></div>
        ${s.draft ? `<p><span class="under">⚠ Under construction</span></p>` : ""}
        <p class="t-text">${esc(s.body)}</p>
        ${s.tags?.length ? `<div style="display:flex;gap:6px;flex-wrap:wrap">${s.tags.map((t) => `<span class="pill">${esc(t)}</span>`).join("")}</div>` : ""}
        <div class="t-links">
          ${(s.links || []).map((k) => `<a class="btn ${/Play/.test(k.label) ? "line" : ""}" href="${esc(k.href)}" target="_blank" rel="noopener">${esc(k.label)} ↗</a>`).join("")}
          <button class="btn outline" data-copy="${location.origin}${location.pathname}#/s/${s.id}">Copy link</button>
        </div>
        ${others.length ? `<div class="xfer" style="margin-top:18px;display:flex;gap:6px;align-items:center;flex-wrap:wrap;font:500 11px var(--f-mono);letter-spacing:.1em;text-transform:uppercase;color:var(--muted)">Interchange · change for ${others.map((o) => `<button class="chip" style="--c:${lineById[o].color}" data-switch="${o}"><i></i>${esc(lineById[o].name)}</button>`).join("")}</div>` : ""}
      </div>
      <div class="t-nav">
        <button ${prev ? `data-go="${prev.id}"` : "disabled"}><small>← Previous stop</small><span>${prev ? esc(prev.title) : "Terminus"}</span></button>
        <button class="next" ${next ? `data-go="${next.id}"` : "disabled"}><small>Next stop →</small><span>${next ? esc(next.title) : "End of the line, for now"}</span></button>
      </div>`;
    $$("[data-go]", tEl).forEach((b) => b.addEventListener("click", () => openTicket(b.dataset.go, l.id)));
    $$("[data-switch]", tEl).forEach((b) => b.addEventListener("click", () => openTicket(s.id, b.dataset.switch)));
    $$("[data-copy]", tEl).forEach((b) => b.addEventListener("click", async () => { try { await navigator.clipboard.writeText(b.dataset.copy); b.textContent = "Copied ✓"; } catch { b.textContent = b.dataset.copy; } }));
    if (!tWrap.classList.contains("open")) lastFocus = document.activeElement;
    tWrap.classList.add("open"); tWrap.setAttribute("aria-hidden", "false");
    tEl.scrollTop = 0;
    $(".t-close", tEl).focus({ preventScroll: true });
  }
  function closeTicket(silent) {
    if (!tWrap.classList.contains("open")) return;
    tWrap.classList.remove("open"); tWrap.setAttribute("aria-hidden", "true");
    if (!silent && location.hash.startsWith("#/s/")) { history.replaceState(null, "", "#/"); lastRoute = "#/"; }
    if (!silent) lastFocus?.focus?.({ preventScroll: true });
  }
  tWrap.addEventListener("click", (e) => { if (e.target.closest("[data-close]")) closeTicket(); });

  /* ======================================================
     SEARCH PALETTE
     ====================================================== */
  const pal = $("#palette"), pin = $("#paletteInput"), plist = $("#paletteList");
  const hay = (s) => [s.title, s.place, s.body, ...(s.tags || []), ...s.lines.map((x) => lineById[x].name), s.date].join(" ").toLowerCase();
  const index = [
    ...L.lines.map((l) => ({ kind: "line", label: l.name, sub: l.blurb, badge: l.short, color: l.color, go: () => (location.hash = `#/line/${l.id}`), h: (l.name + " " + l.blurb).toLowerCase() })),
    ...ROOMS.map((r) => ({ kind: "room", label: r.name, sub: r.blurb, badge: "RM", color: r.color, go: () => (location.hash = `#/room/${r.id}`), h: (r.name + " " + r.blurb + " room").toLowerCase() })),
    { kind: "page", label: "Timetable", sub: "Every station in a table", badge: "IDX", color: "#121212", go: () => (location.hash = "#/timetable"), h: "timetable index table list all" },
    { kind: "page", label: "Travel pass (CV)", sub: "Printable CV", badge: "CV", color: "#121212", go: () => (location.hash = "#/pass"), h: "cv resume pass print experience" },
    ...stations.map((s) => ({ kind: "stn", label: s.title, sub: s.place, badge: lineById[s.lines[0]].short, color: lineById[s.lines[0]].color, date: s.tba ? "TBA" : fmt(s.date, s.approx), go: () => openTicket(s.id), h: hay(s) }))
  ];
  let sel = 0, results = [];
  function openPalette() { pal.classList.add("open"); pal.setAttribute("aria-hidden", "false"); pin.value = ""; filterPalette(); pin.focus(); }
  function closePalette() { pal.classList.remove("open"); pal.setAttribute("aria-hidden", "true"); }
  function filterPalette() {
    const q = pin.value.trim().toLowerCase();
    results = (q ? index.filter((x) => q.split(/\s+/).every((w) => x.h.includes(w) || x.label.toLowerCase().includes(w))) : index.filter((x) => x.kind !== "stn").concat(index.filter((x) => x.kind === "stn").slice(-6).reverse())).slice(0, 40);
    sel = 0; drawPalette();
  }
  function drawPalette() {
    plist.innerHTML = results.length ? results.map((r, i) => `
      <li role="option" class="${i === sel ? "on" : ""}" data-i="${i}" aria-selected="${i === sel}">
        <span class="code-badge" style="--c:${r.color}">${esc(r.badge)}</span>
        <span><b>${esc(r.label)}</b><br><small>${esc(r.sub || "")}</small></span>
        <em>${esc(r.date || r.kind)}</em>
      </li>`).join("") : `<li class="empty">No station by that name. Maybe it's still under construction.</li>`;
    $("li.on", plist)?.scrollIntoView({ block: "nearest" });
  }
  pin.addEventListener("input", filterPalette);
  pin.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown") { sel = Math.min(results.length - 1, sel + 1); drawPalette(); e.preventDefault(); }
    if (e.key === "ArrowUp") { sel = Math.max(0, sel - 1); drawPalette(); e.preventDefault(); }
    if (e.key === "Enter" && results[sel]) { closePalette(); results[sel].go(); }
  });
  plist.addEventListener("click", (e) => { const li = e.target.closest("[data-i]"); if (li) { closePalette(); results[+li.dataset.i].go(); } });
  pal.addEventListener("click", (e) => { if (e.target.matches("[data-close]")) closePalette(); });
  $("#searchBtn").addEventListener("click", openPalette);

  document.addEventListener("keydown", (e) => {
    const typing = /input|textarea/i.test(document.activeElement?.tagName);
    if ((e.key === "/" && !typing) || (e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey))) { e.preventDefault(); openPalette(); }
    if (e.key === "Escape") { if (pal.classList.contains("open")) closePalette(); else closeTicket(); }
  });

  /* ======================================================
     THEME, BUNNY, REVEAL, FOOTER
     ====================================================== */
  const root = document.documentElement;
  const setTheme = (t) => { root.dataset.theme = t; localStorage.setItem("theme", t); $('meta[name="theme-color"]').content = t === "night" ? "#0D0E11" : "#F3F0E8"; };
  setTheme(localStorage.getItem("theme") || (matchMedia("(prefers-color-scheme: dark)").matches ? "night" : "day"));
  $("#themeBtn").addEventListener("click", () => setTheme(root.dataset.theme === "night" ? "day" : "night"));

  const bunny = $("#bunny"); let pokes = 0;
  bunny.addEventListener("click", () => {
    bunny.classList.remove("hop"); void bunny.offsetWidth; bunny.classList.add("hop");
    bunny.style.left = 5 + Math.random() * 85 + "%";
    if (++pokes === 3) { pokes = 0; location.hash = "#/room/burrow"; }
  });

  let io;
  function setupReveal() {
    io?.disconnect();
    io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" });
    $$(".reveal").forEach((n) => io.observe(n));
  }

  $("#year").textContent = new Date().getFullYear();
  $("#updated").textContent = fmt(L.updated);
  $("#footLinks").innerHTML = L.person.socials.map((s) => `<a href="${esc(s.href)}" target="_blank" rel="noopener">${esc(s.label)}</a>`).join("") + `<a href="mailto:${esc(L.person.email)}">Email</a>`;

  console.log("%c HB %c The Lifeline: view the source, it's all hand-written. github.com/harrisbasra", "background:#1747C9;color:#fff;font-weight:900;padding:2px 6px", "color:#F0471E");

  route();
})();
