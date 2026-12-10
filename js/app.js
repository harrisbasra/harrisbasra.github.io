/* ==========================================================
   THE LIFELINE · app.js
   Vanilla JS, no build step. Reads window.LIFE (data/life.js)
   and window.PHOTOS (data/photos.js, generated).
   ========================================================== */
(() => {
  "use strict";
  const L = window.LIFE;
  const PHOTOS = window.PHOTOS || {};
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const ext = (h) => /^https?:/.test(h) ? ' target="_blank" rel="noopener"' : "";

  /* ---------- dates ---------- */
  const nowDec = () => { const n = new Date(); return n.getFullYear() + (n.getMonth() + (n.getDate() - 1) / 31) / 12; };
  function dec(d) {
    if (!d || d === "present") return nowDec();
    const parts = String(d).split("-").map(Number);
    const [y, m = 6.5, day = 1] = parts;
    return y + ((parts.length > 1 ? m - 1 : 5.5) + (day - 1) / 31) / 12;
  }
  function fmt(d, approx) {
    if (!d) return "";
    if (d === "present") return "now";
    const p = String(d).split("-");
    const s = p.length === 1 ? p[0] : p.length === 2 ? `${MONTHS[+p[1] - 1]} ${p[0]}` : `${+p[2]} ${MONTHS[+p[1] - 1]} ${p[0]}`;
    return (approx ? "c. " : "") + s;
  }
  const span = (s) => s.tba ? "Date TBA" : s.until ? `${fmt(s.date, s.approx)} – ${fmt(s.until)}` : fmt(s.date, s.approx);
  const short = (s) => { const p = String(s.date).split("-"); return p.length === 1 ? p[0] : `${MONTHS[+p[1] - 1]} ${p[0]}`; };

  /* ---------- derived ---------- */
  const lineById = Object.fromEntries(L.lines.map((l) => [l.id, l]));
  const stations = L.stations.map((s) => ({ ...s, t: dec(s.date) })).sort((a, b) => a.t - b.t);
  const stnById = Object.fromEntries(stations.map((s) => [s.id, s]));
  const byLine = Object.fromEntries(L.lines.map((l) => [l.id, stations.filter((s) => s.lines.includes(l.id))]));
  const codeOf = (s, lineId = s.lines[0]) => `${lineById[lineId].short}·${String(byLine[lineId].indexOf(s) + 1).padStart(2, "0")}`;
  const statusOf = (s) => s.draft ? "Under construction" : s.until === "present" ? "In service" : s.t > nowDec() ? "Scheduled" : "Arrived";
  const colorOf = (s) => lineById[s.lines[0]].color;
  const live = stations.filter((s) => !s.draft);

  const ROOMS = [
    { id: "tongues", name: "Tongues", g: "ع", blurb: "Languages I speak, read and am still mangling.", c: "#C2185B" },
    { id: "burrow", name: "The Burrow", g: "✿", blurb: "Two wild rabbits, breed unknown.", c: "#9C7A54" },
    { id: "garage", name: "Garage", g: "’93", blurb: "A 1993 Lancer and a modified KPR.", c: "#46443F" },
    { id: "hall", name: "Lecture Hall", g: "§", blurb: "Subjects I studied, with notes when they exist.", c: "#6D3CF0" }
  ];
  const SKILLS = ["Python", "Dart / Flutter", "Kotlin", "Swift / SwiftUI", "C# / .NET", "C / C++", "Java", "SQL", "React", "FastAPI", "Azure", "AWS", "Firebase", "Supabase", "Docker", "Power BI", "n8n", "RAG & agents", "Computer vision", "TensorFlow", "ESP32 / Arduino", "three.js"];

  /* ---------- router ---------- */
  const app = $("#app");
  const routes = [
    [/^#?\/?$/, () => viewHome()],
    [/^#\/research$/, () => viewResearch()],
    [/^#\/work$/, () => viewWork()],
    [/^#\/lines$/, () => viewLines()],
    [/^#\/line\/([\w-]+)$/, (m) => viewLine(m[1])],
    [/^#\/rooms$/, () => viewRooms()],
    [/^#\/room\/([\w-]+)$/, (m) => viewRoom(m[1])],
    [/^#\/timetable$/, () => viewTimetable()],
    [/^#\/(cv|pass)$/, () => viewCV()],
    [/^#\/s\/([\w-]+)$/, (m) => { viewHome(); openTicket(m[1]); }]
  ];
  let lastRoute = null;
  function route() {
    const h = location.hash || "#/";
    if (h === lastRoute) return;
    lastRoute = h;
    closeTicket(true);
    const hit = routes.find(([re]) => re.test(h));
    hit ? hit[1](h.match(hit[0])) : viewHome();
    const seg = h.split("/")[1] || "home";
    const nav = { line: "lines", room: "lines", rooms: "lines", s: "home", pass: "cv", "": "home" }[seg] || seg;
    $$(".topnav a").forEach((a) => a.classList.toggle("on", a.dataset.nav === nav));
    document.title = h === "#/" || !h ? "Harris Basra" : `${$("h1")?.textContent?.trim() || "Harris Basra"} · Harris Basra`;
    if (!h.startsWith("#/s/")) window.scrollTo({ top: 0, behavior: "instant" });
    setupReveal();
    bindPhotos();
  }
  window.addEventListener("hashchange", route);

  const secHead = (label, title, sub, more) => `
    <div class="sec-head reveal"><span class="label">${label}</span>
      <div><h2>${title}</h2>${sub ? `<p>${sub}</p>` : ""}</div>
      ${more ? `<a class="more" href="${more[0]}">${more[1]} →</a>` : "<span></span>"}</div>`;

  /* ======================================================
     HOME
     ====================================================== */
  function viewHome() {
    const p = L.person;
    const news = live.filter((s) => s.t <= nowDec() + 0.01 && String(s.date).split("-").length > 1).slice(-7).reverse();
    const feat = stations.filter((s) => s.featured).sort((a, b) => b.t - a.t);
    app.innerHTML = `<div class="view">
      <section class="wrap intro">
        <div>
          <h1>Harris Basra</h1>
          <p class="roles"><span>Software engineer</span><span>MS AI · LUMS</span><span>Novelist</span><span>Lahore</span></p>
          <p class="bio">I build production software end to end: AI backends and agents, mobile apps, cloud on Azure. These days I'm a full-stack developer at <a href="#/line/work">KCube AI</a> and a graduate student in artificial intelligence at <a href="#/research">LUMS</a>, heading toward edge AI and a PhD. I also <a href="#/line/ink">write fiction</a>, build <a href="#/line/arcade">browser games</a> when I'm bored, and run <a href="#/line/stride">slowly but more often</a>.</p>
          <p class="bio" style="font-size:15.5px;color:var(--muted);margin-top:14px">This site is my life drawn as a transit map. Each part of it is a line and each milestone is a station. Start with the <a href="#/" data-scroll="map">map</a>, or press <kbd>/</kbd> to search.</p>
          <div class="links">
            <a class="btn" href="#/cv">CV</a>
            <a class="btn ghost" href="mailto:${esc(p.email)}">Email</a>
            ${p.socials.slice(0, 3).map((s) => `<a class="btn ghost" href="${esc(s.href)}"${ext(s.href)}>${esc(s.label)}</a>`).join("")}
          </div>
          <nav class="mobile-nav">${["research", "work", "lines", "timetable"].map((n) => `<a class="chip" href="#/${n}">${n[0].toUpperCase() + n.slice(1)}</a>`).join("")}</nav>
        </div>
        <figure class="portrait" style="margin:0">
          <img src="${esc(p.photo)}" alt="Portrait of ${esc(p.name)}" width="236" height="295">
          <figcaption><span>${esc(p.city)}</span><span class="live" id="clock">--:--</span></figcaption>
        </figure>
      </section>

      <section class="wrap section">
        ${secHead("Right now", "Departures", "", null)}
        <dl class="now sec-body reveal">${L.now.map((n) => `
          <div><dt><span>${esc(n.what)}</span><span class="st" data-s="${esc(n.status)}">${esc(n.status)}</span></dt><dd>${esc(n.dest)}</dd></div>`).join("")}</dl>
      </section>

      <section class="wrap section">
        ${secHead("News", "Recently, on the network", "", ["#/timetable", "Full timetable"])}
        <ul class="news sec-body reveal">${news.map((s) => `
          <li data-open="${s.id}" tabindex="0"><span class="d">${esc(short(s))}</span><span class="dot" style="--c:${colorOf(s)}"></span>
          <span><span class="t">${esc(s.title)}</span> <span class="p">· ${esc(s.place || "")}</span></span></li>`).join("")}</ul>
      </section>

      <section class="wrap section">
        ${secHead("Research", "Interests &amp; publications", "", ["#/research", "Research page"])}
        <div class="sec-body reveal">
          <p class="statement">${esc(L.research.statement)}</p>
          <div class="interests">${L.research.interests.map((i) => `<span>${esc(i)}</span>`).join("")}</div>
          ${pubList()}
        </div>
      </section>

      <section class="wrap section">
        ${secHead("Selected work", "Things I've built and shipped", "", ["#/work", "All work"])}
        <div class="cards sec-body reveal" style="margin-left:0">${feat.map(card).join("")}</div>
      </section>

      <section class="wrap section" id="map">
        ${secHead("Fig. 1", "The network", "Time runs left to right. Each line is a part of my life and each station is a moment in it. Hover a line to follow it, or click a station for its ticket.", ["#/lines", "All lines"])}
        <figure class="figure reveal">
          <div class="map-tools" id="legend">${L.lines.map((l) => `<button class="chip" style="--c:${l.color}" data-line="${l.id}" aria-pressed="true"><i></i>${esc(l.name.replace(" Line", ""))}</button>`).join("")}</div>
          <div class="map-shell"><div class="map-scroll" id="mapScroll" tabindex="0" aria-label="Network map; scroll horizontally"></div><div class="map-fade l"></div><div class="map-fade r"></div></div>
          <figcaption class="cap"><span><b>Fig. 1.</b> ${L.lines.length} lines, ${live.length} stations, ${stations.length - live.length} under construction (dashed). Ringed stations are interchanges.</span><span>drag ↔</span></figcaption>
        </figure>
      </section>

      <section class="wrap section">
        ${secHead("Directory", "Lines", "Every line has its own page.", null)}
        <div class="reveal">${lineList()}</div>
      </section>

      <section class="wrap section">
        ${secHead("Off the map", "Rooms", "Some things aren't journeys, they're places.", null)}
        <div class="reveal">${roomCards()}</div>
      </section>
    </div>`;
    renderMap($("#mapScroll"));
    bindLegend();
    $$("[data-scroll]").forEach((a) => a.addEventListener("click", (e) => { e.preventDefault(); document.getElementById(a.dataset.scroll)?.scrollIntoView({ behavior: "smooth" }); }));
    bindOpeners();
    startClock();
  }

  function pubList() {
    const fyp = stnById["emotionpulse"], book = stnById["rising-sun"];
    return `<ol class="pubs">
      <li><div><div class="au">M. Harris Bin Khalid, Azma Amir, Hadia Ahmad.</div>
        <div class="ti">EmotionPulse: Multi-modal depression detection from text, facial expressions and phone-usage behaviour.</div>
        <div class="ve">BS Final Year Project report, FAST-NUCES Lahore, 2025. Supervisor: Mubashar Hussain.</div>
        <div class="lk"><a href="assets/docs/emotionpulse-fyp.pdf" target="_blank">PDF</a><a href="#" data-open="${fyp?.id}">Summary</a></div></div></li>
      <li><div><div class="au">Harris Khalid.</div>
        <div class="ti">Rising Sun &amp; A Flag.</div>
        <div class="ve">Novel. Published 1 March 2026.</div>
        <div class="lk"><a href="https://www.amazon.com/dp/B0GPR62X1Z" target="_blank" rel="noopener">Amazon</a><a href="#" data-open="${book?.id}">About the book</a></div></div></li>
    </ol>`;
  }

  function card(s) {
    const l = lineById[s.lines[0]];
    const main = (s.links || [])[0];
    return `<article class="card" data-open="${s.id}" tabindex="0" style="--c:${l.color}">
      <span class="stripe"></span>
      <div class="top"><span>${esc(l.name.replace(" Line", ""))}</span><span>${esc(short(s))}</span></div>
      <h3>${esc(s.title)}</h3>
      <div class="place">${esc(s.place || "")}</div>
      <p>${esc(s.body)}</p>
      ${main ? `<div class="acts"><a class="btn ${s.play ? "line" : "ghost"} sm" href="${esc(s.play || main.href)}"${ext(s.play || main.href)}>${s.play ? "▶ Play" : esc(main.label)}</a></div>` : ""}
    </article>`;
  }

  function lineList() {
    return `<div class="line-list">${L.lines.map((l) => {
      const st = byLine[l.id], d = st.filter((s) => s.draft).length;
      return `<a class="line-row" href="#/line/${l.id}">
        <span class="code-badge" style="--c:${l.color}">${l.short}</span>
        <span class="line-name">${esc(l.name)}</span>
        <span class="line-blurb">${esc(l.blurb)}</span>
        <span class="line-count">${st.length - d} stations${d ? ` · ${d} soon` : ""}</span>
        <span class="line-arrow" aria-hidden="true">→</span></a>`;
    }).join("")}</div>`;
  }
  const roomCards = () => `<div class="rooms">${ROOMS.map((r) => `<a class="room" href="#/room/${r.id}" style="--c:${r.c}"><div class="g">${r.g}</div><h3>${esc(r.name)}</h3><p>${esc(r.blurb)}</p></a>`).join("")}</div>`;

  function startClock() {
    const el = $("#clock"); if (!el) return;
    const f = () => { el.textContent = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Karachi" }).format(new Date()) + " PKT"; };
    f(); clearInterval(window.__clk); window.__clk = setInterval(f, 15000);
  }

  /* ======================================================
     RESEARCH
     ====================================================== */
  function viewResearch() {
    const fyp = stnById["emotionpulse"];
    const lead = byLine.study.filter((s) => /Society|Leadership|IEEE|Literature|Award|Speech|Debate/.test((s.tags || []).join(" "))).reverse();
    app.innerHTML = `<div class="view">
      <header class="wrap page-head" style="--c:#6D3CF0">
        <div class="kicker">Research</div>
        <h1>Toward <em>edge</em> intelligence</h1>
        <div class="lede"><p>${esc(L.research.statement)}</p></div>
      </header>
      <section class="wrap section" style="padding-top:56px">
        ${secHead("Interests", "What I'm reading and building toward", "", null)}
        <div class="interests sec-body">${L.research.interests.map((i) => `<span>${esc(i)}</span>`).join("")}</div>
      </section>
      <section class="wrap section">
        ${secHead("Publications", "Reports &amp; books", "", null)}
        <div class="sec-body">${pubList()}</div>
      </section>
      <section class="wrap section">
        ${secHead("Thesis", "EmotionPulse", "BS Final Year Project · FAST-NUCES · 2024–25", ["assets/docs/emotionpulse-fyp.pdf", "Read the PDF"])}
        <div class="sec-body">
          <p class="statement" style="font-size:21px">Most depression-detection research reads what people post. EmotionPulse is built for the people who don't post: it combines three passive signals into one personal mental-health score.</p>
          <div class="stats">
            <div><b>94%</b><span>Text · fine-tuned BERT</span></div>
            <div><b>91%</b><span>Face · TensorFlow + MTCNN</span></div>
            <div><b>88%</b><span>Behaviour · tree ensembles</span></div>
            <div><b>93%</b><span>Score vs clinical assessment</span></div>
          </div>
          <p class="note">With Azma Amir and Hadia Ahmad. Supervised by Sir Mubashar Hussain. Built as a cross-platform Flutter app with in-app doctor booking. Class imbalance handled with SMOTE, plus confidence thresholds for ambiguous cases.</p>
          ${photoStrip(fyp?.id)}
        </div>
      </section>
      <section class="wrap section">
        ${secHead("Coursework", "Lecture hall", "", ["#/room/hall", "Open the hall"])}
        <div class="sec-body"><div class="interests">${L.subjects.map((c) => `<span${c.draft ? ' style="border-style:dashed;color:var(--muted)"' : ""}>${esc(c.title)} <span class="muted">· ${esc(c.where)}</span></span>`).join("")}</div></div>
      </section>
      <section class="wrap section">
        ${secHead("Service", "Leadership, talks &amp; awards", "", null)}
        <ul class="news sec-body">${lead.map((s) => `<li data-open="${s.id}" tabindex="0"><span class="d">${esc(short(s))}</span><span class="dot" style="--c:#6D3CF0"></span><span><span class="t">${esc(s.title)}</span> <span class="p">· ${esc(s.place || "")}</span></span></li>`).join("")}</ul>
      </section>
    </div>`;
    bindOpeners();
  }

  /* ======================================================
     WORK
     ====================================================== */
  function viewWork() {
    const all = stations.filter((s) => (s.lines.includes("build") || s.lines.includes("arcade") || s.featured) && !s.draft && s.lines[0] !== "ink").sort((a, b) => b.t - a.t);
    const groups = [["Games", all.filter((s) => s.lines.includes("arcade"))], ["Apps, software & research", all.filter((s) => !s.lines.includes("arcade") && !/IoT/.test((s.tags || []).join()))], ["Hardware & IoT", all.filter((s) => /IoT/.test((s.tags || []).join()))]];
    app.innerHTML = `<div class="view">
      <header class="wrap page-head" style="--c:#00915F">
        <div class="kicker">Work</div>
        <h1>Things I've <em>built</em></h1>
        <div class="lede"><p>Games, apps, a programming language and ESP32 builds. Professional experience lives on the <a href="#/line/work">Payroll Line</a> and in the <a href="#/cv">CV</a>.</p></div>
      </header>
      ${groups.map(([t, list]) => list.length ? `<section class="wrap section" style="padding-top:56px">${secHead(String(list.length).padStart(2, "0"), t, "", null)}<div class="cards">${list.map(card).join("")}</div></section>` : "").join("")}
    </div>`;
    bindOpeners();
  }

  function viewLines() {
    app.innerHTML = `<div class="view"><header class="wrap page-head"><div class="kicker">Directory</div><h1>Lines &amp; <em style="--c:var(--accent)">rooms</em></h1>
      <div class="lede"><p>${L.lines.length} lines and ${stations.length} stations, plus a few rooms that sit off the map.</p></div></header>
      <section class="wrap section" style="padding-top:48px">${lineList()}</section>
      <section class="wrap section">${secHead("Off the map", "Rooms", "", null)}${roomCards()}</section></div>`;
  }
  const viewRooms = viewLines;

  /* ======================================================
     LINE PAGE
     ====================================================== */
  function viewLine(id) {
    const l = lineById[id];
    if (!l) return viewHome();
    const st = byLine[id];
    const i = L.lines.indexOf(l), prev = L.lines[(i - 1 + L.lines.length) % L.lines.length], next = L.lines[(i + 1) % L.lines.length];
    app.innerHTML = `<div class="view">
      <header class="wrap page-head" style="--c:${l.color}">
        <a class="back" href="#/lines">← All lines</a>
        <div class="kicker"><span class="code-badge" style="--c:${l.color}">${l.short}</span>${st.length} stations</div>
        <h1>The <em>${esc(l.name.replace(" Line", ""))}</em> Line</h1>
        <div class="lede"><p>${esc(l.blurb)}</p>
          <div style="display:flex;gap:6px;flex-wrap:wrap"><a class="chip" style="--c:${prev.color}" href="#/line/${prev.id}"><i></i>← ${esc(prev.name)}</a><a class="chip" style="--c:${next.color}" href="#/line/${next.id}"><i></i>${esc(next.name)} →</a></div></div>
        <div class="rail"></div>
      </header>
      <section class="wrap">
        ${lineModule(l, st)}
        <div class="module"><h2 class="module-title">Stations, oldest first</h2>${strip(st, l)}</div>
      </section>
    </div>`;
    $$(".stop").forEach((c) => {
      c.addEventListener("click", (e) => { if (e.target.closest("a, img")) return; openTicket(c.dataset.id, id); });
      c.addEventListener("keydown", (e) => { if (e.key === "Enter") openTicket(c.dataset.id, id); });
    });
  }

  function strip(st, l) {
    return `<ol class="strip" style="--c:${l.color}">${st.map((s) => {
      const others = s.lines.filter((x) => x !== l.id);
      return `<li class="${s.draft ? "draft" : ""} ${s.lines.length > 1 ? "ix" : ""}">
        <div class="when">${esc(span(s))}</div><span class="knob" aria-hidden="true"></span>
        <div class="stop" data-id="${s.id}" tabindex="0" role="button" aria-label="Open ${esc(s.title)}">
          <div class="hd"><div><h3>${esc(s.title)}</h3><div class="place">${esc(s.place || "")}</div></div><span class="tag">${codeOf(s, l.id)}</span></div>
          ${s.draft ? `<div style="margin-top:10px"><span class="under">Under construction</span></div>` : ""}
          <p>${esc(s.body)}</p>
          ${photoStrip(s.id)}
          ${s.links?.length ? `<div class="acts">${s.links.map((k) => `<a class="btn ${/Play/.test(k.label) ? "line" : "ghost"} sm" style="--c:${l.color}" href="${esc(k.href)}"${ext(k.href)}>${esc(k.label)}</a>`).join("")}</div>` : ""}
          ${others.length ? `<div class="xfer">Change here for ${others.map((o) => `<a class="chip" style="--c:${lineById[o].color}" href="#/line/${o}"><i></i>${esc(lineById[o].name)}</a>`).join("")}</div>` : ""}
        </div></li>`;
    }).join("")}</ol>`;
  }

  function lineModule(l, st) {
    const liveSt = st.filter((s) => !s.draft);
    if (l.kind === "arcade") {
      const games = st.filter((s) => s.play);
      return `<div class="module"><h2 class="module-title">Insert cartridge · playable in your browser</h2><div class="carts">${games.map((g, i) => `
        <a class="cart" href="${esc(g.play)}" target="_blank" rel="noopener" style="--c:${["#F0471E", "#2A7DE1", "#00915F"][i % 3]}"><span class="insert">▶ PLAY</span>
        <div class="label"><small>${esc(g.place)}</small><b>${esc(g.title)}</b><small>${esc(fmt(g.date))}</small></div></a>`).join("")}</div></div>`;
    }
    if (l.kind === "ink") {
      const b = stnById["rising-sun"];
      return `<div class="module"><h2 class="module-title">On the shelf</h2><div class="book" style="--c:${l.color}">
        <img src="${esc(b.cover)}" alt="Cover of ${esc(b.title)}" width="210" height="315" loading="lazy">
        <div><div class="t-code">NOVEL · ${esc(fmt(b.date))}</div><h3>${esc(b.title)}</h3>
        <blockquote>“April 8th, 1978. The day it all began.”</blockquote>
        <p style="color:var(--ink-2);max-width:52ch">A man in a rain-lashed flat, a cassette played too quietly, and a growing sense that time is an illusion. Written purely out of love for English literature. It's my third book, and the first one I've published openly.</p>
        <div class="acts"><a class="btn" href="https://www.amazon.com/dp/B0GPR62X1Z" target="_blank" rel="noopener">Get it on Amazon</a></div></div></div></div>`;
    }
    if (l.kind === "console") {
      const T = L.trophies, fin = st.filter((s) => s.tags?.includes("Finished")).length;
      return `<div class="module"><h2 class="module-title">Trophy cabinet</h2><div class="stats">
        <div><b>${T.total}</b><span>Trophies</span></div><div><b>${fin}</b><span>Logged as finished</span></div>
        <div><b style="font-size:26px;padding-top:8px"><a href="https://psnprofiles.com/${esc(T.psn)}" target="_blank" rel="noopener">${esc(T.psn)}</a></b><span>PSN ID</span></div>
        <div><b style="font-size:26px;padding-top:8px"><a href="https://www.youtube.com/@harrisbasra" target="_blank" rel="noopener">@harrisbasra</a></b><span>YouTube</span></div></div>
        <p class="note">${esc(L.rig || "")}</p></div>`;
    }
    if (l.kind === "stride") {
      const races = st.filter((s) => s.tags?.includes("Race")).length;
      return `<div class="module"><h2 class="module-title">Personal records · from Strava</h2>
        <div class="stats">${L.prs.map(([k, v]) => `<div><b>${esc(v)}</b><span>${esc(k)}</span></div>`).join("")}</div>
        <div class="stats" style="border-top:0">
          <div><b>${L.year.km}</b><span>km in ${new Date().getFullYear()}</span></div><div><b>${esc(L.year.hours)}</b><span>Moving time</span></div>
          <div><b>${L.year.activities}</b><span>Activities</span></div><div><b>${races}</b><span>Races · medals</span></div></div>
        ${heatmap(L.activities || [])}
        <div class="legend"><span><i style="background:var(--paper-2)"></i>rest</span><span><i style="background:color-mix(in srgb,#E9A300 30%,var(--paper-2))"></i>&lt; 3 km</span><span><i style="background:color-mix(in srgb,#E9A300 60%,var(--paper-2))"></i>3–6 km</span><span><i style="background:#E9A300"></i>6 km +</span><span><i style="box-shadow:inset 0 0 0 1.5px #B4441B"></i>run day</span>
        <a href="${esc(L.strava)}" target="_blank" rel="noopener" style="margin-left:auto">Strava profile ↗</a></div></div>`;
    }
    if (l.kind === "study") return `<div class="module"><a class="room" href="#/research" style="--c:${l.color}"><div class="g">§</div><h3>Research page →</h3><p>Interests, the EmotionPulse thesis, coursework and service.</p></a></div>`;
    if (l.kind === "work") return `<div class="module"><h2 class="module-title">Toolbelt</h2><div class="skills">${SKILLS.map((s) => `<span>${s}</span>`).join("")}</div></div>`;
    if (l.kind === "build") return `<div class="module"><h2 class="module-title">Bench</h2><div class="stats">
      <div><b>${liveSt.length}</b><span>Builds logged</span></div><div><b>25+</b><span>Store releases</span></div><div><b>50+</b><span>Mobile projects</span></div><div><b>1</b><span>Own language</span></div></div></div>`;
    return "";
  }

  function heatmap(acts) {
    const days = {};
    acts.forEach(([d, t, km]) => { const o = days[d] || (days[d] = { km: 0, run: false }); o.km += km; if (t === "R") o.run = true; });
    const first = acts.length ? acts.map((a) => a[0]).sort()[0] : null;
    const end = new Date(); const start = first ? new Date(first) : new Date(end - 180 * 864e5);
    start.setDate(start.getDate() - ((start.getDay() + 6) % 7));
    let cells = "";
    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
      const k = d.toISOString().slice(0, 10), o = days[k];
      const lv = !o ? 0 : o.km < 3 ? 1 : o.km < 6 ? 2 : 3;
      cells += `<i data-l="${lv}"${o?.run ? " data-r" : ""} title="${k}${o ? ` · ${o.km.toFixed(1)} km${o.run ? " · run" : ""}` : ""}"></i>`;
    }
    return `<div class="heat" aria-label="Activity heatmap since ${first}">${cells}</div>`;
  }

  /* ---------- rooms ---------- */
  function viewRoom(id) {
    const r = ROOMS.find((x) => x.id === id);
    if (!r) return viewLines();
    let body = "";
    if (id === "tongues") body = L.languages.map((g) => `
      <div class="tongue"><div><div class="native"${g.rtl ? ' dir="rtl"' : ""}>${esc(g.native)}</div><div class="en">${esc(g.name)}</div></div>
      <div class="meter" aria-label="${g.level} of 5">${[0, 1, 2, 3, 4].map((i) => `<i style="--f:${Math.max(0, Math.min(1, g.level - i))}"></i>`).join("")}</div>
      <div class="nt">${esc(g.note)}</div></div>`).join("");
    if (id === "burrow") {
      const b = L.bunny, svg = $("#bunny svg").outerHTML;
      body = `<div class="bunnies" aria-hidden="true">${svg}${svg}</div>
        <p class="statement" style="font-size:24px">${esc(b.note)}</p>
        <div class="stats">${b.stats.map(([k, v]) => `<div><b>${esc(v)}</b><span>${esc(k)}</span></div>`).join("")}</div>
        ${gallery("burrow", "Photos of the two will go here.")}`;
    }
    if (id === "garage") body = `<div class="stats" style="grid-template-columns:repeat(2,1fr)">${(L.garage || []).map((g) => `<div><b>${esc(g.name)}</b><span>${esc(g.year ? g.year + " · " : "")}${esc(g.note)}</span></div>`).join("")}</div>
        ${gallery("garage", "Specs, mods and photos are on the way. I care about engines more than is reasonable.")}`;
    if (id === "hall") body = `<div class="stats">${L.subjects.map((c) => `<div${c.draft ? ' style="opacity:.6"' : ""}><b>${esc(c.code)}</b><span>${esc(c.title)} · ${esc(c.where)}</span></div>`).join("")}</div>
        <p class="note">FAST electives so far. LUMS MS AI coursework and lecture notes will be added as the semesters go by.</p>`;
    app.innerHTML = `<div class="view">
      <header class="wrap page-head" style="--c:${r.c}"><a class="back" href="#/lines">← Lines &amp; rooms</a>
        <div class="kicker">Room · off the map</div><h1><em>${esc(r.name)}</em></h1><div class="lede"><p>${esc(r.blurb)}</p></div><div class="rail"></div></header>
      <section class="wrap module">${body}</section></div>`;
  }

  /* ---------- photos ---------- */
  const photoStrip = (id) => (PHOTOS[id] || []).length ? `<div class="photos">${PHOTOS[id].map((src) => `<img src="${esc(src)}" alt="" loading="lazy" data-zoom>`).join("")}</div>` : "";
  const gallery = (id, empty) => (PHOTOS[id] || []).length ? `<div class="gallery">${PHOTOS[id].map((src) => `<img src="${esc(src)}" alt="" loading="lazy" data-zoom>`).join("")}</div>` : `<p class="note">${esc(empty)}</p>`;
  function bindPhotos() {
    $$("img[data-zoom]").forEach((img) => img.addEventListener("click", (e) => {
      e.stopPropagation();
      const lb = document.createElement("div"); lb.className = "lightbox"; lb.innerHTML = `<img src="${img.src}" alt="">`;
      lb.addEventListener("click", () => lb.remove()); document.body.append(lb);
    }));
  }

  /* ---------- timetable ---------- */
  function viewTimetable() {
    app.innerHTML = `<div class="view"><header class="wrap page-head"><div class="kicker">Index</div><h1>Timetable</h1>
      <div class="lede"><p>All ${stations.length} stations in one table. Filter, sort, and click a row to open its ticket.</p></div></header>
      <section class="wrap" style="margin-top:36px">
      <div class="tt-tools">
        <input id="ttq" type="search" placeholder="Filter: Flutter, award, 2023, LUMS…" aria-label="Filter timetable">
        <div class="map-tools" style="margin:0">${L.lines.map((l) => `<button class="chip" style="--c:${l.color}" data-tl="${l.id}" aria-pressed="true"><i></i>${l.short}</button>`).join("")}</div>
        <label class="tt-check"><input type="checkbox" id="ttDraft" checked> under construction</label>
      </div>
      <div class="tt-wrap"><table class="tt"><thead><tr><th data-k="code">Line</th><th data-k="t" class="sorted">When ↓</th><th data-k="title">Station</th><th data-k="place">Where / what</th><th data-k="status">Status</th></tr></thead><tbody></tbody></table></div>
      <p id="ttCount" class="note"></p></section></div>`;
    const off = new Set(); let sortK = "t", dir = -1;
    const draw = () => {
      const q = $("#ttq").value.trim().toLowerCase(), showD = $("#ttDraft").checked;
      const rows = stations.filter((s) => (showD || !s.draft) && s.lines.some((x) => !off.has(x)) && (!q || hay(s).includes(q)))
        .map((s) => ({ s, code: codeOf(s), title: s.title, place: s.place || "", status: statusOf(s), t: s.t }))
        .sort((a, b) => (a[sortK] > b[sortK] ? 1 : a[sortK] < b[sortK] ? -1 : 0) * dir);
      $(".tt tbody").innerHTML = rows.map(({ s, code, status }) => `<tr data-id="${s.id}" tabindex="0" class="${s.draft ? "draft" : ""}">
        <td>${s.lines.map((x) => `<span class="code-badge" style="--c:${lineById[x].color}">${lineById[x].short}</span>`).join(" ")}<span class="tt-n">${code.split("·")[1]}</span></td>
        <td class="tt-when">${esc(span(s))}</td><td>${esc(s.title)}</td><td class="muted">${esc(s.place || "")}</td><td><span class="tag">${esc(status)}</span></td></tr>`).join("");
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

  /* ---------- CV ---------- */
  function viewCV() {
    const p = L.person;
    const work = byLine.work.filter((s) => !s.draft && !s.tags?.includes("Award") && !s.tags?.includes("Essay")).reverse();
    const edu = ["lums-ms", "fast-bs"].map((id) => stnById[id]).filter(Boolean);
    const lead = byLine.study.filter((s) => /Society|Leadership|IEEE|Literature/.test((s.tags || []).join(" "))).reverse();
    const awards = stations.filter((s) => s.tags?.includes("Award")).reverse();
    const proj = stations.filter((s) => s.featured && s.lines[0] !== "ink").sort((a, b) => b.t - a.t);
    const item = (s) => `<div class="cv-item"><div class="when">${esc(span(s))}</div><div><h3>${esc(s.title)}</h3><div class="place">${esc(s.place || "")}</div><p>${esc(s.body)}</p></div></div>`;
    app.innerHTML = `<div class="view"><header class="wrap page-head"><div class="kicker">Curriculum vitae</div><h1>Harris <em style="--c:var(--accent)">Khalid</em></h1>
      <div class="lede"><p>Software engineer · MS AI candidate at LUMS · published novelist.</p><div class="no-print" style="display:flex;gap:8px"><button class="btn" onclick="window.print()">Print / save as PDF</button><a class="btn ghost" href="mailto:${esc(p.email)}">Email</a></div></div></header>
      <section class="wrap" style="margin-top:48px"><div class="cv">
        <aside><img src="${esc(p.photo)}" alt="">
          <p><b>${esc(p.name)}</b></p><p class="muted">${esc(p.city)}</p><p><a href="mailto:${esc(p.email)}">${esc(p.email)}</a></p><p><a href="https://harrisbasra.com">harrisbasra.com</a></p>
          <h4>Languages</h4>${L.languages.filter((g) => g.level >= 1).map((g) => `<p>${esc(g.name)} <span class="muted">· ${esc(g.note.split("·")[0].trim())}</span></p>`).join("")}
          <h4>Elsewhere</h4>${p.socials.map((s) => `<p><a href="${esc(s.href)}"${ext(s.href)}>${esc(s.label)}</a></p>`).join("")}
        </aside>
        <div>
          <p style="font-size:18px;line-height:1.6;margin:0 0 36px;color:var(--ink-2)">I deliver production systems end to end: AI backends and agents, native and cross-platform mobile apps, cloud architecture on Azure, Power BI analytics, and sensor-driven IoT builds on ESP32 and Arduino. 25+ App Store and Play Store releases. Published novelist.</p>
          <div class="cv-block"><h2>Experience</h2>${work.map(item).join("")}</div>
          <div class="cv-block"><h2>Education</h2>${edu.map(item).join("")}</div>
          <div class="cv-block"><h2>Publications</h2>${pubList()}</div>
          <div class="cv-block"><h2>Selected projects</h2>${proj.map(item).join("")}</div>
          <div class="cv-block"><h2>Leadership</h2>${lead.map(item).join("")}</div>
          <div class="cv-block"><h2>Awards</h2>${awards.map(item).join("")}</div>
          <div class="cv-block"><h2>Skills</h2><div class="skills">${SKILLS.map((s) => `<span>${s}</span>`).join("")}</div></div>
        </div></div></section></div>`;
    bindOpeners();
  }

  /* ======================================================
     MAP
     ====================================================== */
  function renderMap(host) {
    const LANE = 78, TOP = 108, X0 = 120, PPY = 230, GAP = 86;
    const minY = Math.floor(stations[0].t);
    const laneOf = Object.fromEntries(L.lines.map((l, i) => [l.id, TOP + i * LANE + 30]));
    const lastX = {}, pos = {}, ticks = [];
    let shift = 0, nextYear = minY, todayX = null;
    const tx = (t) => X0 + (t - minY) * PPY, today = nowDec();
    for (const s of stations) {
      while (nextYear <= s.t) { ticks.push([nextYear, tx(nextYear) + shift]); nextYear++; }
      if (todayX == null && s.t > today) todayX = tx(today) + shift;
      const need = Math.max(...s.lines.map((id) => (lastX[id] ?? -1e9) + GAP));
      let x = tx(s.t) + shift;
      if (need > x) { shift += need - x; x = need; }
      s.lines.forEach((id) => (lastX[id] = x));
      pos[s.id] = { x, y: laneOf[s.lines[0]] };
    }
    if (todayX == null) todayX = tx(today) + shift;
    const endX = Math.max(...Object.values(pos).map((p) => p.x), todayX) + 140;
    while (tx(nextYear) + shift < endX) { ticks.push([nextYear, tx(nextYear) + shift]); nextYear++; }
    const H = TOP + L.lines.length * LANE + 16;
    const path = (pts) => {
      let d = `M${pts[0].x},${pts[0].y}`;
      for (let i = 1; i < pts.length; i++) {
        const p = pts[i - 1], q = pts[i], dy = Math.abs(q.y - p.y), dx = q.x - p.x;
        if (dy === 0 || dx <= dy) { d += ` L${q.x},${q.y}`; continue; }
        d += p.own === false && q.own !== false ? ` L${p.x + dy},${q.y} L${q.x},${q.y}` : ` L${q.x - dy},${p.y} L${q.x},${q.y}`;
      }
      return d;
    };
    let svg = `<svg width="${endX}" height="${H}" viewBox="0 0 ${endX} ${H}" role="img" aria-label="Transit map of Harris Basra's life">`;
    ticks.forEach(([y, x]) => { svg += `<line class="grid-year" x1="${x}" x2="${x}" y1="34" y2="${H - 8}"/><text class="year-label" x="${x + 6}" y="30">${y}</text>`; });
    svg += `<g class="today"><line x1="${todayX}" x2="${todayX}" y1="34" y2="${H - 8}"/><text x="${todayX + 6}" y="${H - 12}">TODAY</text></g>`;
    L.lines.forEach((l) => {
      const st = byLine[l.id]; if (!st.length) return;
      const y = laneOf[l.id];
      const pts = [{ x: pos[st[0].id].x - 40, y, own: true }, ...st.map((s) => ({ x: pos[s.id].x, y: pos[s.id].y, own: pos[s.id].y === y }))];
      const real = st.filter((s) => !s.draft);
      const cut = real.length ? st.indexOf(real[real.length - 1]) + 2 : 1;
      const solid = pts.slice(0, cut), dash = pts.slice(cut - 1).concat([{ x: endX - 24, y, own: true }]);
      if (solid.length > 1) svg += `<path class="track" data-l="${l.id}" stroke="${l.color}" d="${path(solid)}"/>`;
      svg += `<path class="track-tail" data-l="${l.id}" stroke="${l.color}" d="${path(dash)}"/>`;
    });
    stations.forEach((s) => {
      const { x, y } = pos[s.id];
      const name = s.title.length > 24 ? s.title.slice(0, 22) + "…" : s.title;
      svg += `<g class="stn ${s.draft ? "draft" : ""} ${s.lines.length > 1 ? "ix" : ""}" data-id="${s.id}" data-lines="${s.lines.join(" ")}" tabindex="0" role="button" aria-label="${esc(s.title)}, ${esc(span(s))}">
        <circle class="dot" cx="${x}" cy="${y}" r="${s.lines.length > 1 ? 8.5 : 6.5}" stroke="${colorOf(s)}"/>
        <text class="name" transform="translate(${x + 5},${y - 12}) rotate(-30)">${esc(name)}</text>
        <text class="date" x="${x}" y="${y + 21}" text-anchor="middle">${s.tba ? "TBA" : esc(short(s))}</text></g>`;
    });
    host.innerHTML = svg + "</svg>";
    const svgEl = $("svg", host), shell = host.parentElement;
    $(".lane-tags", shell)?.remove();
    shell.insertAdjacentHTML("beforeend", `<div class="lane-tags">${L.lines.map((l) => `<a href="#/line/${l.id}" tabindex="-1" title="${esc(l.name)}" style="top:${laneOf[l.id] - 10}px;--c:${l.color}">${l.short}</a>`).join("")}</div>`);
    const hot = (ids) => {
      svgEl.classList.toggle("focus", !!ids);
      $$(".track,.track-tail,.stn", svgEl).forEach((n) => n.classList.toggle("hot", !!ids && (n.dataset.lines || n.dataset.l).split(" ").some((x) => ids.includes(x))));
    };
    let down = false, sx = 0, sl = 0, dragged = false;
    $$(".stn", svgEl).forEach((g) => {
      const ls = g.dataset.lines.split(" ");
      g.addEventListener("mouseenter", () => hot(ls)); g.addEventListener("mouseleave", () => hot(null));
      g.addEventListener("focus", () => hot(ls)); g.addEventListener("blur", () => hot(null));
      g.addEventListener("click", () => { if (!dragged) openTicket(g.dataset.id); });
      g.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openTicket(g.dataset.id); } });
    });
    $$(".lane-tags a", shell).forEach((a) => { const id = a.getAttribute("href").split("/").pop(); a.addEventListener("mouseenter", () => hot([id])); a.addEventListener("mouseleave", () => hot(null)); });
    host.addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse") return; down = true; dragged = false; sx = e.clientX; sl = host.scrollLeft; });
    window.addEventListener("pointermove", (e) => { if (!down) return; const dx = e.clientX - sx; if (Math.abs(dx) > 4) { dragged = true; host.classList.add("dragging"); } host.scrollLeft = sl - dx; });
    window.addEventListener("pointerup", () => { down = false; host.classList.remove("dragging"); setTimeout(() => (dragged = false), 0); });
    requestAnimationFrame(() => { host.scrollLeft = Math.max(0, todayX - host.clientWidth * 0.75); });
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
  function bindOpeners() {
    $$("[data-open]").forEach((el) => {
      el.addEventListener("click", (e) => { if (e.target.closest("a:not([data-open]), .btn")) return; e.preventDefault(); openTicket(el.dataset.open); });
      el.addEventListener("keydown", (e) => { if (e.key === "Enter") openTicket(el.dataset.open); });
    });
  }

  /* ======================================================
     TICKET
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
      <div class="t-band"><b>${esc(l.name)}</b><button class="t-close" data-close aria-label="Close">×</button></div>
      <div class="t-body">
        <div class="t-code">${codeOf(s, l.id)} · ADMIT ONE</div>
        <h2 id="ticketTitle">${esc(s.title)}</h2>
        <div class="t-place">${esc(s.place || "")}</div>
        ${s.cover ? `<img class="t-cover" src="${esc(s.cover)}" alt="Book cover">` : ""}
        <div class="t-perf"></div>
        <dl class="t-meta"><div><dt>Date</dt><dd>${esc(span(s))}</dd></div><div><dt>Status</dt><dd>${esc(statusOf(s))}</dd></div><div><dt>Stop</dt><dd>${i + 1} of ${st.length}</dd></div></dl>
        <div class="t-perf"></div>
        ${s.draft ? `<p><span class="under">Under construction</span></p>` : ""}
        <p class="t-text">${esc(s.body)}</p>
        ${photoStrip(s.id)}
        ${s.tags?.length ? `<div class="t-tags">${s.tags.map((t) => `<span class="tag">${esc(t)}</span>`).join("")}</div>` : ""}
        <div class="t-links">
          ${(s.links || []).map((k) => `<a class="btn ${/Play/.test(k.label) ? "line" : ""} sm" href="${esc(k.href)}"${ext(k.href)}>${esc(k.label)}${ext(k.href) ? " ↗" : ""}</a>`).join("")}
          <button class="btn ghost sm" data-copy="https://harrisbasra.com/#/s/${s.id}">Copy link</button>
          <a class="btn ghost sm" href="#/line/${l.id}">Line page</a>
        </div>
        ${others.length ? `<div class="xfer" style="margin-top:16px">INTERCHANGE · ${others.map((o) => `<button class="chip" style="--c:${lineById[o].color}" data-switch="${o}"><i></i>${esc(lineById[o].name)}</button>`).join("")}</div>` : ""}
      </div>
      <div class="t-nav">
        <button ${prev ? `data-go="${prev.id}"` : "disabled"}><small>← Previous</small><span>${prev ? esc(prev.title) : "Terminus"}</span></button>
        <button class="next" ${next ? `data-go="${next.id}"` : "disabled"}><small>Next →</small><span>${next ? esc(next.title) : "End of the line, for now"}</span></button>
      </div>`;
    $$("[data-go]", tEl).forEach((b) => b.addEventListener("click", () => openTicket(b.dataset.go, l.id)));
    $$("[data-switch]", tEl).forEach((b) => b.addEventListener("click", () => openTicket(s.id, b.dataset.switch)));
    $$("[data-copy]", tEl).forEach((b) => b.addEventListener("click", async () => { try { await navigator.clipboard.writeText(b.dataset.copy); b.textContent = "Copied ✓"; } catch { b.textContent = b.dataset.copy; } }));
    $$("a[href^='#/']", tEl).forEach((a) => a.addEventListener("click", () => closeTicket(true)));
    if (!tWrap.classList.contains("open")) lastFocus = document.activeElement;
    tWrap.classList.add("open"); tWrap.setAttribute("aria-hidden", "false");
    tEl.scrollTop = 0;
    bindPhotos();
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
     SEARCH
     ====================================================== */
  const pal = $("#palette"), pin = $("#paletteInput"), plist = $("#paletteList");
  const hay = (s) => [s.title, s.place, s.body, ...(s.tags || []), ...s.lines.map((x) => lineById[x].name), s.date].join(" ").toLowerCase();
  const go = (h) => () => (location.hash = h);
  const index = [
    { label: "Research", sub: "Interests, thesis, publications", badge: "RES", color: "#6D3CF0", go: go("#/research"), h: "research thesis publications phd interests" },
    { label: "Work", sub: "Everything I've built", badge: "WRK", color: "#00915F", go: go("#/work"), h: "work projects apps games built" },
    { label: "CV", sub: "Printable curriculum vitae", badge: "CV", color: "#1C1B19", go: go("#/cv"), h: "cv resume experience print" },
    { label: "Timetable", sub: "Every station in a table", badge: "IDX", color: "#1C1B19", go: go("#/timetable"), h: "timetable index table all" },
    ...L.lines.map((l) => ({ label: l.name, sub: l.blurb, badge: l.short, color: l.color, go: go(`#/line/${l.id}`), h: (l.name + " " + l.blurb).toLowerCase() })),
    ...ROOMS.map((r) => ({ label: r.name, sub: r.blurb, badge: "RM", color: r.c, go: go(`#/room/${r.id}`), h: (r.name + " " + r.blurb + " room").toLowerCase() })),
    ...stations.map((s) => ({ stn: true, label: s.title, sub: s.place, badge: lineById[s.lines[0]].short, color: colorOf(s), date: s.tba ? "TBA" : fmt(s.date, s.approx), go: () => openTicket(s.id), h: hay(s) }))
  ];
  let sel = 0, results = [];
  const openPalette = () => { pal.classList.add("open"); pal.setAttribute("aria-hidden", "false"); pin.value = ""; filterPalette(); pin.focus(); };
  const closePalette = () => { pal.classList.remove("open"); pal.setAttribute("aria-hidden", "true"); };
  function filterPalette() {
    const q = pin.value.trim().toLowerCase();
    results = (q ? index.filter((x) => q.split(/\s+/).every((w) => x.h.includes(w) || x.label.toLowerCase().includes(w))) : index.filter((x) => !x.stn).slice(0, 4).concat(index.filter((x) => x.stn).slice(-6).reverse())).slice(0, 40);
    sel = 0; drawPalette();
  }
  function drawPalette() {
    plist.innerHTML = results.length ? results.map((r, i) => `<li role="option" class="${i === sel ? "on" : ""}" data-i="${i}" aria-selected="${i === sel}">
      <span class="code-badge" style="--c:${r.color}">${esc(r.badge)}</span><span><b>${esc(r.label)}</b><br><small>${esc(r.sub || "")}</small></span><em>${esc(r.date || "")}</em></li>`).join("")
      : `<li class="empty">Nothing by that name yet. It may still be under construction.</li>`;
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
    if (e.key === "Escape") { $(".lightbox")?.remove(); pal.classList.contains("open") ? closePalette() : closeTicket(); }
  });

  /* ======================================================
     CHROME
     ====================================================== */
  const root = document.documentElement;
  const setTheme = (t) => { root.dataset.theme = t; localStorage.setItem("theme", t); $('meta[name="theme-color"]').content = t === "night" ? "#141413" : "#FBFAF7"; };
  $("#themeBtn").addEventListener("click", () => setTheme(root.dataset.theme === "night" ? "day" : "night"));
  const topbar = $("#topbar");
  addEventListener("scroll", () => topbar.classList.toggle("scrolled", scrollY > 8), { passive: true });

  const bunny = $("#bunny"); let pokes = 0;
  bunny.addEventListener("click", () => {
    bunny.classList.remove("hop"); void bunny.offsetWidth; bunny.classList.add("hop");
    bunny.style.left = 5 + Math.random() * 85 + "%";
    if (++pokes === 3) { pokes = 0; location.hash = "#/room/burrow"; }
  });

  let io;
  function setupReveal() {
    io?.disconnect();
    io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -6% 0px" });
    $$(".reveal").forEach((n) => io.observe(n));
  }

  $("#year").textContent = new Date().getFullYear();
  $("#updated").textContent = fmt(L.updated);
  $("#footLinks").innerHTML = L.person.socials.map((s) => `<a href="${esc(s.href)}"${ext(s.href)}>${esc(s.label)}</a>`).join("") + `<a href="mailto:${esc(L.person.email)}">Email</a>`;
  console.log("%c HB %c harrisbasra.com is hand-written. The source is on github.com/harrisbasra", "background:#1747C9;color:#fff;font-weight:700;padding:2px 6px", "color:#B4441B");
  route();
})();
