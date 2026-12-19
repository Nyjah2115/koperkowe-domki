(() => {
  // płynne przewijanie jak na blackberryfarm.com
  const spokojnie = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const lenis = window.Lenis && !spokojnie ? new Lenis({ lerp: 0.075, wheelMultiplier: 0.9, anchors: { offset: -80 } }) : null;
  const przewin = (el, off) => {
    if (!el) return;
    if (lenis) lenis.scrollTo(el, { offset: off, duration: 1.4 });
    else el.scrollIntoView({ behavior: "smooth", block: off < -200 ? "center" : "start" });
  };
  // parallax: zdjęcia przesuwają się wolniej niż strona (tylko na komputerze)
  const telefon = matchMedia("(max-width: 900px), (hover: none)").matches;
  const parallax = spokojnie || telefon ? [] : [...document.querySelectorAll(".hero__foto, .baner > img, .film__pol img, .kafel img, .mozaika img, .karta__foto img, .drugi > img, .o-domku__film img")]
    .map((img) => ({ img, box: img.parentElement, sila: img.matches(".hero__foto") ? 0.35 : img.matches(".baner > img, .drugi > img") ? 0.25 : 0.12 }));
  parallax.forEach((p) => { p.img.style.scale = p.img.matches(".hero__foto") ? "1" : "1.18"; p.img.style.willChange = "translate"; });
  const kolumny = spokojnie || telefon ? [] : [...document.querySelectorAll("[data-predkosc]")];
  const ctaMob = document.getElementById("cta-mob");
  const hero = document.querySelector(".hero");
  function rysujParallax() {
    const h = innerHeight;
    for (const k of kolumny) {
      const r = k.parentElement.getBoundingClientRect();
      if (r.bottom < -200 || r.top > h + 200) continue;
      const y = Math.max(-45, Math.min(45, ((r.top + r.height / 2) - h / 2) * -+k.dataset.predkosc * 2));
      k.style.translate = "0 " + y.toFixed(1) + "px";
    }
    if (ctaMob) {
      const za = hero ? hero.getBoundingClientRect().bottom < 0 : scrollY > 300;
      const stopka = document.querySelector(".cta-pas");
      const przy = stopka && stopka.getBoundingClientRect().top < h;
      const t = document.getElementById("terminy"), tr = t && t.getBoundingClientRect();
      const wTerminach = tr && tr.top < h && tr.bottom > 0;
      ctaMob.classList.toggle("widac", za && !przy && !wTerminach);
    }
    for (const p of parallax) {
      const r = p.box.getBoundingClientRect();
      if (r.bottom < -100 || r.top > h + 100) continue;
      const y = p.img.matches(".hero__foto") ? -r.top * p.sila : ((r.top + r.height / 2) - h / 2) * -p.sila;
      p.img.style.translate = "0 " + y.toFixed(1) + "px";
    }
  }
  if (lenis) {
    const klatka = (t) => { lenis.raf(t); requestAnimationFrame(klatka); };
    requestAnimationFrame(klatka);
    lenis.on("scroll", rysujParallax);
    // okna (film, lupa, potwierdzenie) zatrzymują przewijanie strony
    const okna = ["przelot", "lupa", "potw"].map((id) => document.getElementById(id)).filter(Boolean);
    okna.forEach((o) => o.setAttribute("data-lenis-prevent", ""));
    const sprawdz = () => (okna.some((o) => !o.hidden) ? lenis.stop() : lenis.start());
    new MutationObserver(sprawdz).observe(document.body, { subtree: true, attributes: true, attributeFilter: ["hidden"] });
    document.getElementById("menu")?.setAttribute("data-lenis-prevent", "");
  }
  addEventListener("scroll", rysujParallax, { passive: true });
  addEventListener("resize", rysujParallax);
  rysujParallax();

  // nagłówek przyklejany po przewinięciu
  const nag = document.getElementById("naglowek");
  const naScroll = () => nag.classList.toggle("przewiniety", scrollY > 60 || document.body.classList.contains("podstrona-bez-hero"));
  addEventListener("scroll", naScroll, { passive: true });
  naScroll();

  const burger = document.getElementById("burger");
  if (burger) burger.onclick = () => { const m = document.getElementById("menu"); m.classList.toggle("otwarte"); nag.classList.toggle("menu-otwarte", m.classList.contains("otwarte")); };
  // rozwijane „Domki” (klik dla dotyku)
  document.querySelectorAll(".ng__rozwin > button").forEach((b) => b.addEventListener("click", () => {
    const o = b.parentElement.classList.toggle("otwarte"); b.setAttribute("aria-expanded", o);
  }));
  document.addEventListener("click", (e) => { if (!e.target.closest(".ng__rozwin")) document.querySelectorAll(".ng__rozwin.otwarte").forEach((r) => r.classList.remove("otwarte")); });

  // ===== PRZELOTY (pełny ekran) =====
  const PRZELOTY = {
    domek1: { cechy: ["Taras i balkony", "Salon z jadalnią", "Sypialnie na poddaszu", "Basen latem", "Parking", "Wi-Fi"], opis: "Salon z jadalnią na parterze, sypialnie na poddaszu, taras przed domem.", nazwa: "Domek Biały", plik: "przeloty/domek1", pokoje: [["Wejście", 0], ["Salon", 5], ["Poddasze", 10]] },
    domek2: { cechy: ["Nowy, 2026", "Wnętrza z sosny", "Sypialnie na poddaszu", "Basen latem", "Parking", "Wi-Fi"], opis: "Otwarty w sierpniu 2026. Salon na parterze, sypialnie na poddaszu.", nazwa: "Domek Drewniany", plik: "przeloty/domek2", pokoje: [["Salon", 0], ["Poddasze", 5]] },
  };
  const okno = document.getElementById("przelot");
  const wideo = document.getElementById("przelot-wideo");
  const nazwa = document.getElementById("przelot-nazwa");
  const pokoje = document.getElementById("przelot-pokoje");
  let biezacy = null;
  if (okno) {

  function otworz(id) {
    const p = PRZELOTY[id];
    if (!p) return;
    biezacy = p;
    nazwa.textContent = p.nazwa;
    document.getElementById("przelot-opis").textContent = p.opis;
    const nrGal = id === "domek2" ? 2 : 1, zd = document.getElementById("przelot-zdjecia");
    zd.innerHTML = "";
    document.getElementById("przelot-cechy").innerHTML = p.cechy.map((c) => `<li>${c}</li>`).join("");
    const otworzGal = (i) => { zamknij(); gal = GALERIE[nrGal]; nr = i; pokaz(); lupa.hidden = false; document.body.style.overflow = "hidden"; };
    document.getElementById("przelot-wszystkie").onclick = () => otworzGal(0);
    document.getElementById("przelot-wszystkie").textContent = "Wszystkie zdjęcia (" + GALERIE[nrGal].length + ")";
    GALERIE[nrGal].slice(0, 6).forEach((f, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.innerHTML = `<img src="img/n/${f}-m.webp" alt="">`;
      b.onclick = () => otworzGal(i);
      zd.appendChild(b);
    });
    const rez = document.getElementById("przelot-rezerwuj");
    rez.href = document.querySelector('.kalendarz[data-domek="' + (id === "domek2" ? 2 : 1) + '"]') ? "#terminy" : "rezerwacja.html?domek=" + (id === "domek2" ? 2 : 1);
    rez.onclick = () => {
      zamknij();
      if (!wybor) return;
      stan.domek = id === "domek2" ? 2 : 1; stan.od = stan.do = null;
      wybor.textContent = NAZWY[stan.domek] + ": kliknij dzień przyjazdu.";
      kal.forEach(rysuj);
    };
    pokoje.innerHTML = "";
    p.pokoje.forEach(([n, t]) => {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = n;
      b.onclick = () => { wideo.currentTime = t; wideo.play(); };
      pokoje.appendChild(b);
    });
    wideo.src = p.plik + ".mp4";
    wideo.load();
    okno.hidden = false;
    document.body.style.overflow = "hidden";
    wideo.play().catch(() => {});
  }
  function zamknij() {
    okno.hidden = true;
    wideo.pause();
    wideo.removeAttribute("src");
    wideo.load();
    document.body.style.overflow = "";
  }
  wideo.addEventListener("timeupdate", () => {
    if (!biezacy) return;
    let ind = 0;
    biezacy.pokoje.forEach(([, t], i) => { if (wideo.currentTime >= t - 0.05) ind = i; });
    [...pokoje.children].forEach((b, i) => {
      b.classList.toggle("teraz", i === ind);
      const od = biezacy.pokoje[i][1], dok = i + 1 < biezacy.pokoje.length ? biezacy.pokoje[i + 1][1] : wideo.duration || od + 5;
      b.style.setProperty("--postep", i < ind ? 1 : i > ind ? 0 : Math.min(1, (wideo.currentTime - od) / (dok - od)));
    });
  });
  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-przelot]");
    if (t) { e.preventDefault(); otworz(t.dataset.przelot); }
  });
  document.getElementById("przelot-zamknij").onclick = zamknij;
  }

  // ===== GALERIE DOMKÓW =====
  const GALERIE = {
    1: "025 005 018 012 041 006 021 027 087 003 036 037 014 057 009 039 063 026 030 038 007 031".split(" "),
    2: "100 113 107 116 103 115 117 111 104 101 105 099 109 110 112 108 118".split(" "),
  };
  const lupa = document.getElementById("lupa");
  const lupaFoto = document.getElementById("lupa-foto");
  const licznik = document.getElementById("lupa-licznik");
  let gal = null, nr = 0;
  function pokaz() {
    lupaFoto.src = "img/n/" + gal[nr] + ".webp";
    licznik.textContent = nr + 1 + " / " + gal.length;
  }
  document.querySelectorAll("[data-galeria],[data-zbior]").forEach((b) => b.addEventListener("click", () => {
    if (b.dataset.zbior) {
      const el = [...document.querySelectorAll('[data-zbior="' + b.dataset.zbior + '"]')].filter((x) => x.offsetParent);
      gal = el.map((x) => x.dataset.foto); nr = el.indexOf(b);
    } else { gal = GALERIE[b.dataset.galeria]; nr = +(b.dataset.nr || 0); }
    pokaz(); lupa.hidden = false;
    document.body.style.overflow = "hidden";
  }));
  const krok = (d) => { nr = (nr + d + gal.length) % gal.length; pokaz(); };
  document.getElementById("lupa-wstecz").onclick = (e) => { e.stopPropagation(); krok(-1); };
  document.getElementById("lupa-dalej").onclick = (e) => { e.stopPropagation(); krok(1); };
  const zamknijLupe = () => { lupa.hidden = true; lupaFoto.removeAttribute("src"); document.body.style.overflow = ""; };
  document.getElementById("lupa-zamknij").onclick = zamknijLupe;
  lupa.addEventListener("click", (e) => { if (e.target === lupa) zamknijLupe(); });
  let dotykX = null;
  lupa.addEventListener("touchstart", (e) => { dotykX = e.touches[0].clientX; }, { passive: true });
  lupa.addEventListener("touchend", (e) => {
    if (dotykX === null) return;
    const dx = e.changedTouches[0].clientX - dotykX;
    if (Math.abs(dx) > 40) krok(dx < 0 ? 1 : -1);
    dotykX = null;
  });
  addEventListener("keydown", (e) => {
    if (e.key === "Escape") { if (okno && !okno.hidden) zamknij(); if (!lupa.hidden) zamknijLupe(); }
    if (!lupa.hidden && e.key === "ArrowRight") krok(1);
    if (!lupa.hidden && e.key === "ArrowLeft") krok(-1);
  });

  // ===== KALENDARZE (przykładowe terminy; docelowo z Roomadmin) =====
  const MIES = ["styczeń", "luty", "marzec", "kwiecień", "maj", "czerwiec", "lipiec", "sierpień", "wrzesień", "październik", "listopad", "grudzień"];
  const MIES_D = ["sty", "lut", "mar", "kwi", "maj", "cze", "lip", "sie", "wrz", "paź", "lis", "gru"];
  const NAZWY = { 1: "Domek Biały", 2: "Domek Drewniany" };
  const dzis = new Date(); dzis.setHours(0, 0, 0, 0);
  const klucz = (d) => d.getFullYear() * 10000 + d.getMonth() * 100 + d.getDate();

  const moje = JSON.parse(localStorage.getItem("kd-rezerwacje") || "[]");
  const mojeDni = (domek, d) => moje.some((r) => r.domek === domek && klucz(d) >= r.a && klucz(d) < r.b);
  function zajete(domek, d) {
    if (mojeDni(domek, d)) return true;
    const n = Math.floor((d.getTime() - d.getTimezoneOffset() * 6e4) / 864e5);
    const blok = Math.floor((n + (domek === 1 ? 0 : 3)) / 4);
    const x = Math.sin(blok * (domek === 1 ? 12.9898 : 78.233)) * 43758.5453;
    return x - Math.floor(x) < (domek === 1 ? 0.42 : 0.35);
  }

  const stan = { domek: null, od: null, do: null };
  const form = document.getElementById("rezerwacja");
  const wybor = document.getElementById("wybor");
  const kal = [...document.querySelectorAll(".kalendarz")].map((el) => ({
    el, domek: +el.dataset.domek, m: new Date(dzis.getFullYear(), dzis.getMonth(), 1),
  }));

  function rysuj(k) {
    k.el.querySelector(".kalendarz__miesiac").textContent = MIES[k.m.getMonth()] + " " + k.m.getFullYear();
    const siatka = k.el.querySelector(".kalendarz__dni");
    siatka.innerHTML = ["pn", "wt", "śr", "cz", "pt", "sb", "nd"].map((t) => `<span class="tydz">${t}</span>`).join("");
    const pierwszy = (k.m.getDay() + 6) % 7;
    for (let i = 0; i < pierwszy; i++) siatka.insertAdjacentHTML("beforeend", '<span class="dzien pusty"></span>');
    const ile = new Date(k.m.getFullYear(), k.m.getMonth() + 1, 0).getDate();
    for (let i = 1; i <= ile; i++) {
      const d = new Date(k.m.getFullYear(), k.m.getMonth(), i);
      const s = document.createElement("span");
      s.textContent = i;
      s.className = "dzien";
      if (d < dzis) s.classList.add("minal");
      else if (zajete(k.domek, d)) s.classList.add("zajety");
      else { s.classList.add("wolny"); s.onclick = () => klik(k.domek, d); }
      if (stan.domek === k.domek && stan.od) {
        const kk = klucz(d), a = klucz(stan.od), b = stan.do ? klucz(stan.do) : a;
        if (kk >= a && kk <= b) s.classList.add("wybrany");
        if (kk === a) s.classList.add("poczatek");
        if (stan.do && kk === b) s.classList.add("koniec");
        if (kk > a && kk < b) s.classList.add("srodek");
      }
      siatka.appendChild(s);
    }
    k.el.classList.toggle("wybrany", stan.domek === k.domek);
  }
  function wolnyZakres(domek, a, b) {
    for (let d = new Date(a); d < b; d.setDate(d.getDate() + 1)) if (zajete(domek, d)) return false;
    return true;
  }
  const fmt = (d) => d.getDate() + " " + MIES_D[d.getMonth()];
  const noceTxt = (n) => n + (n === 1 ? " noc" : n % 10 >= 2 && n % 10 <= 4 && (n < 10 || n > 20) ? " noce" : " nocy");
  function podsumuj() {
    const n = Math.round((stan.do - stan.od) / 864e5);
    wybor.textContent = NAZWY[stan.domek] + ": " + fmt(stan.od) + " → " + fmt(stan.do) + " · " + noceTxt(n);
    odswiez();
  }
  const FOTO = { 1: "001", 2: "100" };
  const goscie = { dorosli: 2, dzieci: 0 };
  const gosTxt = () => goscie.dorosli + (goscie.dorosli === 1 ? " dorosły" : " dorosłych") + (goscie.dzieci ? ", " + goscie.dzieci + (goscie.dzieci === 1 ? " dziecko" : " dzieci") : "");
  const prosby = () => form ? [...form.querySelectorAll('[name=prosba]:checked')].map((x) => x.value).concat(form.zwierze && form.zwierze.checked ? ["Zwierzę"] : []) : [];
  let odswiez = function () {
    const pd = document.getElementById("podsum-dane");
    if (!pd) return;
    const dom = stan.domek || (kal.length === 1 ? kal[0].domek : null);
    document.getElementById("podsum-nazwa").textContent = dom ? NAZWY[dom] : "Wybierz domek";
    if (dom) document.getElementById("podsum-foto").src = "img/n/" + FOTO[dom] + "-m.webp";
    const wiersze = [
      ["Noce", stan.od && stan.do ? noceTxt(Math.round((stan.do - stan.od) / 864e5)) : "—"],
      ["Goście", gosTxt()],
    ];
    const pr = prosby();
    if (form && form.zwierze && form.zwierze.checked) wiersze.push(["Zwierzę", "tak"]);
    if (pr.filter((x) => x !== "Zwierzę").length) wiersze.push(["Prośby", pr.filter((x) => x !== "Zwierzę").join(", ")]);
    const pelna = (d) => d ? fmt(d) + " " + d.getFullYear() : "—";
    document.getElementById("d-od").textContent = stan.od ? pelna(stan.od) : "—";
    document.getElementById("d-do").textContent = stan.do ? pelna(stan.do) : "—";
    document.getElementById("d-n").textContent = stan.od && stan.do ? Math.round((stan.do - stan.od) / 864e5) : "—";
    pd.innerHTML = wiersze.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join("");
    // rozbudowane podsumowanie
    const DNI = ["nd", "pn", "wt", "śr", "cz", "pt", "sb"];
    const zDniem = (d) => DNI[d.getDay()] + ", " + fmt(d);
    const OPIS = { 1: "Taras i balkony, salon z jadalnią", 2: "Nowy, wnętrza z sosny" };
    const po = document.getElementById("podsum-opis");
    if (po) po.textContent = dom ? OPIS[dom] : "";
    [["p-od", stan.od], ["p-do", stan.do]].forEach(([id, d]) => {
      const e = document.getElementById(id); if (!e) return;
      const t = d ? zDniem(d) : "wybierz";
      if (e.textContent !== t) { e.textContent = t; e.classList.remove("blysk"); void e.offsetWidth; e.classList.add("blysk"); }
      e.classList.toggle("puste", !d);
    });
    ["d-od", "d-do", "d-n"].forEach((id) => { const e = document.getElementById(id); if (e.dataset.byl !== e.textContent) { e.dataset.byl = e.textContent; e.parentElement.classList.remove("blysk"); void e.offsetWidth; if (e.textContent !== "—") e.parentElement.classList.add("blysk"); } });
    kroki();
  }
  // kroki: ✓ przy zrobionych, wyróżniony bieżący, pasek postępu
  function kroki() {
    if (!form) return;
    const kr = [...form.querySelectorAll(".rez__krok")];
    const dane = form.imie && form.imie.value.trim() && form.tel && form.tel.value.trim().length >= 9;
    const zrob = kr.map((k) => {
      const t = k.textContent.toLowerCase();
      if (t.includes("domek")) return !!stan.domek;
      if (t.includes("termin")) return !!stan.do;
      if (t.includes("goście") || t.includes("prośby")) return !!stan.do;
      if (t.includes("dane")) return !!dane;
      return false;
    });
    const akt = zrob.indexOf(false);
    kr.forEach((k, i) => { k.classList.toggle("zrobiony", zrob[i]); k.classList.toggle("aktywny", i === akt); });
    const ile = zrob.filter(Boolean).length;
    const pk = document.getElementById("podsum-krok"), pp = document.getElementById("podsum-pasek");
    if (pk) pk.textContent = ile === kr.length ? "Gotowe do wysłania" : "Krok " + (akt + 1) + " z " + kr.length;
    if (pp) pp.style.width = Math.max(6, ile / kr.length * 100) + "%";
  }
  if (form) form.addEventListener("input", () => kroki());
  document.querySelectorAll("[data-zmien]").forEach((b) => b.addEventListener("click", () => {
    const k = b.dataset.zmien, min = k === "dorosli" ? 1 : 0;
    goscie[k] = Math.max(min, Math.min(10, goscie[k] + +b.dataset.o));
    document.getElementById(k).textContent = goscie[k];
    odswiez();
  }));
  if (form) form.addEventListener("change", odswiez);
  function klik(domek, d) {
    if (stan.domek !== domek || !stan.od || stan.do || d <= stan.od) {
      Object.assign(stan, { domek, od: d, do: null });
      wybor.textContent = NAZWY[domek] + ": przyjazd " + fmt(d) + ". Teraz kliknij dzień wyjazdu.";
    } else if (!wolnyZakres(domek, stan.od, d)) {
      Object.assign(stan, { domek, od: d, do: null });
      wybor.textContent = "W tym zakresie jest zajęty dzień. Nowy przyjazd: " + fmt(d) + ".";
    } else {
      stan.do = d; podsumuj();
      const gos = [...document.querySelectorAll(".rez__krok")].find((k) => k.textContent.includes("Goście"));
      setTimeout(() => przewin(gos || document.getElementById("rezerwacja"), -110), 450);
    }
    kal.forEach(rysuj);
    odswiez();
  }
  kal.forEach((k) => {
    let x0 = null, y0 = 0;
    const dni = k.el.querySelector(".kalendarz__dni");
    dni.addEventListener("touchstart", (e) => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
    dni.addEventListener("touchend", (e) => {
      if (x0 === null) return;
      const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) {
        const b = k.el.querySelector(`[data-krok="${dx < 0 ? 1 : -1}"]`); if (b) b.click();
      }
    });
    k.el.querySelectorAll("[data-krok]").forEach((b) => (b.onclick = () => {
      const nowy = new Date(k.m.getFullYear(), k.m.getMonth() + +b.dataset.krok, 1);
      if (nowy < new Date(dzis.getFullYear(), dzis.getMonth(), 1)) return;
      k.m = nowy; rysuj(k);
      dni.classList.remove("w-lewo", "w-prawo"); void dni.offsetWidth;
      dni.classList.add(+b.dataset.krok > 0 ? "w-lewo" : "w-prawo");
    }));
    rysuj(k);
  });
  document.querySelectorAll("[data-wybierz]").forEach((a) => a.addEventListener("click", () => {
    stan.domek = +a.dataset.wybierz; stan.od = stan.do = null;
    wybor.textContent = NAZWY[stan.domek] + ": kliknij dzień przyjazdu.";
    kal.forEach(rysuj);
    odswiez();
  }));

  // wybór domku w formularzu
  const rezDomki = document.getElementById("rez-domki");
  if (rezDomki) {
    if (kal.length < 2) rezDomki.remove();
    else {
      const przyciski = rezDomki.querySelectorAll("[data-domek-rez]");
      const zaznacz = () => { if (!stan.domek) stan.domek = 1; przyciski.forEach((b) => b.classList.toggle("aktywny", +b.dataset.domekRez === stan.domek)); kal.forEach((k) => (k.el.hidden = k.domek !== stan.domek)); };
      const zAdresu = +new URLSearchParams(location.search).get("domek");
      if (zAdresu === 1 || zAdresu === 2) stan.domek = zAdresu;
      if (!stan.domek) stan.domek = 1;
      przyciski.forEach((b) => b.addEventListener("click", () => {
        const d = +b.dataset.domekRez;
        if (stan.domek === d) return;
        stan.domek = d;
        if (stan.od && stan.do && wolnyZakres(d, stan.od, stan.do)) podsumuj();
        else if (stan.od && stan.do) { stan.od = stan.do = null; wybor.textContent = NAZWY[d] + ": te dni są zajęte, wybierz inne w kalendarzu."; }
        else { stan.od = stan.do = null; wybor.textContent = NAZWY[d] + ": kliknij dzień przyjazdu w kalendarzu."; }
        kal.forEach(rysuj); odswiez();
      }));
      const stary = odswiez;
      odswiez = function () { if (!stan.domek) stan.domek = 1; stary(); zaznacz(); };
      zaznacz();
    }
  }

  // daty z paska na stronie głównej (rezerwacja.html?domek=1&od=…&do=…)
  {
    const q = new URLSearchParams(location.search), od = q.get("od"), dd = q.get("do");
    if (od && dd && kal.length && /^\d{4}-\d{2}-\d{2}$/.test(od + dd.slice(0, 0)) ) {
      const a = new Date(od + "T00:00"), z = new Date(dd + "T00:00");
      if (!isNaN(a) && !isNaN(z) && z > a && a >= dzis) {
        if (!stan.domek) stan.domek = kal[0].domek;
        const k = kal.find((x) => x.domek === stan.domek);
        if (k) k.m = new Date(a.getFullYear(), a.getMonth(), 1);
        Object.assign(stan, { od: a, do: z });
        if (wolnyZakres(stan.domek, a, z)) podsumuj();
        else { stan.do = null; wybor.textContent = NAZWY[stan.domek] + ": część tych dni jest zajęta, wybierz inne w kalendarzu."; }
        kal.forEach(rysuj); odswiez();
      }
    }
  }

  // opinie: pełne opinie, kropki i przesuwanie palcem
  document.querySelectorAll(".opb").forEach((sek) => {
    const k = [...sek.querySelectorAll(".opb__op")], d = [...sek.querySelectorAll("[data-opb]")], f = [...sek.querySelectorAll(".opb__foto img")];
    let i = 0;
    const pokaz = (n) => { i = (n + k.length) % k.length; k.forEach((x, j) => x.classList.toggle("aktywny", j === i)); d.forEach((x, j) => x.classList.toggle("aktywny", j === i)); f.forEach((x, j) => x.classList.toggle("aktywny", j === i)); };
    d.forEach((b) => b.addEventListener("click", () => pokaz(+b.dataset.opb)));
    let x0 = null;
    const pas = sek.querySelector(".opb__karty");
    pas.addEventListener("touchstart", (e) => { x0 = e.touches[0].clientX; }, { passive: true });
    pas.addEventListener("touchend", (e) => { if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 50) pokaz(i + (dx < 0 ? 1 : -1)); x0 = null; });
  });

  // filtry na stronie galerii
  document.querySelectorAll("[data-filtr]").forEach((b) => b.addEventListener("click", () => {
    document.querySelectorAll("[data-filtr]").forEach((x) => x.classList.toggle("aktywny", x === b));
    document.querySelectorAll("[data-kat]").forEach((f) => { f.hidden = b.dataset.filtr !== "wszystko" && f.dataset.kat !== b.dataset.filtr; });
  }));

  // pasek dat w hero
  const szybka = document.getElementById("szybka");
  if (szybka) {
  const iso = (d) => new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
  const jutro = new Date(dzis); jutro.setDate(jutro.getDate() + 1);
  szybka.od.min = iso(dzis); szybka.do.min = iso(jutro);
  szybka.od.addEventListener("change", () => {
    const o = new Date(szybka.od.value); o.setDate(o.getDate() + 1);
    szybka.do.min = iso(o);
    if (!szybka.do.value || szybka.do.value <= szybka.od.value) szybka.do.value = iso(o);
  });
  szybka.addEventListener("submit", (e) => {
    e.preventDefault();
    location.href = "rezerwacja.html?domek=" + szybka.domek.value + "&od=" + szybka.od.value + "&do=" + szybka.do.value;
  });
  }

  if (form) form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!stan.do || !wolnyZakres(stan.domek, stan.od, stan.do)) {
      wybor.textContent = stan.od && stan.do ? "Ten termin jest zajęty, wybierz inne dni w kalendarzu." : "Najpierw wybierz daty w kalendarzu: kliknij dzień przyjazdu i dzień wyjazdu.";
      wybor.classList.add("blad");
      setTimeout(() => wybor.classList.remove("blad"), 1200);
      przewin(wybor, -innerHeight / 2);
      return;
    }
    const nrRez = "KD-" + String(Date.now()).slice(-5);
    const n = Math.round((stan.do - stan.od) / 864e5);
    moje.push({ domek: stan.domek, a: klucz(stan.od), b: klucz(stan.do), nr: nrRez });
    localStorage.setItem("kd-rezerwacje", JSON.stringify(moje));
    const imie = form.imie.value.trim().split(" ")[0];
    document.getElementById("potw-tytul").textContent = "Dziękujemy, " + imie + "!";
    document.getElementById("potw-dane").innerHTML = [
      ["Numer", nrRez], ["Domek", NAZWY[stan.domek]],
      ["Pobyt", fmt(stan.od) + " → " + fmt(stan.do) + " · " + noceTxt(n)],
      ["Goście", gosTxt()], ...(prosby().length ? [["Prośby", prosby().join(", ")]] : []), ["Telefon", form.tel.value],
    ].map(([a, b]) => `<dt>${a}</dt><dd>${b.replace(/</g, "&lt;")}</dd>`).join("");
    document.getElementById("potw").hidden = false;
    document.body.style.overflow = "hidden";
    Object.assign(stan, { domek: null, od: null, do: null });
    form.reset();
    Object.assign(goscie, { dorosli: 2, dzieci: 0 });
    document.getElementById("dorosli").textContent = 2; document.getElementById("dzieci").textContent = 0;
    wybor.textContent = kal.length > 1 ? "Kliknij dzień przyjazdu, potem dzień wyjazdu." : "Wybierz daty w kalendarzu.";
    kal.forEach(rysuj);
    odswiez();
  });
  odswiez();
  if (document.getElementById("potw-ok")) document.getElementById("potw-ok").onclick = () => {
    document.getElementById("potw").hidden = true;
    document.body.style.overflow = "";
  };

  // animacje przy przewijaniu
  if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    document.documentElement.classList.add("js-anim");
    const grupy = [
      "section h2, .sekcja-opis, .wstep p, .o-domku__tekst, .kontakt__dane, .dojazd__lista, .baner__tresc, .film__tresc, .insta, .filtry",
      ".karta, .kafel, .mozaika figure, .siatka__foto, .opb__foto, .opb__prawa, .klimat__kol, .cta-pas__tresc, .kalendarz, .o-domku__film, .drugi__tresc, .kontakt__mapa, .dojazd__foto"
    ];
    const el = [...document.querySelectorAll(grupy.join(","))].filter(e => !e.closest(".hero, .przelot, .potw, .lupa"));
    el.forEach(e => {
      e.classList.add("anim");
      const rodz = e.parentElement, bracia = [...rodz.children].filter(x => x.classList.contains("anim") || x.matches(grupy[1]));
      const i = bracia.indexOf(e);
      if (i > 0) e.style.setProperty("--opozn", Math.min(i, 6) * 0.08 + "s");
      if (e.matches(".mozaika figure, .kafel, .karta, .drugi")) e.classList.add("anim-foto");
    });
    const io = new IntersectionObserver(w => w.forEach(x => {
      if (x.isIntersecting) { x.target.classList.add("widac"); io.unobserve(x.target); }
    }), { rootMargin: "0px 0px -8% 0px", threshold: 0.05 });
    el.forEach(e => io.observe(e));
    // filtr galerii: pokazane od razu
    document.querySelectorAll("[data-filtr]").forEach(b => b.addEventListener("click", () => el.forEach(e => e.classList.add("widac"))));
  }
})();
