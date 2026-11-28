// Semua isi website ada di file ini. Ganti nilainya di sini, komponen tidak perlu disentuh.
// `assumed: true` = angka/jam perkiraan yang harus dicek owner sebelum website dipakai.

export const brand = {
  name: 'Gado-gado & Ketupat Marwan',
  short: 'Ketupat Marwan',
  // Kota/daerah warung. Tulis nama jalan + kelurahan/kecamatan saja, tanpa nomor rumah.
  street: '', // contoh isi: 'Jalan Kramat Raya'
  area: 'Jakarta',
  areaAssumed: true,
}

// Nomor WhatsApp warung, format internasional tanpa + atau spasi, mis. '62812xxxxxxx'.
// Ringkasan pesanan dikirim ke nomor ini setelah checkout. Selama kosong, pelanggan memilih
// kontak sendiri di WhatsApp.
export const whatsappNumber = '628159836874'
export const waLink = (text) => `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(text)}`

// The main action: it goes to the menu, where every row has its add button.
export const orderHref = '#menu'
export const orderLabel = 'Pesan sekarang'

export const hours = [
  { days: 'Senin sampai Sabtu', dataDays: 'mon-sat', time: '07.00–15.00' },
  { days: 'Minggu', dataDays: 'sun', time: '07.00–12.00' },
]
export const hoursAssumed = true

// Menu awal. Menu yang tampil di website diambil dari database (atur lewat /admin);
// daftar ini hanya dipakai untuk halaman yang dirender saat build, sebelum database terbaca.
// id di sini sama dengan id menu awal di database (server/db.js).
export const menuGroups = [
  { key: 'main', label: 'Piring utama' },
  { key: 'extra', label: 'Tambahan dan minuman' },
]
// Foto awal tiap menu (foto pengganti dari Wikimedia Commons). Foto asli diunggah lewat /admin.
export const menuPhoto = (slug) => ({
  src: `/assets/img/menu/${slug}-640.webp`,
  srcSet: `/assets/img/menu/${slug}-400.webp 400w, /assets/img/menu/${slug}-640.webp 640w`,
  width: 640,
  height: 480,
})
export const menuItems = [
  { id: 1, category: 'main', name: 'Gado-gado', note: 'Sayur, tahu, tempe, telur', price: 18500, image: menuPhoto('gado-gado') },
  { id: 2, category: 'main', name: 'Ketoprak', note: 'Ketupat, bihun, tauge', price: 17500, image: menuPhoto('ketoprak') },
  { id: 3, category: 'main', name: 'Ketupat sayur', note: 'Labu siam, santan, telur', price: 16500, image: menuPhoto('ketupat-sayur') },
  { id: 4, category: 'main', name: 'Soto betawi daging', note: 'Santan dan susu, nasi', price: 31500, image: menuPhoto('soto-daging') },
  { id: 5, category: 'main', name: 'Soto betawi campur', note: 'Daging dan babat, nasi', price: 34500, image: menuPhoto('soto-campur') },
  { id: 6, category: 'extra', name: 'Telur rebus', note: 'Satu butir', price: 4500, image: menuPhoto('telur-rebus') },
  { id: 7, category: 'extra', name: 'Emping', note: 'Satu porsi kecil', price: 3500, image: menuPhoto('emping') },
  { id: 8, category: 'extra', name: 'Kerupuk', note: 'Putih atau udang', price: 2500, image: menuPhoto('kerupuk') },
  { id: 9, category: 'extra', name: 'Es teh manis', note: 'Atau teh tawar hangat', price: 5500, image: menuPhoto('es-teh') },
  { id: 10, category: 'extra', name: 'Es jeruk', note: 'Jeruk peras', price: 8500, image: menuPhoto('es-jeruk') },
]
export const pricesAssumed = true

export const rupiah = (n) => 'Rp' + Number(n || 0).toLocaleString('id-ID')

// Foto: semua foto makanan masih foto pengganti dari Wikimedia Commons.
// Foto-foto ini bisa diganti tanpa menyentuh kode: /admin, tab Foto situs.
const img = (id, w) => `/assets/img/photo-${id}${w ? `-${w}` : ''}.jpg`

export const photos = {
  hero: {
    src: img('f128106921', 1280),
    srcSet: `${img('f128106921', 500)} 500w, ${img('f128106921', 800)} 800w, ${img('f128106921', 960)} 960w, ${img('f128106921', 1280)} 1280w`,
    alt: 'Sepiring gado-gado dengan kerupuk dan irisan timun, semangkuk bumbu kacang di sampingnya',
    pos: '50% 45%',
    source: 'stand-in',
    subject: 'gado-gado',
  },
  owner: {
    src: '/assets/img/owner.jpg',
    srcSet: '/assets/img/owner-800.jpg 800w, /assets/img/owner.jpg 1400w',
    alt: 'Pemilik Gado-gado & Ketupat Marwan',
    width: 1400,
    height: 802,
    pos: '40% 20%',
    source: 'client',
    subject: 'pemilik warung',
  },
}

// phoneW: the file a phone loads for the tall crop of a wide photograph
export const chapters = [
  {
    title: 'Gado-gado',
    text: 'Selada, kol, tauge, kentang, tahu dan tempe, disiram bumbu kacang lalu ditaburi bawang goreng.',
    src: img('f32277804'),
    srcSet: `${img('f32277804', 500)} 500w, ${img('f32277804', 850)} 850w, ${img('f32277804', 960)} 960w, ${img('f32277804')} 1280w`,
    width: 1280,
    height: 853,
    alt: 'Gado-gado dengan selada, telur dan kerupuk di atas daun pisang',
  },
  {
    title: 'Ketoprak',
    text: 'Ketupat, bihun, tahu dan tauge dengan bumbu kacang bawang putih, kecap manis dan kerupuk.',
    src: img('f13300222'),
    srcSet: `${img('f13300222', 500)} 500w, ${img('f13300222', 800)} 800w, ${img('f13300222', 960)} 960w, ${img('f13300222')} 1280w`,
    width: 1280,
    height: 960,
    alt: 'Sepiring ketoprak dengan bihun, tauge, telur rebus dan kerupuk di atas bumbu kacang',
  },
  {
    title: 'Soto betawi',
    text: 'Kuah santan dan susu dengan daging sapi, tomat dan daun bawang. Datang dengan nasi putih dan jeruk nipis.',
    src: img('f36711309', 960),
    srcSet: `${img('f36711309', 500)} 500w, ${img('f36711309', 800)} 800w, ${img('f36711309', 960)} 960w`,
    width: 960,
    height: 812,
    alt: 'Semangkuk soto betawi bersantan dengan sepiring nasi dan jeruk nipis',
  },
]
