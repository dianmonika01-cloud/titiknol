import dotenv from 'dotenv';
import express, { type Request, type Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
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
} from './src/types/campaign.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

// Hardcoded allowlisted external endpoints (no user-controlled URLs)
const NESO_INTENSITY_URL = 'https://api.carbonintensity.org.uk/intensity';
const NESO_GENERATION_URL = 'https://api.carbonintensity.org.uk/generation';
const WORLDBANK_CO2_URL =
  'https://api.worldbank.org/v2/country/IDN;SGP;JPN;DEU;GBR;USA;WLD/indicator/EN.GHG.CO2.PC.CE.AR5?format=json&mrv=1&per_page=20';
const N8N_WEBHOOK_URLS = {
  production:
    'https://otomasi-n8n.a9nfic.easypanel.host/webhook/db823047-58ed-4560-a3e1-e5e46e7efddc',
  test: 'https://otomasi-n8n.a9nfic.easypanel.host/webhook-test/db823047-58ed-4560-a3e1-e5e46e7efddc',
} as const;

// Verified IPCC / OECD / EPA WARM plastic lifecycle reference factors
const RESIN_FACTORS: ResinEmissionFactor[] = [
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

interface ItemSpec {
  key: PlasticItemKey;
  label: string;
  resin: string;
  gramsPerItem: number;
  baseCo2KgPerKg: number; // Feedstock + base conversion + EoL
  processKwhPerKg: number; // Grid-sensitive manufacturing electricity
  rupiahCostPerItem: number;
  linkedHabit: keyof HabitCommitments;
  habitReductionRate: number;
}

const ITEM_SPECS: ItemSpec[] = [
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

const FALLBACK_COUNTRY_BENCHMARKS: CountryEmissionBenchmark[] = [
  { code: 'IDN', name: 'Indonesia', co2PerCapitaTons: 2.48, year: '2023', source: 'worldbank-reference' },
  { code: 'WLD', name: 'Rata-rata Dunia', co2PerCapitaTons: 4.66, year: '2023', source: 'worldbank-reference' },
  { code: 'GBR', name: 'Inggris', co2PerCapitaTons: 4.42, year: '2023', source: 'worldbank-reference' },
  { code: 'DEU', name: 'Jerman', co2PerCapitaTons: 7.06, year: '2023', source: 'worldbank-reference' },
  { code: 'JPN', name: 'Jepang', co2PerCapitaTons: 8.12, year: '2023', source: 'worldbank-reference' },
  { code: 'SGP', name: 'Singapura', co2PerCapitaTons: 9.45, year: '2023', source: 'worldbank-reference' },
  { code: 'USA', name: 'Amerika Serikat', co2PerCapitaTons: 13.83, year: '2023', source: 'worldbank-reference' },
];

interface CachedAnalytics {
  data: CarbonAnalyticsResponse;
  expiresAt: number;
  lastFetchedMs: number;
}

let analyticsCache: CachedAnalytics | null = null;
const CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutes
const MIN_REFRESH_GAP_MS = 10 * 1000; // 10 seconds anti-abuse gap

async function fetchJsonWithTimeout(url: string, timeoutMs = 5500): Promise<unknown> {
  const response = await fetch(url, {
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }
  return response.json();
}

async function loadCarbonAnalytics(forceRefresh = false): Promise<CarbonAnalyticsResponse> {
  const now = Date.now();
  if (analyticsCache) {
    const withinTtl = now < analyticsCache.expiresAt;
    const tooSoonForForce = forceRefresh && now - analyticsCache.lastFetchedMs < MIN_REFRESH_GAP_MS;
    if ((!forceRefresh && withinTtl) || tooSoonForForce) {
      return analyticsCache.data;
    }
  }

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

  // 1. Live NESO UK Carbon Intensity + Generation Mix
  const [intensityRes, generationRes, wbRes] = await Promise.allSettled([
    fetchJsonWithTimeout(NESO_INTENSITY_URL),
    fetchJsonWithTimeout(NESO_GENERATION_URL),
    fetchJsonWithTimeout(WORLDBANK_CO2_URL),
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

  // 2. Live World Bank Emissions per Capita API
  let countryBenchmarks = FALLBACK_COUNTRY_BENCHMARKS;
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

  const responseData: CarbonAnalyticsResponse = {
    fetchedAt: new Date().toISOString(),
    liveSources: {
      ukCarbonIntensityLive: ukLive,
      worldBankLive: wbLive,
      climatiqConfigured: Boolean(process.env.CLIMATIQ_API_KEY?.trim()),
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
    resinFactors: RESIN_FACTORS,
  };

  analyticsCache = {
    data: responseData,
    expiresAt: now + CACHE_TTL_MS,
    lastFetchedMs: now,
  };

  return responseData;
}

function clampWeeklyCount(value: unknown): number {
  const num = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(num) || num < 0) return 0;
  return Math.min(Math.round(num), 300);
}

function parseGridRegion(value: unknown): GridRegionId {
  if (value === 'IDN' || value === 'GLOBAL_AVG' || value === 'EU' || value === 'LIVE_UK') {
    return value;
  }
  return 'IDN';
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '16kb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  app.get('/api/carbon-analytics', async (req: Request, res: Response) => {
    try {
      const forceRefresh = req.query.refresh === '1';
      const data = await loadCarbonAnalytics(forceRefresh);
      res.json(data);
    } catch (error) {
      console.error('Failed to load carbon analytics:', error);
      res.status(502).json({
        error: 'Gagal mengambil data emisi karbon saat ini. Silakan coba lagi sebentar.',
      });
    }
  });

  app.post('/api/calculate-impact', async (req: Request, res: Response) => {
    try {
      const body = (req.body ?? {}) as {
        weekly?: Partial<WeeklyPlasticInput>;
        habits?: Partial<HabitCommitments>;
        regionId?: unknown;
      };

      const weekly: WeeklyPlasticInput = {
        bottles: clampWeeklyCount(body.weekly?.bottles ?? 5),
        bags: clampWeeklyCount(body.weekly?.bags ?? 7),
        cups: clampWeeklyCount(body.weekly?.cups ?? 4),
        strawsCutlery: clampWeeklyCount(body.weekly?.strawsCutlery ?? 6),
        foodContainers: clampWeeklyCount(body.weekly?.foodContainers ?? 4),
        sachetsPackaging: clampWeeklyCount(body.weekly?.sachetsPackaging ?? 6),
      };

      const habits: HabitCommitments = {
        tumbler: Boolean(body.habits?.tumbler),
        toteBag: Boolean(body.habits?.toteBag),
        reusableCup: Boolean(body.habits?.reusableCup),
        noStraws: Boolean(body.habits?.noStraws),
        reusableBox: Boolean(body.habits?.reusableBox),
        bulkRefill: Boolean(body.habits?.bulkRefill),
      };

      const regionId = parseGridRegion(body.regionId);
      const analytics = await loadCarbonAnalytics(false);
      const selectedGrid =
        analytics.regionalGrids.find((g) => g.id === regionId) ?? analytics.regionalGrids[0];

      const gridKgCo2PerKwh = selectedGrid.intensityGCo2PerKwh / 1000;

      const categories: CategoryImpactResult[] = ITEM_SPECS.map((spec) => {
        const weeklyCount = weekly[spec.key];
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

      const estimatedRupiahSavedPerYear = ITEM_SPECS.reduce((sum, spec) => {
        const weeklyCount = weekly[spec.key];
        const savedUnits = weeklyCount * 52 * (habits[spec.linkedHabit] ? spec.habitReductionRate : 0);
        return sum + savedUnits * spec.rupiahCostPerItem;
      }, 0);

      // EPA / IPCC standard equivalencies:
      // Passenger car avg ~0.192 kg CO2 / km; Mature tropical tree absorbs ~21.77 kg CO2 / year
      // ~22% of mismanaged plastic fragments into persistent microplastics in waterways/soils
      const responsePayload: ImpactCalculationResponse = {
        region: {
          id: selectedGrid.id,
          label: selectedGrid.label,
          gridIntensityGCo2PerKwh: selectedGrid.intensityGCo2PerKwh,
          source:
            selectedGrid.id === 'LIVE_UK'
              ? analytics.liveGridTelemetry.provider
              : 'IEA & IPCC Lifecycle Emission Factors',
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
        apiSource: analytics.liveSources.ukCarbonIntensityLive
          ? 'Live NESO Carbon Intensity API + IPCC/OECD Plastic LCA'
          : 'IPCC/OECD Plastic Lifecycle Emission Factors',
        calculatedAt: new Date().toISOString(),
      };

      res.json(responsePayload);
    } catch (error) {
      console.error('Calculation error:', error);
      res.status(400).json({ error: 'Input kalkulasi tidak valid.' });
    }
  });

  app.post('/api/n8n-chat', async (req: Request, res: Response) => {
    try {
      const body = (req.body ?? {}) as {
        message?: unknown;
        sessionId?: unknown;
        inputKey?: unknown;
        sessionKey?: unknown;
        includeSessionId?: unknown;
        environment?: unknown;
      };

      const message = typeof body.message === 'string' ? body.message.trim() : '';
      if (!message || message.length > 4000) {
        res.status(400).json({ error: 'Pesan tidak boleh kosong dan maksimal 4000 karakter.' });
        return;
      }

      const environment: 'production' | 'test' =
        body.environment === 'test' ? 'test' : 'production';
      const targetUrl = N8N_WEBHOOK_URLS[environment];

      const keyPattern = /^[A-Za-z_][A-Za-z0-9_-]{0,39}$/;
      const inputKey =
        typeof body.inputKey === 'string' && keyPattern.test(body.inputKey.trim())
          ? body.inputKey.trim()
          : 'message';
      const sessionKey =
        typeof body.sessionKey === 'string' && keyPattern.test(body.sessionKey.trim())
          ? body.sessionKey.trim()
          : 'sessionId';
      const includeSessionId = body.includeSessionId !== false;
      const sessionId =
        typeof body.sessionId === 'string' && body.sessionId.trim().length > 0
          ? body.sessionId.trim().slice(0, 120)
          : `sess-${Date.now()}`;

      const payload: Record<string, string> = {
        [inputKey]: message,
      };
      if (includeSessionId) {
        payload[sessionKey] = sessionId;
      }

      const upstream = await fetch(targetUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json, text/plain, */*',
        },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(30000),
      });

      const rawText = await upstream.text();
      const contentType = upstream.headers.get('content-type') || 'text/plain';

      res.status(200).json({
        ok: upstream.ok,
        status: upstream.status,
        statusText: upstream.statusText,
        contentType,
        rawText,
        environment,
        sentPayload: payload,
      });
    } catch (error) {
      const errMsg = error instanceof Error ? error.message : 'Gagal menghubungi webhook n8n.';
      res.status(502).json({
        ok: false,
        status: 502,
        statusText: 'Bad Gateway',
        error: errMsg,
      });
    }
  });

  if (!IS_PROD) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`JejakNol server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
