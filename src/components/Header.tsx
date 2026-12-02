import { useEffect, useState } from 'react';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { formatNumberId } from '../data/campaignData';
import type { ImpactCalculationResponse } from '../types/campaign';

export type ActiveAppView = 'chat' | 'campaign';

interface HeaderProps {
  activeView: ActiveAppView;
  onSelectView: (view: ActiveAppView, sectionId?: string) => void;
  impact?: ImpactCalculationResponse | null;
  liveGridIntensity?: number | null;
}

const SIDEBAR_LINKS: Array<{
  view: ActiveAppView;
  id: string;
  index: string;
  label: string;
  subtitle: string;
}> = [
  {
    view: 'chat',
    id: 'chat-n8n',
    index: '01',
    label: 'Chat Bot n8n',
    subtitle: 'Chatbot interaktif terhubung webhook n8n',
  },
  {
    view: 'campaign',
    id: 'beranda',
    index: '02',
    label: 'Beranda Kampanye',
    subtitle: 'Alasan mengurangi sampah plastik & data kunci',
  },
  {
    view: 'campaign',
    id: 'infografis',
    index: '03',
    label: 'Infografis Interaktif',
    subtitle: 'Waktu urai, siklus karbon & ekosistem',
  },
  {
    view: 'campaign',
    id: 'kalkulator',
    index: '04',
    label: 'Kalkulator Pribadi',
    subtitle: 'Hitung potensi pengurangan plastik',
  },
  {
    view: 'campaign',
    id: 'simulasi',
    index: '05',
    label: 'Simulasi Dampak',
    subtitle: 'Proyeksi pesisir & laut 5–25 tahun',
  },
  {
    view: 'campaign',
    id: 'analitik-karbon',
    index: '06',
    label: 'Data Karbon API',
    subtitle: 'Intensitas listrik & benchmark global',
  },
];

export function Header({
  activeView,
  onSelectView,
  impact,
  liveGridIntensity,
}: HeaderProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeItemKey, setActiveItemKey] = useState<string>(
    activeView === 'chat' ? 'chat-n8n' : 'beranda'
  );

  useEffect(() => {
    if (activeView === 'chat') {
      setActiveItemKey('chat-n8n');
    }
  }, [activeView]);

  useEffect(() => {
    if (!sidebarOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setSidebarOpen(false);
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [sidebarOpen]);

  const handleNavigate = (view: ActiveAppView, sectionId?: string) => {
    setActiveItemKey(sectionId ?? (view === 'chat' ? 'chat-n8n' : 'beranda'));
    setSidebarOpen(false);
    onSelectView(view, sectionId);
  };

  return (
    <>
      <header className="sticky top-0 z-40 bg-[#F8FAFC]/95 backdrop-blur-sm border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single text element wordmark */}
          <a
            href="#beranda"
            onClick={(e) => {
              e.preventDefault();
              handleNavigate('campaign', 'beranda');
            }}
            className="font-serif text-xl font-semibold tracking-tight text-[#0F172A] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D] rounded-sm"
          >
            JejakNol
          </a>

          {/* Zone 2: 5 concise single-line text links */}
          <nav
            aria-label="Navigasi utama"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600"
          >
            <button
              type="button"
              onClick={() => handleNavigate('chat', 'chat-n8n')}
              className={`hover:text-[#0F172A] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeView === 'chat'
                  ? 'text-[#14532D] underline underline-offset-4 decoration-[#14532D]'
                  : 'hover:underline underline-offset-4 decoration-slate-300'
              }`}
            >
              Chat n8n
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('campaign', 'infografis')}
              className="hover:text-[#0F172A] hover:underline underline-offset-4 decoration-slate-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Infografis
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('campaign', 'kalkulator')}
              className="hover:text-[#0F172A] hover:underline underline-offset-4 decoration-slate-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Kalkulator
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('campaign', 'simulasi')}
              className="hover:text-[#0F172A] hover:underline underline-offset-4 decoration-slate-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Simulasi
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('campaign', 'analitik-karbon')}
              className="hover:text-[#0F172A] hover:underline underline-offset-4 decoration-slate-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Data Karbon
            </button>
          </nav>

          {/* Zone 3: Top-right Sidebar Menu trigger */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-expanded={sidebarOpen}
              aria-controls="right-sidebar-menu"
              aria-label="Buka menu sidebar"
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#14532D] hover:bg-[#166534] rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#14532D] cursor-pointer"
            >
              <Menu className="w-4 h-4" aria-hidden="true" />
              <span>Menu</span>
            </button>
          </div>
        </div>
      </header>

      {/* Backdrop Overlay */}
      <div
        aria-hidden={!sidebarOpen}
        onClick={() => setSidebarOpen(false)}
        className={`fixed inset-0 z-50 bg-slate-950/40 backdrop-blur-[1px] transition-opacity duration-200 ${
          sidebarOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      />

      {/* Right Slide-Over Sidebar Menu */}
      <aside
        id="right-sidebar-menu"
        role="dialog"
        aria-modal="true"
        aria-label="Menu navigasi sidebar"
        aria-hidden={!sidebarOpen}
        className={`fixed top-0 right-0 bottom-0 z-50 w-full max-w-sm bg-white border-l border-slate-200 shadow-2xl flex flex-col justify-between transition-transform duration-200 ease-out ${
          sidebarOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Sidebar Top Header */}
        <div className="flex flex-col flex-1 overflow-y-auto">
          <div className="h-16 px-6 flex items-center justify-between border-b border-slate-200 shrink-0">
            <span className="font-serif text-lg font-semibold text-[#0F172A]">Menu Navigasi</span>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              aria-label="Tutup menu sidebar"
              className="inline-flex items-center justify-center w-9 h-9 rounded-md text-slate-600 hover:text-[#0F172A] hover:bg-slate-100 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D]"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>

          {/* Editorial Numbered Navigation Links */}
          <nav aria-label="Daftar halaman dan bagian" className="px-6 py-6">
            <p className="text-xs font-medium text-slate-500 mb-3">Jelajahi Fitur</p>
            <ul className="divide-y divide-slate-100 border-y border-slate-200">
              {SIDEBAR_LINKS.map((item) => {
                const isActive = activeItemKey === item.id;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => handleNavigate(item.view, item.id)}
                      className={`w-full text-left py-3.5 px-2 -mx-2 rounded-md flex items-start justify-between gap-3 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D] ${
                        isActive ? 'bg-slate-50' : 'hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-start gap-3 min-w-0">
                        <span className="font-mono text-xs text-slate-400 mt-0.5 shrink-0">
                          {item.index}
                        </span>
                        <div className="min-w-0">
                          <p
                            className={`text-sm font-semibold ${
                              isActive ? 'text-[#14532D]' : 'text-[#0F172A]'
                            }`}
                          >
                            {item.label}
                          </p>
                          <p className="text-xs text-slate-500 mt-0.5">{item.subtitle}</p>
                        </div>
                      </div>
                      <ArrowUpRight
                        className="w-4 h-4 text-slate-400 mt-0.5 shrink-0"
                        aria-hidden="true"
                      />
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* Live Personal Impact Snapshot inside Sidebar */}
          <div className="px-6 pb-6">
            <div className="bg-[#F8FAFC] border border-slate-200 rounded-lg p-5 space-y-4">
              <div className="flex items-baseline justify-between gap-2">
                <p className="text-xs font-semibold text-slate-700">Ringkasan Jejak Anda</p>
                {typeof liveGridIntensity === 'number' ? (
                  <span className="font-mono tabular-nums text-[11px] text-slate-500">
                    API: {liveGridIntensity} gCO₂/kWh
                  </span>
                ) : null}
              </div>

              {impact ? (
                <div className="grid grid-cols-2 gap-4 pt-3 border-t border-slate-200">
                  <div>
                    <p className="text-[11px] text-slate-500">Plastik Dikurangi</p>
                    <p className="mt-0.5 font-mono tabular-nums text-lg font-semibold text-[#14532D]">
                      {formatNumberId(impact.totals.savedKgPerYear)} kg
                    </p>
                    <p className="text-[11px] font-mono tabular-nums text-slate-500">
                      -{impact.totals.reductionPercent}% / tahun
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-slate-500">Emisi Dicegah</p>
                    <p className="mt-0.5 font-mono tabular-nums text-lg font-semibold text-[#0F172A]">
                      {formatNumberId(impact.totals.savedCo2KgPerYear)} kg
                    </p>
                    <p className="text-[11px] text-slate-500">CO₂e / tahun</p>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-slate-500">
                  Buka kalkulator untuk melihat potensi pengurangan sampah plastik Anda.
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Sidebar Bottom Primary Action */}
        <div className="p-6 border-t border-slate-200 bg-[#F8FAFC] space-y-2.5 shrink-0">
          <button
            type="button"
            onClick={() => handleNavigate('chat', 'chat-n8n')}
            className="w-full py-2.5 px-4 text-sm font-medium text-white bg-[#14532D] hover:bg-[#166534] rounded-md transition-colors cursor-pointer whitespace-nowrap"
          >
            Buka Chat Bot n8n
          </button>
          <button
            type="button"
            onClick={() => handleNavigate('campaign', 'kalkulator')}
            className="w-full py-2.5 px-4 text-sm font-medium text-[#0F172A] bg-white border border-slate-200 hover:bg-slate-100 rounded-md transition-colors cursor-pointer whitespace-nowrap"
          >
            Buka Kalkulator Plastik
          </button>
        </div>
      </aside>
    </>
  );
}
