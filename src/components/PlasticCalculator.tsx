import { useState } from 'react';
import { Check, Copy, RotateCcw } from 'lucide-react';
import {
  CALCULATOR_ITEMS,
  HABIT_COMMITMENTS_LIST,
  LIFESTYLE_PRESETS,
  formatNumberId,
  formatRupiahId,
} from '../data/campaignData';
import type {
  GridRegionId,
  HabitCommitments,
  HabitKey,
  ImpactCalculationResponse,
  PlasticItemKey,
  WeeklyPlasticInput,
} from '../types/campaign';

interface PlasticCalculatorProps {
  weekly: WeeklyPlasticInput;
  habits: HabitCommitments;
  regionId: GridRegionId;
  impact: ImpactCalculationResponse | null;
  calculating: boolean;
  availableGrids: Array<{ id: GridRegionId; label: string; intensityGCo2PerKwh: number }>;
  onChangeWeekly: (key: PlasticItemKey, value: number) => void;
  onToggleHabit: (key: HabitKey) => void;
  onApplyPreset: (weekly: WeeklyPlasticInput, habits: HabitCommitments) => void;
  onChangeRegion: (regionId: GridRegionId) => void;
  onReset: () => void;
}

export function PlasticCalculator({
  weekly,
  habits,
  regionId,
  impact,
  calculating,
  availableGrids,
  onChangeWeekly,
  onToggleHabit,
  onApplyPreset,
  onChangeRegion,
  onReset,
}: PlasticCalculatorProps) {
  const [activePresetId, setActivePresetId] = useState<string>('office');
  const [copied, setCopied] = useState(false);

  const handleSelectPreset = (presetId: string) => {
    const preset = LIFESTYLE_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setActivePresetId(preset.id);
    onApplyPreset(preset.weekly, preset.habits);
  };

  const handleSliderChange = (key: PlasticItemKey, value: number) => {
    setActivePresetId('custom');
    onChangeWeekly(key, value);
  };

  const handleCopySummary = async () => {
    if (!impact) return;
    const summaryText = [
      'Komitmen Pengurangan Sampah Plastik — JejakNol',
      `Jejak saat ini: ${formatNumberId(impact.totals.baselineKgPerYear)} kg plastik/tahun (${formatNumberId(impact.totals.baselineCo2KgPerYear)} kg CO2e)`,
      `Potensi pengurangan: ${formatNumberId(impact.totals.savedKgPerYear)} kg plastik/tahun (${impact.totals.reductionPercent}%)`,
      `Penghematan emisi karbon: ${formatNumberId(impact.totals.savedCo2KgPerYear)} kg CO2e/tahun (setara ${formatNumberId(impact.totals.equivalentCarKm, 0)} km perjalanan mobil atau ${formatNumberId(impact.totals.equivalentTreesYear)} pohon/tahun)`,
      `Estimasi penghematan biaya: ${formatRupiahId(impact.totals.estimatedRupiahSavedPerYear)}/tahun`,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(summaryText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(false);
    }
  };

  const maxCategoryKg = impact
    ? Math.max(1, ...impact.categories.map((c) => c.baselineKgPerYear))
    : 1;

  const activeHabitsCount = Object.values(habits).filter(Boolean).length;

  return (
    <section id="kalkulator" className="py-16 lg:py-24 bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-6">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-slate-200">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-[#14532D] mb-2">
              02. Kalkulator Pribadi · Kalibrasi Emisi API
            </p>
            <h2 className="font-serif text-3xl lg:text-4xl font-medium text-[#0F172A] tracking-tight [text-wrap:balance]">
              Hitung Potensi Pengurangan Sampah Plastik &amp; Emisi Karbon Anda
            </h2>
            <p className="mt-3 text-base text-slate-600 leading-relaxed">
              Geser kebiasaan mingguan Anda, lalu centang perubahan gaya hidup yang siap dijalankan
              untuk melihat dampaknya secara real-time.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setActivePresetId('office');
                onReset();
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Reset Kalkulator</span>
            </button>
          </div>
        </div>

        {/* Preset Selector & Energy Grid Selector Toolbar */}
        <div className="mt-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-slate-100">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-slate-500 mr-1">Profil Cepat:</span>
            <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg">
              {LIFESTYLE_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleSelectPreset(preset.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    activePresetId === preset.id
                      ? 'bg-white text-[#0F172A] shadow-sm'
                      : 'text-slate-600 hover:text-[#0F172A]'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label htmlFor="grid-region-select" className="text-xs font-medium text-slate-500">
              Acuan Jaringan Karbon:
            </label>
            <select
              id="grid-region-select"
              value={regionId}
              onChange={(e) => onChangeRegion(e.target.value as GridRegionId)}
              className="text-xs font-medium text-[#0F172A] bg-slate-100 border border-slate-200 rounded-md px-3 py-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D] cursor-pointer"
            >
              {availableGrids.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.label} ({g.intensityGCo2PerKwh} gCO₂/kWh)
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Main Two-Column Calculator Workspace */}
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left Column: Sliders + Habit Commitments */}
          <div className="lg:col-span-6 space-y-10">
            <div>
              <div className="flex items-baseline justify-between mb-5">
                <h3 className="text-base font-semibold text-[#0F172A]">
                  1. Konsumsi Plastik Sekali Pakai per Minggu
                </h3>
                <span className="text-xs text-slate-500">Geser sesuai rutinitas Anda</span>
              </div>

              <div className="space-y-5">
                {CALCULATOR_ITEMS.map((item) => {
                  const val = weekly[item.key];
                  return (
                    <div key={item.key} className="pb-4 border-b border-slate-100 last:border-b-0">
                      <div className="flex items-baseline justify-between gap-4">
                        <label
                          htmlFor={`slider-${item.key}`}
                          className="text-sm font-medium text-[#0F172A]"
                        >
                          {item.label}
                          <span className="ml-2 text-xs font-mono text-slate-400">
                            {item.resin}
                          </span>
                        </label>
                        <span className="font-mono tabular-nums text-sm font-semibold text-[#14532D] whitespace-nowrap shrink-0">
                          {val} {item.unit}
                        </span>
                      </div>
                      <input
                        id={`slider-${item.key}`}
                        type="range"
                        min={0}
                        max={item.maxWeekly}
                        step={1}
                        value={val}
                        onChange={(e) => handleSliderChange(item.key, Number(e.target.value))}
                        className="eco-slider w-full mt-2.5"
                      />
                      <div className="mt-1 flex items-center justify-between text-xs text-slate-500">
                        <span>{item.helper}</span>
                        <span className="font-mono tabular-nums shrink-0 ml-2">
                          ~{formatNumberId((val * 52 * item.gramsPerItem) / 1000)} kg/thn
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Habit Commitment Checkboxes */}
            <div className="pt-6 border-t border-slate-200">
              <div className="flex items-baseline justify-between mb-4">
                <h3 className="text-base font-semibold text-[#0F172A]">
                  2. Komitmen Perubahan Gaya Hidup
                </h3>
                <span className="font-mono tabular-nums text-xs text-slate-500">
                  {activeHabitsCount}/6 aktif
                </span>
              </div>

              <div className="divide-y divide-slate-200 border-y border-slate-200">
                {HABIT_COMMITMENTS_LIST.map((habit) => {
                  const checked = habits[habit.key];
                  return (
                    <label
                      key={habit.key}
                      className="flex items-start gap-3.5 py-3.5 cursor-pointer hover:bg-slate-50/80 transition-colors px-2 -mx-2 rounded-md"
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => onToggleHabit(habit.key)}
                        className="mt-1 h-4 w-4 rounded border-slate-300 text-[#14532D] accent-[#14532D] focus:ring-[#14532D] cursor-pointer shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <span className="text-sm font-semibold text-[#0F172A]">
                            {habit.title}
                          </span>
                          <span className="font-mono tabular-nums text-xs font-medium text-[#14532D]">
                            {habit.reductionLabel}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs text-slate-600">{habit.description}</p>
                      </div>
                    </label>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Column: Real-Time Calculated Output & Breakdown Chart */}
          <div className="lg:col-span-6 lg:sticky lg:top-24">
            <div className="bg-[#F8FAFC] border border-slate-200 rounded-lg p-6 lg:p-8">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-5 border-b border-slate-200">
                <div>
                  <p className="text-xs font-medium text-slate-500">
                    Hasil Kalkulasi Tahunan Pribadi
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {calculating
                      ? 'Menyelaraskan faktor emisi dengan server...'
                      : impact?.region
                        ? `${impact.region.label} · ${impact.region.gridIntensityGCo2PerKwh} gCO₂/kWh`
                        : 'Menghitung...'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleCopySummary}
                  disabled={!impact}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#0F172A] bg-white border border-slate-200 hover:bg-slate-100 rounded-md transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#14532D]" aria-hidden="true" />
                      <span>Tersalin</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Salin Ringkasan</span>
                    </>
                  )}
                </button>
              </div>

              {impact ? (
                <>
                  {/* Dominant Headline Metric */}
                  <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-6 pb-6 border-b border-slate-200">
                    <div>
                      <p className="text-xs font-medium text-slate-500">
                        Potensi Sampah Plastik Dikurangi
                      </p>
                      <p className="mt-1.5 font-mono tabular-nums text-3xl lg:text-4xl font-semibold text-[#14532D]">
                        {formatNumberId(impact.totals.savedKgPerYear)}{' '}
                        <span className="text-base font-normal text-slate-600">kg/thn</span>
                      </p>
                      <p className="mt-1 text-xs text-slate-600 font-mono tabular-nums">
                        {impact.totals.reductionPercent}% lebih rendah ·{' '}
                        {formatNumberId(impact.totals.savedItemsPerYear, 0)} item diselamatkan
                      </p>
                    </div>

                    <div>
                      <p className="text-xs font-medium text-slate-500">
                        Emisi Karbon Berhasil Dicegah
                      </p>
                      <p className="mt-1.5 font-mono tabular-nums text-3xl lg:text-4xl font-semibold text-[#0F172A]">
                        {formatNumberId(impact.totals.savedCo2KgPerYear)}{' '}
                        <span className="text-base font-normal text-slate-600">kg CO₂e</span>
                      </p>
                      <p className="mt-1 text-xs text-slate-600 font-mono tabular-nums">
                        Dari {formatNumberId(impact.totals.baselineCo2KgPerYear)} →{' '}
                        {formatNumberId(impact.totals.afterCo2KgPerYear)} kg CO₂e/thn
                      </p>
                    </div>
                  </div>

                  {/* Real-world Equivalents Strip */}
                  <div className="py-5 border-b border-slate-200 grid grid-cols-2 sm:grid-cols-4 gap-4">
                    <div>
                      <p className="text-xs text-slate-500">Setara Jarak Mobil</p>
                      <p className="mt-1 font-mono tabular-nums text-base font-semibold text-[#0F172A]">
                        {formatNumberId(impact.totals.equivalentCarKm, 0)} km
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">Serapan Pohon/Thn</p>
                      <p className="mt-1 font-mono tabular-nums text-base font-semibold text-[#0F172A]">
                        {formatNumberId(impact.totals.equivalentTreesYear)} pohon
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">Mikroplastik Dicegah</p>
                      <p className="mt-1 font-mono tabular-nums text-base font-semibold text-[#0F172A]">
                        {formatNumberId(impact.totals.microplasticsAvoidedGrams, 0)} g
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">Hemat Biaya/Thn</p>
                      <p className="mt-1 font-mono tabular-nums text-base font-semibold text-[#14532D]">
                        {formatRupiahId(impact.totals.estimatedRupiahSavedPerYear)}
                      </p>
                    </div>
                  </div>

                  {/* Category Before vs After Comparison Chart */}
                  <div className="mt-6">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                      <h4 className="text-sm font-semibold text-[#0F172A]">
                        Perbandingan Massa Plastik per Kategori (kg / tahun)
                      </h4>
                      <div className="flex items-center gap-4 text-xs text-slate-500">
                        <span className="inline-flex items-center gap-1.5">
                          <span className="w-2.5 h-2.5 rounded-xs bg-slate-300" />
                          Saat ini
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <span className="w-2.5 h-2.5 rounded-xs bg-[#14532D]" />
                          Setelah komitmen
                        </span>
                      </div>
                    </div>

                    <div className="space-y-3.5">
                      {impact.categories.map((cat) => {
                        const basePct = (cat.baselineKgPerYear / maxCategoryKg) * 100;
                        const afterPct = (cat.afterKgPerYear / maxCategoryKg) * 100;
                        return (
                          <div key={cat.key}>
                            <div className="flex items-baseline justify-between gap-2 text-xs">
                              <span className="font-medium text-slate-700 truncate">
                                {cat.label}
                              </span>
                              <span className="font-mono tabular-nums text-slate-600 shrink-0">
                                {formatNumberId(cat.baselineKgPerYear)} →{' '}
                                <strong className="text-[#14532D]">
                                  {formatNumberId(cat.afterKgPerYear)} kg
                                </strong>
                              </span>
                            </div>
                            <div className="mt-1.5 space-y-1">
                              <div className="h-2 w-full bg-slate-200/60 rounded-full overflow-hidden">
                                <div
                                  className="h-full bg-slate-400 rounded-full transition-all duration-200"
                                  style={{ width: `${Math.max(basePct, cat.baselineKgPerYear > 0 ? 3 : 0)}%` }}
                                />
                              </div>
                              <div className="h-2 w-full bg-slate-200/60 rounded-full overflow-hidden">
                                <div
                                  className="h-full bg-[#14532D] rounded-full transition-all duration-200"
                                  style={{ width: `${Math.max(afterPct, cat.afterKgPerYear > 0 ? 3 : 0)}%` }}
                                />
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <p className="mt-6 pt-4 border-t border-slate-200 text-xs text-slate-500 leading-relaxed">
                    {impact.methodology}
                  </p>
                </>
              ) : (
                <div className="py-12 text-center text-sm text-slate-500">
                  Memuat hasil kalkulasi dampak lingkungan...
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
