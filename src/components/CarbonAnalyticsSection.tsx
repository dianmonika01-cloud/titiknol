import { useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { formatNumberId } from '../data/campaignData';
import type { CarbonAnalyticsResponse } from '../types/campaign';

interface CarbonAnalyticsSectionProps {
  analytics: CarbonAnalyticsResponse | null;
  loading: boolean;
  error: string | null;
  onRefresh: () => void;
}

export function CarbonAnalyticsSection({
  analytics,
  loading,
  error,
  onRefresh,
}: CarbonAnalyticsSectionProps) {
  const [selectedResinCode, setSelectedResinCode] = useState<string>('PET');
  const [sampleMassKg, setSampleMassKg] = useState<number>(100);

  const selectedResin =
    analytics?.resinFactors.find((r) => r.code === selectedResinCode) ??
    analytics?.resinFactors[0] ??
    null;

  const maxCountryCo2 = analytics
    ? Math.max(...analytics.countryBenchmarks.map((c) => c.co2PerCapitaTons), 1)
    : 15;

  const formattedUpdatedAt = analytics
    ? new Intl.DateTimeFormat('id-ID', {
        dateStyle: 'medium',
        timeStyle: 'short',
      }).format(new Date(analytics.fetchedAt))
    : '-';

  return (
    <section id="analitik-karbon" className="py-16 lg:py-24 bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-6">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-slate-200">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-[#14532D] mb-2">
              04. Integrasi API Data Emisi Karbon · Analitik Keberlanjutan
            </p>
            <h2 className="font-serif text-3xl lg:text-4xl font-medium text-[#0F172A] tracking-tight [text-wrap:balance]">
              Data Emisi Karbon Real-Time &amp; Kaitannya dengan Produksi Plastik
            </h2>
            <p className="mt-3 text-base text-slate-600 leading-relaxed">
              Produksi plastik modern bergantung pada bahan baku fosil sekaligus listrik industri.
              Modul ini menarik data intensitas karbon jaringan dan emisi per kapita langsung dari
              API publik untuk memperkuat kalkulasi keberlanjutan aplikasi.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-3 self-start lg:self-auto">
            <span className="text-xs text-slate-500 font-mono tabular-nums">
              Pembaruan: {formattedUpdatedAt}
            </span>
            <button
              type="button"
              onClick={onRefresh}
              disabled={loading}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-[#0F172A] bg-slate-100 hover:bg-slate-200 rounded-md transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              <span>{loading ? 'Memuat Data API...' : 'Perbarui Data API'}</span>
            </button>
          </div>
        </div>

        {error ? (
          <div className="mt-6 p-4 rounded-md border border-[#991B1B]/30 bg-red-50 text-sm text-[#991B1B]">
            {error}
          </div>
        ) : null}

        {!analytics ? (
          <div className="mt-10 py-16 text-center text-sm text-slate-500 border border-slate-200 rounded-lg">
            Menghubungkan ke API data emisi karbon...
          </div>
        ) : (
          <div className="mt-10 space-y-10">
            {/* Top Grid: Live Carbon Intensity Telemetry + World Bank Per Capita Benchmark */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
              {/* Live Grid Telemetry (NESO API) */}
              <div className="lg:col-span-6 bg-[#F8FAFC] border border-slate-200 rounded-lg p-6 lg:p-8 flex flex-col justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
                    <span className="font-semibold text-[#0F172A]">
                      {analytics.liveGridTelemetry.provider}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>
                      Status:{' '}
                      {analytics.liveSources.ukCarbonIntensityLive
                        ? 'Tersambung Langsung'
                        : 'Mode Referensi'}
                    </span>
                  </div>

                  <div className="mt-5 flex flex-wrap items-baseline gap-4 pb-5 border-b border-slate-200">
                    <div>
                      <p className="text-xs text-slate-500">Intensitas Karbon Jaringan Live</p>
                      <p className="mt-1 font-mono tabular-nums text-4xl font-semibold text-[#0F172A]">
                        {analytics.liveGridTelemetry.actualGCo2PerKwh ??
                          analytics.liveGridTelemetry.forecastGCo2PerKwh}{' '}
                        <span className="text-base font-normal text-slate-600">gCO₂/kWh</span>
                      </p>
                    </div>
                    <div className="sm:ml-auto text-left sm:text-right">
                      <p className="text-xs text-slate-500">Indeks Intensitas</p>
                      <p className="mt-1 text-sm font-semibold text-[#14532D]">
                        {analytics.liveGridTelemetry.indexLabelId}
                      </p>
                      <p className="text-xs font-mono tabular-nums text-slate-500">
                        Prakiraan: {analytics.liveGridTelemetry.forecastGCo2PerKwh} gCO₂/kWh
                      </p>
                    </div>
                  </div>

                  {/* Live Fuel Mix Breakdown */}
                  <div className="mt-6">
                    <div className="flex items-baseline justify-between mb-3">
                      <h3 className="text-sm font-semibold text-[#0F172A]">
                        Bauran Energi Pembangkit Real-Time
                      </h3>
                      <span className="text-xs text-slate-500">Persentase suplai listrik</span>
                    </div>

                    {/* Stacked Fuel Bar */}
                    <div className="flex w-full h-4 rounded-full overflow-hidden bg-slate-200">
                      {analytics.liveGridTelemetry.fuelMix.map((entry) => {
                        const color =
                          entry.category === 'clean'
                            ? 'bg-[#14532D]'
                            : entry.category === 'fossil'
                              ? 'bg-[#991B1B]'
                              : 'bg-[#0369A1]';
                        return (
                          <div
                            key={entry.fuel}
                            style={{ width: `${entry.perc}%` }}
                            title={`${entry.labelId}: ${entry.perc}%`}
                            className={`${color} border-r border-white/40 last:border-r-0`}
                          />
                        );
                      })}
                    </div>

                    <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-2.5 text-xs">
                      {analytics.liveGridTelemetry.fuelMix.slice(0, 6).map((entry) => {
                        const swatch =
                          entry.category === 'clean'
                            ? 'bg-[#14532D]'
                            : entry.category === 'fossil'
                              ? 'bg-[#991B1B]'
                              : 'bg-[#0369A1]';
                        return (
                          <div key={entry.fuel} className="flex items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1.5 text-slate-700 truncate">
                              <span className={`w-2 h-2 rounded-xs shrink-0 ${swatch}`} />
                              <span className="truncate">{entry.labelId}</span>
                            </span>
                            <span className="font-mono tabular-nums font-semibold text-[#0F172A] shrink-0">
                              {entry.perc}%
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <p className="mt-6 pt-4 border-t border-slate-200 text-xs text-slate-500 leading-relaxed">
                  Sumber: National Energy System Operator (api.carbonintensity.org.uk). Digunakan
                  sebagai pembanding langsung terhadap jaringan listrik berbasis batu bara Indonesia
                  (682 gCO₂/kWh).
                </p>
              </div>

              {/* World Bank CO2 Per Capita Benchmarks */}
              <div className="lg:col-span-6 bg-[#F8FAFC] border border-slate-200 rounded-lg p-6 lg:p-8 flex flex-col justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
                    <span className="font-semibold text-[#0F172A]">
                      World Bank Open Data Climate API
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>
                      Status: {analytics.liveSources.worldBankLive ? 'Tersambung Langsung' : 'Referensi'}
                    </span>
                  </div>

                  <h3 className="mt-3 text-lg font-semibold text-[#0F172A]">
                    Emisi CO₂ per Kapita Lintas Negara (Ton / Orang / Tahun)
                  </h3>
                  <p className="mt-1 text-xs text-slate-600">
                    Menunjukkan posisi emisi karbon per kapita Indonesia dibanding rata-rata dunia
                    dan negara industri lain.
                  </p>

                  <div className="mt-6 space-y-3.5">
                    {analytics.countryBenchmarks.map((country) => {
                      const pct = Math.max(6, (country.co2PerCapitaTons / maxCountryCo2) * 100);
                      const isIndonesia = country.code === 'IDN';
                      const isWorld = country.code === 'WLD';
                      return (
                        <div key={country.code}>
                          <div className="flex items-baseline justify-between gap-2 text-xs">
                            <span
                              className={
                                isIndonesia
                                  ? 'font-semibold text-[#14532D]'
                                  : isWorld
                                    ? 'font-semibold text-[#0F172A]'
                                    : 'text-slate-700'
                              }
                            >
                              {country.name}
                              <span className="ml-1.5 font-mono text-[11px] text-slate-400">
                                ({country.year})
                              </span>
                            </span>
                            <span className="font-mono tabular-nums font-semibold text-[#0F172A]">
                              {formatNumberId(country.co2PerCapitaTons, 2)} t CO₂
                            </span>
                          </div>
                          <div className="mt-1.5 h-2.5 w-full bg-slate-200/80 rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full ${
                                isIndonesia
                                  ? 'bg-[#14532D]'
                                  : isWorld
                                    ? 'bg-[#0369A1]'
                                    : 'bg-slate-500'
                              }`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <p className="mt-6 pt-4 border-t border-slate-200 text-xs text-slate-500 leading-relaxed">
                  Sumber: World Bank Climate Indicator (EN.GHG.CO2.PC.CE.AR5). Mengurangi konsumsi
                  plastik membantu menjaga jejak karbon per kapita tetap rendah seiring pertumbuhan
                  ekonomi.
                </p>
              </div>
            </div>

            {/* Interactive Regional Grid Carbon Sensitivity on Plastic Manufacturing */}
            {selectedResin ? (
              <div className="bg-white border border-slate-200 rounded-lg p-6 lg:p-8">
                <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-slate-200">
                  <div>
                    <h3 className="text-lg font-semibold text-[#0F172A]">
                      Sensitivitas Emisi Produksi Plastik terhadap Jaringan Listrik Regional
                    </h3>
                    <p className="mt-1 text-sm text-slate-600">
                      Bandingkan emisi produksi plastik murni vs. daur ulang untuk massa tertentu
                      pada 4 intensitas jaringan karbon (termasuk data live API).
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-4">
                    <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
                      {analytics.resinFactors.map((resin) => (
                        <button
                          key={resin.code}
                          type="button"
                          onClick={() => setSelectedResinCode(resin.code)}
                          className={`px-3 py-1.5 text-xs font-mono font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                            selectedResinCode === resin.code
                              ? 'bg-white text-[#0F172A] shadow-sm'
                              : 'text-slate-600 hover:text-[#0F172A]'
                          }`}
                        >
                          {resin.code}
                        </button>
                      ))}
                    </div>

                    <div className="flex items-center gap-2">
                      <label htmlFor="sample-mass-select" className="text-xs text-slate-500">
                        Massa:
                      </label>
                      <select
                        id="sample-mass-select"
                        value={sampleMassKg}
                        onChange={(e) => setSampleMassKg(Number(e.target.value))}
                        className="text-xs font-mono font-medium text-[#0F172A] bg-slate-100 border border-slate-200 rounded-md px-2.5 py-1.5 cursor-pointer"
                      >
                        <option value={25}>25 kg</option>
                        <option value={50}>50 kg</option>
                        <option value={100}>100 kg</option>
                        <option value={500}>500 kg</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  {analytics.regionalGrids.map((grid) => {
                    const gridFactorKgPerKwh = grid.intensityGCo2PerKwh / 1000;
                    // Feedstock + EoL baseline + grid electricity portion
                    const virginTotalCo2 =
                      sampleMassKg *
                      (selectedResin.virginKgCo2PerKg * 0.72 +
                        selectedResin.energyKwhPerKg * 0.35 * gridFactorKgPerKwh);
                    const recycledTotalCo2 =
                      sampleMassKg *
                      (selectedResin.recycledKgCo2PerKg * 0.55 +
                        selectedResin.energyKwhPerKg * 0.22 * gridFactorKgPerKwh);

                    return (
                      <div
                        key={grid.id}
                        className="border border-slate-200 rounded-md p-5 flex flex-col justify-between bg-[#F8FAFC]/60"
                      >
                        <div>
                          <p className="text-sm font-semibold text-[#0F172A]">{grid.label}</p>
                          <p className="mt-1 font-mono tabular-nums text-xs text-slate-500">
                            {grid.intensityGCo2PerKwh} gCO₂/kWh · {grid.renewableSharePercent}%
                            energi bersih
                          </p>

                          <div className="mt-5 space-y-3">
                            <div>
                              <div className="flex justify-between text-xs">
                                <span className="text-slate-600">{selectedResin.code} Murni</span>
                                <span className="font-mono tabular-nums font-semibold text-[#991B1B]">
                                  {formatNumberId(virginTotalCo2)} kg CO₂e
                                </span>
                              </div>
                              <div className="mt-1 h-2 bg-slate-200 rounded-full overflow-hidden">
                                <div className="h-full bg-[#991B1B] rounded-full w-full" />
                              </div>
                            </div>

                            <div>
                              <div className="flex justify-between text-xs">
                                <span className="text-slate-600">
                                  {selectedResin.code} Daur Ulang
                                </span>
                                <span className="font-mono tabular-nums font-semibold text-[#0369A1]">
                                  {formatNumberId(recycledTotalCo2)} kg CO₂e
                                </span>
                              </div>
                              <div className="mt-1 h-2 bg-slate-200 rounded-full overflow-hidden">
                                <div
                                  className="h-full bg-[#0369A1] rounded-full"
                                  style={{
                                    width: `${Math.min(100, Math.round((recycledTotalCo2 / virginTotalCo2) * 100))}%`,
                                  }}
                                />
                              </div>
                            </div>

                            <div>
                              <div className="flex justify-between text-xs">
                                <span className="font-medium text-[#14532D]">
                                  Pengurangan Langsung
                                </span>
                                <span className="font-mono tabular-nums font-semibold text-[#14532D]">
                                  0 kg CO₂e
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>

                        <p className="mt-4 pt-3 border-t border-slate-200/80 text-xs text-slate-500 leading-relaxed">
                          {grid.note}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : null}
          </div>
        )}
      </div>
    </section>
  );
}
