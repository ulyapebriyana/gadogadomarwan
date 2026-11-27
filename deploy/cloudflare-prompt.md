# Prompt untuk agent Cloudflare

Ada dua tahap. Kirim **Tahap 1** sekarang. Kirim **Tahap 2** setelah sertifikat HTTPS di VPS
terpasang (certbot butuh subdomain mengarah langsung ke VPS tanpa proxy dulu).

---

## Tahap 1: buat subdomain (DNS only)

```text
Tolong buatkan dan aktifkan subdomain di zone Cloudflare upygroup.com.

Buat satu DNS record:
- Type: A
- Name: gadogadomarwan   (hasil akhirnya gadogadomarwan.upygroup.com)
- IPv4 address: 43.173.39.123
- Proxy status: DNS only (awan abu-abu) UNTUK SEKARANG, jangan diproxy dulu
- TTL: Auto

Aturan:
- Jangan ubah, hapus, atau timpa record lain di zone ini.
- Jangan ubah pengaturan tingkat zone (SSL/TLS mode, Always Use HTTPS, dll.).
- Kalau sudah ada record bernama gadogadomarwan (A, AAAA, atau CNAME), JANGAN dihapus.
  Laporkan isinya dan berhenti, saya putuskan dulu.
- Tidak perlu record AAAA (server ini tidak punya IPv6).

Setelah selesai, laporkan:
1. Record yang dibuat (type, name, content, proxied true/false, record ID).
2. Status zone upygroup.com (active atau belum).
3. Mode SSL/TLS encryption zone upygroup.com saat ini (Off/Flexible/Full/Full (strict)).
4. Apakah "Always Use HTTPS" di zone aktif.
5. Apakah ada Page Rule, Configuration Rule, atau Redirect Rule yang ikut mengenai
   gadogadomarwan.upygroup.com.
6. Hasil cek resolusi: gadogadomarwan.upygroup.com sudah mengarah ke 43.173.39.123.
```

---

## Tahap 2: aktifkan proxy Cloudflare (kirim setelah saya bilang sertifikat sudah terpasang)

```text
Lanjutan untuk subdomain gadogadomarwan.upygroup.com di zone upygroup.com.
Sertifikat HTTPS (Let's Encrypt) di server asal sudah terpasang.

1. Ubah record A gadogadomarwan (43.173.39.123) menjadi Proxied (awan oranye).
   Jangan ubah isi IP-nya dan jangan sentuh record lain.
2. Pastikan koneksi Cloudflare ke server asal untuk hostname ini memakai SSL "Full (strict)":
   - Kalau mode SSL/TLS zone sudah Full (strict): tidak perlu ubah apa pun.
   - Kalau mode zone BUKAN Full (strict): JANGAN ubah mode zone (bisa merusak subdomain lain).
     Buat satu Configuration Rule saja, dengan kondisi Hostname equals
     gadogadomarwan.upygroup.com, isi: SSL = Full (strict).
3. Jangan ubah pengaturan tingkat zone yang lain.

Setelah selesai, laporkan:
- Status proxied record tersebut.
- Mode SSL yang berlaku untuk gadogadomarwan.upygroup.com (dan Configuration Rule yang dibuat, kalau ada).
- Hasil membuka https://gadogadomarwan.upygroup.com (status HTTP-nya).
```
