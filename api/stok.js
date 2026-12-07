// KonterOnline - Vercel. Mengambil stok live dari KhfyPay.
const KHFY = 'https://panel.khfy-store.com';

// Harga & kuota A1-A4 per kode paket. Ubah di sini kalau harga berubah.
// harga null = tampil "Hubungi admin".
const PRODUK = {
  XLA14: { nama: "SuperMini", harga: 48000, a: ["13-15 GB", "15-17 GB", "20-22 GB", "30-32 GB"] },
  XLA20: { nama: "SuperMini V2", harga: 51000, a: ["19-21 GB", "21-23 GB", "26-28 GB", "36-38 GB"] },
  XLA26: { nama: "ExtraMini", harga: 54000, a: ["25-27 GB", "27-29 GB", "32-34 GB", "42-44 GB"] },
  XLA32: { nama: "Mini", harga: 58000, a: ["31-32 GB", "33-34 GB", "38-39 GB", "48-49 GB"] },
  XLA39: { nama: "Big New", harga: 63000, a: ["38-40 GB", "40-42 GB", "45-47 GB", "55-57 GB"] },
  XLA48: { nama: "Big V2", harga: 68000, a: ["48 GB", "50 GB", "55 GB", "65 GB"] },
  XLA55: { nama: "Mini Plus", harga: 73000, a: ["55 GB", "57 GB", "62 GB", "72 GB"] },
  XLA64: { nama: "Max", harga: 80000, a: ["63-65 GB", "65-67 GB", "70-72 GB", "80-82 GB"] },
  XLA65: { nama: "Jumbo", harga: 89000, a: ["65.5 GB", "70 GB", "83 GB", "123 GB"] },
  XLA77: { nama: "Ultra Max", harga: 88000, a: ["76-78 GB", "78-80 GB", "83-85 GB", "93-95 GB"] },
  XLA89: { nama: "Mega Big", harga: 94000, a: ["88-90 GB", "90-92 GB", "95-97 GB", "105-107 GB"] },
};

module.exports = async (req, res) => {
  try {
    const r = await fetch(KHFY + '/api_v3/cek_stock_akrab');
    const j = await r.json();
    if (!j.ok) throw new Error('gagal');
    const data = j.data
      .map(x => ({
        kode: x.type,
        nama: PRODUK[x.type] ? PRODUK[x.type].nama : String(x.nama).trim(),
        harga: PRODUK[x.type] ? PRODUK[x.type].harga : null,
        a: PRODUK[x.type] ? PRODUK[x.type].a : [],
        srv: 'xla',
        slot: x.sisa_slot,
      }))
      .sort((p, q) => ((q.slot > 0) - (p.slot > 0)) || ((p.harga == null ? 1e9 : p.harga) - (q.harga == null ? 1e9 : q.harga))) // ready dulu, lalu termurah;
    res.setHeader('Cache-Control', 's-maxage=15, stale-while-revalidate');
    res.status(200).json({ updated: new Date().toISOString(), data });
  } catch (e) {
    res.status(502).json({ error: 'Gagal mengambil stok' });
  }
};
