/**
 * Seed initial categories, Banten tourist destinations, site settings,
 * sample ratings, and sample testimonials into Supabase.
 *
 * Usage: node --experimental-strip-types scripts/seed-banten.ts
 */
import fs from "node:fs";
import { createClient } from "@supabase/supabase-js";

function loadEnv() {
  const env: Record<string, string> = {};
  if (!fs.existsSync(".env.local")) return env;
  for (const line of fs.readFileSync(".env.local", "utf8").split(/\r?\n/)) {
    const idx = line.indexOf("=");
    if (idx > 0 && !line.trimStart().startsWith("#")) {
      env[line.slice(0, idx).trim()] = line
        .slice(idx + 1)
        .trim()
        .replace(/^"|"$/g, "");
    }
  }
  return env;
}

const CATEGORIES = [
  { name: "Budaya & Adat", slug: "budaya" },
  { name: "Pantai & Pulau", slug: "pantai" },
  { name: "Alam & Gunung", slug: "alam" },
  { name: "Sejarah & Religi", slug: "religi" },
];

const DESTINATIONS = [
  {
    name: "Desa Wisata Adat Baduy (Ciboleger)",
    slug: "wisata-adat-baduy-ciboleger",
    description:
      "Gerbang utama menuju perkampungan Suku Baduy Luar dan Baduy Dalam. Pengunjung dapat mengenal tradisi leluhur, tenun khas Baduy, jembatan akar, serta kearifan lokal yang terjaga tanpa listrik dan kendaraan bermotor di kawasan adat.",
    category_slug: "budaya",
    city: "Kabupaten Lebak",
    address: "Terminal Ciboleger, Desa Bojongmenteng, Kec. Leuwidamar, Kab. Lebak, Banten",
    latitude: -6.59394,
    longitude: 106.22579,
    open_hours: "07:00 - 17:00 WIB",
    ticket_price: "Rp 20.000 - Rp 35.000 (Registrasi & Pemandu Lokal)",
    cover_url:
      "https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1200&q=80",
    is_published: true,
  },
  {
    name: "Pantai Anyer",
    slug: "pantai-anyer",
    description:
      "Destinasi pantai populer di pesisir barat Banten dengan hamparan pasir putih, pemandangan Gunung Krakatau di kejauhan, serta mercusuar Cikoneng bersejarah peninggalan abad ke-19.",
    category_slug: "pantai",
    city: "Kabupaten Serang",
    address: "Jl. Raya Anyer-Sirih, Kec. Anyer, Kab. Serang, Banten",
    latitude: -6.0708,
    longitude: 105.8872,
    open_hours: "24 Jam",
    ticket_price: "Rp 15.000 - Rp 25.000",
    cover_url:
      "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80",
    is_published: true,
  },
  {
    name: "Kawasan Wisata Tanjung Lesung",
    slug: "tanjung-lesung",
    description:
      "Kawasan Ekonomi Khusus Pariwisata dengan garis pantai landai sepanjang 15 km, air laut jernih untuk snorkeling, kayak, dan akses perahu menuju Anak Krakatau.",
    category_slug: "pantai",
    city: "Kabupaten Pandeglang",
    address: "Desa Tanjungjaya, Kec. Panimbang, Kab. Pandeglang, Banten",
    latitude: -6.4807,
    longitude: 105.6542,
    open_hours: "07:00 - 18:00 WIB",
    ticket_price: "Rp 30.000 - Rp 50.000",
    cover_url:
      "https://images.unsplash.com/photo-1519046904884-53103b34b206?auto=format&fit=crop&w=1200&q=80",
    is_published: true,
  },
  {
    name: "Taman Nasional Ujung Kulon",
    slug: "taman-nasional-ujung-kulon",
    description:
      "Situs Warisan Dunia UNESCO dan habitat alami Badak Jawa bercula satu. Menawarkan petualangan savana Cidaon, Pulau Peucang, dan kanopi hutan tropis yang masih perawan.",
    category_slug: "alam",
    city: "Kabupaten Pandeglang",
    address: "Kec. Sumur, Kab. Pandeglang, Banten",
    latitude: -6.7833,
    longitude: 105.3667,
    open_hours: "06:00 - 17:00 WIB",
    ticket_price: "Rp 20.000 - Rp 150.000 (Simaksi)",
    cover_url:
      "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=1200&q=80",
    is_published: true,
  },
  {
    name: "Pantai Sawarna & Tanjung Layar",
    slug: "pantai-sawarna",
    description:
      "Surga peselancar dan fotografer di selatan Lebak. Terkenal dengan formasi dua batu karang raksasa Tanjung Layar serta ombak Samudra Hindia yang memukau.",
    category_slug: "pantai",
    city: "Kabupaten Lebak",
    address: "Desa Sawarna, Kec. Bayah, Kab. Lebak, Banten",
    latitude: -6.9818,
    longitude: 106.3065,
    open_hours: "24 Jam",
    ticket_price: "Rp 10.000",
    cover_url:
      "https://images.unsplash.com/photo-1505142468610-359e7d316be0?auto=format&fit=crop&w=1200&q=80",
    is_published: true,
  },
  {
    name: "Masjid Agung Banten Lama",
    slug: "masjid-agung-banten",
    description:
      "Salah satu masjid tertua di Indonesia peninggalan Kesultanan Banten abad ke-16 dengan menara ikonik rancangan Hendrik Lucasz Cardeel serta kompleks pemakaman Sultan Banten.",
    category_slug: "religi",
    city: "Kota Serang",
    address: "Kawasan Banten Lama, Kec. Kasemen, Kota Serang, Banten",
    latitude: -6.0361,
    longitude: 106.1539,
    open_hours: "04:00 - 22:00 WIB",
    ticket_price: "Gratis (Donasi Sukarela)",
    cover_url:
      "https://images.unsplash.com/photo-1564769625905-50e93615e769?auto=format&fit=crop&w=1200&q=80",
    is_published: true,
  },
  {
    name: "Gunung Karang & Pemandian Cikoromoy",
    slug: "gunung-karang-pandeglang",
    description:
      "Destinasi pendakian dan wisata alam sejuk di kaki Gunung Karang dengan sumber mata air jernih Cikoromoy serta panorama Kota Serang dan Selat Sunda dari puncaknya.",
    category_slug: "alam",
    city: "Kabupaten Pandeglang",
    address: "Kec. Cadasari / Mandalawangi, Kab. Pandeglang, Banten",
    latitude: -6.2711,
    longitude: 106.0468,
    open_hours: "06:00 - 18:00 WIB",
    ticket_price: "Rp 15.000",
    cover_url:
      "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=80",
    is_published: true,
  },
  {
    name: "Pulau Umang",
    slug: "pulau-umang",
    description:
      "Pulau resor eksotis di perairan Sumur, Pandeglang, yang dikelilingi terumbu karang indah dan pasir putih tenang untuk liburan keluarga.",
    category_slug: "pantai",
    city: "Kabupaten Pandeglang",
    address: "Kec. Sumur, Kab. Pandeglang, Banten",
    latitude: -6.6289,
    longitude: 105.5432,
    open_hours: "07:00 - 17:00 WIB",
    ticket_price: "Rp 100.000 (Termasuk Penyeberangan)",
    cover_url:
      "https://images.unsplash.com/photo-1559128010-7c1ad6e1b6a5?auto=format&fit=crop&w=1200&q=80",
    is_published: true,
  },
];

const SITE_SETTINGS = [
  {
    key: "hero_title",
    value: "Temukan Rute Terpendek Wisata Banten",
  },
  {
    key: "hero_subtitle",
    value:
      "Jelajahi destinasi unggulan Provinsi Banten dengan perhitungan jalur tercepat menggunakan algoritma A* dan peta digital interaktif.",
  },
  {
    key: "contact_email",
    value: "info@smartrouterbanten.id",
  },
  {
    key: "contact_phone",
    value: "+62 812-8800-2026",
  },
  {
    key: "whatsapp",
    value: "6281288002026",
  },
  {
    key: "instagram",
    value: "@smartrouterbanten",
  },
  {
    key: "office_address",
    value: "Jl. Jend. Sudirman, Serang, Provinsi Banten",
  },
];

async function main() {
  const env = loadEnv();
  const supabaseUrl = env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !serviceRoleKey) {
    throw new Error("Missing Supabase URL or Service Role Key in .env.local");
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  console.log("Seeding categories...");
  const { data: catRows, error: catErr } = await supabase
    .from("categories")
    .upsert(CATEGORIES, { onConflict: "slug" })
    .select();
  if (catErr) throw new Error(catErr.message);

  const catMap = new Map(catRows.map((c) => [c.slug, c.id]));

  console.log("Seeding destinations...");
  const destPayload = DESTINATIONS.map(({ category_slug, ...rest }) => ({
    ...rest,
    category_id: catMap.get(category_slug) ?? null,
  }));

  const { data: destRows, error: destErr } = await supabase
    .from("destinations")
    .upsert(destPayload, { onConflict: "slug" })
    .select();
  if (destErr) throw new Error(destErr.message);

  console.log("Seeding site_settings...");
  const { error: setErr } = await supabase
    .from("site_settings")
    .upsert(SITE_SETTINGS, { onConflict: "key" });
  if (setErr) throw new Error(setErr.message);

  // Seed initial ratings only if empty
  const { count: ratingCount } = await supabase
    .from("ratings")
    .select("*", { count: "exact", head: true });
  if ((ratingCount ?? 0) === 0 && destRows.length > 0) {
    console.log("Seeding sample ratings...");
    await supabase.from("ratings").insert([
      {
        destination_id: destRows[0].id,
        visitor_name: "Rizky Pratama",
        stars: 5,
        review:
          "Rute menuju Ciboleger lewat aplikasi ini sangat akurat dan membantu menghindari jalan berputar.",
        is_visible: true,
      },
      {
        destination_id: destRows[1]?.id ?? destRows[0].id,
        visitor_name: "Siti Nurhaliza",
        stars: 5,
        review:
          "Pantai Anyer mudah ditemukan, estimasi waktu dan jarak sangat mendekati kondisi jalan nyata.",
        is_visible: true,
      },
    ]);
  }

  // Seed initial testimonials only if empty
  const { count: msgCount } = await supabase
    .from("messages")
    .select("*", { count: "exact", head: true });
  if ((msgCount ?? 0) === 0) {
    console.log("Seeding sample messages/testimonials...");
    await supabase.from("messages").insert([
      {
        name: "Budi Santoso",
        email: "budi@example.com",
        message:
          "Sangat terbantu mencari rute ke Wisata Baduy dari Serang. Antarmuka peta dan informasinya sangat jelas!",
        is_read: true,
        show_as_testimonial: true,
      },
      {
        name: "Dewi Lestari",
        email: "dewi@example.com",
        message:
          "Katalog wisata Banten lengkap dan langsung bisa cek rute terpendek dari lokasi GPS saya.",
        is_read: true,
        show_as_testimonial: true,
      },
    ]);
  }

  console.log("Ensuring storage bucket destination-images exists...");
  const bucketName =
    env.NEXT_PUBLIC_SUPABASE_STORAGE_BUCKET || "destination-images";
  const { data: buckets } = await supabase.storage.listBuckets();
  if (!buckets?.some((b) => b.name === bucketName)) {
    const { error: bucketErr } = await supabase.storage.createBucket(
      bucketName,
      { public: true }
    );
    if (bucketErr) {
      console.warn("Bucket creation warning:", bucketErr.message);
    } else {
      console.log(`Created public storage bucket: ${bucketName}`);
    }
  }

  console.log("Seed completed successfully!");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
