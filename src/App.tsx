import { useCallback, useEffect, useState } from 'react';
import { CarbonAnalyticsSection } from './components/CarbonAnalyticsSection';
import { FloatingChatbotWidget } from './components/FloatingChatbotWidget';
import { Footer } from './components/Footer';
import { Header, type ActiveAppView } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { ImpactSimulationSandbox } from './components/ImpactSimulationSandbox';
import { InteractiveInfographics } from './components/InteractiveInfographics';
import { N8nChatWorkspace } from './components/N8nChatWorkspace';
import { PlasticCalculator } from './components/PlasticCalculator';
import { LIFESTYLE_PRESETS } from './data/campaignData';
import { useN8nChat } from './hooks/useN8nChat';
import {
  calculateImpactLocally,
  fetchClientCarbonAnalyticsFallback,
} from './utils/clientFallback';
import type {
  CarbonAnalyticsResponse,
  GridRegionId,
  HabitCommitments,
  HabitKey,
  ImpactCalculationResponse,
  PlasticItemKey,
  ResinEmissionFactor,
  WeeklyPlasticInput,
} from './types/campaign';

const DEFAULT_PRESET = LIFESTYLE_PRESETS[0];

const FALLBACK_RESINS: ResinEmissionFactor[] = [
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

const FALLBACK_GRIDS: Array<{ id: GridRegionId; label: string; intensityGCo2PerKwh: number }> = [
  { id: 'IDN', label: 'Indonesia (Jaringan PLN)', intensityGCo2PerKwh: 682 },
  { id: 'GLOBAL_AVG', label: 'Rata-rata Global (IEA)', intensityGCo2PerKwh: 475 },
  { id: 'EU', label: 'Uni Eropa (Rata-rata)', intensityGCo2PerKwh: 242 },
  { id: 'LIVE_UK', label: 'Inggris (Live API Saat Ini)', intensityGCo2PerKwh: 160 },
];

export default function App() {
  const [activeView, setActiveView] = useState<ActiveAppView>('campaign');
  const [weekly, setWeekly] = useState<WeeklyPlasticInput>(DEFAULT_PRESET.weekly);
  const [habits, setHabits] = useState<HabitCommitments>(DEFAULT_PRESET.habits);
  const [regionId, setRegionId] = useState<GridRegionId>('IDN');

  const [analytics, setAnalytics] = useState<CarbonAnalyticsResponse | null>(null);
  const [analyticsLoading, setAnalyticsLoading] = useState<boolean>(true);
  const [analyticsError, setAnalyticsError] = useState<string | null>(null);

  const [impact, setImpact] = useState<ImpactCalculationResponse | null>(null);
  const [calculating, setCalculating] = useState<boolean>(false);

  const chat = useN8nChat();

  const fetchCarbonAnalytics = useCallback(async (forceRefresh = false) => {
    setAnalyticsLoading(true);
    setAnalyticsError(null);
    try {
      const url = forceRefresh ? '/api/carbon-analytics?refresh=1' : '/api/carbon-analytics';
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const data = (await response.json()) as CarbonAnalyticsResponse;
      setAnalytics(data);
    } catch {
      try {
        const fallbackData = await fetchClientCarbonAnalyticsFallback();
        setAnalytics(fallbackData);
      } catch {
        setAnalyticsError(
          'Tidak dapat memuat pembaruan langsung dari API emisi karbon. Silakan tekan "Perbarui Data API" beberapa saat lagi.'
        );
      }
    } finally {
      setAnalyticsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCarbonAnalytics(false);
  }, [fetchCarbonAnalytics]);

  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setCalculating(true);
      try {
        const res = await fetch('/api/calculate-impact', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ weekly, habits, regionId }),
          signal: controller.signal,
        });
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
        const data = (await res.json()) as ImpactCalculationResponse;
        setImpact(data);
      } catch (err) {
        if ((err as Error).name !== 'AbortError') {
          setImpact(calculateImpactLocally(weekly, habits, regionId, analytics));
        }
      } finally {
        if (!controller.signal.aborted) {
          setCalculating(false);
        }
      }
    }, 120);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [weekly, habits, regionId, analytics]);

  const handleSelectView = (view: ActiveAppView, sectionId?: string) => {
    setActiveView(view);
    if (view === 'chat') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (sectionId) {
      window.setTimeout(() => {
        const el = document.getElementById(sectionId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
        }
      }, 60);
    }
  };

  const handleWeeklyChange = (key: PlasticItemKey, value: number) => {
    setWeekly((prev) => ({ ...prev, [key]: value }));
  };

  const handleToggleHabit = (key: HabitKey) => {
    setHabits((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleApplyPreset = (
    nextWeekly: WeeklyPlasticInput,
    nextHabits: HabitCommitments
  ) => {
    setWeekly(nextWeekly);
    setHabits(nextHabits);
  };

  const handleResetCalculator = () => {
    setWeekly(DEFAULT_PRESET.weekly);
    setHabits(DEFAULT_PRESET.habits);
    setRegionId('IDN');
  };

  const availableGrids = analytics
    ? analytics.regionalGrids.map((g) => ({
        id: g.id,
        label: g.label,
        intensityGCo2PerKwh: g.intensityGCo2PerKwh,
      }))
    : FALLBACK_GRIDS;

  const liveGridIntensity = analytics
    ? analytics.liveGridTelemetry.actualGCo2PerKwh ??
      analytics.liveGridTelemetry.forecastGCo2PerKwh
    : null;

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
      <Header
        activeView={activeView}
        onSelectView={handleSelectView}
        impact={impact}
        liveGridIntensity={liveGridIntensity}
      />

      {activeView === 'chat' ? (
        <main className="flex-1">
          <N8nChatWorkspace chat={chat} />
        </main>
      ) : (
        <>
          <main className="flex-1">
            <HeroSection
              liveGridIntensity={liveGridIntensity}
              liveGridSource={analytics?.liveGridTelemetry.provider}
            />
            <InteractiveInfographics resinFactors={analytics?.resinFactors ?? FALLBACK_RESINS} />
            <PlasticCalculator
              weekly={weekly}
              habits={habits}
              regionId={regionId}
              impact={impact}
              calculating={calculating}
              availableGrids={availableGrids}
              onChangeWeekly={handleWeeklyChange}
              onToggleHabit={handleToggleHabit}
              onApplyPreset={handleApplyPreset}
              onChangeRegion={setRegionId}
              onReset={handleResetCalculator}
            />
            <ImpactSimulationSandbox impact={impact} />
            <CarbonAnalyticsSection
              analytics={analytics}
              loading={analyticsLoading}
              error={analyticsError}
              onRefresh={() => fetchCarbonAnalytics(true)}
            />
          </main>
          <Footer />
          <FloatingChatbotWidget
            chat={chat}
            onExpandFullPage={() => handleSelectView('chat', 'chat-n8n')}
          />
        </>
      )}
    </div>
  );
}
