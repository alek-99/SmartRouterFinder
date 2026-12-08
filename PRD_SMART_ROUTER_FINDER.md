# Smart Router Finder Wisata Banten

Dokumen perancangan: PRD, Schema DB, UML, Workflow, Tech Stack, API Gratis, dan Langkah Pengerjaan.

## 1. PRD (Product Requirements Document)

### 1.1 Ringkasan

Smart Router Finder adalah website pencari rute terpendek ke destinasi wisata di Provinsi Banten. Pengunjung memilih wisata, sistem mengambil lokasi awal pengunjung (GPS), lalu menghitung rute terpendek memakai algoritma A\* dan menampilkannya di peta. Admin mengelola data wisata, pesan, rating, dan memantau statistik pencarian.

### 1.2 Tujuan

- Membantu wisatawan menemukan rute terpendek ke wisata Banten.
- Menyediakan katalog wisata Banten yang dikelola admin.
- Menyediakan statistik pencarian dan rating untuk evaluasi pengelola.
- Menerapkan algoritma A\* secara nyata (bukan hanya memanggil API rute jadi).

### 1.3 Target Pengguna

- **Pengunjung (publik):** wisatawan lokal maupun luar daerah, tanpa perlu login.
- **Admin:** pengelola konten, login memakai Supabase Auth.

### 1.4 Ruang Lingkup

**Masuk:** katalog wisata, pencarian rute A\*, rating, pesan pengunjung, dashboard admin, statistik pencarian. **Belum masuk (fase lanjut):** navigasi suara turn-by-turn, multi-bahasa, rute multi-destinasi (TSP), integrasi lalu lintas real-time, aplikasi mobile.

### 1.5 Kebutuhan Fungsional

**Landing page (publik)**

- FR-01 Hero: judul, tagline, tombol cari wisata, kolom pencarian cepat.
- FR-02 About: penjelasan singkat website dan cara kerjanya.
- FR-03 Wisata: daftar kartu wisata (foto, nama, kategori, kota, rating rata-rata), filter kategori dan kabupaten/kota, pencarian nama.
- FR-04 Detail wisata + Smart Router Finder: deskripsi, galeri, peta, tombol Cari Rute.
- FR-05 Rute: ambil lokasi awal via Geolocation API; bila ditolak, pengunjung bisa mengetik alamat (geocoding) atau menaruh pin di peta.
- FR-06 Hasil rute: garis rute di peta, total jarak, estimasi waktu, jumlah node dieksplorasi A\*, waktu komputasi.
- FR-07 Rating: pengunjung memberi bintang 1-5 dan ulasan singkat (tanpa login, dibatasi anti-spam).
- FR-08 Pesan pengunjung: form kontak (nama, email, pesan) dan tampilan testimoni yang disetujui admin.
- FR-09 Kontak dan Footer: info kontak, tautan sosial, peta kecil.

**Admin dashboard**

- FR-10 Login admin (Supabase Auth), rute terproteksi.
- FR-11 Dashboard: kartu ringkasan (total wisata, total pencarian, rata-rata rating, pesan baru) dan grafik pencarian harian.
- FR-12 Total pencarian user: tabel dan grafik log pencarian, wisata paling sering dicari, filter tanggal.
- FR-13 Kelola wisata: CRUD wisata (nama, slug, deskripsi, kategori, kabupaten/kota, alamat, koordinat lat/lng, jam buka, harga tiket, foto), pilih lokasi dengan peta klik.
- FR-14 Kelola pesan: lihat, tandai dibaca, balas (catatan), hapus, tampilkan sebagai testimoni.
- FR-15 Kelola rating: moderasi (sembunyikan/hapus ulasan tidak pantas).
- FR-16 Kelola kategori dan pengaturan situs (kontak, sosial media, teks hero) - opsional.

### 1.5 Kebutuhan Non-Fungsional

- Rute dihitung < 3 detik untuk jarak antar kota di Banten.
- Responsif (mobile first), karena pengguna wisata mayoritas lewat HP.
- Keamanan: Row Level Security (RLS) Supabase, validasi input, rate limit, token anti-bot (Cloudflare Turnstile gratis) pada form publik.
- Privasi: koordinat awal pengunjung hanya disimpan seperlunya (dibulatkan 3 desimal) untuk statistik.
- SEO dasar: metadata per halaman wisata, sitemap.

### 1.6 Metrik Keberhasilan

- Rute berhasil ditemukan > 95% percobaan.
- Selisih jarak A\* vs pembanding (OpenRouteService) < 10%.
- Skor Lighthouse mobile > 80.

## 2. Tech Stack

| Lapisan | Pilihan | Alasan |
| --- | --- | --- |
| Framework | Next.js (App Router) + TypeScript | SSR/SEO landing page, route handler untuk API |
| UI | Tailwind CSS + shadcn/ui | Cepat, konsisten, gratis |
| Peta | Leaflet + react-leaflet + tile OpenStreetMap | Gratis tanpa API key |
| Database | Supabase PostgreSQL + PostGIS | Data wisata, graf jalan, log |
| Auth | Supabase Auth | Login admin |
| Storage | Supabase Storage | Foto wisata |
| Algoritma | A\* custom (TypeScript) di server | Inti penelitian/fitur |
| Validasi | Zod + React Hook Form | Form aman |
| Grafik | Recharts | Dashboard admin |
| State/Fetch | TanStack Query | Cache data |
| Anti-bot | Cloudflare Turnstile | Gratis |
| Deploy | Vercel (frontend) + Supabase (backend) | Tier gratis cukup |

## 3. API dan Layanan Gratis

Batas gratis dapat berubah, jadi cek halaman resmi sebelum produksi.

| Kebutuhan | Layanan | Catatan |
| --- | --- | --- |
| Tile peta | OpenStreetMap tile / alternatif MapTiler, Stadia, atau CARTO (gratis ber-kuota) | Tile OSM publik tidak untuk trafik besar; wajib atribusi |
| Lokasi pengguna | Browser Geolocation API | Gratis, butuh HTTPS dan izin pengguna |
| Geocoding alamat (cari lokasi manual) | Nominatim (OSM) atau Photon | Nominatim maks sekitar 1 request/detik, wajib User-Agent jelas; hindari autocomplete berat |
| Data jaringan jalan untuk graf A\* | Overpass API / unduhan Geofabrik (extract Jawa atau Indonesia) | Sekali ambil lalu simpan ke database; jangan dipanggil tiap pencarian |
| Rute pembanding/validasi | OpenRouteService (API key gratis, ada kuota harian) atau OSRM publik (demo, tidak untuk produksi) | Dipakai opsional sebagai pembanding hasil A\* dan fallback |
| Snap titik ke jalan | Dihitung sendiri dengan PostGIS (ST\_Distance / KNN) | Tanpa API eksternal |
| Database, Auth, Storage | Supabase free tier | Cek batas ukuran DB, storage, dan project dijeda bila tidak aktif |
| Anti-bot | Cloudflare Turnstile | Gratis |
| Hosting | Vercel Hobby | Untuk proyek non-komersial |

**Catatan penting:** untuk memenuhi syarat "menggunakan algoritma A\*", jangan hanya memanggil API rute jadi. Bangun graf jalan Banten dari data OSM, lalu jalankan A\* sendiri. API rute pihak ketiga cukup sebagai pembanding.

## 4. Rancangan Algoritma A\*

**Graf:** node = persimpangan/titik jalan, edge = ruas jalan dengan bobot jarak (meter), opsional bobot waktu dari kecepatan rata-rata per kelas jalan.

**Fungsi:** f(n) = g(n) + h(n)

- g(n): jarak tempuh nyata dari node awal ke n.
- h(n): jarak haversine (garis lurus) dari n ke tujuan. Heuristik ini admissible, jadi hasil optimal.

**Langkah:**

1. Snap lokasi awal dan lokasi wisata ke node graf terdekat (query PostGIS).
2. Masukkan node awal ke open set (priority queue/min-heap berdasar f).
3. Ambil node dengan f terkecil; jika tujuan, rekonstruksi jalur lewat peta parent.
4. Untuk tiap tetangga, hitung g baru; jika lebih kecil, perbarui parent, g, f, dan masukkan ke open set.
5. Ulangi sampai tujuan ditemukan atau open set kosong (rute tidak ada).

**Praktik:** graf Banten terlalu besar jika semua jalan dimuat. Gunakan hanya kelas jalan trunk, primary, secondary, tertiary, dan sebagian residential; muat graf ke memori server sekali (cache) lalu pakai ulang. Jika memori terbatas di serverless, simpan graf sebagai file biner/JSON terkompres atau jalankan A\* sebagai layanan terpisah kecil.

## 5. Schema Database (Supabase / PostgreSQL)

```sql
create extension if not exists postgis;

-- Profil admin (terhubung ke auth.users)
create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  role text not null default 'admin' check (role in ('admin','super_admin')),
  created_at timestamptz default now()
);

create table categories (
  id serial primary key,
  name text not null unique,        -- Pantai, Gunung, Budaya, Religi, Kuliner...
  slug text not null unique
);

create table destinations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  category_id int references categories(id),
  city text,                         -- kabupaten/kota di Banten
  address text,
  latitude double precision not null,
  longitude double precision not null,
  geom geography(point, 4326) generated always as
       (st_setsrid(st_makepoint(longitude, latitude), 4326)::geography) stored,
  open_hours text,
  ticket_price text,
  cover_url text,
  is_published boolean default true,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);
create index on destinations using gist (geom);

create table destination_images (
  id uuid primary key default gen_random_uuid(),
  destination_id uuid references destinations(id) on delete cascade,
  image_url text not null,
  caption text,
  sort_order int default 0
);

-- Graf jalan hasil impor OSM
create table road_nodes (
  id bigint primary key,             -- osm node id
  latitude double precision not null,
  longitude double precision not null,
  geom geography(point, 4326)
);
create index on road_nodes using gist (geom);

create table road_edges (
  id bigserial primary key,
  from_node bigint references road_nodes(id),
  to_node bigint references road_nodes(id),
  distance_m double precision not null,
  road_class text,                   -- primary, secondary, ...
  max_speed_kmh int,
  is_oneway boolean default false
);
create index on road_edges (from_node);
create index on road_edges (to_node);

-- Log pencarian rute (statistik admin)
create table route_searches (
  id uuid primary key default gen_random_uuid(),
  destination_id uuid references destinations(id) on delete set null,
  origin_lat numeric(6,3),           -- dibulatkan demi privasi
  origin_lng numeric(6,3),
  origin_source text check (origin_source in ('gps','manual','pin')),
  distance_m double precision,
  duration_s double precision,
  nodes_explored int,
  compute_ms int,
  status text check (status in ('success','not_found','error')),
  created_at timestamptz default now()
);
create index on route_searches (created_at);
create index on route_searches (destination_id);

create table ratings (
  id uuid primary key default gen_random_uuid(),
  destination_id uuid references destinations(id) on delete cascade,
  visitor_name text,
  stars smallint not null check (stars between 1 and 5),
  review text,
  is_visible boolean default true,
  created_at timestamptz default now()
);
create index on ratings (destination_id);

create table messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text,
  message text not null,
  is_read boolean default false,
  show_as_testimonial boolean default false,
  admin_note text,
  created_at timestamptz default now()
);

create table site_settings (
  key text primary key,              -- hero_title, contact_email, wa, instagram...
  value text
);

-- View rata-rata rating
create view destination_rating_summary as
select destination_id, round(avg(stars),1) as avg_stars, count(*) as total
from ratings where is_visible group by destination_id;
```

**RLS (ringkas):**

- `destinations`, `categories`, `destination_images`, `site_settings`: SELECT publik (hanya yang published); INSERT/UPDATE/DELETE hanya admin.
- `ratings`, `messages`, `route_searches`: INSERT publik (lewat route handler dengan Turnstile), SELECT/UPDATE/DELETE hanya admin; ratings yang visible boleh dibaca publik.
- `road_nodes`, `road_edges`: baca lewat server (service role), tidak dibuka ke publik.

**Diagram relasi (ERD):**

```mermaid
erDiagram
  categories ||--o{ destinations : punya
  destinations ||--o{ destination_images : galeri
  destinations ||--o{ ratings : dinilai
  destinations ||--o{ route_searches : dicari
  road_nodes ||--o{ road_edges : dari
  road_nodes ||--o{ road_edges : ke
  profiles }o--|| auth_users : akun
```

## 6. UML

### 6.1 Use Case

```mermaid
flowchart LR
  V([Pengunjung])
  A([Admin])
  V --- U1(Lihat landing page)
  V --- U2(Lihat daftar dan detail wisata)
  V --- U3(Cari rute terpendek A*)
  V --- U4(Beri rating)
  V --- U5(Kirim pesan)
  A --- U6(Login)
  A --- U7(Lihat dashboard dan statistik pencarian)
  A --- U8(Kelola wisata dan lokasi)
  A --- U9(Kelola pesan)
  A --- U10(Moderasi rating)
  U3 -. include .-> U11(Ambil lokasi awal)
  U7 -. include .-> U6
  U8 -. include .-> U6
```

### 6.2 Activity Diagram (Cari Rute)

```mermaid
flowchart TD
  S([Mulai]) --> A[Pengunjung buka website]
  A --> B[Pilih wisata tujuan]
  B --> C[Klik Cari Rute]
  C --> D{Izin GPS diberikan?}
  D -- Ya --> E[Ambil koordinat GPS]
  D -- Tidak --> F[Input alamat atau pin di peta]
  F --> E2[Geocoding ke koordinat]
  E --> G[Kirim origin + destination ke API]
  E2 --> G
  G --> H[Snap origin dan tujuan ke node graf]
  H --> I[Jalankan A*]
  I --> J{Rute ditemukan?}
  J -- Ya --> K[Simpan log pencarian sukses]
  J -- Tidak --> L[Simpan log not_found]
  K --> M[Tampilkan rute, jarak, waktu di peta]
  L --> N[Tampilkan pesan rute tidak ditemukan]
  M --> Z([Selesai])
  N --> Z
```

### 6.3 Sequence Diagram

```mermaid
sequenceDiagram
  actor U as Pengunjung
  participant FE as Next.js (Frontend)
  participant API as Route Handler /api/route
  participant DB as Supabase (PostGIS)
  participant A as Modul A*
  U->>FE: Pilih wisata, klik Cari Rute
  FE->>U: Minta izin lokasi
  U-->>FE: Koordinat awal
  FE->>API: POST origin, destinationId
  API->>DB: Ambil koordinat wisata
  API->>DB: Cari node terdekat (origin, tujuan)
  API->>A: Jalankan A*(startNode, goalNode, graf)
  A-->>API: Jalur node, jarak, node dieksplorasi
  API->>DB: Insert route_searches
  API-->>FE: GeoJSON rute + ringkasan
  FE-->>U: Gambar rute di peta
```

### 6.4 Class Diagram

```mermaid
classDiagram
  class Destination {
    +uuid id
    +string name
    +string slug
    +float latitude
    +float longitude
    +string city
    +bool isPublished
  }
  class Category { +int id +string name }
  class Rating { +uuid id +int stars +string review +bool isVisible }
  class Message { +uuid id +string name +string message +bool isRead }
  class RouteSearch { +uuid id +float distanceM +int nodesExplored +string status }
  class RoadNode { +bigint id +float lat +float lng }
  class RoadEdge { +float distanceM +string roadClass }
  class AStarRouter {
    +findRoute(start, goal) RouteResult
    -heuristic(a, b) float
    -reconstructPath(parent, goal) Node[]
  }
  Category "1" --> "*" Destination
  Destination "1" --> "*" Rating
  Destination "1" --> "*" RouteSearch
  RoadNode "1" --> "*" RoadEdge
  AStarRouter ..> RoadNode
  AStarRouter ..> RoadEdge
```

## 7. Workflow

### 7.1 Workflow Pengunjung

1. Buka landing page (Hero, About, Wisata, Rating, Kontak).
2. Cari/filter wisata, klik kartu untuk membuka halaman detail.
3. Di halaman detail, klik **Cari Rute**.
4. Browser meminta izin lokasi. Jika ditolak, pengunjung mengetik alamat atau menaruh pin.
5. Server menjalankan A\*, mengirim GeoJSON rute.
6. Peta menampilkan rute, jarak, estimasi waktu. Pengunjung bisa memberi rating dan mengirim pesan.

### 7.2 Workflow Admin

1. Login, masuk dashboard.
2. Tambah/ubah wisata dengan memilih titik koordinat di peta (menjadi acuan router dan tampil di landing page).
3. Pantau total pencarian dan wisata terpopuler.
4. Baca dan kelola pesan; pilih pesan yang tampil sebagai testimoni.
5. Moderasi rating.

### 7.3 Workflow Data (satu kali setup)

1. Unduh extract OSM Jawa/Indonesia (Geofabrik) dan potong area Banten.
2. Filter jalan berkendara (highway=trunk/primary/secondary/tertiary/residential).
3. Jalankan skrip pra-proses: buat node di persimpangan, hitung bobot jarak, simpan ke `road_nodes` dan `road_edges`.
4. Validasi konektivitas graf (tidak ada pulau terisolasi untuk wisata utama).

## 8. API Internal (Route Handler Next.js)

| Method | Endpoint | Fungsi | Akses |
| --- | --- | --- | --- |
| GET | /api/destinations | Daftar wisata (filter, search, paging) | Publik |
| GET | /api/destinations/\[slug\] | Detail wisata + rating | Publik |
| POST | /api/route | Hitung rute A\* (body: origin, destinationId) | Publik (rate limit) |
| POST | /api/ratings | Kirim rating | Publik (Turnstile) |
| POST | /api/messages | Kirim pesan | Publik (Turnstile) |
| GET | /api/testimonials | Pesan yang ditampilkan | Publik |
| GET | /api/geocode?q= | Proxy Nominatim (cache, User-Agent) | Publik (rate limit) |
| GET/POST/PUT/DELETE | /api/admin/destinations | CRUD wisata | Admin |
| GET | /api/admin/stats | Ringkasan dashboard dan grafik | Admin |
| GET | /api/admin/searches | Log pencarian | Admin |
| GET/PATCH/DELETE | /api/admin/messages | Kelola pesan | Admin |
| PATCH/DELETE | /api/admin/ratings/\[id\] | Moderasi rating | Admin |

**Contoh respons /api/route:**

```json
{
  "status": "success",
  "distance_m": 48230,
  "duration_s": 3420,
  "nodes_explored": 12840,
  "compute_ms": 410,
  "geometry": { "type": "LineString", "coordinates": [[106.1,-6.2],[106.2,-6.3]] }
}
```

## 9. Struktur Folder

```
app/
  (public)/page.tsx            # landing: hero, about, wisata, rating, kontak
  (public)/wisata/[slug]/      # detail + smart router finder
  admin/login/
  admin/(protected)/dashboard/
  admin/(protected)/pencarian/
  admin/(protected)/wisata/
  admin/(protected)/pesan/
  admin/(protected)/rating/
  api/...
lib/
  supabase/ (client.ts, server.ts)
  routing/ (astar.ts, graph.ts, heap.ts, haversine.ts, snap.ts)
components/ (map/, cards/, admin/)
scripts/ (import-osm.ts)
```

## 10. Langkah-Langkah Pengerjaan

**Fase 0 - Persiapan (1-2 hari)**

1. Buat repo, inisialisasi Next.js + TypeScript + Tailwind + shadcn/ui.
2. Buat project Supabase, aktifkan PostGIS, simpan env (URL, anon key, service role key).
3. Rancang wireframe halaman utama, detail wisata, dan dashboard.

**Fase 1 - Database dan Auth (2-3 hari)** 4. Jalankan SQL schema, buat kebijakan RLS. 5. Buat akun admin, pasang login Supabase Auth dan middleware proteksi `/admin`. 6. Isi data awal 10-20 wisata Banten (Pantai Anyer, Tanjung Lesung, Baduy, Ujung Kulon, Pulau Umang, Masjid Agung Banten, dll) beserta koordinat akurat.

**Fase 2 - Admin Dashboard (4-5 hari)** 7. Layout admin (sidebar), halaman Dashboard dan kartu statistik. 8. CRUD wisata dengan peta pemilih koordinat dan upload foto ke Supabase Storage. 9. Halaman pesan, rating, dan log pencarian.

**Fase 3 - Landing Page (3-4 hari)** 10. Hero, About, daftar wisata dengan filter, Rating, Kontak, Footer, bagian testimoni. 11. Form rating dan pesan dengan validasi Zod + Turnstile.

**Fase 4 - Graf Jalan dan A* (5-7 hari, bagian paling penting)*\* 12. Unduh data OSM Banten, tulis skrip `import-osm.ts`, isi `road_nodes` dan `road_edges`. 13. Implementasi `haversine`, min-heap, dan `astar.ts`; uji unit dengan graf kecil. 14. Implementasi snap titik ke node terdekat (PostGIS). 15. Buat `/api/route`, cache graf di memori, catat ke `route_searches`. 16. Validasi: bandingkan jarak dengan OpenRouteService pada 10-20 pasangan titik.

**Fase 5 - Halaman Smart Router Finder (3 hari)** 17. Integrasi Geolocation, fallback alamat/pin, tampilan rute di Leaflet, panel ringkasan (jarak, waktu, node dieksplorasi).

**Fase 6 - Pengujian dan Rilis (3-4 hari)** 18. Uji fungsional, responsif mobile, keamanan RLS, rate limit. 19. Deploy ke Vercel, set env, uji ulang di produksi. 20. Dokumentasikan hasil pengujian A\* (tabel jarak, waktu komputasi) untuk laporan.

**Estimasi total:** sekitar 4-6 minggu untuk satu orang.

## 11. Risiko dan Mitigasi

| Risiko | Mitigasi |
| --- | --- |
| Graf Banten terlalu besar untuk serverless | Filter kelas jalan, simpan graf terkompres, atau pisah layanan A\* kecil (Node/Docker gratis di Render/Fly sesuai kuota) |
| Titik awal pengguna di luar Banten | Validasi bounding box; beri pesan atau pakai titik masuk perbatasan terdekat |
| GPS ditolak | Fallback alamat dan pin di peta |
| Kuota API gratis habis | Cache geocoding, simpan hasil, gunakan layanan dengan kebijakan penggunaan wajar |
| Spam rating/pesan | Turnstile, rate limit per IP, moderasi admin |
| Data OSM tidak lengkap di area terpencil (mis. Baduy, Ujung Kulon) | Tambah edge manual untuk akses akhir ke wisata |

## 12. Saran Lanjutan

- Mulai dari graf kecil (satu kabupaten) untuk memastikan A\* benar sebelum memuat seluruh Banten.
- Tambahkan mode pembanding Dijkstra vs A\* (jumlah node dieksplorasi) untuk bahan analisis laporan/skripsi.
- Pertimbangkan bobot waktu (kecepatan per kelas jalan) selain jarak.
