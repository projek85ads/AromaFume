// UBAH MAKLUMAT KEDAI DI SINI
const CONFIG = {
  storeName: "WANGIAN BILIK UNTUK LELAKI",
  whatsapp: "60XXXXXXXXX",          // contoh format: 60123456789 (tanpa + atau -)
  contact: { phone: "[No. telefon]", email: "[Emel]" },
  bank: { name: "[Nama bank]", holder: "[Nama pemegang akaun]", account: "[Nombor akaun]" },
  duitnowQR: "",                    // contoh: "images/duitnow.jpg"

  // Caj penghantaran (RM). null = penjual akan sahkan melalui WhatsApp
  shippingFee: { penang: null, sp: null },

  // Poskod kawasan servis (awalan). Semak dan ubah jika perlu
  areas: {
    penang: {
      label: "Pulau Pinang", method: "Lalamove Delivery – Penang", state: "Pulau Pinang",
      note: "Caj bergantung kepada jarak dan kadar semasa Lalamove.",
      postcodes: ["10","11","12","13","140","141","142","143","144"]
    },
    sp: {
      label: "Sungai Petani / Kuala Muda", method: "Same Day Delivery – Sungai Petani / Kuala Muda", state: "Kedah",
      note: "Penghantaran hari sama tertakluk kepada ketersediaan dan pengesahan penjual.",
      postcodes: ["080","081","083","084","085","086"]
    }
  }
};
