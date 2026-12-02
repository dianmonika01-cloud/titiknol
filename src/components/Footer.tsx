export function Footer() {
  return (
    <footer className="bg-[#0F172A] text-slate-300 py-14">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-slate-800">
          <div className="md:col-span-5">
            <p className="font-serif text-xl font-semibold text-white tracking-tight">JejakNol</p>
            <p className="mt-3 text-sm text-slate-400 leading-relaxed max-w-md">
              Kampanye edukasi publik berbasis data tentang alasan kita harus mengurangi sampah
              plastik sekali pakai, dilengkapi kalkulator pengurangan pribadi, simulasi ekosistem,
              dan analitik emisi karbon real-time.
            </p>
          </div>

          <div className="md:col-span-3">
            <p className="text-xs font-semibold text-slate-200">Navigasi Kampanye</p>
            <ul className="mt-3 space-y-2 text-sm text-slate-400">
              <li>
                <a href="#infografis" className="hover:text-white transition-colors">
                  Infografis Ilmiah
                </a>
              </li>
              <li>
                <a href="#kalkulator" className="hover:text-white transition-colors">
                  Kalkulator Plastik Pribadi
                </a>
              </li>
              <li>
                <a href="#simulasi" className="hover:text-white transition-colors">
                  Simulasi Dampak Ekosistem
                </a>
              </li>
              <li>
                <a href="#analitik-karbon" className="hover:text-white transition-colors">
                  Analitik API Karbon
                </a>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <p className="text-xs font-semibold text-slate-200">Referensi Data &amp; API</p>
            <ul className="mt-3 space-y-2 text-xs text-slate-400 leading-relaxed">
              <li>NESO Carbon Intensity API (api.carbonintensity.org.uk)</li>
              <li>World Bank Open Data Climate Indicators</li>
              <li>OECD Global Plastics Outlook &amp; IPCC AR6 Lifecycle Factors</li>
              <li>UNEP Marine Litter &amp; NOAA Decomposition Benchmarks</li>
            </ul>
          </div>
        </div>

        <div className="mt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-400">
          <p>© 2026 JejakNol · Inisiatif Kesadaran Pengurangan Sampah Plastik</p>
          <p>Langkah kecil harian, dampak ekologis jangka panjang.</p>
        </div>
      </div>
    </footer>
  );
}
