import { ArrowDownRight } from 'lucide-react';
import { CAMPAIGN_IMAGES, HERO_PROOF_METRICS } from '../data/campaignData';
import { EditorialImage } from './EditorialImage';

interface HeroSectionProps {
  liveGridIntensity?: number | null;
  liveGridSource?: string;
}

export function HeroSection({ liveGridIntensity, liveGridSource }: HeroSectionProps) {
  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section id="beranda" className="pt-12 pb-16 lg:pt-16 lg:pb-20 border-b border-slate-200 bg-white">
      <div className="max-w-7xl mx-auto px-6">
        {/* Balanced 2-Column Editorial Hero Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-between py-1">
            <div>
              {/* Clean unboxed editorial metadata kicker */}
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 mb-6">
                <span className="font-medium text-[#14532D]">Kampanye Keberlanjutan</span>
                <span aria-hidden="true">·</span>
                <span>Edisi Indonesia 2026</span>
                {typeof liveGridIntensity === 'number' ? (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums text-slate-600">
                      Intensitas Karbon API: {liveGridIntensity} gCO₂/kWh
                    </span>
                  </>
                ) : null}
              </div>

              <h1 className="font-serif text-[clamp(2.25rem,4.1vw,3.6rem)] font-medium leading-[1.08] tracking-tight text-[#0F172A] [text-wrap:balance]">
                Alasan Kita Harus Mengurangi Sampah Plastik Mulai Hari Ini
              </h1>

              <p className="mt-6 text-base lg:text-lg text-slate-600 leading-relaxed max-w-xl">
                Plastik sekali pakai hanya digunakan dalam hitungan menit, namun meninggalkan beban
                emisi karbon sejak ekstraksi fosil hingga ratusan tahun pencemaran ekosistem laut.
                Pahami datanya secara jernih, hitung potensi pengurangan pribadi Anda, dan
                simulasikan dampak nyatanya secara langsung.
              </p>
            </div>

            <div className="mt-8 pt-6 border-t border-slate-200/80 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => scrollToSection('kalkulator')}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#14532D] hover:bg-[#166534] rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#14532D] cursor-pointer"
              >
                <span>Buka Kalkulator Pribadi</span>
                <ArrowDownRight className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('simulasi')}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-[#0F172A] bg-slate-100 hover:bg-slate-200/80 rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-slate-400 cursor-pointer"
              >
                Jalankan Simulasi Dampak
              </button>
              {liveGridSource ? (
                <p className="w-full text-xs text-slate-500 mt-1">
                  Analitik emisi terhubung ke {liveGridSource} &amp; faktor siklus hidup IPCC/OECD.
                </p>
              ) : null}
            </div>
          </div>

          <div className="lg:col-span-6 flex">
            <EditorialImage
              src={CAMPAIGN_IMAGES.heroCoast}
              alt="Pesisir tropis Indonesia yang jernih dengan botol kaca guna ulang di atas kayu apung alami"
              caption="Fig. 1 — Transisi sederhana dari plastik sekali pakai ke wadah guna ulang menjaga pesisir tetap bersih sekaligus memutus emisi sejak tahap produksi."
              className="w-full h-full"
              imgClassName="aspect-[4/3] lg:aspect-auto lg:h-full"
            />
          </div>
        </div>

        {/* Full-Width 4-Column Quantitative Proof Strip Below Hero Split */}
        <div className="mt-14 pt-10 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {HERO_PROOF_METRICS.map((item) => (
            <div key={item.label} className="flex flex-col justify-between">
              <div>
                <p className="font-mono tabular-nums text-2xl lg:text-3xl font-semibold text-[#0F172A] tracking-tight">
                  {item.value}
                </p>
                <p className="mt-1.5 text-sm font-semibold text-slate-800">{item.label}</p>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">{item.context}</p>
              </div>
              <p className="mt-4 text-xs text-slate-500">{item.source}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
