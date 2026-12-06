// KonterOnline - Vercel. Mengambil stok live dari KhfyPay.
const KHFY = 'https://panel.khfy-store.com';

// Harga & kuota A1-A4 per kode paket. Isi/ubah sesuai kebutuhan.
// Kode yang tidak ada di sini tetap tampil jika slot ada, dengan harga "Hubungi admin".
const PRODUK = {
  XLA32: { harga: 57000, a: ['31GB', '33GB', '38GB', '48GB'] },
  XLA39: { harga: 62000, a: [] },
};

module.exports = async (req, res) => {
  try {
    const r = await fetch(KHFY + '/api_v3/cek_stock_akrab');
    const j = await r.json();
    if (!j.ok) throw new Error('gagal');
    const data = j.data
      .filter(x => x.sisa_slot > 0) // hanya yang ready
      .map(x => ({
        kode: x.type,
        nama: String(x.nama).trim(),
        harga: PRODUK[x.type] ? PRODUK[x.type].harga : null,
        a: PRODUK[x.type] ? PRODUK[x.type].a : [],
        srv: 'xla',
        slot: x.sisa_slot,
      }))
      .sort((p, q) => (p.harga == null ? 1e9 : p.harga) - (q.harga == null ? 1e9 : q.harga));
    res.setHeader('Cache-Control', 's-maxage=15, stale-while-revalidate');
    res.status(200).json({ updated: new Date().toISOString(), data });
  } catch (e) {
    res.status(502).json({ error: 'Gagal mengambil stok' });
  }
};
