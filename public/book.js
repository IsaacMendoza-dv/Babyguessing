(() => {
  const $ = (id) => document.getElementById(id);
  const cfg = window.QUINIELA_CONFIG || { parents: ["Alexa", "Ryan"] };

  const BOOK_PER_PAGE = 6;
  const POSTER_PER_PAGE = 12;

  const TXT = {
    es: {
      langName: "Español", and: "y",
      back: "← Panel", book: "📖 Libro", poster: "🖼️ Póster", print: "🖨️ Imprimir / Guardar PDF",
      hintBook: "Al imprimir elige papel Carta (Letter), márgenes “Ninguno” y activa “Gráficos de fondo”. Usa Chrome o Edge.",
      hintPoster: "Al imprimir elige papel Carta (Letter), márgenes “Ninguno” y activa “Gráficos de fondo”. Un póster por cada 12 mensajes.",
      loading: "Cargando mensajes…", noToken: "Primero entra al panel de administración para ver el libro.", toPanel: "Ir al panel",
      error: "No pudimos cargar los mensajes. Intenta de nuevo.", empty: "Todavía no hay mensajes para armar el libro.",
      loaded: "{n} mensajes listos.",
      coverAlt: "Ilustración de {parents} esperando a su bebé frente a un arco de globos",
      coverTitle: "Mensajes de amor para nuestro bebé", coverSub: "Con cariño, de toda la familia", count: "{n} mensajes de {p} personas",
      letterTitle: "Querido bebé,",
      letterBody: "Antes de que llegaras, toda tu familia ya te esperaba con mucho amor. En las siguientes páginas encontrarás lo que cada quien quiso decirte.",
      letterFrom: "Con amor, mamá y papá:", pageWord: "Mensajes de amor",
      closingTitle: "Con amor, toda tu familia", credit: "Desarrollado con amor por Feli y Chayi 💙", devAlt: "Ilustración de Feli y Chayi",
      posterTitle: "Pared de cariño", posterNote: "Los mensajes completos están en el libro", posterPage: "Póster {p} de {n}", posterAlt: "Ilustración del arco de globos con el letrero We can Bearly wait"
    },
    en: {
      langName: "English", and: "and",
      back: "← Panel", book: "📖 Book", poster: "🖼️ Poster", print: "🖨️ Print / Save PDF",
      hintBook: "When printing, choose Letter paper, margins “None” and turn on “Background graphics”. Use Chrome or Edge.",
      hintPoster: "When printing, choose Letter paper, margins “None” and turn on “Background graphics”. One poster for every 12 messages.",
      loading: "Loading messages…", noToken: "Please sign in to the admin panel first to see the book.", toPanel: "Go to the panel",
      error: "We couldn't load the messages. Please try again.", empty: "There are no messages yet to build the book.",
      loaded: "{n} messages ready.",
      coverAlt: "Illustration of {parents} expecting their baby in front of a balloon arch",
      coverTitle: "Love messages for our baby", coverSub: "With love, from the whole family", count: "{n} messages from {p} people",
      letterTitle: "Dear baby,",
      letterBody: "Before you even arrived, your whole family was already waiting for you with so much love. On the next pages you'll find what each of them wanted to tell you.",
      letterFrom: "With love, Mom and Dad:", pageWord: "Love messages",
      closingTitle: "With love, your whole family", credit: "Developed with love by Feli and Chayi 💙", devAlt: "Illustration of Feli and Chayi",
      posterTitle: "Love wall", posterNote: "The full messages are in the book", posterPage: "Poster {p} of {n}", posterAlt: "Illustration of the balloon arch with the We can Bearly wait sign"
    },
    fil: {
      langName: "Filipino", and: "at",
      back: "← Panel", book: "📖 Libro", poster: "🖼️ Poster", print: "🖨️ I-print / I-save ang PDF",
      hintBook: "Sa pag-print, piliin ang Letter na papel, margins “None” at i-on ang “Background graphics”. Gumamit ng Chrome o Edge.",
      hintPoster: "Sa pag-print, piliin ang Letter na papel, margins “None” at i-on ang “Background graphics”. Isang poster bawat 12 mensahe.",
      loading: "Naglo-load ng mga mensahe…", noToken: "Pumasok muna sa admin panel para makita ang libro.", toPanel: "Pumunta sa panel",
      error: "Hindi namin ma-load ang mga mensahe. Subukan muli.", empty: "Wala pang mensahe para buuin ang libro.",
      loaded: "{n} mensahe ang handa na.",
      coverAlt: "Ilustrasyon nina {parents} na naghihintay sa kanilang baby sa harap ng arko ng mga lobo",
      coverTitle: "Mga mensahe ng pagmamahal para sa aming baby", coverSub: "Mula sa buong pamilya, may pagmamahal", count: "{n} mensahe mula sa {p} tao",
      letterTitle: "Mahal naming baby,",
      letterBody: "Bago ka pa dumating, hinihintay ka na ng buong pamilya mo nang may labis na pagmamahal. Sa mga susunod na pahina, mababasa mo ang gustong sabihin ng bawat isa sa iyo.",
      letterFrom: "Nagmamahal, Mama at Papa:", pageWord: "Mga mensahe ng pagmamahal",
      closingTitle: "Nagmamahal, ang buong pamilya mo", credit: "Binuo nang may pagmamahal nina Feli at Chayi 💙", devAlt: "Ilustrasyon nina Feli at Chayi",
      posterTitle: "Dingding ng pagmamahal", posterNote: "Nasa libro ang buong mensahe", posterPage: "Poster {p} ng {n}", posterAlt: "Ilustrasyon ng arko ng mga lobo na may nakasulat na We can Bearly wait"
    }
  };

  let lang = localStorage.getItem("lang");
  if (!TXT[lang]) lang = "en";
  let mode = "book";
  let msgs = [];
  let ready = false;

  const t = (k, v = {}) => TXT[lang][k].replace(/\{(\w+)\}/g, (_, x) => (x in v ? v[x] : `{${x}}`));
  const parentsText = () => cfg.parents.join(` ${TXT[lang].and} `);
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const img = (src, cls, alt) => { const i = el("img", cls); i.src = src; i.alt = alt || ""; return i; };
  const hashId = (s) => [...String(s)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 7);
  const chunk = (arr, n) => { const out = []; for (let i = 0; i < arr.length; i += n) out.push(arr.slice(i, i + n)); return out; };
  const sizeClass = (text, limits) => `s${limits.findIndex((l) => text.length <= l) === -1 ? limits.length : limits.findIndex((l) => text.length <= l)}`;

  function state(text, withLink) {
    const box = $("state");
    box.textContent = text || "";
    if (withLink) {
      box.append(document.createElement("br"));
      const a = el("a", null, t("toPanel"));
      a.href = "/admin";
      box.append(a);
    }
  }

  function postit(m, limits) {
    const a = el("article", `postit ${m.color || "yellow"} ${sizeClass(m.message, limits)}`);
    a.style.setProperty("--r", `${(Math.abs(hashId(m.id)) % 5) - 2}deg`);
    a.append(el("p", "pt", m.message), el("p", "ps", `— ${m.name}`));
    return a;
  }

  // ---------- Libro ----------
  function buildBook() {
    const sheets = [];
    const people = new Set(msgs.map((m) => m.name.trim().toLowerCase())).size;

    const cover = el("section", "sheet cover");
    cover.append(
      img("book-cover.jpg", "c-img", t("coverAlt", { parents: parentsText() })),
      el("h1", null, t("coverTitle")),
      el("p", "c-names", parentsText()),
      el("p", "c-sub", t("coverSub")),
      el("p", "c-count", t("count", { n: msgs.length, p: people }))
    );
    sheets.push(cover);

    const letter = el("section", "sheet letter");
    letter.append(el("h2", null, t("letterTitle")), el("p", "l-body", t("letterBody")), el("p", "l-from", t("letterFrom")), el("div", "lines"));
    sheets.push(letter);

    chunk(msgs, BOOK_PER_PAGE).forEach((group) => {
      const page = el("section", "sheet msgs");
      const grid = el("div", "m-grid");
      group.forEach((m) => grid.append(postit(m, [90, 160, 230])));
      page.append(el("p", "m-head", t("pageWord")), grid, el("p", "m-foot", String(sheets.length + 1)));
      sheets.push(page);
    });

    const closing = el("section", "sheet closing");
    closing.append(el("h2", null, t("closingTitle")), img("devs.jpg", null, t("devAlt")), el("p", null, t("credit")));
    sheets.push(closing);
    return sheets;
  }

  // ---------- Poster ----------
  function buildPoster() {
    const groups = chunk(msgs, POSTER_PER_PAGE);
    return groups.map((group, i) => {
      const page = el("section", "sheet poster");
      const banner = el("div", "p-banner");
      banner.append(img("book-cover.jpg", null, t("posterAlt")));
      const head = el("div", "p-head");
      head.append(el("h2", null, t("posterTitle")), el("p", null, parentsText()));
      const grid = el("div", "p-grid");
      group.forEach((m) => grid.append(postit(m, [60, 120, 180])));
      const note = [t("posterNote"), groups.length > 1 ? t("posterPage", { p: i + 1, n: groups.length }) : ""].filter(Boolean).join(" • ");
      page.append(banner, head, grid, el("p", "p-foot", note));
      return page;
    });
  }

  // Reduce la hoja Carta para que quepa en pantalla (en papel siempre va a tamaño real).
  function fitZoom() {
    const scale = Math.min(1, (document.documentElement.clientWidth - 16) / (8.5 * 96));
    $("sheets").style.setProperty("--s", String(Math.max(scale, 0.2)));
  }

  // Ajusta el texto de cada post-it hasta que quepa completo, sin desbordar.
  function fitText() {
    const min = mode === "book" ? 10 : 7.5; // pt
    document.querySelectorAll(".sheet .postit").forEach((p) => {
      const pt = p.querySelector(".pt");
      if (!pt) return;
      let size = parseFloat(getComputedStyle(pt).fontSize) * 0.75; // px -> pt
      let guard = 60;
      while (pt.scrollHeight > pt.clientHeight + 1 && size > min && guard-- > 0) {
        size -= 0.5;
        pt.style.fontSize = `${size}pt`;
      }
    });
  }

  async function render() {
    const box = $("sheets");
    box.textContent = "";
    if (!msgs.length) return;
    const sheets = mode === "book" ? buildBook() : buildPoster();
    sheets.forEach((s) => { const wrap = el("div", "sheet-box"); wrap.append(s); box.append(wrap); });
    document.title = `${t(mode === "book" ? "coverTitle" : "posterTitle")}`;
    fitZoom();
    ready = false;
    $("print").disabled = true;
    try {
      await document.fonts.ready;
      await Promise.all([...document.images].map((i) => i.decode().catch(() => {})));
    } catch { /* si falla la espera, igual dejamos imprimir */ }
    fitText();
    ready = true;
    $("print").disabled = false;
  }

  function renderTexts() {
    document.documentElement.lang = lang;
    $("back").textContent = t("back");
    $("modeBook").textContent = t("book");
    $("modePoster").textContent = t("poster");
    $("print").textContent = t("print");
    $("hint").textContent = t(mode === "book" ? "hintBook" : "hintPoster");
    $("modeBook").setAttribute("aria-pressed", String(mode === "book"));
    $("modePoster").setAttribute("aria-pressed", String(mode === "poster"));
    if (msgs.length) state(t("loaded", { n: msgs.length }));
  }

  async function load() {
    const token = sessionStorage.getItem("adminToken");
    if (!token) return state(t("noToken"), true);
    state(t("loading"));
    try {
      const r = await fetch("/api/announce", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token, action: "messages" }) });
      if (r.status === 401) { sessionStorage.removeItem("adminToken"); return state(t("noToken"), true); }
      if (!r.ok) return state(t("error"));
      const data = await r.json();
      msgs = (data.messages || [])
        .filter((m) => m && m.message && m.name)
        .sort((a, b) => new Date(a.created_at) - new Date(b.created_at)); // del más antiguo al más reciente
    } catch { return state(t("error")); }
    if (!msgs.length) return state(t("empty"));
    renderTexts();
    render();
  }

  $("modeBook").addEventListener("click", () => { mode = "book"; renderTexts(); render(); });
  $("modePoster").addEventListener("click", () => { mode = "poster"; renderTexts(); render(); });
  $("print").addEventListener("click", () => { if (ready) window.print(); });
  window.addEventListener("resize", fitZoom);

  const names = Object.fromEntries(Object.entries(TXT).map(([code, v]) => [code, v.langName]));
  LangSwitch.init($("lang"), {
    names, value: lang,
    onChange: (code) => { lang = code; localStorage.setItem("lang", lang); renderTexts(); render(); }
  });

  renderTexts();
  load();
})();
