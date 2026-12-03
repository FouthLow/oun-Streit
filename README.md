# Oun-Streit YT Smart Skipper (Prototype)

Prototype ekstensi browser berbasis Manifest V3 untuk eksperimen deteksi elemen DOM dan otomasi skip iklan pada YouTube dan YouTube Music, dilengkapi panel kontrol dark mode ringkas, pengaturan delay (0, 15, 30, 45, 60 detik), serta penyimpanan konfigurasi lokal via chrome.storage.local.

> **Status: Prototype / Work in Progress**  
> Proyek ini masih dalam tahap eksperimen. Pada pengujian di player web YouTube, klik tombol skip secara programatik lewat content script masih menghadapi kendala pada struktur DOM/event player yang berubah serta proteksi/perilaku *trusted event* pada pemutar.

## Struktur Folder

```text
yt-smart-skipper/
├── manifest.json
├── popup/
│   ├── popup.html
│   ├── popup.css
│   └── popup.js
└── scripts/
    └── content.js
