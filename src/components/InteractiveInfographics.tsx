import { useState } from 'react';
import { AlertTriangle, CheckCircle2, Info } from 'lucide-react';
import {
  CAMPAIGN_IMAGES,
  DECOMPOSITION_ITEMS,
  ECOSYSTEM_LAYERS,
  LIFECYCLE_STAGES,
  PLASTIC_FATE_SEGMENTS,
} from '../data/campaignData';
import type { ResinEmissionFactor } from '../types/campaign';
import { EditorialImage } from './EditorialImage';

type InfographicTab = 'waktu-urai' | 'siklus-karbon' | 'nasib-plastik' | 'ekosistem';

interface InteractiveInfographicsProps {
  resinFactors: ResinEmissionFactor[];
}

export function InteractiveInfographics({ resinFactors }: InteractiveInfographicsProps) {
  const [activeTab, setActiveTab] = useState<InfographicTab>('waktu-urai');
  const [selectedDecompId, setSelectedDecompId] = useState<string>(DECOMPOSITION_ITEMS[3].id);
  const [selectedStageId, setSelectedStageId] = useState<string>(LIFECYCLE_STAGES[0].id);
  const [selectedEcosystemId, setSelectedEcosystemId] = useState<string>(ECOSYSTEM_LAYERS[0].id);

  const selectedDecomp =
    DECOMPOSITION_ITEMS.find((item) => item.id === selectedDecompId) ?? DECOMPOSITION_ITEMS[0];
  const selectedStage =
    LIFECYCLE_STAGES.find((stage) => stage.id === selectedStageId) ?? LIFECYCLE_STAGES[0];
  const selectedEco =
    ECOSYSTEM_LAYERS.find((layer) => layer.id === selectedEcosystemId) ?? ECOSYSTEM_LAYERS[0];

  const maxYears = Math.max(...DECOMPOSITION_ITEMS.map((d) => d.yearsToDecompose));

  return (
    <section id="infografis" className="py-16 lg:py-24 bg-[#F8FAFC] border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-6">
        {/* Section Heading & Interactive Tab Switcher */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-slate-200">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-[#14532D] mb-2">
              01. Infografis Interaktif · Bukti Ilmiah
            </p>
            <h2 className="font-serif text-3xl lg:text-4xl font-medium text-[#0F172A] tracking-tight [text-wrap:balance]">
              Empat Alasan Mendasar Mengapa Plastik Harus Dikurangi dari Sumbernya
            </h2>
            <p className="mt-3 text-base text-slate-600 leading-relaxed">
              Pilih topik di bawah untuk menelusuri waktu urai, sumber emisi gas rumah kaca,
              distribusi akhir sampah, dan dampaknya pada rantai ekologi.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Kategori infografis sampah plastik"
            className="flex flex-wrap items-center gap-1 p-1 bg-slate-200/70 rounded-lg self-start lg:self-auto"
          >
            {(
              [
                { id: 'waktu-urai', label: 'Waktu Urai' },
                { id: 'siklus-karbon', label: 'Siklus Karbon' },
                { id: 'nasib-plastik', label: 'Nasib Sampah' },
                { id: 'ekosistem', label: 'Ekosistem & Kesehatan' },
              ] as const
            ).map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D] ${
                    active
                      ? 'bg-white text-[#0F172A] shadow-sm'
                      : 'text-slate-600 hover:text-[#0F172A]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* TAB 1: WAKTU URAI INTERAKTIF */}
        {activeTab === 'waktu-urai' && (
          <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-7 bg-white border border-slate-200 rounded-lg p-6 lg:p-8">
              <div className="flex flex-wrap items-baseline justify-between gap-2 pb-4 border-b border-slate-200">
                <h3 className="text-lg font-semibold text-[#0F172A]">
                  Perbandingan Waktu Urai Benda Plastik di Alam
                </h3>
                <span className="text-xs text-slate-500">Klik baris untuk detail &amp; solusi</span>
              </div>

              <div className="mt-6 space-y-4">
                {DECOMPOSITION_ITEMS.map((item) => {
                  const pct = Math.max(8, Math.round((item.yearsToDecompose / maxYears) * 100));
                  const isSelected = item.id === selectedDecomp.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSelectedDecompId(item.id)}
                      className={`w-full text-left p-3.5 rounded-md transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D] ${
                        isSelected ? 'bg-slate-100' : 'hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-baseline justify-between gap-4">
                        <div className="min-w-0">
                          <span className="text-sm font-semibold text-[#0F172A]">{item.name}</span>
                          <span className="ml-2 text-xs text-slate-500 font-mono">
                            {item.resinCode}
                          </span>
                        </div>
                        <span className="font-mono tabular-nums text-sm font-semibold text-[#0F172A] whitespace-nowrap shrink-0">
                          {item.displayYears}
                        </span>
                      </div>

                      <div className="mt-2.5 h-2.5 w-full bg-slate-200/80 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${
                            item.riskLevel === 'Kritis'
                              ? 'bg-[#991B1B]'
                              : item.riskLevel === 'Tinggi'
                                ? 'bg-[#B45309]'
                                : 'bg-[#0369A1]'
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <div className="mt-1.5 flex items-center justify-between text-xs text-slate-500">
                        <span>{item.useDurationMinutes}</span>
                        <span>Risiko: {item.riskLevel}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-5 space-y-6">
              <div className="bg-white border border-slate-200 rounded-lg p-6 lg:p-8">
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <span className="font-mono">{selectedDecomp.resinCode}</span>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1 font-medium text-[#991B1B]">
                    <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                    Tingkat Risiko: {selectedDecomp.riskLevel}
                  </span>
                </div>

                <h3 className="mt-3 font-serif text-2xl font-medium text-[#0F172A]">
                  {selectedDecomp.name}
                </h3>

                <div className="mt-4 py-4 border-y border-slate-200 grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-slate-500">Estimasi Waktu Urai</p>
                    <p className="mt-1 font-mono tabular-nums text-xl font-semibold text-[#0F172A]">
                      {selectedDecomp.displayYears}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Durasi Pemakaian</p>
                    <p className="mt-1 text-sm font-medium text-slate-800">
                      {selectedDecomp.useDurationMinutes}
                    </p>
                  </div>
                </div>

                <div className="mt-5 space-y-4">
                  <div>
                    <p className="text-xs font-semibold text-slate-700">Dampak Ekologis Utama</p>
                    <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                      {selectedDecomp.ecologicalRisk}
                    </p>
                  </div>
                  <div className="pt-4 border-t border-slate-200/80">
                    <p className="text-xs font-semibold text-[#14532D] inline-flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                      Alternatif Berkelanjutan
                    </p>
                    <p className="mt-1 text-sm font-medium text-[#0F172A]">
                      {selectedDecomp.sustainableSwap}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">{selectedDecomp.annualSavingHint}</p>
                  </div>
                </div>
              </div>

              <EditorialImage
                src={CAMPAIGN_IMAGES.reusableEssentials}
                alt="Perlengkapan guna ulang: tumbler baja tahan karat, tas kain katun, kotak makanan kaca, dan alat makan bambu"
                caption="Fig. 2 — Empat pengganti utama harian yang mampu memangkas lebih dari 80% plastik sekali pakai individu."
                imgClassName="aspect-[4/3]"
              />
            </div>
          </div>
        )}

        {/* TAB 2: SIKLUS EMISI KARBON PLASTIK */}
        {activeTab === 'siklus-karbon' && (
          <div className="mt-10 space-y-10">
            <div className="bg-white border border-slate-200 rounded-lg p-6 lg:p-8">
              <div className="flex flex-col md:flex-row md:items-baseline justify-between gap-2 pb-5 border-b border-slate-200">
                <div>
                  <h3 className="text-lg font-semibold text-[#0F172A]">
                    Di Mana Emisi Karbon Plastik Sebenarnya Terjadi?
                  </h3>
                  <p className="text-sm text-slate-600 mt-1">
                    Total siklus hidup plastik global mencapai ~1,8 miliar ton CO₂e/tahun (OECD).
                    Klik tiap fase untuk membedah sumber emisinya.
                  </p>
                </div>
                <span className="font-mono tabular-nums text-xs text-slate-500">
                  Total = 100% Siklus Hidup
                </span>
              </div>

              {/* Interactive Stacked Proportional Bar */}
              <div className="mt-6">
                <div className="flex w-full h-12 rounded-md overflow-hidden border border-slate-200">
                  {LIFECYCLE_STAGES.map((stage, idx) => {
                    const bg =
                      idx === 0 ? 'bg-[#0F172A]' : idx === 1 ? 'bg-[#0369A1]' : 'bg-[#B45309]';
                    const isSelected = stage.id === selectedStage.id;
                    return (
                      <button
                        key={stage.id}
                        type="button"
                        onClick={() => setSelectedStageId(stage.id)}
                        style={{ width: `${stage.sharePercent}%` }}
                        className={`${bg} text-white flex items-center justify-center px-2 text-xs sm:text-sm font-mono tabular-nums font-medium transition-opacity cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white ${
                          isSelected ? 'opacity-100' : 'opacity-75 hover:opacity-95'
                        }`}
                        aria-label={`${stage.stage}: ${stage.sharePercent}%`}
                      >
                        {stage.sharePercent}%
                      </button>
                    );
                  })}
                </div>

                <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
                  {LIFECYCLE_STAGES.map((stage, idx) => {
                    const isSelected = stage.id === selectedStage.id;
                    const markerColor =
                      idx === 0 ? 'bg-[#0F172A]' : idx === 1 ? 'bg-[#0369A1]' : 'bg-[#B45309]';
                    return (
                      <button
                        key={stage.id}
                        type="button"
                        onClick={() => setSelectedStageId(stage.id)}
                        className={`text-left p-4 rounded-md border transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-slate-50 border-slate-400'
                            : 'bg-white border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-2 text-xs font-medium text-slate-600">
                            <span className={`w-2.5 h-2.5 rounded-xs ${markerColor}`} />
                            Fase {idx + 1}
                          </span>
                          <span className="font-mono tabular-nums text-sm font-semibold text-[#0F172A]">
                            {stage.sharePercent}% · {stage.co2BillionTons} Gt CO₂e
                          </span>
                        </div>
                        <p className="mt-2 text-sm font-semibold text-[#0F172A]">{stage.stage}</p>
                      </button>
                    );
                  })}
                </div>

                <div className="mt-6 pt-5 border-t border-slate-200 grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
                  <div className="md:col-span-7">
                    <p className="text-xs font-medium text-slate-500">Analisis Fase Terpilih</p>
                    <h4 className="mt-1 font-serif text-xl font-medium text-[#0F172A]">
                      {selectedStage.stage} ({selectedStage.sharePercent}%)
                    </h4>
                    <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                      {selectedStage.description}
                    </p>
                  </div>
                  <div className="md:col-span-5 bg-slate-50 border border-slate-200 rounded-md p-4">
                    <p className="text-xs font-semibold text-[#14532D] inline-flex items-center gap-1.5">
                      <Info className="w-4 h-4" aria-hidden="true" />
                      Implikasi Pengurangan
                    </p>
                    <p className="mt-1.5 text-sm text-slate-700 leading-relaxed">
                      {selectedStage.keyFact}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Virgin vs Recycled Resin Emission Comparison Table */}
            <div className="bg-white border border-slate-200 rounded-lg p-6 lg:p-8">
              <div className="pb-4 border-b border-slate-200">
                <h3 className="text-lg font-semibold text-[#0F172A]">
                  Intensitas Karbon Resin Plastik: Murni (Virgin) vs. Daur Ulang
                </h3>
                <p className="text-sm text-slate-600 mt-1">
                  Setiap kilogram plastik baru melepaskan 2,5–3,5 kg CO₂e. Pengurangan konsumsi
                  menghilangkan 100% beban ini.
                </p>
              </div>
              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-xs text-slate-500">
                      <th className="py-3 pr-4 font-medium">Jenis Resin</th>
                      <th className="py-3 px-4 font-medium">Contoh Produk</th>
                      <th className="py-3 px-4 font-medium text-right">Plastik Murni</th>
                      <th className="py-3 px-4 font-medium text-right">Daur Ulang</th>
                      <th className="py-3 pl-4 font-medium text-right">Rasio Daur Ulang</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {resinFactors.map((resin) => (
                      <tr key={resin.code} className="hover:bg-slate-50/70">
                        <td className="py-3.5 pr-4 whitespace-nowrap">
                          <span className="font-semibold text-[#0F172A]">{resin.code}</span>
                          <span className="ml-1.5 font-mono text-xs text-slate-500">
                            #{resin.resinNumber}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-slate-600">{resin.commonUses}</td>
                        <td className="py-3.5 px-4 text-right font-mono tabular-nums font-medium text-[#991B1B] whitespace-nowrap">
                          {resin.virginKgCo2PerKg.toFixed(2)} kg CO₂e/kg
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono tabular-nums font-medium text-[#14532D] whitespace-nowrap">
                          {resin.recycledKgCo2PerKg.toFixed(2)} kg CO₂e/kg
                        </td>
                        <td className="py-3.5 pl-4 text-right font-mono tabular-nums text-slate-700 whitespace-nowrap">
                          {resin.recyclingRatePercent}%
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: NASIB SAMPAH PLASTIK */}
        {activeTab === 'nasib-plastik' && (
          <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            <div className="lg:col-span-7 bg-white border border-slate-200 rounded-lg p-6 lg:p-8 flex flex-col justify-between">
              <div>
                <h3 className="text-lg font-semibold text-[#0F172A]">
                  Ke Mana Perginya Sampah Plastik Setelah Kita Buang?
                </h3>
                <p className="mt-1 text-sm text-slate-600">
                  Data OECD menunjukkan daur ulang saja tidak pernah cukup mengejar laju produksi
                  plastik sekali pakai.
                </p>

                <div className="mt-8 space-y-5">
                  {PLASTIC_FATE_SEGMENTS.map((seg) => {
                    const barColor =
                      seg.tone === 'emerald'
                        ? 'bg-[#14532D]'
                        : seg.tone === 'crimson'
                          ? 'bg-[#991B1B]'
                          : seg.tone === 'amber'
                            ? 'bg-[#B45309]'
                            : 'bg-slate-700';
                    return (
                      <div key={seg.id}>
                        <div className="flex items-baseline justify-between gap-4">
                          <span className="text-sm font-semibold text-[#0F172A]">{seg.label}</span>
                          <span className="font-mono tabular-nums text-base font-semibold text-[#0F172A]">
                            {seg.percent}%
                          </span>
                        </div>
                        <div className="mt-2 h-3 w-full bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${barColor}`}
                            style={{ width: `${seg.percent}%` }}
                          />
                        </div>
                        <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                          {seg.summary}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="mt-8 pt-5 border-t border-slate-200 text-xs text-slate-500">
                Sumber: OECD Global Plastics Outlook &amp; National Plastic Action Partnership
                Indonesia.
              </div>
            </div>

            <div className="lg:col-span-5 flex flex-col gap-6">
              <EditorialImage
                src={CAMPAIGN_IMAGES.mangroveCoast}
                alt="Hutan mangrove pesisir Indonesia yang berbatasan dengan perairan biru jernih"
                caption="Fig. 3 — Ekosistem mangrove pesisir menahan sedimen sekaligus menyerap karbon biru hingga 4× lebih besar per hektare dibanding hutan darat, namun sangat rentan terhadap jeratan sampah plastik."
                className="flex-1"
                imgClassName="aspect-[4/3] lg:h-full"
              />
              <blockquote className="py-5 border-y border-slate-300">
                <p className="font-serif italic text-xl text-[#0F172A] leading-snug">
                  “Daur ulang adalah jaring pengaman terakhir. Pengurangan dari sumber adalah satu-satunya
                  cara menutup keran krisis plastik dan emisi karbonnya.”
                </p>
                <footer className="mt-2 text-xs text-slate-500">
                  Ringkasan Kebijakan Pengurangan Sampah Plastik · UNEP
                </footer>
              </blockquote>
            </div>
          </div>
        )}

        {/* TAB 4: EKOSISTEM & KESEHATAN */}
        {activeTab === 'ekosistem' && (
          <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-5 space-y-3">
              {ECOSYSTEM_LAYERS.map((layer, index) => {
                const active = layer.id === selectedEco.id;
                return (
                  <button
                    key={layer.id}
                    type="button"
                    onClick={() => setSelectedEcosystemId(layer.id)}
                    className={`w-full text-left p-5 rounded-lg border transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D] ${
                      active
                        ? 'bg-white border-[#14532D] shadow-sm'
                        : 'bg-white/70 border-slate-200 hover:bg-white'
                    }`}
                  >
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="text-xs font-mono text-slate-500">0{index + 1}</span>
                      <span className="font-mono tabular-nums text-lg font-semibold text-[#0F172A]">
                        {layer.headlineStat}
                      </span>
                    </div>
                    <p className="mt-1 text-base font-semibold text-[#0F172A]">{layer.title}</p>
                    <p className="mt-1 text-xs text-slate-500 line-clamp-2">{layer.unit}</p>
                  </button>
                );
              })}
            </div>

            <div className="lg:col-span-7 bg-white border border-slate-200 rounded-lg overflow-hidden">
              <div className="relative aspect-[16/9] w-full bg-slate-200 overflow-hidden">
                <img
                  src={CAMPAIGN_IMAGES.marineReef}
                  alt="Terumbu karang tropis sehat dengan ikan karang di perairan Indonesia yang jernih"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/35 to-transparent flex flex-col justify-end p-6 lg:p-8">
                  <p className="font-mono tabular-nums text-3xl lg:text-4xl font-semibold text-white">
                    {selectedEco.headlineStat}
                  </p>
                  <p className="mt-1 text-sm text-slate-200 max-w-xl">{selectedEco.unit}</p>
                </div>
              </div>

              <div className="p-6 lg:p-8 space-y-4">
                <h3 className="font-serif text-2xl font-medium text-[#0F172A]">
                  {selectedEco.title}
                </h3>
                <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
                  {selectedEco.summary}
                </p>
                <div className="pt-4 border-t border-slate-200">
                  <p className="text-xs font-semibold text-slate-500">Mekanisme Ilmiah</p>
                  <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                    {selectedEco.mechanism}
                  </p>
                  <p className="mt-3 text-xs text-slate-500">Referensi: {selectedEco.source}</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
