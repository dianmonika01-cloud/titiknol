import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Pause,
  Play,
  RotateCcw,
  ShieldAlert,
  SkipForward,
  Sparkles,
} from 'lucide-react';
import { formatNumberId } from '../data/campaignData';
import type { ImpactCalculationResponse } from '../types/campaign';

interface ImpactSimulationSandboxProps {
  impact: ImpactCalculationResponse | null;
}

type SimulationScenarioView = 'action' | 'bau';

const HORIZON_OPTIONS = [5, 10, 25] as const;
const COMMUNITY_OPTIONS = [
  { count: 1, label: 'Pribadi (1)' },
  { count: 4, label: 'Keluarga (4)' },
  { count: 50, label: 'RT / Komunitas (50)' },
  { count: 500, label: 'Kampus / Kantor (500)' },
] as const;

const START_YEAR = 2026;

// Deterministic floating particles for the underwater diorama
const DEBRIS_SEEDS = [
  { id: 1, x: 11, y: 54, rot: -18, kind: 'bottle' as const },
  { id: 2, x: 24, y: 61, rot: 22, kind: 'bag' as const },
  { id: 3, x: 37, y: 52, rot: -10, kind: 'micro' as const },
  { id: 4, x: 49, y: 68, rot: 35, kind: 'bottle' as const },
  { id: 5, x: 63, y: 57, rot: -26, kind: 'bag' as const },
  { id: 6, x: 76, y: 63, rot: 14, kind: 'micro' as const },
  { id: 7, x: 86, y: 55, rot: -12, kind: 'bottle' as const },
  { id: 8, x: 18, y: 74, rot: 40, kind: 'micro' as const },
  { id: 9, x: 31, y: 71, rot: -30, kind: 'bag' as const },
  { id: 10, x: 56, y: 76, rot: 16, kind: 'micro' as const },
  { id: 11, x: 71, y: 73, rot: -20, kind: 'bottle' as const },
  { id: 12, x: 89, y: 69, rot: 25, kind: 'bag' as const },
  { id: 13, x: 43, y: 59, rot: -8, kind: 'micro' as const },
  { id: 14, x: 66, y: 65, rot: 19, kind: 'micro' as const },
  { id: 15, x: 15, y: 65, rot: -15, kind: 'micro' as const },
  { id: 16, x: 82, y: 77, rot: 11, kind: 'micro' as const },
];

const FISH_SEEDS = [
  { id: 1, x: 20, y: 60, scale: 1.0, dir: 1 },
  { id: 2, x: 42, y: 66, scale: 0.85, dir: 1 },
  { id: 3, x: 68, y: 58, scale: 1.1, dir: -1 },
  { id: 4, x: 55, y: 72, scale: 0.9, dir: -1 },
  { id: 5, x: 81, y: 64, scale: 0.8, dir: -1 },
  { id: 6, x: 30, y: 74, scale: 0.95, dir: 1 },
];

export function ImpactSimulationSandbox({ impact }: ImpactSimulationSandboxProps) {
  const [horizonYears, setHorizonYears] = useState<(typeof HORIZON_OPTIONS)[number]>(10);
  const [communitySize, setCommunitySize] = useState<number>(4);
  const [currentYearOffset, setCurrentYearOffset] = useState<number>(5);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [scenarioView, setScenarioView] = useState<SimulationScenarioView>('action');
  const [customReductionOverride, setCustomReductionOverride] = useState<number | null>(null);

  const calculatorReductionPct = impact?.totals.reductionPercent ?? 68;
  const effectiveReductionPct = customReductionOverride ?? calculatorReductionPct;

  const basePlasticKgPerYear = impact?.totals.baselineKgPerYear ?? 28.5;
  const baseCo2KgPerYear = impact?.totals.baselineCo2KgPerYear ?? 96.4;

  // Clamp year offset when horizon changes
  useEffect(() => {
    setCurrentYearOffset((prev) => Math.min(prev, horizonYears));
  }, [horizonYears]);

  // Playback loop
  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setCurrentYearOffset((prev) => {
        if (prev >= horizonYears) {
          setIsPlaying(false);
          return horizonYears;
        }
        return prev + 1;
      });
    }, 650);
    return () => window.clearInterval(timer);
  }, [isPlaying, horizonYears]);

  const handlePlayToggle = () => {
    if (!isPlaying && currentYearOffset >= horizonYears) {
      setCurrentYearOffset(0);
    }
    setIsPlaying((prev) => !prev);
  };

  const handleStep = () => {
    setIsPlaying(false);
    setCurrentYearOffset((prev) => (prev >= horizonYears ? 0 : prev + 1));
  };

  const handleReset = () => {
    setIsPlaying(false);
    setCurrentYearOffset(0);
    setCustomReductionOverride(null);
  };

  // Compute cumulative numbers at currentYearOffset
  const simMetrics = useMemo(() => {
    const years = Math.max(0, currentYearOffset);
    const reductionFraction = effectiveReductionPct / 100;

    // Slight compounding waste pressure (+2.2%/yr in BAU reflecting OECD baseline growth)
    const bauSeries: Array<{ year: number; plasticKg: number; co2Kg: number }> = [];
    const actionSeries: Array<{ year: number; plasticKg: number; co2Kg: number }> = [];

    let cumBauPlastic = 0;
    let cumBauCo2 = 0;
    let cumActPlastic = 0;
    let cumActCo2 = 0;

    for (let y = 0; y <= horizonYears; y++) {
      if (y > 0) {
        const growthFactor = Math.pow(1.022, y - 1);
        const yearlyBauPlastic = basePlasticKgPerYear * communitySize * growthFactor;
        const yearlyBauCo2 = baseCo2KgPerYear * communitySize * growthFactor;

        const yearlyActPlastic = basePlasticKgPerYear * communitySize * (1 - reductionFraction);
        const yearlyActCo2 = baseCo2KgPerYear * communitySize * (1 - reductionFraction);

        cumBauPlastic += yearlyBauPlastic;
        cumBauCo2 += yearlyBauCo2;
        cumActPlastic += yearlyActPlastic;
        cumActCo2 += yearlyActCo2;
      }

      bauSeries.push({
        year: START_YEAR + y,
        plasticKg: cumBauPlastic,
        co2Kg: cumBauCo2,
      });
      actionSeries.push({
        year: START_YEAR + y,
        plasticKg: cumActPlastic,
        co2Kg: cumActCo2,
      });
    }

    const currentBau = bauSeries[years] ?? bauSeries[0];
    const currentAct = actionSeries[years] ?? actionSeries[0];
    const avoidedPlasticKg = Math.max(0, currentBau.plasticKg - currentAct.plasticKg);
    const avoidedCo2Kg = Math.max(0, currentBau.co2Kg - currentAct.co2Kg);
    const avoidedMarineBottles = Math.round((avoidedPlasticKg * 1000) / 22);

    // Ecosystem health index (0-100) for current displayed scenario
    const progress = horizonYears > 0 ? years / horizonYears : 0;
    const bauHealth = Math.max(18, Math.round(62 - progress * 42));
    const actionHealth = Math.min(
      96,
      Math.max(25, Math.round(62 + (reductionFraction - 0.35) * 52 * progress))
    );
    const activeHealth = scenarioView === 'action' ? actionHealth : bauHealth;

    let healthStatus: {
      label: string;
      toneClass: string;
      icon: 'good' | 'warn' | 'critical';
      note: string;
    };

    if (activeHealth >= 72) {
      healthStatus = {
        label: 'Ekosistem Pulih & Sehat',
        toneClass: 'text-[#14532D]',
        icon: 'good',
        note: 'Beban plastik pesisir menyusut drastis. Terumbu karang pulih dan penetrasi cahaya laut tetap jernih.',
      };
    } else if (activeHealth >= 48) {
      healthStatus = {
        label: 'Ekosistem Tertekan Sedang',
        toneClass: 'text-[#B45309]',
        icon: 'warn',
        note: 'Fragmen mikroplastik masih masuk ke perairan. Meningkatkan komitmen reduksi di atas 65% mempercepat pemulihan.',
      };
    } else {
      healthStatus = {
        label: 'Ekosistem Kritis & Tercemar',
        toneClass: 'text-[#991B1B]',
        icon: 'critical',
        note: 'Akumulasi plastik tanpa intervensi memicu pemutihan karang, kekeruhan perairan, dan kenaikan emisi karbon.',
      };
    }

    const visibleDebrisCount = Math.round(((100 - activeHealth) / 100) * DEBRIS_SEEDS.length);
    const visibleFishCount = Math.max(1, Math.round((activeHealth / 100) * FISH_SEEDS.length));

    return {
      bauSeries,
      actionSeries,
      currentBau,
      currentAct,
      avoidedPlasticKg,
      avoidedCo2Kg,
      avoidedMarineBottles,
      activeHealth,
      healthStatus,
      visibleDebrisCount,
      visibleFishCount,
    };
  }, [
    basePlasticKgPerYear,
    baseCo2KgPerYear,
    communitySize,
    currentYearOffset,
    effectiveReductionPct,
    horizonYears,
    scenarioView,
  ]);

  // SVG chart coordinates for dual-curve cumulative trajectory
  const chartWidth = 640;
  const chartHeight = 200;
  const padL = 48;
  const padR = 20;
  const padT = 18;
  const padB = 30;
  const plotW = chartWidth - padL - padR;
  const plotH = chartHeight - padT - padB;

  const maxPlasticPlot = Math.max(
    10,
    simMetrics.bauSeries[simMetrics.bauSeries.length - 1]?.plasticKg ?? 10
  );

  const toX = (idx: number) => padL + (idx / Math.max(1, horizonYears)) * plotW;
  const toY = (val: number) => padT + plotH - (val / maxPlasticPlot) * plotH;

  const bauPath = simMetrics.bauSeries
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${toX(i).toFixed(1)} ${toY(pt.plasticKg).toFixed(1)}`)
    .join(' ');
  const actionPath = simMetrics.actionSeries
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${toX(i).toFixed(1)} ${toY(pt.plasticKg).toFixed(1)}`)
    .join(' ');

  // Polygon between BAU and Action curves (shaded saved area)
  const savedAreaPath = [
    ...simMetrics.bauSeries.map(
      (pt, i) => `${i === 0 ? 'M' : 'L'} ${toX(i).toFixed(1)} ${toY(pt.plasticKg).toFixed(1)}`
    ),
    ...simMetrics.actionSeries
      .slice()
      .reverse()
      .map(
        (pt, revIdx) =>
          `L ${toX(horizonYears - revIdx).toFixed(1)} ${toY(pt.plasticKg).toFixed(1)}`
      ),
    'Z',
  ].join(' ');

  const markerX = toX(currentYearOffset);
  const markerBauY = toY(simMetrics.currentBau.plasticKg);
  const markerActY = toY(simMetrics.currentAct.plasticKg);

  // Dynamic visual colors for diorama water clarity & coral health
  const healthRatio = simMetrics.activeHealth / 100;
  const skyTop = healthRatio > 0.6 ? '#E0F2FE' : healthRatio > 0.4 ? '#E2E8F0' : '#CBD5E1';
  const waterTop = healthRatio > 0.6 ? '#0284C7' : healthRatio > 0.4 ? '#0E7490' : '#475569';
  const waterBottom = healthRatio > 0.6 ? '#0C4A6E' : healthRatio > 0.4 ? '#164E63' : '#1E293B';
  const coralPrimary = healthRatio > 0.6 ? '#EA580C' : healthRatio > 0.4 ? '#B45309' : '#94A3B8';
  const coralSecondary = healthRatio > 0.6 ? '#15803D' : healthRatio > 0.4 ? '#4D7C0F' : '#64748B';
  const coralTertiary = healthRatio > 0.6 ? '#D97706' : healthRatio > 0.4 ? '#92400E' : '#CBD5E1';

  return (
    <section id="simulasi" className="py-16 lg:py-24 bg-[#F8FAFC] border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-6">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-slate-200">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-[#14532D] mb-2">
              03. Simulasi Dampak Lingkungan Personal · Laboratorium Interaktif
            </p>
            <h2 className="font-serif text-3xl lg:text-4xl font-medium text-[#0F172A] tracking-tight [text-wrap:balance]">
              Simulasikan Masa Depan Ekosistem dari Kebiasaan Anda Hari Ini
            </h2>
            <p className="mt-3 text-base text-slate-600 leading-relaxed">
              Amati bagaimana pengurangan plastik pribadi dan efek domino komunitas mengubah kondisi
              pesisir, terumbu karang, dan akumulasi emisi karbon selama 5 hingga 25 tahun ke depan.
            </p>
          </div>

          {/* Scenario A/B Toggle */}
          <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg self-start lg:self-auto">
            <button
              type="button"
              onClick={() => setScenarioView('action')}
              className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                scenarioView === 'action'
                  ? 'bg-white text-[#14532D] shadow-sm'
                  : 'text-slate-600 hover:text-[#0F172A]'
              }`}
            >
              Skenario Aksi Anda (-{effectiveReductionPct}%)
            </button>
            <button
              type="button"
              onClick={() => setScenarioView('bau')}
              className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                scenarioView === 'bau'
                  ? 'bg-white text-[#991B1B] shadow-sm'
                  : 'text-slate-600 hover:text-[#0F172A]'
              }`}
            >
              Tanpa Perubahan (BAU)
            </button>
          </div>
        </div>

        {/* Two-Zone Sandbox Layout (65% Stage / 35% Control Deck) */}
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT STAGE: Interactive Ecosystem Diorama + Trajectory Curve */}
          <div className="lg:col-span-8 space-y-6">
            {/* Live Interactive Coastal-Ocean Diorama */}
            <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-600">
                  <span className="font-semibold text-[#0F172A]">
                    Proyeksi Tahun {START_YEAR + currentYearOffset}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {scenarioView === 'action'
                      ? 'Skenario Aksi Berkelanjutan'
                      : 'Skenario Tanpa Perubahan'}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">Skala {communitySize} Orang</span>
                </div>
                <div
                  className={`inline-flex items-center gap-1.5 text-xs font-semibold ${simMetrics.healthStatus.toneClass}`}
                >
                  {simMetrics.healthStatus.icon === 'good' ? (
                    <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                  ) : simMetrics.healthStatus.icon === 'warn' ? (
                    <AlertTriangle className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <ShieldAlert className="w-4 h-4" aria-hidden="true" />
                  )}
                  <span>
                    {simMetrics.healthStatus.label} ({simMetrics.activeHealth}/100)
                  </span>
                </div>
              </div>

              <div className="relative w-full aspect-[16/9] bg-slate-100">
                <svg
                  viewBox="0 0 800 450"
                  role="img"
                  aria-label={`Visualisasi ekosistem pesisir dan laut tahun ${START_YEAR + currentYearOffset} dengan indeks kesehatan ${simMetrics.activeHealth} dari 100`}
                  className="w-full h-full block"
                >
                  <defs>
                    <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={skyTop} />
                      <stop offset="100%" stopColor="#F8FAFC" />
                    </linearGradient>
                    <linearGradient id="oceanGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={waterTop} />
                      <stop offset="100%" stopColor={waterBottom} />
                    </linearGradient>
                    <linearGradient id="sunRay" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.28 * healthRatio} />
                      <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
                    </linearGradient>
                  </defs>

                  {/* Sky */}
                  <rect x="0" y="0" width="800" height="190" fill="url(#skyGrad)" />

                  {/* CO2 atmospheric haze layer when health is low */}
                  <rect
                    x="0"
                    y="0"
                    width="800"
                    height="190"
                    fill="#64748B"
                    opacity={Math.max(0, (1 - healthRatio) * 0.42)}
                  />

                  {/* Sun */}
                  <circle
                    cx="680"
                    cy="62"
                    r="28"
                    fill="#FEF08A"
                    opacity={0.45 + healthRatio * 0.55}
                  />

                  {/* Distant Archipelago Hills */}
                  <path
                    d="M0 190 Q120 132 260 176 Q370 140 500 184 Q650 154 800 188 L800 195 L0 195 Z"
                    fill={healthRatio > 0.5 ? '#1E3A2F' : '#475569'}
                    opacity="0.35"
                  />

                  {/* Coastal Mangrove Silhouette on Left */}
                  <path
                    d="M0 190 L0 142 Q40 120 82 140 Q126 116 172 146 Q210 138 242 168 L268 190 Z"
                    fill={healthRatio > 0.5 ? '#14532D' : '#475569'}
                  />

                  {/* Ocean Water Column */}
                  <rect x="0" y="188" width="800" height="262" fill="url(#oceanGrad)" />

                  {/* Sunlight shafts penetrating clean water */}
                  <polygon points="580,188 640,188 530,430 430,430" fill="url(#sunRay)" />
                  <polygon points="660,188 730,188 660,430 570,430" fill="url(#sunRay)" />

                  {/* Water surface wave line */}
                  <path
                    d="M0 188 Q50 180 100 188 T200 188 T300 188 T400 188 T500 188 T600 188 T700 188 T800 188"
                    fill="none"
                    stroke="#E0F2FE"
                    strokeWidth="2.5"
                    opacity="0.65"
                  />

                  {/* Seabed */}
                  <path
                    d="M0 404 Q180 384 360 402 Q580 422 800 392 L800 450 L0 450 Z"
                    fill={healthRatio > 0.5 ? '#0F2942' : '#1E293B'}
                  />

                  {/* Coral Reef Clusters (Color responds to Ecosystem Health) */}
                  <g>
                    {/* Left reef */}
                    <path
                      d="M110 402 C106 370 124 358 130 375 C138 352 156 364 152 396 Z"
                      fill={coralPrimary}
                    />
                    <path
                      d="M150 400 C156 376 176 370 182 394 C194 378 208 386 202 404 Z"
                      fill={coralSecondary}
                    />
                    {/* Center reef */}
                    <path
                      d="M348 405 C340 364 368 344 378 370 C390 338 418 356 410 406 Z"
                      fill={coralTertiary}
                    />
                    <path
                      d="M405 406 C414 372 444 366 452 404 Z"
                      fill={coralPrimary}
                    />
                    {/* Right reef */}
                    <path
                      d="M610 406 C604 372 628 352 638 376 C650 356 672 370 666 404 Z"
                      fill={coralSecondary}
                    />
                    <path
                      d="M664 402 C674 376 700 370 706 400 Z"
                      fill={coralPrimary}
                    />
                  </g>

                  {/* Swimming Marine Fish (Count scales with Ecosystem Health) */}
                  {FISH_SEEDS.slice(0, simMetrics.visibleFishCount).map((fish, i) => {
                    const drift = ((currentYearOffset * 17 + i * 29) % 44) - 22;
                    const cx = (fish.x / 100) * 800 + drift * fish.dir;
                    const cy = (fish.y / 100) * 450;
                    return (
                      <g
                        key={fish.id}
                        transform={`translate(${cx.toFixed(1)}, ${cy.toFixed(1)}) scale(${fish.dir * fish.scale}, ${fish.scale})`}
                        opacity="0.92"
                      >
                        <ellipse cx="0" cy="0" rx="14" ry="7" fill="#FDE68A" />
                        <polygon points="-12,0 -22,-7 -22,7" fill="#F59E0B" />
                        <circle cx="7" cy="-1.5" r="1.5" fill="#0F172A" />
                      </g>
                    );
                  })}

                  {/* Floating Plastic & Microplastic Debris (Count scales inversely with Ecosystem Health) */}
                  {DEBRIS_SEEDS.slice(0, simMetrics.visibleDebrisCount).map((debris, idx) => {
                    const bobY = Math.sin(currentYearOffset + idx) * 6;
                    const cx = (debris.x / 100) * 800;
                    const cy = (debris.y / 100) * 450 + bobY;
                    return (
                      <g
                        key={debris.id}
                        transform={`translate(${cx.toFixed(1)}, ${cy.toFixed(1)}) rotate(${debris.rot})`}
                      >
                        {debris.kind === 'bottle' ? (
                          <g opacity="0.88">
                            <rect
                              x="-10"
                              y="-5"
                              width="18"
                              height="10"
                              rx="2.5"
                              fill="#E2E8F0"
                              stroke="#94A3B8"
                              strokeWidth="1"
                            />
                            <rect x="8" y="-3" width="4" height="6" rx="1" fill="#DC2626" />
                          </g>
                        ) : debris.kind === 'bag' ? (
                          <path
                            d="M-9,-7 C-4,-11 6,-9 9,-3 C12,3 5,10 -4,8 C-11,6 -12,-2 -9,-7 Z"
                            fill="#F1F5F9"
                            opacity="0.72"
                            stroke="#CBD5E1"
                            strokeWidth="1"
                          />
                        ) : (
                          <circle cx="0" cy="0" r="3" fill="#FCA5A5" opacity="0.85" />
                        )}
                      </g>
                    );
                  })}

                  {/* Clean On-Stage Labels */}
                  <g fontSize="11" fontFamily="IBM Plex Mono, monospace" fill="#0F172A">
                    <rect x="18" y="16" width="236" height="28" rx="4" fill="#FFFFFF" opacity="0.88" />
                    <text x="28" y="34">
                      ATMOSFER · CO₂e {scenarioView === 'action' ? 'TERKENDALI' : 'MENINGKAT'}
                    </text>
                  </g>
                  <g fontSize="11" fontFamily="IBM Plex Mono, monospace" fill="#F8FAFC">
                    <rect x="18" y="206" width="268" height="28" rx="4" fill="#0F172A" opacity="0.65" />
                    <text x="28" y="224">
                      PERAIRAN · {simMetrics.visibleDebrisCount} FRAGMEN · {simMetrics.visibleFishCount}{' '}
                      BIOTA AKTIF
                    </text>
                  </g>
                </svg>
              </div>
            </div>

            {/* Dual-Curve Cumulative Trajectory Chart */}
            <div className="bg-white border border-slate-200 rounded-lg p-6">
              <div className="flex flex-wrap items-baseline justify-between gap-3 mb-4">
                <div>
                  <h3 className="text-sm font-semibold text-[#0F172A]">
                    Kurva Akumulasi Sampah Plastik ({START_YEAR}–{START_YEAR + horizonYears})
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Area hijau menunjukkan massa sampah plastik yang berhasil dicegah untuk skala{' '}
                    {communitySize} orang.
                  </p>
                </div>
                <div className="flex items-center gap-4 text-xs text-slate-600">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-3 h-0.5 bg-[#991B1B]" />
                    Tanpa Perubahan
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-3 h-0.5 bg-[#14532D]" />
                    Aksi Anda
                  </span>
                </div>
              </div>

              <div className="w-full overflow-x-auto">
                <svg
                  viewBox={`0 0 ${chartWidth} ${chartHeight}`}
                  className="w-full h-auto min-w-[440px]"
                  role="img"
                  aria-label="Grafik perbandingan akumulasi sampah plastik antara skenario tanpa perubahan dan skenario aksi berkelanjutan"
                >
                  {/* Horizontal Grid Lines */}
                  {[0, 0.5, 1].map((frac) => {
                    const y = padT + plotH * (1 - frac);
                    const val = maxPlasticPlot * frac;
                    return (
                      <g key={frac}>
                        <line
                          x1={padL}
                          y1={y}
                          x2={chartWidth - padR}
                          y2={y}
                          stroke="#E2E8F0"
                          strokeWidth="1"
                        />
                        <text
                          x={padL - 8}
                          y={y + 4}
                          textAnchor="end"
                          fontSize="10"
                          fontFamily="IBM Plex Mono, monospace"
                          fill="#64748B"
                        >
                          {val >= 1000 ? `${(val / 1000).toFixed(1)}t` : `${Math.round(val)}kg`}
                        </text>
                      </g>
                    );
                  })}

                  {/* Shaded Avoided Impact Area */}
                  <path d={savedAreaPath} fill="#14532D" opacity="0.12" />

                  {/* Curves */}
                  <path
                    d={bauPath}
                    fill="none"
                    stroke="#991B1B"
                    strokeWidth="2.5"
                    strokeDasharray="5 4"
                  />
                  <path d={actionPath} fill="none" stroke="#14532D" strokeWidth="2.5" />

                  {/* Current Year Scrubber Line */}
                  <line
                    x1={markerX}
                    y1={padT}
                    x2={markerX}
                    y2={padT + plotH}
                    stroke="#0F172A"
                    strokeWidth="1"
                    strokeDasharray="3 3"
                  />
                  <circle cx={markerX} cy={markerBauY} r="4.5" fill="#991B1B" stroke="#FFFFFF" strokeWidth="1.5" />
                  <circle cx={markerX} cy={markerActY} r="4.5" fill="#14532D" stroke="#FFFFFF" strokeWidth="1.5" />

                  {/* X-Axis Year Labels */}
                  {[0, Math.round(horizonYears / 2), horizonYears].map((yr) => (
                    <text
                      key={yr}
                      x={toX(yr)}
                      y={chartHeight - 8}
                      textAnchor="middle"
                      fontSize="10"
                      fontFamily="IBM Plex Mono, monospace"
                      fill="#64748B"
                    >
                      {START_YEAR + yr}
                    </text>
                  ))}
                </svg>
              </div>
            </div>
          </div>

          {/* RIGHT CONTROL & CONCEPT DECK */}
          <div className="lg:col-span-4 bg-white border border-slate-200 rounded-lg p-6 space-y-6">
            <div>
              <p className="text-xs font-medium text-slate-500">Kontrol Simulasi</p>
              <div className="mt-3 flex items-center gap-2">
                <button
                  type="button"
                  onClick={handlePlayToggle}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-[#14532D] hover:bg-[#166534] rounded-md transition-colors cursor-pointer whitespace-nowrap"
                >
                  {isPlaying ? (
                    <>
                      <Pause className="w-4 h-4" aria-hidden="true" />
                      <span>Jeda</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4" aria-hidden="true" />
                      <span>Putar Simulasi</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleStep}
                  aria-label="Maju 1 tahun"
                  title="Maju 1 tahun"
                  className="p-2.5 text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors cursor-pointer"
                >
                  <SkipForward className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  aria-label="Reset simulasi"
                  title="Reset simulasi"
                  className="p-2.5 text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Year Timeline Slider */}
            <div className="pt-4 border-t border-slate-200">
              <div className="flex items-baseline justify-between">
                <label htmlFor="sim-year-slider" className="text-xs font-semibold text-slate-700">
                  Garis Waktu Simulasi
                </label>
                <span className="font-mono tabular-nums text-sm font-semibold text-[#0F172A]">
                  Tahun ke-{currentYearOffset} ({START_YEAR + currentYearOffset})
                </span>
              </div>
              <input
                id="sim-year-slider"
                type="range"
                min={0}
                max={horizonYears}
                step={1}
                value={currentYearOffset}
                onChange={(e) => {
                  setIsPlaying(false);
                  setCurrentYearOffset(Number(e.target.value));
                }}
                className="eco-slider w-full mt-2.5"
              />
            </div>

            {/* Horizon Buttons */}
            <div className="pt-4 border-t border-slate-200">
              <p className="text-xs font-semibold text-slate-700 mb-2">Rentang Waktu Proyeksi</p>
              <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-lg">
                {HORIZON_OPTIONS.map((yr) => (
                  <button
                    key={yr}
                    type="button"
                    onClick={() => setHorizonYears(yr)}
                    className={`py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                      horizonYears === yr
                        ? 'bg-white text-[#0F172A] shadow-sm'
                        : 'text-slate-600 hover:text-[#0F172A]'
                    }`}
                  >
                    {yr} Tahun
                  </button>
                ))}
              </div>
            </div>

            {/* Community Ripple Selector */}
            <div className="pt-4 border-t border-slate-200">
              <p className="text-xs font-semibold text-slate-700 mb-2">
                Efek Domino Komunitas (Jumlah Orang)
              </p>
              <div className="grid grid-cols-2 gap-1.5">
                {COMMUNITY_OPTIONS.map((opt) => (
                  <button
                    key={opt.count}
                    type="button"
                    onClick={() => setCommunitySize(opt.count)}
                    className={`px-2.5 py-2 text-xs font-medium rounded-md border transition-colors cursor-pointer text-left ${
                      communitySize === opt.count
                        ? 'bg-[#14532D] text-white border-[#14532D]'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Target Reduction Experiment Slider */}
            <div className="pt-4 border-t border-slate-200">
              <div className="flex items-baseline justify-between gap-2">
                <label
                  htmlFor="sim-reduction-slider"
                  className="text-xs font-semibold text-slate-700"
                >
                  Target Reduksi Plastik
                </label>
                <span className="font-mono tabular-nums text-sm font-semibold text-[#14532D]">
                  {effectiveReductionPct}%
                </span>
              </div>
              <input
                id="sim-reduction-slider"
                type="range"
                min={0}
                max={95}
                step={5}
                value={effectiveReductionPct}
                onChange={(e) => setCustomReductionOverride(Number(e.target.value))}
                className="eco-slider w-full mt-2.5"
              />
              <div className="mt-1 flex items-center justify-between text-[11px] text-slate-500">
                <span>
                  {customReductionOverride === null
                    ? 'Tersinkronisasi dengan kalkulator Anda'
                    : `Eksperimen bebas (Kalkulator: ${calculatorReductionPct}%)`}
                </span>
                {customReductionOverride !== null ? (
                  <button
                    type="button"
                    onClick={() => setCustomReductionOverride(null)}
                    className="text-[#14532D] underline cursor-pointer"
                  >
                    Sinkronkan
                  </button>
                ) : null}
              </div>
            </div>

            {/* Cumulative Readout */}
            <div className="pt-5 border-t border-slate-200 space-y-3">
              <p className="text-xs font-semibold text-slate-700">
                Dampak Kumulatif hingga {START_YEAR + currentYearOffset}
              </p>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-slate-500">Plastik Dicegah</p>
                  <p className="mt-0.5 font-mono tabular-nums text-xl font-semibold text-[#14532D]">
                    {formatNumberId(simMetrics.avoidedPlasticKg)} kg
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Emisi Dicegah</p>
                  <p className="mt-0.5 font-mono tabular-nums text-xl font-semibold text-[#0F172A]">
                    {formatNumberId(simMetrics.avoidedCo2Kg)} kg
                  </p>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 text-xs text-slate-600 leading-relaxed">
                <p className="font-mono tabular-nums text-[#0F172A] font-medium mb-1">
                  Setara {formatNumberId(simMetrics.avoidedMarineBottles, 0)} botol plastik tidak
                  diproduksi.
                </p>
                <p className="inline-flex items-start gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#14532D] mt-0.5 shrink-0" aria-hidden="true" />
                  <span>{simMetrics.healthStatus.note}</span>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
