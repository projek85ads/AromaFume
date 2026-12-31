// UBAH SLIDE, BANNER DAN FEATURE DI BAHAGIAN ATAS FAIL INI
(() => {
/* ===== UBAH KANDUNGAN DI SINI =====
   image: contoh "images/slide1.jpg". Jika kosong, warna "tone" digunakan.
   position: "left", "center", "right" atau "bottom". button: "" untuk tiada butang. */
const LINK = "#koleksi";
const SLIDES = [
  { image:"", tone:"#6e6e6e", position:"left", heading:"Wangi bilik, gaya lelaki.", points:[["Lalamove","Pulau Pinang"],["Same day","SP / Kuala Muda*"],["Mudah","DuitNow & bank"]], circle:"", text:"*Penghantaran hari sama tertakluk kepada ketersediaan dan pengesahan penjual.", button:"Shop now", link:LINK },
  { image:"", tone:"#2f4a44", position:"center", heading:"Segarkan bilik tidur anda", text:"Pilih wangian yang sesuai dengan cara anda berehat.", button:"Lihat koleksi", link:LINK },
  { image:"", tone:"#3b4257", position:"right", heading:"Untuk meja kerja anda", text:"Sentuhan haruman untuk bilik kerja dan ruang belajar.", button:"Terokai", link:LINK },
  { image:"", tone:"#5a3232", position:"left", heading:"Pesan terus melalui WhatsApp", text:"Pilih produk, isi alamat dan hantar pesanan anda.", button:"Mula pilih", link:LINK }
];
const PROMOS = [
  { image:"", tone:"#8fc3ea", heading:"Penghantaran Penang & Sungai Petani", text:"Caj disahkan oleh penjual", icon:"➤", link:LINK },
  { image:"", tone:"#eef4fc", heading:"Lihat koleksi wangian kami", text:"", icon:"➤", link:LINK }
];
const FEATURES = [
  ["Premium Quality","Haruman untuk ruang anda",'<path d="M12 3l3 6 6 1-4.5 4 1 7-5.500-3-5.500 3 1-7L3 10l6-1z"/>'],
  ["Best Products","Pilihan wangian lelaki",'<path d="M9 3h6v4H9zM7 10h10v11H7zM9 7v3m6-3v3"/>'],
  ["Fast Delivery","Penang dan SP / Kuala Muda",'<path d="M2 6h12v11H2zM14 10h4l4 4v3h-8M6 20v-3m12 3v-3"/>'],
  ["Secure Shopping","Bayaran disemak penjual",'<path d="M12 3l8 3v6c0 5-3.500 8-8 9-4.500-1-8-4-8-9V6zM8 12l3 3 5-6"/>']
];
const DELAY = 5000;
/* ===== TAMAT KONFIGURASI ===== */

const $ = s => document.querySelector(s);
const shade = s => (s.image ? `linear-gradient(90deg,#0009,#0002),url('${s.image}')` : `radial-gradient(circle at 70% 30%,${s.tone},#222 90%)`);
$("#slides").innerHTML = SLIDES.map(s => `<div class="slide ${s.position}" style="background-image:${shade(s)}"><h2>${s.heading}</h2>${s.points ? `<div class="points">${s.points.map(([x,y]) => `<div><b>${x}</b>${y}</div>`).join("")}</div>` : ""}<p>${s.text}</p>${s.button ? `<a class="cta" href="${s.link}">${s.button}</a>` : ""}${s.circle === undefined ? "" : `<div class="circle" style="${s.circle ? `background-image:url('${s.circle}')` : ""}">${s.circle ? "" : "Gambar produk"}</div>`}</div>`).join("");
$("#side").innerHTML = PROMOS.map(p => `<a class="promo" href="${p.link}" style="background-image:${p.image ? `url('${p.image}')` : `linear-gradient(${p.tone},#eef4fc)`}"><h3>${p.heading}</h3><span>${p.text}</span><i>${p.icon}</i></a>`).join("");
$("#features").innerHTML = FEATURES.map(([t,d,i]) => `<li><svg viewBox="0 0 24 24">${i}</svg><div><b>${t}</b><small>${d}</small></div></li>`).join("");
$("#dots").innerHTML = SLIDES.map((_,i) => `<button aria-label="Slide ${i+1}" data-i="${i}"></button>`).join("");

const slider = $("#slider"), slides = [...document.querySelectorAll(".slide")], dots = [...$("#dots").children];
let current = 0, timer, hovered = false, startX = null, startY = 0;

function show(i, dir = 1) {
  current = (i + slides.length) % slides.length;
  slides.forEach((s, k) => {
    s.style.setProperty("--from", (k === current ? 40 : -40) * dir + "px");
  });
  void slider.offsetWidth;
  slides.forEach((s, k) => s.classList.toggle("on", k === current));
  dots.forEach((d, k) => d.setAttribute("aria-current", k === current));
  play();
}
function play() {
  clearTimeout(timer);
  if (!hovered) timer = setTimeout(() => show(current + 1), DELAY);
}
$(".prev").onclick = () => show(current - 1, -1);
$(".next").onclick = () => show(current + 1);
dots.forEach((d, i) => d.onclick = () => show(i, i < current ? -1 : 1));
slider.onpointerenter = e => { if (e.pointerType === "mouse") { hovered = true; play(); } };
slider.onpointerleave = e => { if (e.pointerType === "mouse") { hovered = false; play(); } };
addEventListener("keydown", e => {
  if (e.key === "ArrowLeft") show(current - 1, -1);
  if (e.key === "ArrowRight") show(current + 1);
});
slider.addEventListener("touchstart", e => { startX = e.touches[0].clientX; startY = e.touches[0].clientY; clearTimeout(timer); }, {passive:true});
slider.addEventListener("touchend", e => {
  const dx = e.changedTouches[0].clientX - startX, dy = e.changedTouches[0].clientY - startY;
  if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) show(current + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
  else play();
});
slider.addEventListener("touchcancel", play);
show(0);
})();
