import type {
  CarbonAnalyticsResponse,
  CategoryImpactResult,
  CountryEmissionBenchmark,
  FuelMixEntry,
  GridRegionId,
  HabitCommitments,
  ImpactCalculationResponse,
  PlasticItemKey,
  ResinEmissionFactor,
  WeeklyPlasticInput,
} from '../types/campaign';

const NESO_INTENSITY_URL = 'https://api.carbonintensity.org.uk/intensity';
const NESO_GENERATION_URL = 'https://api.carbonintensity.org.uk/generation';
const WORLDBANK_CO2_URL =
  'https://api.worldbank.org/v2/country/IDN;SGP;JPN;DEU;GBR;USA;WLD/indicator/EN.GHG.CO2.PC.CE.AR5?format=json&mrv=1&per_page=20';

export const CLIENT_RESIN_FACTORS: ResinEmissionFactor[] = [
  {
    code: 'PET',
    name: 'Polyethylene Terephthalate',
    resinNumber: 1,
    commonUses: 'Botol air mineral, botol minuman bersoda',
    virginKgCo2PerKg: 3.18,
    recycledKgCo2PerKg: 0.96,
    energyKwhPerKg: 4.8,
    recyclingRatePercent: 21,
  },
  {
    code: 'HDPE',
    name: 'High-Density Polyethylene',
    resinNumber: 2,
    commonUses: 'Botol sampo, jeriken, kantong belanja tebal',
    virginKgCo2PerKg: 2.54,
    recycledKgCo2PerKg: 0.84,
    energyKwhPerKg: 3.9,
    recyclingRatePercent: 18,
  },
  {
    code: 'LDPE',
    name: 'Low-Density Polyethylene',
    resinNumber: 4,
    commonUses: 'Kantong kresek, pembungkus paket & bubble wrap',
    virginKgCo2PerKg: 2.86,
    recycledKgCo2PerKg: 1.05,
    energyKwhPerKg: 4.2,
    recyclingRatePercent: 6,
  },
  {
    code: 'PP',
    name: 'Polypropylene',
    resinNumber: 5,
    commonUses: 'Gelas minuman boba/kopi, sedotan, wadah pesan-antar',
    virginKgCo2PerKg: 2.72,
    recycledKgCo2PerKg: 0.98,
    energyKwhPerKg: 4.0,
    recyclingRatePercent: 8,
  },
  {
    code: 'PS',
    name: 'Polystyrene / Styrofoam',
    resinNumber: 6,
    commonUses: 'Kotak makanan styrofoam, alat makan sekali pakai',
    virginKgCo2PerKg: 3.45,
    recycledKgCo2PerKg: 1.55,
    energyKwhPerKg: 5.1,
    recyclingRatePercent: 2,
  },
];

interface ClientItemSpec {
  key: PlasticItemKey;
  label: string;
  resin: string;
  gramsPerItem: number;
  baseCo2KgPerKg: number;
  processKwhPerKg: number;
  rupiahCostPerItem: number;
  linkedHabit: keyof HabitCommitments;
  habitReductionRate: number;
}

const CLIENT_ITEM_SPECS: ClientItemSpec[] = [
  {
    key: 'bottles',
    label: 'Botol Minuman Plastik (PET)',
    resin: 'PET #1',
    gramsPerItem: 22,
    baseCo2KgPerKg: 2.75,
    processKwhPerKg: 1.15,
    rupiahCostPerItem: 4500,
    linkedHabit: 'tumbler',
    habitReductionRate: 0.85,
  },
  {
    key: 'bags',
    label: 'Kantong Belanja Kresek (LDPE)',
    resin: 'LDPE #4',
    gramsPerItem: 8,
    baseCo2KgPerKg: 2.45,
    processKwhPerKg: 0.95,
    rupiahCostPerItem: 500,
    linkedHabit: 'toteBag',
    habitReductionRate: 0.9,
  },
  {
    key: 'cups',
    label: 'Gelas Minuman & Tutup (PP)',
    resin: 'PP #5',
    gramsPerItem: 16,
    baseCo2KgPerKg: 2.38,
    processKwhPerKg: 1.05,
    rupiahCostPerItem: 2500,
    linkedHabit: 'reusableCup',
    habitReductionRate: 0.8,
  },
  {
    key: 'strawsCutlery',
    label: 'Sedotan & Alat Makan Plastik',
    resin: 'PP / PS',
    gramsPerItem: 11,
    baseCo2KgPerKg: 2.6,
    processKwhPerKg: 1.0,
    rupiahCostPerItem: 750,
    linkedHabit: 'noStraws',
    habitReductionRate: 0.92,
  },
  {
    key: 'foodContainers',
    label: 'Kemasan Pesan-Antar / Styrofoam',
    resin: 'PP / PS #6',
    gramsPerItem: 38,
    baseCo2KgPerKg: 2.95,
    processKwhPerKg: 1.25,
    rupiahCostPerItem: 3000,
    linkedHabit: 'reusableBox',
    habitReductionRate: 0.75,
  },
  {
    key: 'sachetsPackaging',
    label: 'Kemasan Sachet & Bubble Wrap',
    resin: 'Multilayer LDPE',
    gramsPerItem: 18,
    baseCo2KgPerKg: 3.1,
    processKwhPerKg: 1.2,
    rupiahCostPerItem: 1500,
    linkedHabit: 'bulkRefill',
    habitReductionRate: 0.7,
  },
];

const FUEL_LABELS_ID: Record<string, { label: string; category: 'clean' | 'fossil' | 'other' }> = {
  wind: { label: 'Angin', category: 'clean' },
  solar: { label: 'Surya', category: 'clean' },
  nuclear: { label: 'Nuklir', category: 'clean' },
  hydro: { label: 'Air (PLTA)', category: 'clean' },
  biomass: { label: 'Biomassa', category: 'other' },
  gas: { label: 'Gas Alam', category: 'fossil' },
  coal: { label: 'Batu Bara', category: 'fossil' },
  imports: { label: 'Impor Jaringan', category: 'other' },
  other: { label: 'Lainnya', category: 'other' },
};

const INDEX_LABELS_ID: Record<string, string> = {
  'very low': 'Sangat Rendah',
  low: 'Rendah',
  moderate: 'Sedang',
  high: 'Tinggi',
  'very high': 'Sangat Tinggi',
};

const COUNTRY_NAMES_ID: Record<string, string> = {
  IDN: 'Indonesia',
  SGP: 'Singapura',
  JPN: 'Jepang',
  DEU: 'Jerman',
  GBR: 'Inggris',
  USA: 'Amerika Serikat',
  WLD: 'Rata-rata Dunia',
};

const REFERENCE_BENCHMARKS: CountryEmissionBenchmark[] = [
  { code: 'IDN', name: 'Indonesia', co2PerCapitaTons: 2.48, year: '2023', source: 'worldbank-reference' },
  { code: 'GBR', name: 'Inggris', co2PerCapitaTons: 4.42, year: '2023', source: 'worldbank-reference' },
  { code: 'WLD', name: 'Rata-rata Dunia', co2PerCapitaTons: 4.66, year: '2023', source: 'worldbank-reference' },
  { code: 'DEU', name: 'Jerman', co2PerCapitaTons: 7.06, year: '2023', source: 'worldbank-reference' },
  { code: 'JPN', name: 'Jepang', co2PerCapitaTons: 8.12, year: '2023', source: 'worldbank-reference' },
  { code: 'SGP', name: 'Singapura', co2PerCapitaTons: 9.45, year: '2023', source: 'worldbank-reference' },
  { code: 'USA', name: 'Amerika Serikat', co2PerCapitaTons: 13.83, year: '2023', source: 'worldbank-reference' },
];

async function fetchJsonSafe(url: string): Promise<unknown> {
  const res = await fetch(url, {
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(6000),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

export async function fetchClientCarbonAnalyticsFallback(): Promise<CarbonAnalyticsResponse> {
  const now = Date.now();
  let ukLive = false;
  let wbLive = false;

  let forecastGCo2 = 162;
  let actualGCo2: number | null = 158;
  let indexStr = 'moderate';
  let fromIso = new Date(now - 30 * 60 * 1000).toISOString();
  let toIso = new Date(now).toISOString();
  let fuelMix: FuelMixEntry[] = [
    { fuel: 'wind', labelId: 'Angin', perc: 34.2, category: 'clean' },
    { fuel: 'gas', labelId: 'Gas Alam', perc: 29.8, category: 'fossil' },
    { fuel: 'nuclear', labelId: 'Nuklir', perc: 14.5, category: 'clean' },
    { fuel: 'solar', labelId: 'Surya', perc: 9.4, category: 'clean' },
    { fuel: 'biomass', labelId: 'Biomassa', perc: 6.8, category: 'other' },
    { fuel: 'imports', labelId: 'Impor Jaringan', perc: 5.3, category: 'other' },
  ];

  const [intensityRes, generationRes, wbRes] = await Promise.allSettled([
    fetchJsonSafe(NESO_INTENSITY_URL),
    fetchJsonSafe(NESO_GENERATION_URL),
    fetchJsonSafe(WORLDBANK_CO2_URL),
  ]);

  if (intensityRes.status === 'fulfilled' && intensityRes.value && typeof intensityRes.value === 'object') {
    const payload = intensityRes.value as {
      data?: Array<{
        from?: string;
        to?: string;
        intensity?: { forecast?: number; actual?: number | null; index?: string };
      }>;
    };
    const first = payload.data?.[0];
    if (first?.intensity && typeof first.intensity.forecast === 'number') {
      forecastGCo2 = Math.round(first.intensity.forecast);
      actualGCo2 = typeof first.intensity.actual === 'number' ? Math.round(first.intensity.actual) : null;
      indexStr = typeof first.intensity.index === 'string' ? first.intensity.index.toLowerCase() : 'moderate';
      fromIso = first.from ?? fromIso;
      toIso = first.to ?? toIso;
      ukLive = true;
    }
  }

  if (generationRes.status === 'fulfilled' && generationRes.value && typeof generationRes.value === 'object') {
    const payload = generationRes.value as {
      data?: { generationmix?: Array<{ fuel?: string; perc?: number }> };
    };
    const mix = payload.data?.generationmix;
    if (Array.isArray(mix) && mix.length > 0) {
      fuelMix = mix
        .filter((item) => typeof item.fuel === 'string' && typeof item.perc === 'number' && item.perc > 0)
        .map((item) => {
          const meta = FUEL_LABELS_ID[item.fuel!] ?? { label: item.fuel!, category: 'other' as const };
          return {
            fuel: item.fuel!,
            labelId: meta.label,
            perc: Number(item.perc!.toFixed(1)),
            category: meta.category,
          };
        })
        .sort((a, b) => b.perc - a.perc);
    }
  }

  let countryBenchmarks = REFERENCE_BENCHMARKS;
  if (wbRes.status === 'fulfilled' && Array.isArray(wbRes.value) && Array.isArray(wbRes.value[1])) {
    const rows = wbRes.value[1] as Array<{
      countryiso3code?: string;
      value?: number | null;
      date?: string;
    }>;
    const parsed: CountryEmissionBenchmark[] = [];
    for (const row of rows) {
      if (row.countryiso3code && typeof row.value === 'number' && COUNTRY_NAMES_ID[row.countryiso3code]) {
        parsed.push({
          code: row.countryiso3code,
          name: COUNTRY_NAMES_ID[row.countryiso3code],
          co2PerCapitaTons: Number(row.value.toFixed(2)),
          year: row.date ?? '2023',
          source: 'worldbank-live',
        });
      }
    }
    if (parsed.length >= 4) {
      countryBenchmarks = parsed.sort((a, b) => a.co2PerCapitaTons - b.co2PerCapitaTons);
      wbLive = true;
    }
  }

  const liveUkIntensity = actualGCo2 ?? forecastGCo2;
  const cleanShareUk = Number(
    fuelMix
      .filter((f) => f.category === 'clean')
      .reduce((acc, f) => acc + f.perc, 0)
      .toFixed(1)
  );

  return {
    fetchedAt: new Date().toISOString(),
    liveSources: {
      ukCarbonIntensityLive: ukLive,
      worldBankLive: wbLive,
      climatiqConfigured: false,
    },
    liveGridTelemetry: {
      provider: ukLive ? 'NESO Carbon Intensity API (Live)' : 'NESO Carbon Intensity (Referensi)',
      region: 'Great Britain Grid (Live Feed)',
      from: fromIso,
      to: toIso,
      forecastGCo2PerKwh: forecastGCo2,
      actualGCo2PerKwh: actualGCo2,
      index: indexStr,
      indexLabelId: INDEX_LABELS_ID[indexStr] ?? 'Sedang',
      fuelMix,
    },
    regionalGrids: [
      {
        id: 'IDN',
        label: 'Indonesia (Jaringan PLN)',
        intensityGCo2PerKwh: 682,
        renewableSharePercent: 14.2,
        note: 'Dominasi PLTU membuat energi produksi plastik sekali pakai di Indonesia berjejak karbon lebih tinggi.',
      },
      {
        id: 'GLOBAL_AVG',
        label: 'Rata-rata Global (IEA)',
        intensityGCo2PerKwh: 475,
        renewableSharePercent: 30.1,
        note: 'Acuan intensitas karbon listrik dunia untuk manufaktur polimer kemasan.',
      },
      {
        id: 'EU',
        label: 'Uni Eropa (Rata-rata)',
        intensityGCo2PerKwh: 242,
        renewableSharePercent: 44.7,
        note: 'Transisi energi terbarukan menurunkan emisi konversi manufaktur & daur ulang.',
      },
      {
        id: 'LIVE_UK',
        label: ukLive ? 'Inggris (Live API Saat Ini)' : 'Inggris (Referensi Jaringan)',
        intensityGCo2PerKwh: liveUkIntensity,
        renewableSharePercent: cleanShareUk,
        note: 'Nilai aktual real-time dari API Intensitas Karbon Nasional (NESO).',
      },
    ],
    countryBenchmarks,
    resinFactors: CLIENT_RESIN_FACTORS,
  };
}

export function calculateImpactLocally(
  weekly: WeeklyPlasticInput,
  habits: HabitCommitments,
  regionId: GridRegionId,
  analytics: CarbonAnalyticsResponse | null
): ImpactCalculationResponse {
  const defaultGrids: Record<GridRegionId, { label: string; intensity: number }> = {
    IDN: { label: 'Indonesia (Jaringan PLN)', intensity: 682 },
    GLOBAL_AVG: { label: 'Rata-rata Global (IEA)', intensity: 475 },
    EU: { label: 'Uni Eropa (Rata-rata)', intensity: 242 },
    LIVE_UK: { label: 'Inggris (Live API Saat Ini)', intensity: 160 },
  };

  const matchedGrid = analytics?.regionalGrids.find((g) => g.id === regionId);
  const gridLabel = matchedGrid?.label ?? defaultGrids[regionId].label;
  const gridIntensity = matchedGrid?.intensityGCo2PerKwh ?? defaultGrids[regionId].intensity;
  const gridKgCo2PerKwh = gridIntensity / 1000;

  const categories: CategoryImpactResult[] = CLIENT_ITEM_SPECS.map((spec) => {
    const weeklyCount = Math.max(0, Math.min(300, Math.round(weekly[spec.key])));
    const baselineItemsPerYear = weeklyCount * 52;
    const baselineKgPerYear = (baselineItemsPerYear * spec.gramsPerItem) / 1000;
    const dynamicCo2PerKg = spec.baseCo2KgPerKg + spec.processKwhPerKg * gridKgCo2PerKwh;
    const baselineCo2KgPerYear = baselineKgPerYear * dynamicCo2PerKg;

    const reductionRate = habits[spec.linkedHabit] ? spec.habitReductionRate : 0;
    const afterItemsPerYear = Math.round(baselineItemsPerYear * (1 - reductionRate));
    const afterKgPerYear = baselineKgPerYear * (1 - reductionRate);
    const afterCo2KgPerYear = baselineCo2KgPerYear * (1 - reductionRate);

    return {
      key: spec.key,
      label: spec.label,
      resin: spec.resin,
      baselineItemsPerYear,
      baselineKgPerYear: Number(baselineKgPerYear.toFixed(2)),
      baselineCo2KgPerYear: Number(baselineCo2KgPerYear.toFixed(2)),
      afterItemsPerYear,
      afterKgPerYear: Number(afterKgPerYear.toFixed(2)),
      afterCo2KgPerYear: Number(afterCo2KgPerYear.toFixed(2)),
      savedKgPerYear: Number((baselineKgPerYear - afterKgPerYear).toFixed(2)),
      savedCo2KgPerYear: Number((baselineCo2KgPerYear - afterCo2KgPerYear).toFixed(2)),
      reductionRate,
    };
  });

  const baselineItemsPerYear = categories.reduce((s, c) => s + c.baselineItemsPerYear, 0);
  const baselineKgPerYear = categories.reduce((s, c) => s + c.baselineKgPerYear, 0);
  const baselineCo2KgPerYear = categories.reduce((s, c) => s + c.baselineCo2KgPerYear, 0);
  const afterItemsPerYear = categories.reduce((s, c) => s + c.afterItemsPerYear, 0);
  const afterKgPerYear = categories.reduce((s, c) => s + c.afterKgPerYear, 0);
  const afterCo2KgPerYear = categories.reduce((s, c) => s + c.afterCo2KgPerYear, 0);

  const savedItemsPerYear = baselineItemsPerYear - afterItemsPerYear;
  const savedKgPerYear = Math.max(0, baselineKgPerYear - afterKgPerYear);
  const savedCo2KgPerYear = Math.max(0, baselineCo2KgPerYear - afterCo2KgPerYear);
  const reductionPercent =
    baselineKgPerYear > 0 ? Math.round((savedKgPerYear / baselineKgPerYear) * 100) : 0;

  const estimatedRupiahSavedPerYear = CLIENT_ITEM_SPECS.reduce((sum, spec) => {
    const weeklyCount = Math.max(0, Math.min(300, Math.round(weekly[spec.key])));
    const savedUnits = weeklyCount * 52 * (habits[spec.linkedHabit] ? spec.habitReductionRate : 0);
    return sum + savedUnits * spec.rupiahCostPerItem;
  }, 0);

  return {
    region: {
      id: regionId,
      label: gridLabel,
      gridIntensityGCo2PerKwh: gridIntensity,
      source: 'IEA & IPCC Lifecycle Emission Factors',
    },
    totals: {
      baselineItemsPerYear,
      baselineKgPerYear: Number(baselineKgPerYear.toFixed(2)),
      baselineCo2KgPerYear: Number(baselineCo2KgPerYear.toFixed(2)),
      afterItemsPerYear,
      afterKgPerYear: Number(afterKgPerYear.toFixed(2)),
      afterCo2KgPerYear: Number(afterCo2KgPerYear.toFixed(2)),
      savedItemsPerYear,
      savedKgPerYear: Number(savedKgPerYear.toFixed(2)),
      savedCo2KgPerYear: Number(savedCo2KgPerYear.toFixed(2)),
      reductionPercent,
      equivalentCarKm: Math.round(savedCo2KgPerYear / 0.192),
      equivalentTreesYear: Number((savedCo2KgPerYear / 21.77).toFixed(1)),
      estimatedRupiahSavedPerYear: Math.round(estimatedRupiahSavedPerYear / 1000) * 1000,
      microplasticsAvoidedGrams: Math.round(savedKgPerYear * 1000 * 0.22),
    },
    categories,
    methodology:
      'Dihitung dari massa resin per unit × (faktor bahan baku & akhir masa pakai IPCC/OECD + intensitas karbon jaringan listrik regional × energi konversi manufaktur).',
    apiSource: 'NESO Carbon Intensity API + IPCC/OECD Plastic LCA',
    calculatedAt: new Date().toISOString(),
  };
}
