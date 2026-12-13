import type {
  AspirationAiAnalysis,
  JenisPesan,
  NadaEmosi,
  TingkatUrgensi,
  TopikAspirasi,
} from "@/lib/ai-analysis";

export interface WeightedKeywordGroup {
  category: string;
  weight: number;
  keywords: readonly string[];
}

export interface DpibDomainProfile {
  id: string;
  label: string;
  targetTujuan: string;
  defaultTopik: TopikAspirasi;
  defaultTags: readonly string[];
  actionTemplates: {
    saran: readonly string[];
    kritik: readonly string[];
    masukan: readonly string[];
  };
  groups: readonly WeightedKeywordGroup[];
}

/**
 * Kamus normalisasi bahasa gaul, singkatan pelajar, dan ejaan tidak baku.
 * Memudahkan pencocokan kata kunci tanpa mengubah makna kalimat asli.
 */
export const SLANG_AND_ABBREVIATION_MAP: Readonly<Record<string, string>> = {
  yg: "yang",
  yng: "yang",
  ga: "tidak",
  gk: "tidak",
  gak: "tidak",
  ngga: "tidak",
  nggak: "tidak",
  kagak: "tidak",
  kgk: "tidak",
  tdk: "tidak",
  blm: "belum",
  blum: "belum",
  sdh: "sudah",
  udh: "sudah",
  udah: "sudah",
  bgt: "sangat",
  bgtt: "sangat",
  banget: "sangat",
  bikin: "membuat",
  kalo: "kalau",
  kl: "kalau",
  klo: "kalau",
  krn: "karena",
  karna: "karena",
  sm: "sama",
  dgn: "dengan",
  utk: "untuk",
  biar: "agar",
  jd: "jadi",
  jdi: "jadi",
  org: "orang",
  skrg: "sekarang",
  bsk: "besok",
  msh: "masih",
  emg: "memang",
  bener: "benar",
  beneran: "benar",
  min: "admin",
  tlg: "tolong",
  mhn: "mohon",
  pls: "tolong",
  plis: "tolong",
  gercep: "cepat",
  lemot: "lambat",
  lola: "lambat",
  lelet: "lambat",
  mager: "malas",
  ribet: "rumit",
  spek: "spesifikasi",
  oprek: "open recruitment",
  makrab: "malam keakraban",
  lks: "lomba kompetensi siswa",
  kompi: "komputer",
  leptop: "laptop",
  infokus: "proyektor",
  infocus: "proyektor",
  sekre: "sekretariat",
  koor: "koordinator",
  ketum: "ketua",
  waketum: "wakil ketua",
  sekum: "sekretaris",
  bendum: "bendahara",
  latgab: "latihan gabungan",
  sertijab: "serah terima jabatan",
  bukber: "buka bersama",
  studtour: "study tour",
  kunjin: "kunjungan industri",
  eval: "evaluasi",
  misskom: "miskomunikasi",
  miskom: "miskomunikasi",
  mantul: "bagus",
  goks: "keren",
  gokil: "keren",
  mantap: "bagus",
  parah: "buruk",
  ancur: "hancur",
  nyamanin: "nyaman",
  perbaikin: "perbaiki",
  benerin: "perbaiki",
  tambahin: "tambahkan",
  adain: "adakan",
  buatin: "buatkan",
  jelasin: "jelaskan",
  infoin: "informasikan",
  kabarin: "kabarkan",
  kasih: "beri",
  pake: "pakai",
  make: "pakai",
  cuma: "hanya",
  cuman: "hanya",
  doang: "saja",
  aja: "saja",
  gtu: "begitu",
  gitu: "begitu",
  gini: "begini",
  gmn: "bagaimana",
  gimana: "bagaimana",
  knp: "kenapa",
  kenapa: "mengapa",
  dg: "dengan",
  pd: "pada",
  dr: "dari",
  dlm: "dalam",
  tsb: "tersebut",
  dl: "dulu",
  dlu: "dulu",
  sy: "saya",
  aku: "saya",
  gw: "saya",
  gue: "saya",
  kita: "kami",
  kalian: "pengurus",
  lu: "pengurus",
  sosmed: "media sosial",
  ig: "instagram",
  wa: "whatsapp",
  grup: "grup",
  hp: "ponsel",
  pc: "komputer",
};

const NEGATION_WORDS = new Set([
  "tidak",
  "bukan",
  "kurang",
  "belum",
  "tanpa",
  "jangan",
  "anti",
  "gagal",
  "jarang",
]);

/**
 * Kamus kata kunci Jenis Pesan: saran | kritik | masukan
 */
export const JENIS_PESAN_LEXICON: Record<
  JenisPesan,
  readonly WeightedKeywordGroup[]
> = {
  saran: [
    {
      category: "usulan_eksplisit",
      weight: 3.0,
      keywords: [
        "usul",
        "usulan",
        "mengusulkan",
        "saran",
        "menyarankan",
        "sarankan",
        "rekomendasi",
        "rekomendasikan",
        "ide",
        "gagasan",
        "inovasi",
        "sebaiknya",
        "alangkah baiknya",
        "akan lebih baik",
        "lebih baik jika",
        "lebih baik kalau",
        "bagaimana jika",
        "bagaimana kalau",
        "gimana kalau",
        "gimana jika",
        "seharusnya",
        "mestinya",
        "harapan",
        "berharap",
        "semoga bisa",
      ],
    },
    {
      category: "ajakan_pengembangan",
      weight: 2.0,
      keywords: [
        "tolong adakan",
        "mohon adakan",
        "perlu diadakan",
        "adakan",
        "buatkan",
        "tambahkan",
        "sediakan",
        "fasilitasi",
        "jadwalkan",
        "agendakan",
        "rencanakan",
        "perbanyak",
        "tingkatkan",
        "kembangkan",
        "kolaborasi",
        "pengen ada",
        "ingin ada",
        "butuh pelatihan",
        "butuh workshop",
        "coba dibuat",
        "bisa ditambah",
        "yuk adakan",
        "ayo adakan",
        "eksplorasi",
      ],
    },
  ],
  kritik: [
    {
      category: "keluhan_eksplisit",
      weight: 3.0,
      keywords: [
        "kritik",
        "mengkritik",
        "keluhan",
        "mengeluh",
        "komplain",
        "protes",
        "kecewa",
        "mengecewakan",
        "tidak memuaskan",
        "kurang memuaskan",
        "tidak sesuai",
        "sangat buruk",
        "buruk",
        "jelek",
        "payah",
        "hancur",
        "kacau",
        "berantakan",
        "gagal",
        "mengecewakan sekali",
      ],
    },
    {
      category: "masalah_operasional_sikap",
      weight: 2.2,
      keywords: [
        "lambat",
        "telat",
        "terlambat",
        "ngaret",
        "molor",
        "tidak jelas",
        "kurang jelas",
        "membingungkan",
        "tidak adil",
        "pilih kasih",
        "tebang pilih",
        "tidak transparan",
        "kurang transparan",
        "tertutup",
        "susah dihubungi",
        "slow respon",
        "tidak responsif",
        "diabaikan",
        "cuek",
        "tidak peduli",
        "tidak konsisten",
        "kurang disiplin",
        "kurang koordinasi",
        "miskomunikasi",
        "kurang tegas",
        "lalai",
        "wacana",
        "janji palsu",
        "sering batal",
        "bentrok",
      ],
    },
    {
      category: "kerusakan_fasilitas",
      weight: 2.0,
      keywords: [
        "rusak",
        "error",
        "macet",
        "mati",
        "panas",
        "pengap",
        "gerah",
        "bau",
        "kotor",
        "berdebu",
        "sempit",
        "kurang terawat",
        "tidak terawat",
        "hilang",
        "habis",
        "kosong",
        "kurang memadai",
        "tidak berfungsi",
        "bocor",
        "hang",
        "crash",
      ],
    },
  ],
  masukan: [
    {
      category: "observasi_apresiasi_netral",
      weight: 2.4,
      keywords: [
        "masukan",
        "input",
        "catatan",
        "evaluasi",
        "penilaian",
        "laporan",
        "lapor",
        "informasi",
        "info",
        "sekadar",
        "sekedar",
        "menyampaikan",
        "aspirasi",
        "pendapat",
        "pandangan",
        "opini",
        "pengalaman",
        "sejauh ini",
        "perlu diperhatikan",
        "mohon dicek",
        "tolong dicek",
        "konfirmasi",
        "update",
        "pertanyaan",
        "bertanya",
        "terima kasih",
        "makasih",
        "apresiasi",
        "salut",
        "lanjutkan",
        "pertahankan",
        "sudah bagus",
        "sudah baik",
      ],
    },
  ],
};

/**
 * Kamus kata kunci Nada Emosi: marah | senang | netral
 */
export const NADA_EMOSI_LEXICON: Record<
  NadaEmosi,
  readonly WeightedKeywordGroup[]
> = {
  marah: [
    {
      category: "emosi_tinggi_kesal",
      weight: 3.0,
      keywords: [
        "marah",
        "kesal",
        "kesel",
        "sebel",
        "sebal",
        "jengkel",
        "muak",
        "emosi",
        "geram",
        "gondok",
        "dongkol",
        "keterlaluan",
        "kebangetan",
        "kecewa berat",
        "sangat kecewa",
        "kecewa",
        "mengecewakan",
        "bosan",
        "capek",
        "lelah",
        "benci",
      ],
    },
    {
      category: "frustrasi_ketidakadilan",
      weight: 2.2,
      keywords: [
        "tidak adil",
        "pilih kasih",
        "seenaknya",
        "tidak peduli",
        "cuek",
        "diabaikan",
        "wacana terus",
        "ngaret terus",
        "molor terus",
        "lama sangat",
        "rumit sekali",
        "payah",
        "hancur",
        "kacau",
        "berantakan",
        "omong kosong",
        "bohong",
        "janji palsu",
        "percuma",
        "sia-sia",
        "rugi",
        "tidak bertanggung jawab",
        "lalai",
        "fatal",
        "protes",
        "komplain",
      ],
    },
  ],
  senang: [
    {
      category: "antusiasme_apresiasi",
      weight: 2.8,
      keywords: [
        "senang",
        "seneng",
        "suka",
        "bagus",
        "baik",
        "keren",
        "hebat",
        "luar biasa",
        "salut",
        "bangga",
        "puas",
        "membanggakan",
        "apresiasi",
        "terima kasih",
        "makasih",
        "thanks",
        "sukses",
        "semangat",
        "seru",
        "asik",
        "asyik",
        "menyenangkan",
        "nyaman",
        "terbaik",
        "juara",
        "antusias",
        "membantu",
        "bermanfaat",
        "berguna",
        "inspiratif",
        "kreatif",
        "inovatif",
        "solid",
        "kompak",
        "ramah",
        "responsif",
        "cepat tanggap",
        "rapi",
        "bersih",
        "lanjutkan",
        "pertahankan",
        "setuju",
        "mendukung",
        "dukung",
        "semoga sukses",
      ],
    },
  ],
  netral: [
    {
      category: "nada_objektif_tenang",
      weight: 1.4,
      keywords: [
        "sekadar",
        "sekedar",
        "mohon",
        "izin",
        "bertanya",
        "konfirmasi",
        "catatan",
        "informasi",
        "menyarankan",
        "mengusulkan",
        "alangkah baiknya",
        "sebaiknya",
        "rencana",
        "jadwal",
        "evaluasi",
      ],
    },
  ],
};

/**
 * Kamus kata kunci Tingkat Urgensi: tinggi | sedang | rendah
 */
export const URGENSI_LEXICON: Record<
  TingkatUrgensi,
  readonly WeightedKeywordGroup[]
> = {
  tinggi: [
    {
      category: "darurat_keselamatan_total",
      weight: 3.5,
      keywords: [
        "darurat",
        "urgent",
        "mendesak",
        "segera",
        "secepatnya",
        "harus segera",
        "wajib segera",
        "kritis",
        "bahaya",
        "membahayakan",
        "korslet",
        "konslet",
        "listrik bermasalah",
        "kebakaran",
        "bocor parah",
        "banjir",
        "rusak parah",
        "mati total",
        "lumpuh",
        "tidak bisa dipakai",
        "tidak berfungsi",
        "hilang",
        "pencurian",
        "keamanan",
        "kunci hilang",
        "terkunci",
        "kecelakaan",
        "konflik",
        "intimidasi",
        "ancaman",
        "fatal",
      ],
    },
    {
      category: "tenggat_dekat",
      weight: 2.5,
      keywords: [
        "hari ini",
        "besok",
        "lusa",
        "minggu ini",
        "deadline",
        "tenggat",
        "mevet",
        "mepet",
        "lomba dekat",
        "ujian praktik",
        "uji kompetensi",
        "sangat penting",
        "penting sekali",
      ],
    },
  ],
  sedang: [
    {
      category: "operasional_perbaikan",
      weight: 2.0,
      keywords: [
        "tolong",
        "mohon",
        "perlu",
        "butuh",
        "kurang",
        "habis",
        "kosong",
        "perbaiki",
        "perbaikan",
        "perawatan",
        "maintenance",
        "pengadaan",
        "tambahkan",
        "evaluasi",
        "transparansi",
        "koordinasi",
        "revisi",
        "sesuaikan",
        "perjelas",
        "minggu depan",
        "bulan depan",
        "persiapan",
        "bentrok",
        "error",
        "lambat",
        "panas",
        "pengap",
        "kotor",
        "terlambat",
        "ngaret",
        "molor",
      ],
    },
  ],
  rendah: [
    {
      category: "jangka_panjang_apresiasi",
      weight: 2.2,
      keywords: [
        "sekadar",
        "sekedar",
        "kalau sempat",
        "nanti",
        "ke depan",
        "kedepannya",
        "jangka panjang",
        "opsional",
        "kapan-kapan",
        "suatu saat",
        "terima kasih",
        "makasih",
        "apresiasi",
        "pertahankan",
        "lanjutkan",
        "ide tambahan",
        "barangkali",
        "mungkin bisa",
      ],
    },
  ],
};

/**
 * Profil domain DPIB & ekstrakurikuler ABC untuk penentuan Topik, Target Tujuan,
 * Tags spesifik, dan Saran AI yang kontekstual.
 */
export const DPIB_DOMAIN_PROFILES: readonly DpibDomainProfile[] = [
  {
    id: "studio_fasilitas",
    label: "Studio Gambar & Fasilitas Ruangan",
    targetTujuan: "Divisi Sarana & Studio Gambar DPIB",
    defaultTopik: "lainnya",
    defaultTags: ["studio_gambar", "fasilitas_dpib"],
    actionTemplates: {
      saran: [
        "Jadwalkan pengecekan kondisi ruang studio gambar serta catat kebutuhan pengadaan atau penataan sarana bersama Divisi Sarana DPIB.",
        "Masukkan usulan penataan dan kelengkapan fasilitas studio gambar ini ke daftar rencana pembaruan inventaris pekan ini.",
        "Koordinasikan survei singkat kondisi meja, kursi, dan utilitas studio agar rencana perbaikan bisa segera dijadwalkan.",
      ],
      kritik: [
        "Segera lakukan inspeksi langsung ke ruang studio gambar dan tindak lanjuti perbaikan fasilitas yang dikeluhkan sebelum jadwal latihan berikutnya.",
        "Prioritaskan pengecekan fisik di studio gambar bersama penanggung jawab ruangan agar kendala kenyamanan tidak mengganggu sesi praktik.",
        "Catat kerusakan atau kekurangan utilitas studio yang dilaporkan dan segera sampaikan estimasi perbaikannya kepada anggota.",
      ],
      masukan: [
        "Dokumentasikan kondisi sarana studio gambar yang dilaporkan sebagai bahan evaluasi pemeliharaan rutin Divisi Sarana.",
        "Arsipkan catatan kondisi ruangan studio ini dalam log perawatan berkala agar kualitas ruang belajar tetap terjaga.",
        "Sampaikan apresiasi atau catatan kondisi fasilitas studio ini pada rapat koordinasi sarana berikutnya.",
      ],
    },
    groups: [
      {
        category: "ruang_meja_kursi",
        weight: 2.6,
        keywords: [
          "studio",
          "studio gambar",
          "ruang gambar",
          "ruangan",
          "meja gambar",
          "meja drafting",
          "meja",
          "kursi",
          "bangku",
          "loker",
          "rak",
          "lemari",
          "penyimpanan",
          "papan tulis",
          "spidol",
          "penghapus papan",
          "proyektor",
          "layar proyektor",
          "speaker",
        ],
      },
      {
        category: "kenyamanan_utilitas",
        weight: 2.3,
        keywords: [
          "lampu",
          "pencahayaan",
          "terang",
          "redup",
          "gelap",
          "pendingin",
          "kipas",
          "kipas angin",
          "ventilasi",
          "sirkulasi udara",
          "jendela",
          "panas",
          "pengap",
          "gerah",
          "stopkontak",
          "colokan",
          "kabel",
          "listrik",
          "korslet",
          "konslet",
          "wifi",
          "internet",
          "jaringan",
          "sinyal",
          "kebersihan",
          "tempat sampah",
          "sapu",
          "pel",
          "kotor",
          "berdebu",
          "bau",
          "bocor",
          "atap",
          "pintu",
          "kunci",
          "toilet",
          "wastafel",
          "fasilitas",
          "sarana",
          "prasarana",
        ],
      },
    ],
  },
  {
    id: "software_cad_bim",
    label: "Software CAD, BIM & Digital Drafting",
    targetTujuan: "Divisi Software CAD, BIM & Digital Drafting",
    defaultTopik: "lainnya",
    defaultTags: ["software_cad", "digital_drafting"],
    actionTemplates: {
      saran: [
        "Susun sesi pendampingan atau modul praktik software CAD/BIM serta periksa kesiapan perangkat komputer studio.",
        "Siapkan panduan ringkas, file latihan, atau klinik perangkat lunak CAD/BIM sesuai kebutuhan anggota yang diusulkan.",
        "Agendakan kelas praktik terstruktur untuk penguasaan software desain dan visualisasi 3D bersama mentor teknis.",
      ],
      kritik: [
        "Audit segera kendala perangkat lunak, lisensi, atau performa komputer studio agar kegiatan praktik CAD/BIM kembali lancar.",
        "Lakukan pengecekan teknis pada komputer, installer, atau kompatibilitas software sebelum pertemuan praktik digital berikutnya.",
        "Tindak lanjuti keluhan hambatan teknis CAD/BIM ini dengan troubleshooting terpusat bersama tim lab DPIB.",
      ],
      masukan: [
        "Catat masukan terkait software CAD/BIM dan spesifikasi perangkat sebagai acuan peningkatan materi digital drafting.",
        "Jadikan catatan pengalaman penggunaan software dan komputer ini sebagai referensi pembaruan modul praktikum.",
        "Evaluasi kesiapan perangkat digital studio secara berkala agar proses rendering dan drafting berjalan stabil.",
      ],
    },
    groups: [
      {
        category: "aplikasi_cad_bim_render",
        weight: 2.8,
        keywords: [
          "autocad",
          "cad",
          "sketchup",
          "revit",
          "bim",
          "archicad",
          "lumion",
          "enscape",
          "vray",
          "twinmotion",
          "blender",
          "3ds max",
          "civil 3d",
          "sap2000",
          "etabs",
          "tekla",
          "photoshop",
          "coreldraw",
          "illustrator",
          "canva",
          "excel rab",
          "rab",
          "render",
          "rendering",
          "animasi",
          "visualisasi",
          "viewport",
          "layer",
          "hatch",
          "xref",
          "dwg",
          "dxf",
          "ctb",
          "plot style",
        ],
      },
      {
        category: "perangkat_keras_modul",
        weight: 2.2,
        keywords: [
          "laptop",
          "komputer",
          "lab komputer",
          "spesifikasi",
          "ram",
          "ssd",
          "gpu",
          "vga",
          "processor",
          "monitor",
          "mouse",
          "keyboard",
          "lisensi",
          "installer",
          "install",
          "update software",
          "error",
          "crash",
          "hang",
          "file corrupt",
          "tutorial",
          "modul",
          "ebook",
          "shortcut",
          "plugin",
        ],
      },
    ],
  },
  {
    id: "maket_alat",
    label: "Maket, Alat Gambar & Perlengkapan",
    targetTujuan: "Divisi Maket, Alat Gambar & Perlengkapan",
    defaultTopik: "lainnya",
    defaultTags: ["maket_alat", "perlengkapan_dpib"],
    actionTemplates: {
      saran: [
        "Lakukan pendataan stok bahan maket dan alat gambar studio serta susun daftar prioritas pengadaan perlengkapan.",
        "Rencanakan pengadaan bahan maket, alat gambar manual, atau perlengkapan ukur sesuai kebutuhan proyek anggota.",
        "Tinjau daftar kebutuhan peralatan drafting dan bahan maket agar dapat dianggarkan secara bertahap.",
      ],
      kritik: [
        "Segera cek ketersediaan dan kelayakan alat gambar/maket yang dikeluhkan serta perbaiki sistem peminjaman inventaris.",
        "Periksa kondisi fisik alat gambar, plotter, atau stok bahan maket di lemari inventaris agar praktik tidak terhambat.",
        "Benahi tata kelola peminjaman dan pengisian ulang perlengkapan gambar yang habis atau rusak.",
      ],
      masukan: [
        "Perbarui catatan inventaris alat gambar, bahan maket, dan perangkat ukur berdasarkan laporan warga DPIB.",
        "Simpan masukan mengenai kelengkapan peralatan studio ini sebagai bahan cek stok rutin akhir pekan.",
        "Teruskan informasi ketersediaan alat gambar dan bahan maket kepada koordinator perlengkapan untuk ditindaklanjuti.",
      ],
    },
    groups: [
      {
        category: "bahan_peralatan_maket",
        weight: 2.8,
        keywords: [
          "maket",
          "miniatur",
          "balsa",
          "kayu balsa",
          "karton",
          "kertas duplex",
          "duplex",
          "yellow board",
          "pvc board",
          "foam board",
          "akrilik",
          "kaca mika",
          "lem kayu",
          "lem korea",
          "lem tembak",
          "lem",
          "cutter",
          "pisau cutter",
          "isi cutter",
          "gunting",
          "cutting mat",
          "alas potong",
          "pohon maket",
          "rumput maket",
          "cat",
          "kuas",
        ],
      },
      {
        category: "alat_gambar_ukur_cetak",
        weight: 2.4,
        keywords: [
          "penggaris",
          "penggaris besi",
          "penggaris segitiga",
          "mal huruf",
          "mal lingkaran",
          "busur",
          "jangka",
          "skala",
          "rapido",
          "drawing pen",
          "pensil mekanik",
          "isi pensil",
          "penghapus",
          "kertas a3",
          "kertas a4",
          "kertas kalkir",
          "kalkir",
          "kertas gambar",
          "tinta",
          "printer",
          "plotter",
          "cetak",
          "print",
          "stok alat",
          "inventaris",
          "peminjaman alat",
          "alat ukur",
          "meteran",
          "waterpass",
          "theodolite",
          "total station",
          "tripod",
          "rambu ukur",
        ],
      },
    ],
  },
  {
    id: "kurikulum_jadwal",
    label: "Kurikulum, Materi DPIB & Jadwal Latihan",
    targetTujuan: "Divisi Kurikulum & Jadwal Latihan ABC",
    defaultTopik: "lainnya",
    defaultTags: ["jadwal_latihan", "materi_dpib"],
    actionTemplates: {
      saran: [
        "Evaluasi susunan materi teknik DPIB dan sesuaikan jadwal latihan rutin agar selaras dengan agenda sekolah dan kebutuhan peserta.",
        "Rancang alur materi mingguan yang lebih terstruktur serta buka sesi pendampingan bertahap sesuai tingkat kelas.",
        "Pertimbangkan penyesuaian jam atau format latihan praktik agar lebih efektif diikuti oleh seluruh anggota.",
      ],
      kritik: [
        "Tinjau ulang ketepatan waktu dan efektivitas jadwal latihan serta komunikasikan agenda materi lebih awal kepada seluruh anggota.",
        "Benahi koordinasi penyampaian jadwal dan materi latihan supaya tidak terjadi bentrok waktu maupun kebingungan peserta.",
        "Segera evaluasi metode pendampingan materi teknik agar peserta pemula maupun tingkat lanjut tetap terfasilitasi.",
      ],
      masukan: [
        "Gunakan masukan mengenai materi dan ritme latihan ini untuk menyempurnakan silabus pertemuan ekstrakurikuler ABC.",
        "Catat umpan balik terkait jam latihan dan topik gambar teknik sebagai bahan penyusunan kurikulum bulan depan.",
        "Jadikan observasi pembelajaran ini sebagai acuan dalam menyeimbangkan porsi teori dan praktik di studio.",
      ],
    },
    groups: [
      {
        category: "jadwal_ritme_latihan",
        weight: 2.5,
        keywords: [
          "jadwal",
          "jam latihan",
          "hari latihan",
          "durasi",
          "pulang sekolah",
          "pertemuan",
          "latihan rutin",
          "jadwal bentrok",
          "absensi",
          "kehadiran",
          "materi",
          "silabus",
          "kurikulum",
          "praktik",
          "teori",
          "mentoring",
          "belajar bareng",
          "tutor sebaya",
          "pemula",
          "kelas 10",
          "kelas 11",
          "kelas 12",
          "persiapan pkl",
          "uji kompetensi",
          "ukom",
          "portofolio",
        ],
      },
      {
        category: "materi_teknik_dpib",
        weight: 2.4,
        keywords: [
          "blueprint",
          "denah",
          "tampak",
          "potongan",
          "detail arsitektur",
          "detail struktur",
          "konstruksi",
          "pondasi",
          "kolom",
          "balok",
          "kuda-kuda",
          "tangga",
          "sanitasi",
          "plumbing",
          "instalasi listrik",
          "arsitektur",
          "sipil",
          "gambar teknik",
          "perspektif",
          "isometrik",
          "aksonometri",
          "sketsa",
          "gambar manual",
          "2d",
          "3d",
        ],
      },
    ],
  },
  {
    id: "event_lomba",
    label: "Event, Lomba & Kepanitiaan",
    targetTujuan: "Divisi Event, Lomba & Kepanitiaan",
    defaultTopik: "event",
    defaultTags: ["event_ekskul", "kegiatan_abc"],
    actionTemplates: {
      saran: [
        "Bahas usulan konsep event atau persiapan lomba pada rapat divisi acara serta susun linimasa kepanitiaan sejak dini.",
        "Kaji potensi pelaksanaan kegiatan, workshop, atau persiapan kompetisi DPIB yang diusulkan dalam agenda program kerja.",
        "Bentuk tim kecil atau matangkan konsep acara beserta estimasi kebutuhan teknis dan publikasinya.",
      ],
      kritik: [
        "Lakukan evaluasi menyeluruh terhadap pelaksanaan acara, koordinasi panitia, dan kesiapan teknis agar kekurangan tidak berulang.",
        "Segera adakan rapat evaluasi pascakegiatan bersama panitia inti untuk memetakan kendala teknis di lapangan.",
        "Perbaiki alur koordinasi antar seksi kepanitiaan serta kejelasan rundown agar acara berikutnya berjalan lebih tertib.",
      ],
      masukan: [
        "Catat aspirasi terkait kegiatan dan event ekstrakurikuler sebagai referensi perencanaan program kerja mendatang.",
        "Sampaikan umpan balik warga mengenai penyelenggaraan acara ini kepada tim panitia untuk dokumentasi evaluasi.",
        "Simpan catatan kegiatan dan ide event ini sebagai bahan pengembangan kalender acara ABC - DPIB.",
      ],
    },
    groups: [
      {
        category: "jenis_event_kompetisi",
        weight: 3.0,
        keywords: [
          "event",
          "acara",
          "lomba",
          "kompetisi",
          "kejuaraan",
          "turnamen",
          "lomba kompetensi siswa",
          "sayembara",
          "pameran",
          "expo",
          "ekspo",
          "showcase",
          "galeri karya",
          "workshop",
          "seminar",
          "webinar",
          "talkshow",
          "sharing session",
          "bedah karya",
          "gathering",
          "malam keakraban",
          "outbound",
          "camping",
          "study tour",
          "kunjungan industri",
          "field trip",
          "open recruitment",
          "demo ekskul",
          "mpls",
          "pelantikan",
          "serah terima jabatan",
          "dies natalis",
          "bazar",
          "buka bersama",
          "bakti sosial",
          "baksos",
          "latihan gabungan",
        ],
      },
      {
        category: "perangkat_kepanitiaan",
        weight: 2.1,
        keywords: [
          "panitia",
          "kepanitiaan",
          "rundown",
          "konsep acara",
          "proposal",
          "sponsor",
          "sertifikat",
          "piagam",
          "piala",
          "hadiah",
          "doorprize",
          "juri",
          "narasumber",
          "pemateri",
          "tamu undangan",
          "konsumsi",
          "seksi acara",
          "seksi perlengkapan",
          "seksi konsumsi",
          "seksi dokumentasi",
        ],
      },
    ],
  },
  {
    id: "keuangan_kas",
    label: "Keuangan, Uang Kas & Transparansi Dana",
    targetTujuan: "Bendahara & Administrasi Kas ABC",
    defaultTopik: "kinerja",
    defaultTags: ["keuangan_kas", "transparansi"],
    actionTemplates: {
      saran: [
        "Pertimbangkan usulan pengelolaan iuran atau anggaran kegiatan serta susun ringkasan rencana dana secara terbuka.",
        "Evaluasi mekanisme penarikan dan alokasi kas bersama bendahara agar tetap ringan dan tepat sasaran.",
        "Susun skema transparansi anggaran berkala yang mudah diakses oleh seluruh anggota ekstrakurikuler.",
      ],
      kritik: [
        "Segera publikasikan laporan rincian pemasukan dan pengeluaran kas kepada anggota guna menjaga kepercayaan dan transparansi.",
        "Lakukan audit catatan keuangan bersama pengurus inti dan siapkan ringkasan saldo beserta bukti transaksi yang jelas.",
        "Berikan penjelasan terbuka mengenai alokasi dana kegiatan agar tidak menimbulkan kesalahpahaman di kalangan anggota.",
      ],
      masukan: [
        "Verifikasi catatan iuran dan administrasi kas oleh bendahara serta sampaikan pembaruan saldo secara berkala.",
        "Catat pertanyaan atau masukan seputar administrasi kas ini untuk dibahas dalam laporan keuangan bulanan.",
        "Teruskan informasi keuangan ini agar pencatatan kas dan rencana anggaran tetap tertib dan akuntabel.",
      ],
    },
    groups: [
      {
        category: "kas_anggaran",
        weight: 3.0,
        keywords: [
          "kas",
          "uang kas",
          "iuran",
          "keuangan",
          "anggaran",
          "dana",
          "bendahara",
          "nota",
          "kwitansi",
          "laporan keuangan",
          "lpj",
          "transparansi dana",
          "pemasukan",
          "pengeluaran",
          "saldo",
          "subsidi",
          "patungan",
          "biaya",
        ],
      },
    ],
  },
  {
    id: "humas_media",
    label: "Humas, Media Sosial & Publikasi",
    targetTujuan: "Divisi Humas, Media & Publikasi",
    defaultTopik: "kinerja",
    defaultTags: ["humas_publikasi", "komunikasi"],
    actionTemplates: {
      saran: [
        "Optimalkan kanal komunikasi dan publikasi konten karya DPIB agar informasi kegiatan lebih cepat menjangkau seluruh anggota.",
        "Rencanakan jadwal unggahan dokumentasi, info lomba, dan pengumuman rutin dengan format yang lebih menarik.",
        "Perkuat penyebaran informasi melalui grup resmi serta media sosial komunitas agar tidak ada anggota yang tertinggal info.",
      ],
      kritik: [
        "Perbaiki alur penyampaian pengumuman dan kecepatan respons admin humas supaya tidak terjadi miskomunikasi jadwal.",
        "Evaluasi waktu respons di grup komunikasi serta pastikan setiap perubahan agenda diumumkan jauh sebelum hari pelaksanaan.",
        "Segera klarifikasi informasi yang simpang siur melalui kanal resmi agar seluruh anggota menerima arahan yang seragam.",
      ],
      masukan: [
        "Teruskan evaluasi kualitas dokumentasi serta kejelasan pengumuman di grup komunikasi dan media sosial resmi.",
        "Catat umpan balik mengenai gaya komunikasi dan publikasi media ini untuk meningkatkan keterlibatan warga DPIB.",
        "Arsipkan masukan kanal informasi ini sebagai acuan pengelolaan media sosial dan humas ke depan.",
      ],
    },
    groups: [
      {
        category: "kanal_publikasi",
        weight: 2.6,
        keywords: [
          "instagram",
          "tiktok",
          "media sosial",
          "publikasi",
          "poster",
          "flyer",
          "pamflet",
          "konten",
          "dokumentasi",
          "foto",
          "video",
          "whatsapp",
          "grup",
          "pengumuman",
          "broadcast",
          "humas",
          "admin",
          "slow respon",
          "fast respon",
          "respon",
          "informasi",
        ],
      },
    ],
  },
  {
    id: "kepengurusan_inti",
    label: "Kinerja Pengurus & Tata Kelola Organisasi",
    targetTujuan: "Pengurus Inti & Koordinator ABC - DPIB",
    defaultTopik: "kinerja",
    defaultTags: ["kinerja_pengurus", "koordinasi"],
    actionTemplates: {
      saran: [
        "Bawa usulan perbaikan tata kelola ini ke rapat evaluasi pengurus inti untuk meningkatkan pelayanan kepada seluruh anggota.",
        "Diskusikan ide penguatan koordinasi dan pembagian tugas pengurus bersama koordinator masing-masing divisi.",
        "Susun langkah perbaikan kerja tim kepengurusan agar program kerja berjalan lebih solid dan terukur.",
      ],
      kritik: [
        "Lakukan evaluasi internal pengurus terkait disiplin, komunikasi, dan keadilan sikap, lalu sampaikan tindak lanjutnya secara terbuka.",
        "Tanggapi keluhan mengenai kinerja kepengurusan ini dengan sikap terbuka dan tetapkan komitmen perbaikan jadwal serta respons.",
        "Segera selenggarakan sesi evaluasi internal antar pengurus inti untuk membenahi koordinasi dan tanggung jawab kerja.",
      ],
      masukan: [
        "Jadikan catatan mengenai kinerja kepengurusan ini sebagai bahan refleksi rutin dalam rapat koordinasi ABC - DPIB.",
        "Teruskan apresiasi dan pengamatan terhadap kinerja pengurus ini untuk menjaga semangat serta konsistensi pelayanan.",
        "Dokumentasikan masukan organisasi ini sebagai bahan evaluasi tengah periode kepengurusan.",
      ],
    },
    groups: [
      {
        category: "struktur_kinerja_pengurus",
        weight: 2.7,
        keywords: [
          "pengurus",
          "ketua",
          "wakil ketua",
          "sekretaris",
          "koordinator",
          "divisi",
          "pembina",
          "kakak tingkat",
          "senior",
          "mentor",
          "tutor",
          "kinerja",
          "kerja pengurus",
          "kepengurusan",
          "kepemimpinan",
          "manajemen",
          "tata kelola",
          "koordinasi",
          "komunikasi",
          "miskomunikasi",
          "disiplin",
          "tepat waktu",
          "ngaret",
          "molor",
          "tanggung jawab",
          "amanah",
          "transparan",
          "transparansi",
          "proker",
          "program kerja",
          "rapat",
          "evaluasi",
          "kebijakan",
          "aturan",
          "tata tertib",
          "pilih kasih",
          "adil",
          "sikap",
          "etika",
          "pelayanan",
          "pendampingan",
          "bimbingan",
        ],
      },
    ],
  },
];

/**
 * Daftar konsep tag ringkas untuk ekstraksi kata kunci snake_case yang relevan.
 */
const TAG_CONCEPT_RULES: readonly { tag: string; patterns: readonly string[] }[] = [
  { tag: "studio_gambar", patterns: ["studio", "ruang gambar", "ruangan"] },
  { tag: "meja_drafting", patterns: ["meja gambar", "meja drafting", "meja", "kursi"] },
  { tag: "listrik_lampu", patterns: ["lampu", "pencahayaan", "stopkontak", "colokan", "listrik", "korslet"] },
  { tag: "sirkulasi_udara", patterns: ["kipas", "pendingin", "ventilasi", "panas", "pengap"] },
  { tag: "kebersihan_studio", patterns: ["kebersihan", "kotor", "berdebu", "tempat sampah", "sapu", "bau"] },
  { tag: "wifi_jaringan", patterns: ["wifi", "internet", "jaringan", "sinyal"] },
  { tag: "autocad", patterns: ["autocad", "cad", "dwg", "viewport", "layer"] },
  { tag: "sketchup_bim", patterns: ["sketchup", "revit", "archicad", "bim"] },
  { tag: "rendering_3d", patterns: ["lumion", "enscape", "vray", "twinmotion", "render", "rendering", "3d"] },
  { tag: "perangkat_komputer", patterns: ["laptop", "komputer", "spesifikasi", "ram", "gpu", "monitor", "mouse"] },
  { tag: "modul_tutorial", patterns: ["modul", "tutorial", "ebook", "materi", "silabus"] },
  { tag: "maket_arsitektur", patterns: ["maket", "miniatur", "balsa", "duplex", "pvc board", "karton"] },
  { tag: "alat_gambar", patterns: ["penggaris", "rapido", "drawing pen", "cutter", "cutting mat", "kertas a3", "kalkir"] },
  { tag: "alat_ukur", patterns: ["waterpass", "theodolite", "total station", "meteran", "alat ukur"] },
  { tag: "printer_plotter", patterns: ["printer", "plotter", "tinta", "cetak", "print"] },
  { tag: "jadwal_latihan", patterns: ["jadwal", "jam latihan", "hari latihan", "bentrok", "durasi"] },
  { tag: "lomba_kompetisi", patterns: ["lomba", "kompetisi", "kejuaraan", "lomba kompetensi siswa", "sayembara"] },
  { tag: "pameran_expo", patterns: ["pameran", "expo", "ekspo", "showcase", "galeri karya"] },
  { tag: "workshop_seminar", patterns: ["workshop", "seminar", "webinar", "sharing session", "pelatihan"] },
  { tag: "kunjungan_industri", patterns: ["kunjungan industri", "study tour", "field trip"] },
  { tag: "open_recruitment", patterns: ["open recruitment", "demo ekskul", "mpls", "pelantikan"] },
  { tag: "makrab_gathering", patterns: ["malam keakraban", "gathering", "outbound", "buka bersama"] },
  { tag: "kinerja_pengurus", patterns: ["pengurus", "ketua", "koordinator", "kepengurusan", "kinerja"] },
  { tag: "transparansi_kas", patterns: ["kas", "uang kas", "iuran", "keuangan", "anggaran", "lpj", "bendahara"] },
  { tag: "komunikasi_humas", patterns: ["komunikasi", "miskomunikasi", "pengumuman", "whatsapp", "instagram", "respon"] },
  { tag: "disiplin_waktu", patterns: ["telat", "terlambat", "ngaret", "molor", "disiplin", "tepat waktu"] },
  { tag: "apresiasi_warga", patterns: ["terima kasih", "makasih", "apresiasi", "salut", "bangga", "mantap", "keren"] },
];

function normalizeForClassification(rawMessage: string): {
  rawLower: string;
  canonicalText: string;
  tokens: string[];
} {
  const rawLower = rawMessage
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

  // Ratakan huruf berlebih (mis. "baguuuusss" -> "baguus" / "bagus")
  const cleaned = rawLower
    .replace(/[^\p{L}\p{N}\s/-]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();

  const rawTokens = cleaned ? cleaned.split(" ") : [];
  const mappedTokens = rawTokens.map((tok) => {
    const collapsedTwo = tok.replace(/(.)\1{2,}/g, "$1$1");
    const collapsedOne = tok.replace(/(.)\1+/g, "$1");
    return (
      SLANG_AND_ABBREVIATION_MAP[tok] ??
      SLANG_AND_ABBREVIATION_MAP[collapsedTwo] ??
      SLANG_AND_ABBREVIATION_MAP[collapsedOne] ??
      collapsedTwo
    );
  });

  const canonicalText = mappedTokens.join(" ").replace(/\s+/g, " ").trim();
  const tokens = canonicalText ? canonicalText.split(" ") : [];

  return { rawLower, canonicalText, tokens };
}

function isNegatedBefore(tokens: string[], tokenIndex: number): boolean {
  const start = Math.max(0, tokenIndex - 2);
  for (let i = start; i < tokenIndex; i += 1) {
    if (NEGATION_WORDS.has(tokens[i])) {
      return true;
    }
  }
  return false;
}

function countKeywordMatches(
  keyword: string,
  canonicalText: string,
  tokens: string[]
): { matched: boolean; negated: boolean } {
  const normalizedKw = keyword.trim().toLowerCase();
  if (!normalizedKw) return { matched: false, negated: false };

  const kwParts = normalizedKw.split(" ");
  if (kwParts.length === 1) {
    for (let i = 0; i < tokens.length; i += 1) {
      const tok = tokens[i];
      if (tok === normalizedKw || tok === normalizedKw.replace(/(.)\1+/g, "$1")) {
        return { matched: true, negated: isNegatedBefore(tokens, i) };
      }
    }
    return { matched: false, negated: false };
  }

  const paddedText = ` ${canonicalText} `;
  const idx = paddedText.indexOf(` ${normalizedKw} `);
  if (idx === -1) {
    return { matched: false, negated: false };
  }

  const prefixText = paddedText.slice(0, idx).trim();
  const prefixTokens = prefixText ? prefixText.split(" ") : [];
  const negated = isNegatedBefore(prefixTokens, prefixTokens.length);
  return { matched: true, negated };
}

function scoreLexiconGroups(
  groups: readonly WeightedKeywordGroup[],
  canonicalText: string,
  tokens: string[],
  respectNegation = false
): { positiveScore: number; negatedScore: number; matchedKeywords: string[] } {
  let positiveScore = 0;
  let negatedScore = 0;
  const matchedKeywords: string[] = [];

  for (const group of groups) {
    for (const kw of group.keywords) {
      const { matched, negated } = countKeywordMatches(
        kw,
        canonicalText,
        tokens
      );
      if (!matched) continue;
      matchedKeywords.push(kw);
      if (respectNegation && negated) {
        negatedScore += group.weight;
      } else {
        positiveScore += group.weight;
      }
    }
  }

  return { positiveScore, negatedScore, matchedKeywords };
}

function pickHighestKey<K extends string>(
  scores: Record<K, number>,
  priorityOrder: readonly K[]
): K {
  let bestKey = priorityOrder[0];
  let bestScore = -Infinity;

  for (const key of priorityOrder) {
    if (scores[key] > bestScore) {
      bestScore = scores[key];
      bestKey = key;
    }
  }
  return bestKey;
}

function extractTags(
  canonicalText: string,
  tokens: string[],
  bestDomain: DpibDomainProfile,
  jenisPesan: JenisPesan
): string[] {
  const tags: string[] = [];
  const seen = new Set<string>();

  const pushTag = (tag: string) => {
    const clean = tag
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9_]/g, "_")
      .replace(/_+/g, "_")
      .replace(/^_+|_+$/g, "");
    if (!clean || seen.has(clean)) return;
    seen.add(clean);
    tags.push(clean);
  };

  for (const rule of TAG_CONCEPT_RULES) {
    const hasHit = rule.patterns.some(
      (pat) => countKeywordMatches(pat, canonicalText, tokens).matched
    );
    if (hasHit) {
      pushTag(rule.tag);
    }
    if (tags.length >= 4) break;
  }

  for (const fallbackTag of bestDomain.defaultTags) {
    if (tags.length >= 3) break;
    pushTag(fallbackTag);
  }

  if (tags.length < 2) {
    pushTag(jenisPesan === "kritik" ? "evaluasi_dpib" : "aspirasi_dpib");
  }

  return tags.slice(0, 4);
}

type CasualInteractionKind =
  | "tebak_tebakan"
  | "uji_coba"
  | "sapaan"
  | "obrolan_ringan";

const CASUAL_INTERACTION_LEXICON: Record<
  CasualInteractionKind,
  readonly string[]
> = {
  tebak_tebakan: [
    "tebak",
    "tebakan",
    "tebak-tebakan",
    "tebak tebakan",
    "teka-teki",
    "teka teki",
    "pantun",
    "candaan",
    "jokes",
    "joke",
    "humor",
    "apa bedanya",
    "bulan apa",
    "hari apa",
    "ikan apa",
    "buah apa",
    "hewan apa",
    "sayur apa",
    "benda apa",
    "kota apa",
    "siapa yang",
  ],
  uji_coba: [
    "tes",
    "test",
    "testing",
    "uji coba",
    "ujicoba",
    "cek ombak",
    "cek 123",
    "123",
    "ping",
    "percobaan",
    "nyoba",
    "coba kirim",
    "coba sistem",
  ],
  sapaan: [
    "halo",
    "hallo",
    "haloo",
    "halooo",
    "hai",
    "hi",
    "hello",
    "hey",
    "helo",
    "assalamualaikum",
    "selamat pagi",
    "selamat siang",
    "selamat sore",
    "selamat malam",
    "apa kabar",
    "permisi",
    "pagi min",
    "siang min",
    "sore min",
    "malam min",
  ],
  obrolan_ringan: [
    "hehe",
    "haha",
    "hihi",
    "wkwk",
    "wkwkwk",
    "xixi",
    "ngakak",
    "kocak",
    "gabut",
    "iseng",
    "numpang lewat",
    "absen",
    "hadir",
    "semangat ya",
    "tetap semangat",
    "good job",
    "oke",
    "sip",
    "mantap jiwa",
  ],
};

function hashMessageSeed(text: string): number {
  let hash = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function pickBySeed<T>(items: readonly T[], seed: number, offset = 0): T {
  return items[(seed + offset) % items.length];
}

function extractMessageExcerpt(rawMessage: string, maxLen = 58): string {
  const compact = rawMessage.replace(/\s+/g, " ").trim();
  if (compact.length <= maxLen) return compact;
  return `${compact.slice(0, maxLen - 1).trimEnd()}…`;
}

const CORE_DPIB_ANCHOR_TERMS = new Set([
  "studio",
  "meja",
  "kursi",
  "lampu",
  "kipas",
  "proyektor",
  "stopkontak",
  "wifi",
  "autocad",
  "cad",
  "sketchup",
  "revit",
  "lumion",
  "enscape",
  "blender",
  "laptop",
  "komputer",
  "maket",
  "balsa",
  "cutter",
  "rapido",
  "plotter",
  "printer",
  "jadwal",
  "latihan",
  "materi",
  "lomba",
  "event",
  "acara",
  "workshop",
  "pameran",
  "pengurus",
  "ketua",
  "bendahara",
  "kas",
  "iuran",
]);

function detectCasualInteraction(params: {
  rawMessage: string;
  rawLower: string;
  canonicalText: string;
  tokens: string[];
  bestDomainScore: number;
  kritikScore: number;
  saranScore: number;
  tinggiScore: number;
}): { kind: CasualInteractionKind; matched: string[] } | null {
  const {
    rawMessage,
    rawLower,
    canonicalText,
    tokens,
    bestDomainScore,
    kritikScore,
    saranScore,
    tinggiScore,
  } = params;

  if (tinggiScore > 0) return null;

  const hasCoreDpibAnchor = tokens.some((t) => CORE_DPIB_ANCHOR_TERMS.has(t));
  if (hasCoreDpibAnchor || bestDomainScore >= 3.0) return null;
  if (kritikScore >= 2.0 || saranScore >= 2.0) return null;

  const order: CasualInteractionKind[] = [
    "tebak_tebakan",
    "uji_coba",
    "sapaan",
    "obrolan_ringan",
  ];

  for (const kind of order) {
    const matched = CASUAL_INTERACTION_LEXICON[kind].filter(
      (kw) => countKeywordMatches(kw, canonicalText, tokens).matched
    );
    if (matched.length > 0) {
      return { kind, matched };
    }
  }

  if (bestDomainScore > 0) return null;

  // Tangkap pertanyaan santai/teka-teki pendek yang tidak menyentuh topik DPIB sama sekali
  const looksLikeShortRiddle =
    tokens.length <= 9 &&
    (rawLower.includes("apa yang") ||
      rawLower.includes("kenapa ") ||
      rawLower.includes("siapa ") ||
      rawLower.endsWith("?")) &&
    bestDomainScore === 0;

  if (looksLikeShortRiddle) {
    return { kind: "tebak_tebakan", matched: [extractMessageExcerpt(rawMessage, 32)] };
  }

  if (tokens.length <= 2 && rawMessage.length <= 24) {
    return { kind: "obrolan_ringan", matched: [extractMessageExcerpt(rawMessage, 24)] };
  }

  return null;
}

function buildCasualAnalysis(
  kind: CasualInteractionKind,
  rawMessage: string,
  nadaEmosi: NadaEmosi
): AspirationAiAnalysis {
  const seed = hashMessageSeed(rawMessage);
  const excerpt = extractMessageExcerpt(rawMessage, 52);

  if (kind === "tebak_tebakan") {
    const saranPool = [
      `Pesan "${excerpt}" terdeteksi sebagai tebak-tebakan atau candaan ringan dari warga. Tidak perlu eskalasi ke divisi teknis; pengurus dapat membalas dengan pantun atau tebakan balik yang ramah.`,
      `Konten santai bernuansa humor/teka-teki ("${excerpt}") tidak masuk kategori keluhan maupun usulan program. Operator bisa menanggapinya dengan balasan ringan untuk menjaga suasana akrab.`,
      `Kiriman berisi tebak-tebakan/interaksi santai ("${excerpt}"). Cukup layani lewat balasan operator yang hangat dan sopan agar portal terasa hidup tanpa membebani antrean kerja divisi.`,
      `Terdeteksi pesan hiburan ringan ("${excerpt}"). Pengurus dapat menandai tiket sebagai selesai setelah mengirim balasan kreatif atau jawaban tebak-tebakan yang sopan.`,
    ];
    return {
      jenis_pesan: "masukan",
      topik: "lainnya",
      nada_emosi: nadaEmosi === "marah" ? "netral" : "senang",
      target_tujuan: "Admin & Moderator Portal ABC - DPIB",
      tingkat_urgensi: "rendah",
      tags: ["tebak_tebakan", "interaksi_santai", "warga_dpib"],
      saran_ai: pickBySeed(saranPool, seed),
    };
  }

  if (kind === "uji_coba") {
    const saranPool = [
      `Pesan "${excerpt}" terindikasi sebagai uji coba pengiriman tiket di portal. Sistem pencatatan berjalan normal; pengurus dapat membalas singkat bahwa tiket berhasil masuk lalu menutup statusnya.`,
      `Terdeteksi pesan tes koneksi/uji coba ("${excerpt}"). Tidak ada kendala operasional yang perlu ditindaklanjuti—cukup konfirmasi penerimaan lewat balasan operator dan ubah status menjadi selesai.`,
      `Tiket uji coba ("${excerpt}") berhasil diterima dengan baik. Operator bisa menyapa pengirim secara singkat untuk memastikan portal responsif dan siap menerima aspirasi nyata.`,
    ];
    return {
      jenis_pesan: "masukan",
      topik: "lainnya",
      nada_emosi: "netral",
      target_tujuan: "Admin & Moderator Portal ABC - DPIB",
      tingkat_urgensi: "rendah",
      tags: ["uji_coba_sistem", "tes_portal", "interaksi_ringan"],
      saran_ai: pickBySeed(saranPool, seed),
    };
  }

  if (kind === "sapaan") {
    const saranPool = [
      `Sapaan ramah dari warga ("${excerpt}") telah masuk ke portal. Tidak ada tindak lanjut divisi yang diperlukan; balas dengan sapaan balik yang hangat dan ajak pengirim menyampaikan ide seputar DPIB.`,
      `Pesan pembuka/sapaan ("${excerpt}") terdeteksi dalam nada positif. Operator dapat menyapa kembali serta menginformasikan kanal aspirasi aktif milik ABC - DPIB.`,
      `Kiriman berupa sapaan ringan ("${excerpt}"). Pengurus cukup merespons secara ramah melalui kolom balasan agar anggota merasa disambut dengan baik.`,
    ];
    return {
      jenis_pesan: "masukan",
      topik: "lainnya",
      nada_emosi: "senang",
      target_tujuan: "Admin & Moderator Portal ABC - DPIB",
      tingkat_urgensi: "rendah",
      tags: ["sapaan_warga", "interaksi_ramah", "portal_abc"],
      saran_ai: pickBySeed(saranPool, seed),
    };
  }

  const casualPool = [
    `Pesan singkat bernuansa obrolan santai ("${excerpt}") tidak memuat keluhan atau usulan teknis DPIB. Operator dapat merespons ringan secara sopan sebelum menandai tiket selesai.`,
    `Terdeteksi interaksi ringan dari anggota ("${excerpt}"). Tidak diperlukan tindakan divisi khusus; cukup balas secara bersahabat agar komunikasi portal tetap komunikatif.`,
    `Konten "${excerpt}" bersifat obrolan umum yang tidak mendesak. Pengurus bisa memberikan tanggapan singkat yang ramah sebagai bentuk perhatian kepada warga studio.`,
  ];

  return {
    jenis_pesan: "masukan",
    topik: "lainnya",
    nada_emosi: nadaEmosi === "marah" ? "netral" : nadaEmosi,
    target_tujuan: "Admin & Moderator Portal ABC - DPIB",
    tingkat_urgensi: "rendah",
    tags: ["obrolan_ringan", "interaksi_warga", "portal_abc"],
    saran_ai: pickBySeed(casualPool, seed),
  };
}

function buildContextualSaranAi(params: {
  rawMessage: string;
  bestDomain: DpibDomainProfile;
  jenisPesan: JenisPesan;
  nadaEmosi: NadaEmosi;
  tingkatUrgensi: TingkatUrgensi;
  matchedTerms: string[];
}): string {
  const {
    rawMessage,
    bestDomain,
    jenisPesan,
    nadaEmosi,
    tingkatUrgensi,
    matchedTerms,
  } = params;

  const seed = hashMessageSeed(rawMessage);
  const excerpt = extractMessageExcerpt(rawMessage, 54);
  const highlightTerms = Array.from(new Set(matchedTerms)).slice(0, 3);
  const topicText =
    highlightTerms.length > 0
      ? highlightTerms.join(", ")
      : bestDomain.label.toLowerCase();

  const domainActions = bestDomain.actionTemplates[jenisPesan];
  const chosenAction = pickBySeed(domainActions, seed, 1);

  if (tingkatUrgensi === "tinggi") {
    const urgentOpeners = [
      `Perlu penanganan cepat oleh ${bestDomain.targetTujuan} terkait pesan "${excerpt}".`,
      `Prioritas mendesak untuk ${bestDomain.targetTujuan}: sorotan utama mengenai ${topicText} harus segera ditangani.`,
      `Eskalasi segera ke ${bestDomain.targetTujuan} karena laporan ("${excerpt}") menyangkut kendala kritis pada ${topicText}.`,
      `Tindak lanjut cepat dibutuhkan oleh ${bestDomain.targetTujuan} untuk merespons persoalan ${topicText} dalam pesan warga ini.`,
    ];
    const urgentClosings = [
      "Sampaikan pembaruan progres penanganan langsung di balasan tiket agar pengirim mendapat kepastian.",
      "Pastikan kendala utama terselesaikan sebelum sesi kegiatan DPIB berikutnya dimulai.",
      "Koordinasikan pengecekan lapangan hari ini dan catat langkah perbaikannya pada status tiket.",
    ];
    return `${pickBySeed(urgentOpeners, seed)} ${chosenAction} ${pickBySeed(
      urgentClosings,
      seed,
      2
    )}`;
  }

  if (nadaEmosi === "marah") {
    const empatheticOpeners = [
      `Warga menyampaikan ketidakpuasan cukup kuat mengenai ${topicText} ("${excerpt}").`,
      `Perlu pendekatan empatik dan solutif dari ${bestDomain.targetTujuan} atas keluhan terkait ${topicText}.`,
      `Sorotan bernada tegas pada "${excerpt}" mengarah langsung ke tanggung jawab ${bestDomain.targetTujuan}.`,
      `Tanggapi dengan tenang dan terbuka keluhan mengenai ${topicText} yang disampaikan pada tiket ini.`,
    ];
    const empatheticClosings = [
      "Sertakan penjelasan langkah perbaikan yang konkret pada kolom balasan pengurus.",
      "Komunikasikan solusi yang jelas agar kepercayaan anggota terhadap pengurus tetap terjaga.",
      "Catat poin keberatan pengirim sebagai bahan perbaikan langsung dalam evaluasi tim.",
    ];
    return `${pickBySeed(empatheticOpeners, seed)} ${chosenAction} ${pickBySeed(
      empatheticClosings,
      seed,
      3
    )}`;
  }

  if (nadaEmosi === "senang") {
    const positiveOpeners = [
      `Respons positif warga pada "${excerpt}" patut diteruskan kepada ${bestDomain.targetTujuan}.`,
      `Catatan bernada antusias mengenai ${topicText} memberi sinyal baik bagi ${bestDomain.targetTujuan}.`,
      `Apresiasi dan dorongan konstruktif seputar ${topicText} ("${excerpt}") layak disambut hangat oleh pengurus.`,
      `Dukungan positif dari warga DPIB terkait ${topicText} dapat menjadi energi tambahan bagi ${bestDomain.targetTujuan}.`,
    ];
    const positiveClosings = [
      "Berikan balasan apresiatif agar partisipasi warga di portal semakin aktif.",
      "Pertahankan standar baik ini dan lanjutkan rencana pengembangan secara bertahap.",
    ];
    return `${pickBySeed(positiveOpeners, seed)} ${chosenAction} ${pickBySeed(
      positiveClosings,
      seed,
      1
    )}`;
  }

  const neutralOpeners = [
    `Catatan terkait ${topicText} ("${excerpt}") relevan untuk ditelaah oleh ${bestDomain.targetTujuan}.`,
    `Aspirasi mengenai ${topicText} ini dapat diteruskan ke agenda kerja ${bestDomain.targetTujuan}.`,
    `Pesan "${excerpt}" menyoroti aspek ${topicText} yang berada di bawah koordinasi ${bestDomain.targetTujuan}.`,
    `Pengurus ${bestDomain.targetTujuan} disarankan meninjau poin ${topicText} yang disampaikan dalam aspirasi ini.`,
    `Usulan/catatan seputar ${topicText} ini layak dibahas singkat bersama tim ${bestDomain.targetTujuan}.`,
  ];
  const neutralClosings = [
    `Fokus kunci yang dapat dijadikan acuan meliputi: ${topicText}.`,
    "Catat hasilnya di kolom balasan pengurus setelah ada kejelasan tindak lanjut.",
    "Perbarui status tiket menjadi ditinjau saat mulai dibahas bersama divisi terkait.",
  ];

  return `${pickBySeed(neutralOpeners, seed)} ${chosenAction} ${pickBySeed(
    neutralClosings,
    seed,
    2
  )}`;
}

/**
 * Mesin klasifikasi & analisis ratusan kata kunci lokal (tanpa ketergantungan kuota API).
 */
export function classifyAspiration(rawMessage: string): AspirationAiAnalysis {
  const trimmed = rawMessage.trim();
  const { rawLower, canonicalText, tokens } = normalizeForClassification(trimmed);

  // 1. Skor domain DPIB (menentukan topik, target_tujuan, domain tags, dan template saran)
  let bestDomain: DpibDomainProfile = DPIB_DOMAIN_PROFILES[0];
  let bestDomainScore = 0;
  let bestDomainTerms: string[] = [];

  const topicScores: Record<TopikAspirasi, number> = {
    kinerja: 0,
    event: 0,
    lainnya: 0.2,
  };

  for (const profile of DPIB_DOMAIN_PROFILES) {
    const result = scoreLexiconGroups(
      profile.groups,
      canonicalText,
      tokens,
      false
    );
    topicScores[profile.defaultTopik] += result.positiveScore;

    if (result.positiveScore > bestDomainScore) {
      bestDomainScore = result.positiveScore;
      bestDomain = profile;
      bestDomainTerms = result.matchedKeywords;
    }
  }

  // 2. Skor Nada Emosi (memperhitungkan negasi, tanda seru, dan huruf kapital)
  const marahRes = scoreLexiconGroups(
    NADA_EMOSI_LEXICON.marah,
    canonicalText,
    tokens,
    true
  );
  const senangRes = scoreLexiconGroups(
    NADA_EMOSI_LEXICON.senang,
    canonicalText,
    tokens,
    true
  );
  const netralRes = scoreLexiconGroups(
    NADA_EMOSI_LEXICON.netral,
    canonicalText,
    tokens,
    false
  );

  let marahScore = marahRes.positiveScore + senangRes.negatedScore * 0.85;
  const senangScore = senangRes.positiveScore;
  let netralScore = netralRes.positiveScore + 0.6;

  const exclamationCount = (trimmed.match(/!/g) ?? []).length;
  const uppercaseWords = trimmed
    .split(/\s+/)
    .filter((w) => w.length >= 3 && /^[A-Z]+$/.test(w)).length;

  if (exclamationCount >= 2 && marahScore > 0) {
    marahScore += 1.2;
  }
  if (uppercaseWords >= 2 && marahScore > 0) {
    marahScore += 1.5;
  }
  if (senangScore > 0 && marahScore === 0) {
    netralScore -= 0.3;
  }

  const nada_emosi = pickHighestKey(
    {
      marah: marahScore,
      senang: senangScore,
      netral: netralScore,
    },
    ["marah", "senang", "netral"]
  );

  // 3. Skor Jenis Pesan: saran | kritik | masukan
  const saranRes = scoreLexiconGroups(
    JENIS_PESAN_LEXICON.saran,
    canonicalText,
    tokens,
    true
  );
  const kritikRes = scoreLexiconGroups(
    JENIS_PESAN_LEXICON.kritik,
    canonicalText,
    tokens,
    true
  );
  const masukanRes = scoreLexiconGroups(
    JENIS_PESAN_LEXICON.masukan,
    canonicalText,
    tokens,
    false
  );

  // 4. Skor Tingkat Urgensi awal untuk membantu deteksi sapaan/uji coba
  const tinggiRes = scoreLexiconGroups(
    URGENSI_LEXICON.tinggi,
    canonicalText,
    tokens,
    true
  );
  const sedangRes = scoreLexiconGroups(
    URGENSI_LEXICON.sedang,
    canonicalText,
    tokens,
    false
  );
  const rendahRes = scoreLexiconGroups(
    URGENSI_LEXICON.rendah,
    canonicalText,
    tokens,
    false
  );

  // Deteksi khusus sapaan, tebak-tebakan, obrolan ringan, & uji coba agar tidak dipaksa ke topik meleset
  const casualHit = detectCasualInteraction({
    rawMessage: trimmed,
    rawLower,
    canonicalText,
    tokens,
    bestDomainScore,
    kritikScore: kritikRes.positiveScore + senangRes.negatedScore,
    saranScore: saranRes.positiveScore,
    tinggiScore: tinggiRes.positiveScore,
  });

  if (casualHit) {
    return buildCasualAnalysis(casualHit.kind, trimmed, nada_emosi);
  }

  // Jika tidak ada kecocokan domain sama sekali namun bukan obrolan ringan, arahkan ke Pengurus Inti umum
  if (bestDomainScore === 0) {
    bestDomain =
      DPIB_DOMAIN_PROFILES.find((p) => p.id === "kepengurusan_inti") ??
      DPIB_DOMAIN_PROFILES[0];
    topicScores.lainnya += 1.0;
  }

  const topik = pickHighestKey(topicScores, ["kinerja", "event", "lainnya"]);

  const jenisScores: Record<JenisPesan, number> = {
    saran: saranRes.positiveScore,
    kritik: kritikRes.positiveScore + senangRes.negatedScore * 1.1,
    masukan: masukanRes.positiveScore + 0.5,
  };

  if (nada_emosi === "marah") {
    jenisScores.kritik += 1.4;
  }
  if (rawLower.includes("?") && jenisScores.saran > 0) {
    jenisScores.saran += 0.5;
  }

  const jenis_pesan = pickHighestKey(jenisScores, [
    "kritik",
    "saran",
    "masukan",
  ]);

  // Logika urgensi yang sensitif terhadap darurat/tenggat, rutinitas operasional, vs saran santai/apresiasi
  const urgensiScores: Record<TingkatUrgensi, number> = {
    tinggi: tinggiRes.positiveScore,
    sedang: sedangRes.positiveScore,
    rendah: rendahRes.positiveScore,
  };

  if (nada_emosi === "marah" && kritikRes.positiveScore >= 2.2) {
    urgensiScores.tinggi += 2.0;
  }
  if (exclamationCount >= 2 && tinggiRes.positiveScore > 0) {
    urgensiScores.tinggi += 1.2;
  }

  if (jenis_pesan === "kritik" && tinggiRes.positiveScore === 0) {
    urgensiScores.sedang += 1.4;
  } else if (
    jenis_pesan === "saran" &&
    bestDomainScore >= 2.4 &&
    rendahRes.positiveScore === 0 &&
    tinggiRes.positiveScore === 0
  ) {
    urgensiScores.sedang += 0.9;
  }

  if (nada_emosi === "senang" && kritikRes.positiveScore === 0) {
    urgensiScores.rendah += 1.6;
  }
  if (
    jenis_pesan === "masukan" &&
    sedangRes.positiveScore === 0 &&
    tinggiRes.positiveScore === 0
  ) {
    urgensiScores.rendah += 1.2;
  }
  if (
    jenis_pesan === "saran" &&
    sedangRes.positiveScore === 0 &&
    tinggiRes.positiveScore === 0 &&
    bestDomainScore < 2.4
  ) {
    urgensiScores.rendah += 1.0;
  }

  const tingkat_urgensi = pickHighestKey(urgensiScores, [
    "tinggi",
    "sedang",
    "rendah",
  ]);

  // 5. Tags ringkas snake_case & saran_ai dinamis
  const tags = extractTags(canonicalText, tokens, bestDomain, jenis_pesan);
  const saran_ai = buildContextualSaranAi({
    rawMessage: trimmed,
    bestDomain,
    jenisPesan: jenis_pesan,
    nadaEmosi: nada_emosi,
    tingkatUrgensi: tingkat_urgensi,
    matchedTerms: bestDomainTerms,
  });

  return {
    jenis_pesan,
    topik,
    nada_emosi,
    target_tujuan: bestDomain.targetTujuan,
    tingkat_urgensi,
    tags,
    saran_ai,
  };
}
