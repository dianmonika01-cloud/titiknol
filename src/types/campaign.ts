export type PlasticItemKey =
  | 'bottles'
  | 'bags'
  | 'cups'
  | 'strawsCutlery'
  | 'foodContainers'
  | 'sachetsPackaging';

export type HabitKey =
  | 'tumbler'
  | 'toteBag'
  | 'reusableCup'
  | 'noStraws'
  | 'reusableBox'
  | 'bulkRefill';

export type GridRegionId = 'IDN' | 'GLOBAL_AVG' | 'EU' | 'LIVE_UK';

export interface WeeklyPlasticInput {
  bottles: number;
  bags: number;
  cups: number;
  strawsCutlery: number;
  foodContainers: number;
  sachetsPackaging: number;
}

export interface HabitCommitments {
  tumbler: boolean;
  toteBag: boolean;
  reusableCup: boolean;
  noStraws: boolean;
  reusableBox: boolean;
  bulkRefill: boolean;
}

export interface CategoryImpactResult {
  key: PlasticItemKey;
  label: string;
  resin: string;
  baselineItemsPerYear: number;
  baselineKgPerYear: number;
  baselineCo2KgPerYear: number;
  afterItemsPerYear: number;
  afterKgPerYear: number;
  afterCo2KgPerYear: number;
  savedKgPerYear: number;
  savedCo2KgPerYear: number;
  reductionRate: number;
}

export interface ImpactCalculationResponse {
  region: {
    id: GridRegionId;
    label: string;
    gridIntensityGCo2PerKwh: number;
    source: string;
  };
  totals: {
    baselineItemsPerYear: number;
    baselineKgPerYear: number;
    baselineCo2KgPerYear: number;
    afterItemsPerYear: number;
    afterKgPerYear: number;
    afterCo2KgPerYear: number;
    savedItemsPerYear: number;
    savedKgPerYear: number;
    savedCo2KgPerYear: number;
    reductionPercent: number;
    equivalentCarKm: number;
    equivalentTreesYear: number;
    estimatedRupiahSavedPerYear: number;
    microplasticsAvoidedGrams: number;
  };
  categories: CategoryImpactResult[];
  methodology: string;
  apiSource: string;
  calculatedAt: string;
}

export interface FuelMixEntry {
  fuel: string;
  labelId: string;
  perc: number;
  category: 'clean' | 'fossil' | 'other';
}

export interface CountryEmissionBenchmark {
  code: string;
  name: string;
  co2PerCapitaTons: number;
  year: string;
  source: 'worldbank-live' | 'worldbank-reference';
}

export interface ResinEmissionFactor {
  code: string;
  name: string;
  resinNumber: number;
  commonUses: string;
  virginKgCo2PerKg: number;
  recycledKgCo2PerKg: number;
  energyKwhPerKg: number;
  recyclingRatePercent: number;
}

export interface CarbonAnalyticsResponse {
  fetchedAt: string;
  liveSources: {
    ukCarbonIntensityLive: boolean;
    worldBankLive: boolean;
    climatiqConfigured: boolean;
  };
  liveGridTelemetry: {
    provider: string;
    region: string;
    from: string;
    to: string;
    forecastGCo2PerKwh: number;
    actualGCo2PerKwh: number | null;
    index: string;
    indexLabelId: string;
    fuelMix: FuelMixEntry[];
  };
  regionalGrids: Array<{
    id: GridRegionId;
    label: string;
    intensityGCo2PerKwh: number;
    renewableSharePercent: number;
    note: string;
  }>;
  countryBenchmarks: CountryEmissionBenchmark[];
  resinFactors: ResinEmissionFactor[];
}
