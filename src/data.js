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
export const menuItems = [
  { id: 1, category: 'main', name: 'Gado-gado', note: 'Sayur, tahu, tempe, telur', price: 18500 },
  { id: 2, category: 'main', name: 'Ketoprak', note: 'Ketupat, bihun, tauge', price: 17500 },
  { id: 3, category: 'main', name: 'Ketupat sayur', note: 'Labu siam, santan, telur', price: 16500 },
  { id: 4, category: 'main', name: 'Soto betawi daging', note: 'Santan dan susu, nasi', price: 31500 },
  { id: 5, category: 'main', name: 'Soto betawi campur', note: 'Daging dan babat, nasi', price: 34500 },
  { id: 6, category: 'extra', name: 'Telur rebus', note: 'Satu butir', price: 4500 },
  { id: 7, category: 'extra', name: 'Emping', note: 'Satu porsi kecil', price: 3500 },
  { id: 8, category: 'extra', name: 'Kerupuk', note: 'Putih atau udang', price: 2500 },
  { id: 9, category: 'extra', name: 'Es teh manis', note: 'Atau teh tawar hangat', price: 5500 },
  { id: 10, category: 'extra', name: 'Es jeruk', note: 'Jeruk peras', price: 8500 },
]
export const pricesAssumed = true

export const rupiah = (n) => 'Rp' + Number(n || 0).toLocaleString('id-ID')

// Foto: semua foto makanan masih foto pengganti dari Wikimedia Commons.
// Ganti `src` dengan foto asli warung (taruh file di public/assets/img/).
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
    small: '/assets/img/owner-800.jpg',
    alt: 'Pemilik Gado-gado & Ketupat Marwan',
    width: 1400,
    height: 802,
    pos: '40% 20%',
    source: 'client',
    subject: 'pemilik warung',
  },
  menuTall: {
    src: img('f18593422', 960),
    srcSet: `${img('f18593422', 500)} 500w, ${img('f18593422', 700)} 700w, ${img('f18593422', 960)} 960w`,
    width: 960,
    height: 646,
    alt: 'Tangan mengulek bumbu kacang di atas piring',
    pos: '52% 60%',
    source: 'stand-in',
    subject: 'bumbu kacang diulek',
  },
  menuSmall: {
    src: img('f30341168', 960),
    srcSet: `${img('f30341168', 500)} 500w, ${img('f30341168', 960)} 960w`,
    width: 960,
    height: 960,
    alt: 'Tahu goreng dengan tauge dan wortel di atas daun pisang',
    pos: '50% 50%',
    source: 'stand-in',
    subject: 'tahu dan tauge',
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
