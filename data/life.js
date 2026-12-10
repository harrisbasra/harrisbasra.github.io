/* ============================================================
   THE LIFELINE: all the content of harrisbasra.com lives here.
   ------------------------------------------------------------
   To add something: copy a station block, change it, save, push.
   - date:   "YYYY", "YYYY-MM" or "YYYY-MM-DD"
   - lines:  one or more line ids (two or more makes an interchange)
   - draft:  true shows it as "under construction" (dashed, greyed)
   - approx: true prints the date as "c. 2025"
   - tba:    true hides the date ("Date TBA"); it is only used to place the stop on the map
   - links:  [{ label, href }]
   ============================================================ */

window.LIFE = {
  updated: "2026-12-11",

  person: {
    name: "Harris Basra",
    legal: "Harris Khalid",
    handle: "@harrisbasra",
    city: "Lahore, PK",
    role: "Software engineer · IoT tinkerer · published novelist",
    photo: "assets/me.jpg",
    email: "harrisbasra@gmail.com",
    socials: [
      { label: "GitHub", href: "https://github.com/harrisbasra" },
      { label: "LinkedIn", href: "https://www.linkedin.com/in/harris-basra" },
      { label: "X", href: "https://x.com/harrisbasra" },
      { label: "Amazon", href: "https://www.amazon.com/dp/B0GPR62X1Z" }
    ]
  },

  /* The departures board on the home page. Status: ON TIME, BOARDING, DELAYED, DEPARTED */
  now: [
    { what: "WORKING", dest: "Full-stack dev @ Recroo AI", status: "ON TIME" },
    { what: "BUILDING", dest: "harrisbasra.com (you are here)", status: "BOARDING" },
    { what: "STUDYING", dest: "MS Artificial Intelligence, LUMS", status: "ON TIME" },
    { what: "PLAYING", dest: "GTA VI: Chapter 4, no spoilers", status: "BOARDING" },
    { what: "READING", dest: "Siddhartha, from the LUMS library", status: "ON TIME" },
    { what: "RUNNING", dest: "Chasing a 5K PB (current 7:56/km)", status: "DELAYED" }
  ],

  /* Map lines, top to bottom. */
  lines: [
    { id: "study",    name: "Scholar Line",  short: "SCH", color: "#6D3CF0", blurb: "Degrees, subjects, a thesis, and a society presidency.", kind: "study" },
    { id: "work",     name: "Payroll Line",  short: "PAY", color: "#1747C9", blurb: "Jobs, teams, and the things that shipped.", kind: "work" },
    { id: "build",    name: "Workbench Line",short: "WRK", color: "#00915F", blurb: "Apps, a programming language, ESP32s and relays.", kind: "build" },
    { id: "arcade",   name: "Arcade Line",   short: "ARC", color: "#F0471E", blurb: "Games I made because I was bored. Most of them are playable.", kind: "arcade" },
    { id: "ink",      name: "Ink Line",      short: "INK", color: "#C2185B", blurb: "A novel, articles, and whatever comes next.", kind: "ink" },
    { id: "console",  name: "Console Line",  short: "PS5", color: "#2A7DE1", blurb: "PS5 games played and trophies taken.", kind: "console" },
    { id: "stride",   name: "Stride Line",   short: "RUN", color: "#E9A300", blurb: "Running: first kilometres, races, PBs.", kind: "stride" },
    { id: "passport", name: "Passport Line", short: "TRP", color: "#0097A7", blurb: "Trips, cities and the roads between them.", kind: "passport" }
  ],

  stations: [
    /* ---------- Scholar ---------- */
    { id: "fast-bs", lines: ["study"], date: "2021-08", until: "2025-05",
      title: "BS Software Engineering", place: "FAST-NUCES, Lahore",
      body: "Four years of software engineering at FAST. Electives were Operational Research, Business Process Engineering, Modern Politics & Governments, and International Relations. The C++ and Java work on the Workbench Line comes from here.",
      tags: ["Degree", "Lahore"] },
    { id: "ieee-conf", lines: ["study"], date: "2022-06",
      title: "IEEE NUCES: Conferences", place: "Deputy Head · 2022–23",
      body: "First society role: Deputy Head of the Conferences Department at IEEE NUCES.",
      tags: ["IEEE"] },
    { id: "parliamentary", lines: ["study"], date: "2022-06",
      title: "3rd Best Parliamentary Speaker", place: "Voice Society, FAST",
      body: "Third overall in the final of FAST's parliamentary debating competition.",
      tags: ["Award", "Debate"] },
    { id: "declamation", lines: ["study"], date: "2022-09",
      title: "Best Speaker: Defence Day", place: "Voice Society, FAST · 6 Sep 2022",
      body: "Best Speaker at the Defence Day declamation. Named Exceptional Volunteer at SOFTEC '22 (Evaluations Department) and again in 2023.",
      tags: ["Award", "Speech"] },
    { id: "iy-office", lines: ["study"], date: "2022-10",
      title: "Idyllic Youth: Office Head", place: "IY NUCES · 2022–23",
      body: "Joined as Deputy Head of the Office Department and was promoted to Head within a month. Received the Exceptional Extended Executive recognition from Pakistan spin-bowling coach Mushtaq Ahmed.",
      tags: ["Society"] },
    { id: "nalifest", lines: ["study"], date: "2023-03",
      title: "NUST Literary Festival", place: "Ambassador, FAST Lahore",
      body: "Selected as FAST Lahore's ambassador for the National Literary Festival at NUST, Islamabad, 10–12 March 2023.",
      tags: ["Literature"] },
    { id: "ensofest", lines: ["study"], date: "2023-04",
      title: "ENSOFEST '23", place: "Head of Invitations · IEEE",
      body: "Ran invitations for ENSOFEST '23, held 27–29 April 2023 at FAST Lahore and Kinnaird College.",
      tags: ["IEEE", "Events"] },
    { id: "iy-president", lines: ["study"], date: "2023-09", until: "2024-08",
      title: "President, Idyllic Youth", place: "IY NUCES · 2023–24",
      body: "Elected by the Idyllic Council as President and Finance Manager of FAST's society for art, patriotism, faith and creative work. Ran events, sponsorships and budgets. In the same year I was Secretary General of IEEE NUCES.",
      tags: ["Leadership", "Finance"] },
    { id: "bs-thesis", lines: ["study"], date: "2025-05", draft: true,
      title: "Bachelor's thesis", place: "FAST-NUCES",
      body: "The thesis PDF, slides and the story behind it will live here.",
      tags: ["Thesis"] },
    { id: "lums-ms", lines: ["study"], date: "2026-07", until: "2028-05",
      title: "MS Artificial Intelligence", place: "LUMS, Lahore",
      body: "Graduate school at LUMS in AI, from July 2026 to May 2028. Lecture notes will appear in the Lecture Hall.",
      tags: ["Degree", "AI"] },
    { id: "lums-robotics", lines: ["study", "build"], date: "2026-11",
      title: "LUMS IoT & Robotics", place: "Society pod · 2026",
      body: "Joined the IoT & Robotics pod at LUMS, which has a Unitree Go2 robot dog and a DJI Mini 4 Pro. Proposed demos: drone object tracking, voice-controlled robot dog, a beginners' computer-vision pod and an ESP32 TinyML workshop on IMU data.",
      tags: ["Robotics", "TinyML", "CV"] },

    /* ---------- Payroll ---------- */
    { id: "techdot", lines: ["work"], date: "2023-11", until: "2024-01",
      title: "Techdot", place: "Senior App Developer · contract",
      body: "Flutter developer on client projects across industries, from concept to deployment.",
      tags: ["Flutter", "Clients"] },
    { id: "scg", lines: ["work"], date: "2024-01", until: "2024-12",
      title: "Sukh Chayn Gardens", place: "Application Engineer · Lahore",
      body: "I owned the whole SCG product suite: in-app utility bill payments via KuickPay, amenity bookings, family roles, real-time café ordering and room management. I also ran the in-house SQL servers and handled hosting and server downtimes. Built with Flutter, .NET, SQL and Firebase in a team of three.",
      tags: ["Flutter", ".NET", "SQL"],
      links: [{ label: "SC EcoSystem", href: "https://bit.ly/48q3kw3" }] },
    { id: "vixion", lines: ["work"], date: "2025-01", until: "2025-06",
      title: "VIXION AI: ryiS", place: "Application Team Lead · part-time",
      body: "Led mobile development for ryiS, an AI sports app that analyses performance in real time, tracks workouts and builds a community around them. Shipped in Flutter with native Kotlin and Swift.",
      tags: ["Team lead", "Flutter", "AI"] },
    { id: "freelance", lines: ["work"], date: "2022-06", approx: true, until: "present",
      title: "Freelance: Upwork & Fiverr", place: "Top Rated · 100% Job Success",
      body: "Alongside everything else: 50+ mobile projects for clients and 25+ apps approved on the App Store and Play Store. Top Rated on Upwork with a 100% Job Success Score.",
      tags: ["Freelance", "Mobile"] },
    { id: "kcube", lines: ["work"], date: "2025-07", until: "present",
      title: "KCube AI · Recroo AI", place: "Full-stack Developer · Lahore",
      body: "Full-stack developer on AI backends and agents, document AI, Power BI, automation and client products, with Python and Azure.",
      tags: ["AI", "Power BI", "Azure"] },
    { id: "champion", lines: ["work"], date: "2025-12",
      title: "Champion of the Quarter", place: "KCube AI · Q4 2025",
      body: "Named KCube AI's Champion of the Quarter for Q4 2025.",
      tags: ["Award"] },
    { id: "azure-migration", lines: ["work"], date: "2026-08",
      title: "Solo enterprise migration", place: "Vercel → Azure",
      body: "I inherited a vibe-coded prototype the business had outgrown and rebuilt it into an enterprise platform on Azure: database, codebase and CI/CD. The code took a few weeks. Most of the work was long calls checking every formula and workflow that touched revenue. Lesson: great software is built by understanding the people who depend on it.",
      tags: ["Azure", "Architecture", "Essay"] },
    { id: "knowledge-showdown", lines: ["work"], date: "2026-11",
      title: "1st: Knowledge Showdown", place: "KCube AI",
      body: "First place in the Knowledge Showdown Challenge hosted by KCube AI.",
      tags: ["Award"] },

    /* ---------- Workbench ---------- */
    { id: "cpp-era", lines: ["build"], date: "2023-02",
      title: "The C++ desk apps", place: "GitHub",
      body: "Waiters-on-Call, an LED-format number printer, a LESCO billing system and a grade & attendance GUI. This is where the habit started.",
      tags: ["C++", "GUI"],
      links: [{ label: "Waiters-On-Call", href: "https://github.com/harrisbasra/Waiters-On-Call" }] },
    { id: "coded-lang", lines: ["build"], date: "2023-02-12",
      title: "Talk In Coded Language", place: "Android",
      body: "An Android app with two engines, one to encrypt messages and one to decrypt them.",
      tags: ["Android", "Java"],
      links: [{ label: "Repo", href: "https://github.com/harrisbasra/Talk-In-Coded-Language-Android-App-" }] },
    { id: "foreign-office", lines: ["build"], date: "2023-04",
      title: "Automated Foreign Office", place: "Android",
      body: "An app that automates services of the Foreign Office of Pakistan. One of a run of logistics, crop-management and booking apps from that spring.",
      tags: ["Android", "Java"],
      links: [{ label: "Repo", href: "https://github.com/harrisbasra/Automated_Foreign_Office_Android_App" }] },
    { id: "detective-eye", lines: ["build"], date: "2023-07",
      title: "Detective Eye", place: "Flutter",
      body: "Facial recognition to help identify people, built in Flutter.",
      tags: ["Flutter", "Computer vision"],
      links: [{ label: "Repo", href: "https://github.com/harrisbasra/Detective_Eye_Security_Flutter_App" }] },
    { id: "adam", lines: ["build"], date: "2023-08",
      title: "Adam: Arabic & Qur'an", place: "Flutter",
      body: "Arabic transcription and Qur'an recitation in one app.",
      tags: ["Flutter", "Speech"],
      links: [{ label: "Repo", href: "https://github.com/harrisbasra/Adam-Arabic_Transcription_And_Quran_Reciting-Flutter_App" }] },
    { id: "pemlim", lines: ["build"], date: "2023-09",
      title: "PEMLIM", place: "My own programming language",
      body: "A programming language written in Java. It's still in development, and probably always will be.",
      tags: ["Java", "Compilers"],
      links: [{ label: "Repo", href: "https://github.com/harrisbasra/Pemlim_My.Own.Developed.Language" }] },
    { id: "client-apps", lines: ["build"], date: "2024-06", approx: true,
      title: "25+ store releases", place: "App Store & Play Store",
      body: "Client work across the stores: Barberia Hereford (salon booking in Italy), Secret Guide (audio tours), Driver2Go (chauffeur booking) and NetiKask (marketplace with live streaming).",
      tags: ["iOS", "Android", "Flutter"],
      links: [
        { label: "Barberia Hereford", href: "https://bit.ly/3YnCrnT" },
        { label: "Secret Guide", href: "https://bit.ly/3AfZXeE" },
        { label: "Driver2Go", href: "https://bit.ly/3UoVH3q" },
        { label: "NetiKask", href: "https://bit.ly/3UoKAaw" }
      ] },
    { id: "smart-agri", lines: ["build"], date: "2025-03", approx: true,
      title: "Smart Agriculture System", place: "ESP32 / Arduino",
      body: "Automatic irrigation using soil-moisture, water-level and temperature/humidity sensors, relay-controlled pumps and an LCD readout.",
      tags: ["IoT", "ESP32", "Sensors"] },
    { id: "storage-monitor", lines: ["build"], date: "2025-08", approx: true,
      title: "Coffee & Food Storage Monitor", place: "ESP32",
      body: "Watches temperature and humidity and switches fans on when the storage gets too warm or too damp.",
      tags: ["IoT", "ESP32"] },
    { id: "between", lines: ["build"], date: "2026-05", approx: true,
      title: "Between (AteSince)", place: "iOS & Android",
      body: "A no-account fasting timer that counts the time since your last meal, with backdated logs, calories, BMI trends, widgets, Dynamic Island and Shortcuts.",
      tags: ["iOS", "Android", "Health"] },
    { id: "iot-next", lines: ["build"], date: "2026-12-20", draft: true,
      title: "Next IoT build", place: "Workbench",
      body: "Photos, circuit diagrams and the reasoning behind the build will go here.",
      tags: ["IoT"] },

    /* ---------- Arcade ---------- */
    { id: "efficiency", lines: ["arcade"], date: "2022-06", approx: true,
      title: "EfficiencyCheck", place: "C++ GUI",
      body: "A reflex and efficiency game in C++, and the first game on this line.",
      tags: ["C++"],
      links: [{ label: "Repo", href: "https://github.com/harrisbasra/EfficiencyCheck-Game-C-" }] },
    { id: "tictactoe", lines: ["arcade"], date: "2022-11", approx: true,
      title: "TicTacToe ×3", place: "C++ GUI",
      body: "Tic-tac-toe on 3×3, 4×4 and 5×5 boards.",
      tags: ["C++"],
      links: [{ label: "Repo", href: "https://github.com/harrisbasra/TikTacToe-GUI" }] },
    { id: "block-puzzle", lines: ["arcade"], date: "2023-08-24",
      title: "Block Puzzle", place: "Flutter",
      body: "A block puzzle game for phones.",
      tags: ["Flutter"],
      links: [{ label: "Repo", href: "https://github.com/harrisbasra/Block_Puzzle_Flutter_Application" }] },
    { id: "tu95", lines: ["arcade"], date: "2026-10-19",
      title: "Ту-95 Bear", place: "Browser · one HTML file",
      body: "Fly the Tu-95, B-52, C-130, C-17, B-1B and Tu-160 through eight sorties: valley gates, bombing ranges, mid-air refuelling and a night-storm bail-out. It has a real flight model, no dependencies and no build step. There's also a 3D mode over Lahore.",
      tags: ["Game", "Flight sim", "Vanilla JS"], play: "https://harrisbasra.github.io/tu95-bear/",
      links: [{ label: "▶ Play", href: "https://harrisbasra.github.io/tu95-bear/" }, { label: "Fly 3D: Lahore", href: "https://harrisbasra.github.io/tu95-bear/3d/" }, { label: "Repo", href: "https://github.com/harrisbasra/tu95-bear" }] },
    { id: "gta-lums", lines: ["arcade", "study"], date: "2026-12-07",
      title: "GTA LUMS", place: "Browser · three.js + Rapier",
      body: "The whole LUMS campus as a GTA-style open world, built from OpenStreetMap with about 1,500 trees traced from satellite images. It has Pacejka tyre physics, a helicopter on the cricket ground, wanted stars, campus security and a chai stall. This is the interchange where the Arcade Line meets the Scholar Line.",
      tags: ["Game", "three.js", "Open world"], play: "https://harrisbasra.github.io/gta-lums/",
      links: [{ label: "▶ Play", href: "https://harrisbasra.github.io/gta-lums/" }, { label: "Repo", href: "https://github.com/harrisbasra/gta-lums" }] },

    /* ---------- Ink ---------- */
    { id: "book-1", lines: ["ink"], date: "2023-01", draft: true, tba: true,
      title: "Book No. 1", place: "Unpublished",
      body: "My first book, written before Rising Sun & A Flag. The title and story will go here.",
      tags: ["Manuscript"] },
    { id: "book-2", lines: ["ink"], date: "2024-06", draft: true, tba: true,
      title: "Book No. 2", place: "Unpublished",
      body: "My second book. Details to come.",
      tags: ["Manuscript"] },
    { id: "rising-sun", lines: ["ink"], date: "2026-03-01",
      title: "Rising Sun & A Flag", place: "Novel · published in NJ, USA",
      body: "“April 8th, 1978. The day it all began.” My third book, and the first published openly: rain against a big window, a cassette played too quietly, and a man who has stopped trusting time. It's out on Amazon.",
      tags: ["Novel", "Fiction"], cover: true,
      links: [{ label: "Get it on Amazon", href: "https://www.amazon.com/dp/B0GPR62X1Z" }] },
    { id: "articles", lines: ["ink"], date: "2026-11", draft: true,
      title: "Articles", place: "Essays & notes",
      body: "Articles on tech, geopolitics and history will be collected here.",
      tags: ["Writing"] },

    /* ---------- Console (PS5) ---------- */
    { id: "rdr2", lines: ["console"], date: "2025", approx: true,
      title: "Red Dead Redemption 2", place: "PS5 · finished",
      body: "Rode it to the end and chose to help John.",
      tags: ["Finished", "Open world"] },
    { id: "psvr2", lines: ["console"], date: "2026", approx: true,
      title: "PlayStation VR2", place: "Hardware",
      body: "Added VR2 to the PS5 (original disc model).",
      tags: ["VR"] },
    { id: "gta6", lines: ["console"], date: "2026-11",
      title: "GTA VI", place: "PS5 · in progress",
      body: "Lucia and Jason, Chapter 4. Still playing and steering clear of spoilers.",
      tags: ["Playing", "Open world"] },
    { id: "tsushima", lines: ["console"], date: "2026-12",
      title: "Ghost of Tsushima", place: "PS5 · finished",
      body: "Beat the final mission against Khotun Khan and put it up on YouTube.",
      tags: ["Finished", "YouTube"] },

    /* ---------- Stride (running) ---------- */
    { id: "walk-era", lines: ["stride"], date: "2026-04",
      title: "It starts with walking", place: "Lahore",
      body: "Daily 35 to 40 minute walks, 3 to 4 km at a time, with fasting alongside. Running came next.",
      tags: ["Walking"] },
    { id: "first-km", lines: ["stride"], date: "2026-06", approx: true,
      title: "1 km in 5:06", place: "Lahore",
      body: "A 1 km effort in 5:06 and a 400 m in 1:38. After that I wanted to see how far the pace would hold.",
      tags: ["Speed"] },
    { id: "irc-run", lines: ["stride"], date: "2026-09", approx: true,
      title: "IRC Lahore Virtual Run", place: "Lahore Cantonment",
      body: "5.22 km in 41:28, an average of 7:56/km. My first organised run and my 5K benchmark for now.",
      tags: ["5K", "Event"] },
    { id: "next-race", lines: ["stride"], date: "2027-02", draft: true,
      title: "Next race", place: "TBA",
      body: "The aim is a faster 5K, and then a 10K.",
      tags: ["Goal"] },

    /* ---------- Passport ---------- */
    { id: "umrah", lines: ["passport"], date: "2026-01",
      title: "First Umrah", place: "Lahore → Jeddah → Makkah · Madinah",
      body: "My first Umrah, in January 2026.",
      tags: ["Saudi Arabia", "Pilgrimage"] },
    { id: "naran", lines: ["passport"], date: "2026-09", approx: true,
      title: "Naran Kaghan", place: "KCube AI team trip",
      body: "A long drive north with the KCube team: mountain views, long conversations and no laptops.",
      tags: ["Pakistan", "Mountains"] },
    { id: "next-trip", lines: ["passport"], date: "2027", draft: true,
      title: "Next stamp", place: "Somewhere off the usual circuit",
      body: "Somewhere that isn't the obvious pick. Photos will go here.",
      tags: ["Travel"] }
  ],

  /* ===== Rooms: off-network pages ===== */
  languages: [
    { name: "Urdu", native: "اردو", rtl: true, level: 5, note: "Native" },
    { name: "Punjabi", native: "پنجابی", rtl: true, level: 5, note: "Native" },
    { name: "English", native: "English", level: 4.5, note: "Professional · Duolingo English Test 129 · novelist" },
    { name: "Spanish", native: "Español", level: 1.5, note: "Elementary · Duolingo score 26 · en progreso" },
    { name: "Arabic", native: "العربية", rtl: true, level: 0.5, note: "On the wishlist" }
  ],

  garage: [
    { name: "Mitsubishi Lancer", year: "1993", note: "Older than its driver and still running." },
    { name: "ZXMCO KPR", year: "", note: "Fully modified. The spec sheet is coming." }
  ],

  reading: ["The Muqaddimah · Ibn Khaldun", "Siddhartha · Hermann Hesse"],

  bunny: {
    name: "???",
    species: "Rabbit",
    note: "Tell me the name, the breed, a photo or three, and the crimes committed against charging cables.",
    stats: [["Carrots / week", "?"], ["Cables chewed", "?"], ["Zoomies", "daily"], ["Sleep schedule", "chaos"]]
  },

  subjects: [
    { code: "OR",  title: "Operational Research", where: "FAST", note: "" },
    { code: "BPE", title: "Business Process Engineering", where: "FAST", note: "" },
    { code: "MPG", title: "Modern Politics & Governments", where: "FAST", note: "" },
    { code: "IR",  title: "International Relations", where: "FAST", note: "" },
    { code: "AI",  title: "MS AI coursework", where: "LUMS", note: "Notes coming soon", draft: true }
  ],

  /* PS5 trophy cabinet totals */
  trophies: { platinum: null, gold: null, silver: null, bronze: null, psn: "" },
  rig: "PS5 (original, disc) · PSVR2",

  /* Running log, e.g. { date: "2026-12-01", km: 5.2, time: "28:40" } */
  runs: [
    { date: "2026-09-15", km: 5.22, time: "41:28", name: "IRC Lahore Virtual Run" }
  ]
};
