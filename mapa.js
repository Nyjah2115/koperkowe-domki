// mapa okolicy na stronie głównej (Leaflet + OpenStreetMap / CARTO)
(() => {
  const el = document.getElementById("mapa");
  if (!el || !window.L) return;
  const DOM = [49.2897038, 20.0183599];
  const mobile = matchMedia("(max-width: 900px)").matches;
  const mapa = L.map(el, { scrollWheelZoom: false, dragging: !mobile, tap: false, zoomControl: true, attributionControl: true });
  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 18, className: "kafle-osm",
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
  }).addTo(mapa);
  const dom = L.marker(DOM, { icon: L.divIcon({ className: "pin-dom", html: '<i></i><span>Koperkowe Domki</span>', iconSize: [0, 0] }), zIndexOffset: 1000 }).addTo(mapa);
  const przyciski = [...document.querySelectorAll("[data-punkt]")];
  const punkty = przyciski.map((b, i) => {
    const ll = [+b.dataset.lat, +b.dataset.lng];
    const m = L.marker(ll, { icon: L.divIcon({ className: "pin-nr", html: "<b>" + (i + 1) + "</b>", iconSize: [26, 26] }) }).addTo(mapa);
    m.on("click", () => wybierz(i));
    m.bindTooltip(b.querySelector(".okolica__nazwa").textContent, { direction: "top", offset: [0, -14] });
    return { ll, m, b };
  });
  let linia = null, akt = -1;
  function wybierz(i, przybliz = true) {
    akt = i;
    punkty.forEach((p, j) => { p.b.classList.toggle("aktywny", j === i); p.m.getElement()?.classList.toggle("aktywny", j === i); });
    if (linia) linia.remove();
    linia = L.polyline([DOM, punkty[i].ll], { color: "#1f3b2e", weight: 2, dashArray: "6 7", opacity: .8 }).addTo(mapa);
    if (przybliz) mapa.flyToBounds(L.latLngBounds([DOM, punkty[i].ll]).pad(.45), { duration: .9, maxZoom: 14 });
  }
  przyciski.forEach((b, i) => {
    b.addEventListener("click", () => wybierz(i));
    b.addEventListener("mouseenter", () => { punkty[i].m.getElement()?.classList.add("hover"); });
    b.addEventListener("mouseleave", () => { punkty[i].m.getElement()?.classList.remove("hover"); });
  });
  const bliskie = () => mapa.fitBounds(L.latLngBounds([DOM, ...punkty.slice(0, 7).map((p) => p.ll)]).pad(.12));
  const wszystko = () => mapa.fitBounds(L.latLngBounds([DOM, ...punkty.map((p) => p.ll)]).pad(.08));
  bliskie();
  // przycisk „Wszystko”
  const Cala = L.Control.extend({ options: { position: "topright" }, onAdd() {
    const b = L.DomUtil.create("button", "mapa-cala"); b.type = "button"; b.textContent = "Pokaż wszystko";
    L.DomEvent.on(b, "click", (e) => { L.DomEvent.stop(e); if (linia) linia.remove(); punkty.forEach((p) => { p.b.classList.remove("aktywny"); p.m.getElement()?.classList.remove("aktywny"); }); wszystko(); });
    return b;
  } });
  new Cala().addTo(mapa);
  // mapa dociera do właściwego rozmiaru po pokazaniu sekcji
  new IntersectionObserver((w, o) => { if (w[0].isIntersecting) { mapa.invalidateSize(); bliskie(); o.disconnect(); } }).observe(el);
})();
