# SpotRosak 🗺️

Sistem pelaporan kerosakan infrastruktur awam secara on-the-spot. Pengguna boleh melaporkan kerosakan jalan, lampu trafik, papan tanda dan lain-lain dengan gambar dan lokasi GPS automatik.

## Features
- 📍 Auto-tag lokasi GPS
- 📸 Ambil gambar terus dari kamera
- 🗺️ Peta Malaysia dengan pin laporan
- 🔴 Kategori: Jalan Rosak, Lampu Trafik, Papan Tanda, Lain-lain
- 📋 Status: Menunggu, Dalam Proses, Selesai
- ⚡ Realtime updates via Supabase

## Setup

### 1. Supabase
1. Buat projek baru di [supabase.com](https://supabase.com)
2. Jalankan SQL dalam `schema.sql` di SQL Editor
3. Buat storage bucket bernama `report-images` (Public: ON)
4. Copy URL dan anon key ke `.env`

### 2. Environment Variables
```
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_anon_key
```

### 3. Deploy ke Vercel
1. Push ke GitHub
2. Import repo di [vercel.com](https://vercel.com)
3. Tambah environment variables di Vercel dashboard
4. Deploy!

## Local Development
```bash
npm install
npm run dev
```
