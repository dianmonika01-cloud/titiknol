import type {
  HabitCommitments,
  HabitKey,
  PlasticItemKey,
  WeeklyPlasticInput,
} from '../types/campaign';

export const CAMPAIGN_IMAGES = {
  heroCoast: '/src/assets/images/hero_ocean_plastic_editorial_1796193120713.jpg',
  marineReef: '/src/assets/images/infographic_marine_ecosystem_1796193118157.jpg',
  reusableEssentials: '/src/assets/images/infographic_recycling_materials_1796193122206.jpg',
  mangroveCoast: '/src/assets/images/editorial_mangrove_coast_1796193120444.jpg',
} as const;

export interface HeroProofMetric {
  value: string;
  label: string;
  context: string;
  source: string;
}

export const HERO_PROOF_METRICS: HeroProofMetric[] = [
  {
    value: '400 Juta Ton',
    label: 'Produksi plastik global setiap tahun',
    context: 'Lebih dari separuhnya dirancang hanya untuk satu kali pemakaian.',
    source: 'UNEP Global Plastics Report',
  },
  {
    value: '9%',
    label: 'Plastik yang berhasil didaur ulang',
    context: 'Sisanya menumpuk di TPA, dibakar, atau bocor ke sungai dan lautan.',
    source: 'OECD Plastics Outlook',
  },
  {
    value: '450 Tahun',
    label: 'Waktu urai satu botol plastik PET',
    context: 'Terfragmentasi menjadi mikroplastik jauh sebelum terurai penuh.',
    source: 'NOAA Marine Debris Program',
  },
  {
    value: '3,4%',
    label: 'Porsi emisi gas rumah kaca global',
    context: 'Setara ~1,8 miliar ton CO₂e per tahun sepanjang siklus hidup plastik.',
    source: 'OECD / IPCC AR6',
  },
];

export interface DecompositionItem {
  id: string;
  name: string;
  resinCode: string;
  yearsToDecompose: number;
  displayYears: string;
  useDurationMinutes: string;
  ecologicalRisk: string;
  riskLevel: 'Sedang' | 'Tinggi' | 'Kritis';
  sustainableSwap: string;
  annualSavingHint: string;
}

export const DECOMPOSITION_ITEMS: DecompositionItem[] = [
  {
    id: 'bag',
    name: 'Kantong Belanja Kresek',
    resinCode: 'LDPE #4',
    yearsToDecompose: 20,
    displayYears: '20 Tahun',
    useDurationMinutes: '12 menit pemakaian rata-rata',
    ecologicalRisk:
      'Sering dikira ubur-ubur oleh penyu laut; menyumbat saluran drainase perkotaan dan memicu banjir lokal.',
    riskLevel: 'Sedang',
    sustainableSwap: 'Tas belanja kain lipat di saku atau bagasi kendaraan',
    annualSavingHint: 'Menghemat hingga 360 lembar kantong per orang setiap tahun.',
  },
  {
    id: 'styrofoam',
    name: 'Wadah & Gelas Styrofoam',
    resinCode: 'PS #6',
    yearsToDecompose: 50,
    displayYears: '50+ Tahun',
    useDurationMinutes: '30 menit pemakaian rata-rata',
    ecologicalRisk:
      'Sangat rapuh sehingga cepat pecah menjadi butiran busa kecil yang mustahil disaring dari sungai dan teluk.',
    riskLevel: 'Tinggi',
    sustainableSwap: 'Kotak makan kaca atau baja tahan karat untuk bungkus makanan',
    annualSavingHint: 'Hampir tidak memiliki nilai ekonomis di rantai daur ulang (<2%).',
  },
  {
    id: 'straw',
    name: 'Sedotan & Tutup Gelas Minuman',
    resinCode: 'PP #5',
    yearsToDecompose: 200,
    displayYears: '200 Tahun',
    useDurationMinutes: '15 menit pemakaian rata-rata',
    ecologicalRisk:
      'Ukurannya yang ringan dan kecil lolos dari mesin pemilah sampah serta melukai saluran pernapasan satwa laut.',
    riskLevel: 'Tinggi',
    sustainableSwap: 'Minum langsung dari gelas atau bawa sedotan logam/bambu lipat',
    annualSavingHint: 'Menghilangkan 200–300 batang plastik kecil setiap tahun.',
  },
  {
    id: 'bottle',
    name: 'Botol Air Mineral Sekali Pakai',
    resinCode: 'PET #1',
    yearsToDecompose: 450,
    displayYears: '450 Tahun',
    useDurationMinutes: '25 menit pemakaian rata-rata',
    ecologicalRisk:
      'Memerlukan minyak bumi dan air ~3× volume isi botol untuk produksinya, lalu bertahan melampaui 15 generasi manusia.',
    riskLevel: 'Kritis',
    sustainableSwap: 'Tumbler isi ulang berkapasitas 600–750 ml',
    annualSavingHint: 'Memangkas hingga 18 kg emisi CO₂e dan >Rp 1 juta biaya air kemasan/tahun.',
  },
  {
    id: 'diaper',
    name: 'Kemasan Multilayer & Sachet',
    resinCode: 'Campuran LDPE/Al',
    yearsToDecompose: 450,
    displayYears: '450 Tahun',
    useDurationMinutes: '2 menit pemakaian rata-rata',
    ecologicalRisk:
      'Gabungan lapisan plastik dan aluminium foil membuat kemasan sachet nyaris tidak mungkin didaur ulang secara mekanis.',
    riskLevel: 'Kritis',
    sustainableSwap: 'Produk isi ulang curah (refill station) atau kemasan keluarga besar',
    annualSavingHint: 'Menekan kategori sampah residu tertinggi di pesisir Indonesia.',
  },
  {
    id: 'fishing-line',
    name: 'Jaring & Senar Nilon Sintetis',
    resinCode: 'PA / Nilon',
    yearsToDecompose: 600,
    displayYears: '600 Tahun',
    useDurationMinutes: '1–2 musim penangkapan',
    ecologicalRisk:
      'Menjadi "ghost gear" yang terus menjerat ikan, penyu, dan merusak struktur terumbu karang selama berabad-abad.',
    riskLevel: 'Kritis',
    sustainableSwap: 'Dukung program pengumpulan jaring bekas menjadi benang daur ulang',
    annualSavingHint: 'Menyumbang ~10% volume makroplastik di perairan terbuka.',
  },
];

export interface LifecycleStage {
  id: string;
  stage: string;
  sharePercent: number;
  co2BillionTons: number;
  description: string;
  keyFact: string;
}

export const LIFECYCLE_STAGES: LifecycleStage[] = [
  {
    id: 'extraction',
    stage: 'Ekstraksi Minyak & Produksi Resin',
    sharePercent: 61,
    co2BillionTons: 1.1,
    description:
      'Lebih dari 98% plastik murni dibuat dari bahan bakar fosil (minyak mentah dan gas alam) melalui proses pemecahan termal berenergi tinggi.',
    keyFact: 'Mengurangi konsumsi langsung menghentikan emisi sejak hulu petrokimia.',
  },
  {
    id: 'conversion',
    stage: 'Konversi, Pencetakan & Distribusi',
    sharePercent: 30,
    co2BillionTons: 0.54,
    description:
      'Pelelehan bijih plastik menjadi botol, lembaran film, dan kemasan sangat sensitif terhadap intensitas karbon jaringan listrik negara produsen.',
    keyFact: 'Pabrik di jaringan listrik berbasis batu bara menghasilkan emisi proses 2,8× lebih besar.',
  },
  {
    id: 'eol',
    stage: 'Akhir Masa Pakai (Insinerasi, TPA & Bocor)',
    sharePercent: 9,
    co2BillionTons: 0.16,
    description:
      'Pembakaran plastik terbuka melepaskan CO₂, dioksin, dan partikel halus, sementara plastik yang terpapar sinar UV melepaskan gas metana.',
    keyFact: 'Daur ulang mekanis hanya menghemat energi jika pengurangan di sumber juga dilakukan.',
  },
];

export interface PlasticFateSegment {
  id: string;
  label: string;
  percent: number;
  tone: 'emerald' | 'amber' | 'slate' | 'crimson';
  summary: string;
}

export const PLASTIC_FATE_SEGMENTS: PlasticFateSegment[] = [
  {
    id: 'landfill',
    label: 'Menumpuk di TPA',
    percent: 50,
    tone: 'slate',
    summary:
      'Separuh sampah plastik berakhir di tempat pembuangan akhir, menghabiskan lahan dan meluruhkan aditif kimia ke air tanah.',
  },
  {
    id: 'leaked',
    label: 'Bocor ke Alam & Lautan',
    percent: 22,
    tone: 'crimson',
    summary:
      'Sekitar 11 juta ton plastik masuk ke ekosistem laut setiap tahun melalui aliran sungai dan pesisir tanpa pengelolaan memadai.',
  },
  {
    id: 'incinerated',
    label: 'Dibakar / Insinerasi',
    percent: 19,
    tone: 'amber',
    summary:
      'Pembakaran menghasilkan emisi karbon langsung sekaligus risiko polutan udara lokal jika tanpa penyaringan ketat.',
  },
  {
    id: 'recycled',
    label: 'Berhasil Didaur Ulang',
    percent: 9,
    tone: 'emerald',
    summary:
      'Hanya sebagian kecil yang benar-benar kembali menjadi produk baru; kualitas polimer umumnya menurun di setiap siklus.',
  },
];

export interface EcosystemImpactLayer {
  id: string;
  title: string;
  headlineStat: string;
  unit: string;
  summary: string;
  mechanism: string;
  source: string;
}

export const ECOSYSTEM_LAYERS: EcosystemImpactLayer[] = [
  {
    id: 'marine',
    title: 'Terumbu Karang & Biota Laut',
    headlineStat: '89%',
    unit: 'Peningkatan risiko penyakit karang saat bersentuhan dengan plastik',
    summary:
      'Sampah plastik yang tersangkut pada karang menghalangi cahaya matahari, melukai jaringan karang, dan membawa patogen bakteri.',
    mechanism:
      'Lebih dari 1.500 spesies laut dan pesisir tercatat menelan atau terjerat fragmen plastik di seluruh perairan dunia.',
    source: 'Lamb et al., Science (Asia-Pacific Coral Reefs)',
  },
  {
    id: 'foodchain',
    title: 'Rantai Makanan & Air Minum',
    headlineStat: '5 Gram',
    unit: 'Estimasi rata-rata mikroplastik yang tertelan per minggu (batas atas)',
    summary:
      'Pelapukan plastik oleh sinar UV dan gelombang menghasilkan partikel <5 mm yang masuk ke plankton, ikan, garam laut, hingga air minum.',
    mechanism:
      'Mikroplastik dapat mengikat polutan organik persisten dan aditif plastik seperti ftalat serta bisfenol.',
    source: 'WWF & University of Newcastle / WHO Review',
  },
  {
    id: 'soil',
    title: 'Kesuburan Tanah & Mikroorganisme',
    headlineStat: '4–23×',
    unit: 'Konsentrasi mikroplastik di tanah daratan dibanding lautan',
    summary:
      'Residu film plastik dan kemasan yang tercecer mengubah porositas tanah, menghambat pertumbuhan akar, dan mengganggu cacing tanah.',
    mechanism:
      'Fragmen plastik terakumulasi di lahan pertanian dan daerah aliran sungai sebelum hanyut menuju muara.',
    source: 'FAO & Leibniz Institute of Freshwater Ecology',
  },
  {
    id: 'climate',
    title: 'Umpan Balik Iklim & Karbon Biru',
    headlineStat: '3×',
    unit: 'Proyeksi lonjakan produksi plastik hingga 2060 tanpa intervensi',
    summary:
      'Sampah pesisir merusak ekosistem mangrove dan padang lamun yang berfungsi menyimpan karbon biru hingga 4× lebih padat dari hutan darat.',
    mechanism:
      'Pengurangan plastik sekali pakai sekaligus melindungi penyerap karbon alami pesisir dan memangkas emisi petrokimia.',
    source: 'OECD Global Plastics Outlook to 2060',
  },
];

export interface CalculatorItemConfig {
  key: PlasticItemKey;
  label: string;
  unit: string;
  maxWeekly: number;
  gramsPerItem: number;
  resin: string;
  helper: string;
}

export const CALCULATOR_ITEMS: CalculatorItemConfig[] = [
  {
    key: 'bottles',
    label: 'Botol minuman plastik',
    unit: 'botol / minggu',
    maxWeekly: 35,
    gramsPerItem: 22,
    resin: 'PET #1',
    helper: 'Air mineral kemasan, teh botol, minuman ringan.',
  },
  {
    key: 'bags',
    label: 'Kantong belanja kresek',
    unit: 'lembar / minggu',
    maxWeekly: 40,
    gramsPerItem: 8,
    resin: 'LDPE #4',
    helper: 'Belanja harian pasar, minimarket, warung.',
  },
  {
    key: 'cups',
    label: 'Gelas kopi & minuman kemasan',
    unit: 'gelas / minggu',
    maxWeekly: 28,
    gramsPerItem: 16,
    resin: 'PP #5',
    helper: 'Es kopi susu, boba, jus dengan tutup plastik.',
  },
  {
    key: 'strawsCutlery',
    label: 'Sedotan & alat makan plastik',
    unit: 'set / minggu',
    maxWeekly: 30,
    gramsPerItem: 11,
    resin: 'PP / PS',
    helper: 'Sedotan, sendok, garpu sekali pakai.',
  },
  {
    key: 'foodContainers',
    label: 'Kotak makanan pesan-antar',
    unit: 'kotak / minggu',
    maxWeekly: 25,
    gramsPerItem: 38,
    resin: 'PP / PS #6',
    helper: 'Thinwall, mika, styrofoam makanan.',
  },
  {
    key: 'sachetsPackaging',
    label: 'Sachet & paket bubble wrap',
    unit: 'paket / minggu',
    maxWeekly: 30,
    gramsPerItem: 18,
    resin: 'Multilayer',
    helper: 'Kemasan sekali tuang dan pembungkus belanja daring.',
  },
];

export interface HabitConfig {
  key: HabitKey;
  title: string;
  description: string;
  targetCategory: PlasticItemKey;
  reductionLabel: string;
}

export const HABIT_COMMITMENTS_LIST: HabitConfig[] = [
  {
    key: 'tumbler',
    title: 'Bawa tumbler minum pribadi',
    description: 'Mengganti pembelian air minum kemasan saat beraktivitas di luar.',
    targetCategory: 'bottles',
    reductionLabel: '-85% botol PET',
  },
  {
    key: 'toteBag',
    title: 'Selalu siapkan tas belanja kain',
    description: 'Menolak kantong kresek di minimarket, pasar, dan pusat perbelanjaan.',
    targetCategory: 'bags',
    reductionLabel: '-90% kresek LDPE',
  },
  {
    key: 'reusableCup',
    title: 'Gunakan gelas guna ulang untuk kopi',
    description: 'Membawa tumbler kopi atau memilih minum di tempat (dine-in).',
    targetCategory: 'cups',
    reductionLabel: '-80% gelas PP',
  },
  {
    key: 'noStraws',
    title: 'Tolak sedotan & alat makan plastik',
    description: 'Centang opsi tanpa alat makan saat memesan makanan daring.',
    targetCategory: 'strawsCutlery',
    reductionLabel: '-92% alat makan',
  },
  {
    key: 'reusableBox',
    title: 'Bawa wadah makan sendiri saat bungkus',
    description: 'Menggunakan kotak kaca/stainless untuk makan siang atau jajan.',
    targetCategory: 'foodContainers',
    reductionLabel: '-75% kotak makan',
  },
  {
    key: 'bulkRefill',
    title: 'Pilih isi ulang (refill) & kemasan besar',
    description: 'Beralih dari sachet harian ke isi ulang sabun, deterjen, dan bahan pokok.',
    targetCategory: 'sachetsPackaging',
    reductionLabel: '-70% sachet/paket',
  },
];

export interface LifestylePreset {
  id: string;
  label: string;
  weekly: WeeklyPlasticInput;
  habits: HabitCommitments;
}

export const LIFESTYLE_PRESETS: LifestylePreset[] = [
  {
    id: 'office',
    label: 'Pekerja Kantoran',
    weekly: {
      bottles: 6,
      bags: 8,
      cups: 5,
      strawsCutlery: 7,
      foodContainers: 5,
      sachetsPackaging: 6,
    },
    habits: {
      tumbler: true,
      toteBag: true,
      reusableCup: true,
      noStraws: true,
      reusableBox: false,
      bulkRefill: false,
    },
  },
  {
    id: 'student',
    label: 'Mahasiswa',
    weekly: {
      bottles: 8,
      bags: 6,
      cups: 6,
      strawsCutlery: 8,
      foodContainers: 6,
      sachetsPackaging: 9,
    },
    habits: {
      tumbler: true,
      toteBag: true,
      reusableCup: false,
      noStraws: true,
      reusableBox: false,
      bulkRefill: true,
    },
  },
  {
    id: 'family',
    label: 'Rumah Tangga',
    weekly: {
      bottles: 10,
      bags: 16,
      cups: 4,
      strawsCutlery: 6,
      foodContainers: 7,
      sachetsPackaging: 12,
    },
    habits: {
      tumbler: true,
      toteBag: true,
      reusableCup: false,
      noStraws: true,
      reusableBox: true,
      bulkRefill: true,
    },
  },
  {
    id: 'minimalist',
    label: 'Minim Plastik',
    weekly: {
      bottles: 1,
      bags: 2,
      cups: 1,
      strawsCutlery: 1,
      foodContainers: 1,
      sachetsPackaging: 2,
    },
    habits: {
      tumbler: true,
      toteBag: true,
      reusableCup: true,
      noStraws: true,
      reusableBox: true,
      bulkRefill: true,
    },
  },
];

export function formatNumberId(value: number, maxFractionDigits = 1): string {
  return new Intl.NumberFormat('id-ID', {
    maximumFractionDigits: maxFractionDigits,
  }).format(value);
}

export function formatRupiahId(value: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(value);
}
