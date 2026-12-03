# Oun-Streit YT Smart Skipper (Prototype)

Eksperimen prototype ekstensi browser (Manifest V3) untuk mengotomatisasi skip iklan di YouTube (`youtube.com`) dan YouTube Music (`music.youtube.com`) dengan antarmuka bergaya YouTube Dark Mode serta opsi jeda waktu (*delay* 0, 15, 30, 45, dan 60 detik).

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
