const $ = s => document.querySelector(s);
const KEY = "wbl-cart";
const rm = n => "RM " + n.toFixed(2);
const price = p => typeof p.price === "number" ? rm(p.price) : "RM [harga]";
const waReady = /^60\d{8,11}$/.test(CONFIG.whatsapp);

function load() {
  try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; }
}
let cart = load();

function lines() {
  return PRODUCTS.filter(p => cart[p.id] > 0).map(p => ({ ...p, qty: cart[p.id] }));
}
// Kira dalam sen supaya jumlah tepat. null jika ada harga belum diisi.
function subtotal() {
  const l = lines();
  if (l.some(p => typeof p.price !== "number")) return null;
  return l.reduce((s, p) => s + Math.round(p.price * 100) * p.qty, 0) / 100;
}
function change(id, qty) {
  if (qty > 0) cart[id] = qty; else delete cart[id];
  try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch {}
  render();
}
const picture = p => p.image
  ? `<img class="img" src="${p.image}" alt="${p.name}" loading="lazy">`
  : `<div class="img">Gambar produk</div>`;

function render() {
  $("#count").textContent = lines().reduce((s, p) => s + p.qty, 0);
  const sub = subtotal();
  if ($("#subtotal")) $("#subtotal").textContent = sub === null ? "Harga belum lengkap" : rm(sub);
  if ($("#items")) {
    $("#items").innerHTML = lines().map(p => `<div class="item">
      <div class="row"><span>${p.name}</span><span>${price(p)}</span></div>
      <div class="row qty"><div>
        <button data-id="${p.id}" data-q="${p.qty - 1}" aria-label="Kurang">−</button><span>${p.qty}</span>
        <button data-id="${p.id}" data-q="${p.qty + 1}" aria-label="Tambah">+</button></div>
        <button class="link" data-id="${p.id}" data-q="0">Buang</button></div></div>`).join("") || "<p>Troli anda kosong.</p>";
    $("#checkout").hidden = !lines().length;
  }
  if ($("#form")) summary();
}

function summary() {
  const form = $("#form"), area = CONFIG.areas[form.area.value];
  form.hidden = !lines().length;
  $("#empty").hidden = !!lines().length;
  $("#lines").innerHTML = lines().map(p => `<div class="row"><span>${p.name}<br><small>${p.qty} × ${price(p)}</small></span>
    <span>${typeof p.price === "number" ? rm(p.price * p.qty) : "–"}</span></div>`).join("");
  const fee = area ? CONFIG.shippingFee[form.area.value] : null;
  const sub = subtotal();
  $("#ship").textContent = !area ? "Pilih kawasan" : typeof fee === "number" ? rm(fee) : "Akan disahkan penjual";
  $("#total").textContent = sub === null ? "Harga belum lengkap"
    : typeof fee === "number" ? rm(sub + fee) : rm(sub) + " + caj penghantaran";
  form.state.value = area ? area.state : "";
  $("#areaNote").textContent = area ? `${area.method}. ${area.note}` : "Kami hanya menghantar ke dua kawasan ini.";
}

// Pulangkan mesej ralat, atau "" jika poskod sah
function checkPostcode(form) {
  const area = CONFIG.areas[form.area.value], pc = form.postcode.value.trim();
  if (!area || !pc) return "";
  if (!/^\d{5}$/.test(pc)) return "Poskod mesti 5 digit.";
  return area.postcodes.some(x => pc.startsWith(x)) ? ""
    : "Maaf, penghantaran belum tersedia di kawasan tersebut. Semak poskod dan kawasan anda.";
}

function orderRef() {
  const d = new Date(), pad = n => String(n).padStart(2, "0");
  return `WB-${String(d.getFullYear()).slice(2)}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${Date.now().toString(36).slice(-4).toUpperCase()}${Math.random().toString(36).slice(2, 4).toUpperCase()}`;
}

function submit(e) {
  e.preventDefault();
  const f = e.target, v = n => f[n].value.trim();
  const area = CONFIG.areas[v("area")], sub = subtotal(), fee = CONFIG.shippingFee[v("area")];
  let error = checkPostcode(f);
  if (["name", "address", "city"].some(n => !v(n))) error = "Sila lengkapkan semua maklumat.";
  else if (!/^(\+?6)?0\d{8,10}$/.test(v("phone").replace(/[\s-]/g, ""))) error = "Nombor telefon tidak sah. Contoh: 0123456789.";
  else if (sub === null) error = "Harga produk belum ditetapkan. Sila hubungi penjual.";
  else if (!waReady) error = "Nombor WhatsApp kedai belum ditetapkan dalam config.js.";
  $("#error").textContent = error;
  if (error || !lines().length) return;

  const hasFee = typeof fee === "number";
  const msg = [
    `*PESANAN BAHARU – ${CONFIG.storeName}*`, `No. rujukan: ${orderRef()}`, "",
    `Nama: ${v("name")}`, `Telefon: ${v("phone")}`,
    `Alamat: ${v("address")}, ${v("postcode")} ${v("city")}, ${v("state")}`,
    `Kawasan: ${area.label}`, `Kaedah penghantaran: ${area.method}`, "", "*Produk:*",
    ...lines().map(p => `- ${p.name}: ${p.qty} × ${rm(p.price)} = ${rm(p.price * p.qty)}`), "",
    `Subtotal: ${rm(sub)}`,
    `Caj penghantaran: ${hasFee ? rm(fee) : "Menunggu pengesahan penjual"}`,
    `Jumlah keseluruhan: ${hasFee ? rm(sub + fee) : rm(sub) + " + caj penghantaran"}`,
    `Kaedah pembayaran: ${v("pay")}`,
    "Status: BELUM DISAHKAN", "",
    "Saya akan lampirkan screenshot/resit pembayaran di sini."
  ].join("\n");
  location.href = `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(msg)}`;
}

function drawer(open) {
  if (!$("#drawer")) return;
  $("#drawer").hidden = $("#overlay").hidden = !open;
  if (!open) history.replaceState(null, "", location.pathname);
}

document.querySelectorAll("[data-store]").forEach(el => el.textContent = CONFIG.storeName);
$("#contact").textContent = `Telefon: ${CONFIG.contact.phone} | Emel: ${CONFIG.contact.email}`;
$("#wa").href = waReady ? `https://wa.me/${CONFIG.whatsapp}` : "#";
$("#wa").onclick = e => { if (!waReady) { e.preventDefault(); alert("Isi nombor WhatsApp dalam config.js"); } };
document.addEventListener("click", e => {
  const b = e.target.closest("[data-id]");
  if (b) change(b.dataset.id, b.dataset.add ? (cart[b.dataset.id] || 0) + 1 : Number(b.dataset.q));
  if (b && b.dataset.add) { b.textContent = "DITAMBAH ✓"; setTimeout(() => b.textContent = "ADD TO CART", 1200); }
});

if ($("#grid")) {
  $("#grid").innerHTML = PRODUCTS.map(p => `<article class="card">${picture(p)}<h3>${p.name}</h3><p>${p.desc}</p>
    <strong>${price(p)}</strong><button class="btn" data-id="${p.id}" data-add="1">ADD TO CART</button></article>`).join("");
  $(".cart-link").onclick = e => { e.preventDefault(); drawer(true); };
  $("#close").onclick = $("#overlay").onclick = () => drawer(false);
  if (location.hash === "#cart") drawer(true);
}
if ($("#form")) {
  const form = $("#form"), b = CONFIG.bank;
  $("#qr").innerHTML = CONFIG.duitnowQR ? `<img src="${CONFIG.duitnowQR}" alt="DuitNow QR">` : "<p>[Gambar DuitNow QR]</p>";
  $("#bank").innerHTML = `<p>Bank: ${b.name}<br>Nama: ${b.holder}<br>No. akaun: <strong>${b.account}</strong></p>`;
  form.addEventListener("input", () => {
    $("#qr").hidden = form.pay.value !== "DuitNow QR";
    $("#bank").hidden = form.pay.value !== "Bank Transfer";
    summary();
    $("#error").textContent = form.postcode.value.length === 5 ? checkPostcode(form) : "";
  });
  form.addEventListener("submit", submit);
}
addEventListener("storage", () => { cart = load(); render(); });
render();
