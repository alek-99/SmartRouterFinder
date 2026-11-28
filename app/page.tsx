import Link from "next/link";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import {
  ArrowRight,
  Map,
  Route,
  Navigation,
  Clock,
  MapPin,
  ShieldCheck,
  Sparkles,
  Mountain,
  Compass,
  Zap,
} from "lucide-react";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <Navbar />

      <main>
        {/* ─── HERO ─── */}
        <section className="relative overflow-hidden min-h-screen flex items-center">
          {/* Animated background orbs */}
          <div className="absolute inset-0 pointer-events-none">
            <div className="orb-primary absolute right-[-100px] top-[-50px] h-[600px] w-[600px]" />
            <div className="orb-accent absolute left-[-150px] bottom-[100px] h-[400px] w-[400px]" />
            <div className="orb-emerald absolute right-[30%] bottom-[-100px] h-[300px] w-[300px]" />
            {/* Grid background */}
            <div className="absolute inset-0 grid-bg opacity-30" />
          </div>

          <div className="relative mx-auto max-w-7xl px-5 py-24 w-full">
            <div className="grid gap-12 lg:grid-cols-2 items-center">
              <div className="max-w-2xl">
                {/* Badge */}
                <div className="inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/10 px-4 py-2 text-sm text-blue-300 backdrop-blur">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-blue-500" />
                  </span>
                  <MapPin size={14} />
                  Baduy, Lebak, Banten · Aktif
                </div>

                {/* Headline */}
                <h1 className="mt-8 text-5xl font-bold tracking-tight leading-tight md:text-6xl lg:text-7xl">
                  Temukan Rute
                  <span className="block mt-2 gradient-text">Terbaik Menuju</span>
                  <span className="block mt-2 text-white">Wisata Baduy</span>
                </h1>

                <p className="mt-6 text-lg leading-8 text-slate-300 max-w-xl">
                  Jelajahi alternatif perjalanan menuju Ciboleger melalui peta
                  digital interaktif. Tentukan lokasi asal dan temukan
                  rekomendasi rute berdasarkan jarak perjalanan.
                </p>

                {/* CTA */}
                <div className="mt-10 flex flex-wrap gap-4">
                  <Link
                    href="/route"
                    className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-blue-600 to-blue-500 px-7 py-4 text-base font-semibold text-white shadow-2xl shadow-blue-500/40 hover:shadow-blue-500/60 hover:-translate-y-1 transition-all duration-300 btn-3d"
                  >
                    <Zap size={18} />
                    Mulai Pencarian
                    <ArrowRight size={18} />
                  </Link>
                  <Link
                    href="/#about"
                    className="inline-flex items-center gap-2 rounded-2xl border border-white/15 bg-white/5 px-7 py-4 text-base font-semibold text-white backdrop-blur hover:bg-white/10 hover:-translate-y-0.5 transition-all duration-200"
                  >
                    Pelajari Sistem
                  </Link>
                </div>

                {/* Stats row */}
                <div className="mt-12 flex gap-8">
                  {[
                    { value: "3+", label: "Alternatif Rute" },
                    { value: "Real-time", label: "Data Routing" },
                    { value: "100%", label: "Gratis" },
                  ].map((stat) => (
                    <div key={stat.label}>
                      <p className="text-2xl font-bold text-white">{stat.value}</p>
                      <p className="text-sm text-slate-400">{stat.label}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Hero Cards – 3D floating */}
              <div className="hidden lg:grid gap-4 grid-cols-2 auto-rows-auto">
                {[
                  {
                    icon: <Map size={28} className="text-blue-400" />,
                    title: "Peta Interaktif",
                    desc: "Klik langsung di peta untuk menentukan lokasi asal",
                    delay: "0ms",
                    bg: "from-blue-500/10 to-blue-600/5",
                    border: "border-blue-500/20",
                  },
                  {
                    icon: <Route size={28} className="text-emerald-400" />,
                    title: "Alternatif Rute",
                    desc: "Bandingkan pilihan perjalanan menuju Ciboleger",
                    delay: "100ms",
                    bg: "from-emerald-500/10 to-emerald-600/5",
                    border: "border-emerald-500/20",
                  },
                  {
                    icon: <Clock size={28} className="text-amber-400" />,
                    title: "Estimasi Waktu",
                    desc: "Waktu tempuh akurat dari routing engine OSRM",
                    delay: "200ms",
                    bg: "from-amber-500/10 to-amber-600/5",
                    border: "border-amber-500/20",
                  },
                  {
                    icon: <Navigation size={28} className="text-purple-400" />,
                    title: "GPS Otomatis",
                    desc: "Gunakan lokasi GPS untuk pencarian cepat",
                    delay: "300ms",
                    bg: "from-purple-500/10 to-purple-600/5",
                    border: "border-purple-500/20",
                  },
                ].map((card) => (
                  <div
                    key={card.title}
                    className={`card-3d rounded-2xl border ${card.border} bg-gradient-to-br ${card.bg} p-5 backdrop-blur-sm`}
                    style={{ animationDelay: card.delay }}
                  >
                    <div className="rounded-xl bg-white/5 w-12 h-12 flex items-center justify-center mb-4">
                      {card.icon}
                    </div>
                    <h3 className="font-semibold text-white">{card.title}</h3>
                    <p className="mt-2 text-sm text-slate-400 leading-5">{card.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Bottom gradient fade */}
          <div className="absolute bottom-0 inset-x-0 h-32 bg-gradient-to-t from-slate-950 to-transparent" />
        </section>

        {/* ─── ABOUT ─── */}
        <section id="about" className="scroll-mt-16 py-24 bg-slate-950">
          <div className="mx-auto max-w-7xl px-5">
            <div className="text-center max-w-2xl mx-auto mb-16">
              <div className="inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/8 px-4 py-2 text-sm text-blue-400 mb-6">
                <Sparkles size={14} />
                Tentang Sistem
              </div>
              <h2 className="text-4xl font-bold tracking-tight text-white">
                Perjalanan menuju Baduy
                <span className="block mt-2 gradient-text">menjadi lebih terarah</span>
              </h2>
              <p className="mt-5 leading-7 text-slate-400">
                Smart Router Finder adalah sistem berbasis web yang membantu
                pengguna menemukan alternatif perjalanan menuju titik akses
                wisata Baduy. Memanfaatkan peta digital dan teknologi routing
                untuk membandingkan perjalanan berdasarkan jarak dan waktu.
              </p>
            </div>

            <div className="grid gap-6 md:grid-cols-3">
              {[
                {
                  icon: <MapPin size={24} />,
                  title: "Pilih Lokasi Asal",
                  description:
                    "Masukkan nama tempat, gunakan GPS, atau pilih titik langsung melalui peta interaktif.",
                  color: "text-blue-400",
                  bg: "bg-blue-500/10 border-blue-500/20",
                  glow: "hover:shadow-blue-500/10",
                },
                {
                  icon: <Route size={24} />,
                  title: "Bandingkan Rute",
                  description:
                    "Dapatkan hingga 3 alternatif rute dengan informasi jarak dan perkiraan waktu tempuh.",
                  color: "text-emerald-400",
                  bg: "bg-emerald-500/10 border-emerald-500/20",
                  glow: "hover:shadow-emerald-500/10",
                },
                {
                  icon: <Navigation size={24} />,
                  title: "Rekomendasi Jarak",
                  description:
                    "Sistem otomatis mengidentifikasi rute terpendek dan menampilkan rekomendasi terbaik.",
                  color: "text-amber-400",
                  bg: "bg-amber-500/10 border-amber-500/20",
                  glow: "hover:shadow-amber-500/10",
                },
              ].map((f) => (
                <div
                  key={f.title}
                  className={`card-3d rounded-2xl border ${f.bg} p-7 hover:shadow-xl ${f.glow} transition-all duration-300`}
                >
                  <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${f.bg} ${f.color}`}>
                    {f.icon}
                  </div>
                  <h3 className="mt-5 font-semibold text-white">{f.title}</h3>
                  <p className="mt-3 text-sm leading-6 text-slate-400">{f.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ─── DESTINATION ─── */}
        <section className="py-24 bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950">
          <div className="mx-auto max-w-7xl px-5">
            <div className="grid items-center gap-16 lg:grid-cols-2">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/8 px-4 py-2 text-sm text-emerald-400 mb-6">
                  <Mountain size={14} />
                  Destinasi Utama
                </div>
                <h2 className="text-4xl font-bold tracking-tight text-white">
                  Ciboleger sebagai
                  <span className="block mt-2 gradient-text">pintu masuk Baduy</span>
                </h2>
                <p className="mt-5 leading-7 text-slate-400">
                  Ciboleger merupakan titik akses utama menuju kawasan wisata
                  Baduy. Perencanaan rute pada sistem difokuskan pada perjalanan
                  kendaraan menuju titik akses tersebut. Perjalanan selanjutnya
                  di kawasan Baduy mengikuti ketentuan lokal yang berlaku.
                </p>

                <div className="mt-8 grid grid-cols-2 gap-4">
                  {[
                    { label: "Kabupaten", value: "Lebak" },
                    { label: "Provinsi", value: "Banten" },
                    { label: "Kecamatan", value: "Leuwidamar" },
                    { label: "Koordinat", value: "-6.593°, 106.225°" },
                  ].map((item) => (
                    <div key={item.label} className="rounded-xl border border-white/8 bg-white/3 p-4">
                      <p className="text-xs text-slate-500">{item.label}</p>
                      <p className="mt-1 font-semibold text-white">{item.value}</p>
                    </div>
                  ))}
                </div>

                <Link
                  href="/route"
                  className="mt-8 inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-blue-600 to-blue-500 px-6 py-3.5 font-semibold text-white shadow-lg shadow-blue-500/30 hover:shadow-blue-500/50 hover:-translate-y-0.5 transition-all duration-200 btn-3d"
                >
                  Rencanakan Perjalanan
                  <ArrowRight size={18} />
                </Link>
              </div>

              {/* Map embed */}
              <div className="relative">
                <div className="absolute -inset-4 rounded-3xl bg-gradient-to-br from-blue-500/20 to-emerald-500/10 blur-2xl" />
                <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-slate-900 shadow-2xl">
                  <div className="aspect-[4/3]">
                    <iframe
                      title="Peta Ciboleger"
                      src="https://www.openstreetmap.org/export/embed.html?bbox=106.205%2C-6.615%2C106.245%2C-6.575&layer=mapnik&marker=-6.59394%2C106.22579"
                      className="h-full w-full border-0"
                      loading="lazy"
                    />
                  </div>
                  <div className="p-5 border-t border-white/8">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-500/20">
                        <MapPin size={16} className="text-blue-400" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-white">Ciboleger</h3>
                        <p className="text-xs text-slate-400 mt-0.5">
                          Leuwidamar, Kabupaten Lebak, Banten
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ─── FEATURES ─── */}
        <section className="py-24 bg-slate-950">
          <div className="mx-auto max-w-7xl px-5">
            <div className="text-center max-w-2xl mx-auto mb-16">
              <div className="inline-flex items-center gap-2 rounded-full border border-purple-500/30 bg-purple-500/8 px-4 py-2 text-sm text-purple-400 mb-6">
                <Zap size={14} />
                Fitur Sistem
              </div>
              <h2 className="text-4xl font-bold tracking-tight text-white">
                Fitur utama sistem
              </h2>
              <p className="mt-4 text-slate-400">
                Teknologi modern untuk pengalaman pencarian rute yang lebih baik
              </p>
            </div>

            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {[
                {
                  icon: <Map size={22} />,
                  title: "Peta Digital",
                  desc: "Visualisasi lokasi asal dan destinasi via OpenStreetMap.",
                  color: "text-blue-400",
                  bg: "bg-blue-500/10 border-blue-500/15",
                },
                {
                  icon: <Navigation size={22} />,
                  title: "GPS Integration",
                  desc: "Memanfaatkan lokasi pengguna melalui browser dengan izin.",
                  color: "text-emerald-400",
                  bg: "bg-emerald-500/10 border-emerald-500/15",
                },
                {
                  icon: <MapPin size={22} />,
                  title: "Geocoding",
                  desc: "Konversi nama lokasi menjadi koordinat geografis akurat.",
                  color: "text-amber-400",
                  bg: "bg-amber-500/10 border-amber-500/15",
                },
                {
                  icon: <Route size={22} />,
                  title: "Multi-Route",
                  desc: "Hingga 3 alternatif rute dengan perbandingan detail.",
                  color: "text-cyan-400",
                  bg: "bg-cyan-500/10 border-cyan-500/15",
                },
                {
                  icon: <Clock size={22} />,
                  title: "Estimasi Waktu",
                  desc: "Perkiraan waktu perjalanan dari data routing engine.",
                  color: "text-purple-400",
                  bg: "bg-purple-500/10 border-purple-500/15",
                },
                {
                  icon: <ShieldCheck size={22} />,
                  title: "Tanpa Login",
                  desc: "Pengguna umum bebas mencari rute tanpa perlu akun.",
                  color: "text-pink-400",
                  bg: "bg-pink-500/10 border-pink-500/15",
                },
              ].map((f) => (
                <div
                  key={f.title}
                  className={`card-3d rounded-2xl border ${f.bg} p-6 group hover:shadow-xl transition-all duration-300`}
                >
                  <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${f.bg} ${f.color} mb-5`}>
                    {f.icon}
                  </div>
                  <h3 className="font-semibold text-white">{f.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-slate-400">{f.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ─── CTA ─── */}
        <section className="relative py-24 overflow-hidden">
          <div className="absolute inset-0">
            <div className="absolute inset-0 bg-gradient-to-br from-blue-600/20 via-slate-900 to-emerald-600/10" />
            <div className="orb-primary absolute -right-20 -top-20 h-[400px] w-[400px]" />
            <div className="orb-accent absolute -left-20 -bottom-20 h-[300px] w-[300px]" />
          </div>
          <div className="relative mx-auto max-w-4xl px-5 text-center">
            <div className="rounded-3xl border border-white/10 bg-white/3 p-12 backdrop-blur-xl">
              <h2 className="text-4xl font-bold text-white md:text-5xl">
                Siap merencanakan
                <span className="block mt-2 gradient-text">perjalanan ke Baduy?</span>
              </h2>
              <p className="mt-4 text-slate-300 text-lg">
                Tentukan lokasi asal dan jelajahi rute menuju Ciboleger sekarang.
              </p>
              <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-center">
                <Link
                  href="/route"
                  className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-blue-600 to-blue-500 px-8 py-4 text-base font-semibold text-white shadow-2xl shadow-blue-500/40 hover:shadow-blue-500/60 hover:-translate-y-1 transition-all duration-300 btn-3d"
                >
                  <Zap size={18} />
                  Cari Rute Sekarang
                  <ArrowRight size={18} />
                </Link>
                <Link
                  href="/wisata"
                  className="inline-flex items-center justify-center gap-2 rounded-2xl border border-white/15 bg-white/5 px-8 py-4 text-base font-semibold text-white backdrop-blur hover:bg-white/10 transition-all duration-200"
                >
                  <Compass size={18} />
                  Info Wisata Baduy
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
