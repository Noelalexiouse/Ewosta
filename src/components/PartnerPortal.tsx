import { Check, Download, Filter, Search } from 'lucide-react';
import { useMemo, useRef, useState, type FormEvent } from 'react';
import type {
  CollectionLog,
  EvHub,
  PartnerOrg,
  PartnerTab,
  RewardCategory,
  RewardItem,
} from '../types';
import { downloadEprCsv } from '../utils/csv';
import {
  EprAnalyticsTab,
  PartnerDirectoryTab,
  SponsorRewardsTab,
} from './PartnerSubTabs';
import { PickupModal } from './PickupModal';

interface PartnerPortalProps {
  hubs: EvHub[];
  rewards: RewardItem[];
  logs: CollectionLog[];
  partners: PartnerOrg[];
  onSchedulePickup: (hubId: string, slot: string) => void;
  onMarkCollected: (hubId: string) => void;
  onPublishReward: (payload: {
    title: string;
    category: RewardCategory;
    pointsCost: number;
    stockQty: number;
    description?: string;
  }) => void;
  onToggleRewardActive: (id: string) => void;
  onAdjustRewardStock: (id: string, delta: number) => void;
  onDeleteReward: (id: string) => void;
  onRegisterPartner: (payload: {
    name: string;
    cpcbId: string;
    type: PartnerOrg['type'];
    hubsCovered: number;
    contactEmail: string;
    specializations: string[];
  }) => void;
  onOpenStorePreview: () => void;
  onNotify: (msg: string) => void;
}

const SUB_TABS: { id: PartnerTab; label: string }[] = [
  { id: 'monitor', label: 'Live Bin Monitor & Pickups' },
  { id: 'analytics', label: 'EPR Analytics' },
  { id: 'rewards', label: 'Sponsor Swag & Vouchers' },
  { id: 'directory', label: 'Partner Onboarding & Directory' },
];

export function PartnerPortal({
  hubs,
  rewards,
  logs,
  partners,
  onSchedulePickup,
  onMarkCollected,
  onPublishReward,
  onToggleRewardActive,
  onAdjustRewardStock,
  onDeleteReward,
  onRegisterPartner,
  onOpenStorePreview,
  onNotify,
}: PartnerPortalProps) {
  const [activeTab, setActiveTab] = useState<PartnerTab>('monitor');
  const [searchQuery, setSearchQuery] = useState('');
  const [urgentOnly, setUrgentOnly] = useState(false);
  const [schedulingHub, setSchedulingHub] = useState<EvHub | null>(null);

  // Quick Sponsor Reward Publisher form state
  const [rewardTitle, setRewardTitle] = useState('₹250 Refurbished Tech Voucher');
  const [rewardCategory, setRewardCategory] = useState<RewardCategory>('Partner Voucher');
  const [rewardPts, setRewardPts] = useState('500');
  const [rewardQty, setRewardQty] = useState('25');
  const rewardInputRef = useRef<HTMLInputElement | null>(null);

  // Derived network KPIs (single source of truth across all 8 hubs)
  const metrics = useMemo(() => {
    const redKg = hubs.reduce((sum, h) => sum + h.redKg, 0);
    const greenKg = hubs.reduce((sum, h) => sum + h.greenKg, 0);
    const totalKg = redKg + greenKg;
    const batteriesKg = hubs.reduce((sum, h) => sum + h.batteriesKg, 0);
    const screensKg = hubs.reduce((sum, h) => sum + h.screensKg, 0);
    const cablesKg = hubs.reduce((sum, h) => sum + h.cablesKg, 0);
    const peripheralsKg = hubs.reduce((sum, h) => sum + h.peripheralsKg, 0);

    const redPct = totalKg > 0 ? Math.round((redKg / totalKg) * 100) : 0;
    const greenPct = totalKg > 0 ? 100 - redPct : 0;

    const urgentHubs = hubs.filter(
      (h) =>
        (h.redKg / h.redCapacityKg) * 100 >= 75 ||
        (h.greenKg / h.greenCapacityKg) * 100 >= 75,
    );

    return {
      totalKg,
      redKg,
      greenKg,
      redPct,
      greenPct,
      batteriesKg,
      screensKg,
      cablesKg,
      peripheralsKg,
      urgentHubs,
    };
  }, [hubs]);

  const filteredHubs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return hubs.filter((hub) => {
      const redFill = (hub.redKg / hub.redCapacityKg) * 100;
      const greenFill = (hub.greenKg / hub.greenCapacityKg) * 100;
      const isUrgent = redFill >= 75 || greenFill >= 75;
      if (urgentOnly && !isUrgent) return false;
      if (!q) return true;
      return (
        hub.name.toLowerCase().includes(q) ||
        hub.area.toLowerCase().includes(q) ||
        hub.operator.toLowerCase().includes(q)
      );
    });
  }, [hubs, searchQuery, urgentOnly]);

  const handleExportCsv = () => {
    downloadEprCsv(hubs, logs);
    onNotify('EPR compliance CSV downloaded with live hub weights and manifests.');
  };

  const handleFocusSponsorForm = () => {
    setActiveTab('monitor');
    setTimeout(() => {
      rewardInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      rewardInputRef.current?.focus();
    }, 60);
  };

  const handleQuickPublish = (e: FormEvent) => {
    e.preventDefault();
    if (!rewardTitle.trim()) return;
    onPublishReward({
      title: rewardTitle,
      category: rewardCategory,
      pointsCost: Number(rewardPts) || 500,
      stockQty: Number(rewardQty) || 25,
    });
    onNotify(`"${rewardTitle.trim()}" published live to My Impact & Store.`);
    setRewardTitle('');
  };

  const donutCircumference = 2 * Math.PI * 30;
  const donutRedDash = (metrics.redPct / 100) * donutCircumference;

  return (
    <main className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col gap-5">
      {/* 1. PARTNER IDENTITY BANNER */}
      <section
        aria-label="Partner organization identity"
        className="bg-surface border border-border rounded-xl px-5 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
      >
        <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-3 flex-wrap">
          <h1 className="font-headline text-[18px] font-semibold leading-6 tracking-tight text-on-surface">
            EcoMetal Recyclers Pvt. Ltd.
          </h1>
          <div className="flex items-center gap-2 text-[12px] text-on-surface-secondary flex-wrap">
            <span className="inline-flex items-center gap-1 text-safe-text font-semibold">
              <Check className="w-3.5 h-3.5" aria-hidden="true" />
              CPCB / EPR Certified Partner
            </span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{hubs.length} EWOSTA Hubs Synced</span>
          </div>
        </div>

        <div className="flex items-center gap-2.5 shrink-0 flex-wrap">
          <button
            type="button"
            onClick={handleExportCsv}
            className="px-4 py-2 rounded-md bg-surface text-on-surface border border-border text-[12px] font-semibold hover:bg-surface-subtle inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Export EPR CSV</span>
          </button>
          <button
            type="button"
            onClick={handleFocusSponsorForm}
            className="px-4 py-2 rounded-md bg-primary-btn text-on-primary text-[12px] font-semibold hover:bg-primary-hover whitespace-nowrap cursor-pointer"
          >
            + Sponsor Store Reward
          </button>
        </div>
      </section>

      {/* 2. OPERATIONAL KPI ROW */}
      <section
        aria-label="Network operational KPIs"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch"
      >
        <article className="bg-surface border border-border rounded-xl p-5 flex flex-col justify-between gap-1.5">
          <span className="text-[12px] font-semibold text-on-surface-secondary">
            Total Network Weight Waiting
          </span>
          <span className="font-headline text-[26px] leading-8 font-bold tracking-tight text-on-surface tabular-nums">
            {metrics.totalKg.toFixed(1)} kg
          </span>
          <span className="text-[12px] text-on-surface-secondary">
            Across {hubs.length} active EV hubs
          </span>
        </article>

        <article className="bg-surface border border-border rounded-xl p-5 flex flex-col justify-between gap-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[12px] font-semibold text-on-surface-secondary">
              Hazardous Volume (Red Bins)
            </span>
            <span className="w-2.5 h-2.5 rounded-full bg-hazard shrink-0" aria-hidden="true" />
          </div>
          <span className="font-headline text-[26px] leading-8 font-bold tracking-tight text-hazard-text tabular-nums">
            {metrics.redKg.toFixed(1)} kg ({metrics.redPct}%)
          </span>
          <span className="text-[12px] text-on-surface-secondary">
            Li-Ion cells, phones, bulbs
          </span>
        </article>

        <article className="bg-surface border border-border rounded-xl p-5 flex flex-col justify-between gap-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[12px] font-semibold text-on-surface-secondary">
              Non-Hazardous Volume (Green Bins)
            </span>
            <span className="w-2.5 h-2.5 rounded-full bg-safe shrink-0" aria-hidden="true" />
          </div>
          <span className="font-headline text-[26px] leading-8 font-bold tracking-tight text-safe-text tabular-nums">
            {metrics.greenKg.toFixed(1)} kg ({metrics.greenPct}%)
          </span>
          <span className="text-[12px] text-on-surface-secondary">
            Cables, keyboards, routers
          </span>
        </article>

        <article className="bg-surface border border-border rounded-xl p-5 flex flex-col justify-between gap-1.5">
          <span className="text-[12px] font-semibold text-on-surface-secondary">
            Hubs Requiring Pickup (&gt;75%)
          </span>
          <div className="flex items-baseline gap-2.5">
            <span className="font-headline text-[26px] leading-8 font-bold tracking-tight text-on-surface tabular-nums">
              {metrics.urgentHubs.length}{' '}
              {metrics.urgentHubs.length === 1 ? 'Hub' : 'Hubs'}
            </span>
            {metrics.urgentHubs.length > 0 ? (
              <span className="text-[12px] font-semibold text-urgent-text">
                Action needed
              </span>
            ) : (
              <span className="text-[12px] font-semibold text-safe-text">
                All clear
              </span>
            )}
          </div>
          <span className="text-[12px] text-on-surface-secondary truncate">
            {metrics.urgentHubs.length > 0
              ? metrics.urgentHubs
                  .map(
                    (h) =>
                      `${h.area.split(' ')[0]} (${Math.round(
                        Math.max(
                          (h.redKg / h.redCapacityKg) * 100,
                          (h.greenKg / h.greenCapacityKg) * 100,
                        ),
                      )}%)`,
                  )
                  .join(' & ')
              : 'All bins operating below 75% capacity'}
          </span>
        </article>
      </section>

      {/* 3. INTERNAL SUB-NAVIGATION UNDERLINE TABS */}
      <nav
        aria-label="Partner portal sections"
        className="flex items-center gap-6 lg:gap-8 border-b border-border overflow-x-auto"
      >
        {SUB_TABS.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              aria-current={active ? 'page' : undefined}
              className={`pb-3 border-b-2 text-[13px] font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'border-primary text-on-surface'
                  : 'border-transparent text-on-surface-secondary hover:text-on-surface'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </nav>

      {/* 4. ACTIVE TAB CONTENT */}
      {activeTab === 'monitor' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* LEFT PANEL (~66%): EV Station Bin Monitor & Pickup Dispatch Table */}
          <section
            aria-label="EV Station Bin Monitor and Pickup Dispatch Table"
            className="lg:col-span-8 bg-surface border border-border rounded-xl overflow-hidden flex flex-col"
          >
            <div className="px-5 py-4 border-b border-border flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="relative w-full sm:w-72">
                <Search
                  className="w-4 h-4 text-on-surface-secondary absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  placeholder="Filter EV hub or area..."
                  aria-label="Filter EV hub or area"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 rounded-md bg-canvas border border-border text-[13px] text-on-surface placeholder:text-on-surface-secondary"
                />
              </div>
              <button
                type="button"
                aria-pressed={urgentOnly}
                onClick={() => setUrgentOnly((prev) => !prev)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border text-[12px] font-semibold whitespace-nowrap cursor-pointer ${
                  urgentOnly
                    ? 'bg-urgent-soft text-urgent-text border-urgent'
                    : 'bg-surface text-urgent-text border-urgent-border hover:bg-urgent-soft'
                }`}
              >
                <Filter className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Show Urgent (&gt;75%) Only</span>
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-surface-subtle border-b border-border">
                  <tr>
                    <th
                      scope="col"
                      className="px-4 py-3 text-[12px] font-semibold text-on-surface-secondary whitespace-nowrap"
                    >
                      EV Hub &amp; Area
                    </th>
                    <th
                      scope="col"
                      className="px-4 py-3 text-[12px] font-semibold text-on-surface-secondary whitespace-nowrap"
                    >
                      Red Bin (kg &amp; %)
                    </th>
                    <th
                      scope="col"
                      className="px-4 py-3 text-[12px] font-semibold text-on-surface-secondary whitespace-nowrap"
                    >
                      Green Bin (kg &amp; %)
                    </th>
                    <th
                      scope="col"
                      className="px-4 py-3 text-[12px] font-semibold text-on-surface-secondary text-right whitespace-nowrap"
                    >
                      Waiting
                    </th>
                    <th
                      scope="col"
                      className="px-4 py-3 text-[12px] font-semibold text-on-surface-secondary whitespace-nowrap"
                    >
                      Status
                    </th>
                    <th
                      scope="col"
                      className="px-4 py-3 text-[12px] font-semibold text-on-surface-secondary text-right whitespace-nowrap"
                    >
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filteredHubs.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-5 py-10 text-center text-[13px] text-on-surface-secondary">
                        No EV hubs match the current filter.{' '}
                        <button
                          type="button"
                          onClick={() => {
                            setSearchQuery('');
                            setUrgentOnly(false);
                          }}
                          className="text-secondary font-semibold hover:underline cursor-pointer"
                        >
                          Clear filters
                        </button>
                      </td>
                    </tr>
                  ) : (
                    filteredHubs.map((hub) => {
                      const redPct = Math.round((hub.redKg / hub.redCapacityKg) * 100);
                      const greenPct = Math.round((hub.greenKg / hub.greenCapacityKg) * 100);
                      const totalKg = (hub.redKg + hub.greenKg).toFixed(1);
                      const isRedHigh = redPct >= 75;

                      return (
                        <tr key={hub.id} className="hover:bg-canvas">
                          <td className="px-4 py-3.5 text-[13px] font-semibold text-on-surface whitespace-nowrap">
                            {hub.name} — {hub.area}
                          </td>
                          <td
                            className={`px-4 py-3.5 text-[12px] tabular-nums whitespace-nowrap ${
                              isRedHigh
                                ? 'text-hazard-text font-semibold'
                                : 'text-on-surface-secondary'
                            }`}
                          >
                            {hub.redKg.toFixed(1)}/{hub.redCapacityKg} kg ({redPct}%)
                          </td>
                          <td className="px-4 py-3.5 text-[12px] text-on-surface-secondary tabular-nums whitespace-nowrap">
                            {hub.greenKg.toFixed(1)}/{hub.greenCapacityKg} kg ({greenPct}%)
                          </td>
                          <td className="px-4 py-3.5 text-[13px] font-semibold text-on-surface tabular-nums text-right whitespace-nowrap">
                            {totalKg} kg
                          </td>
                          <td className="px-4 py-3.5 text-[12px] font-semibold whitespace-nowrap tabular-nums">
                            {hub.status === 'needs-pickup' && (
                              <span className="text-urgent-text">Needs Pickup</span>
                            )}
                            {hub.status === 'scheduled' && (
                              <span className="text-secondary">
                                Scheduled · {hub.scheduledSlot?.replace('Today, ', '')}
                              </span>
                            )}
                            {hub.status === 'healthy' && (
                              <span className="text-safe-text">Healthy</span>
                            )}
                          </td>
                          <td className="px-4 py-3.5 text-right whitespace-nowrap">
                            {hub.status === 'needs-pickup' && (
                              <button
                                type="button"
                                onClick={() => setSchedulingHub(hub)}
                                className="px-3 py-1.5 rounded-md bg-primary-btn text-on-primary text-[12px] font-semibold hover:bg-primary-hover cursor-pointer"
                              >
                                Schedule Pickup
                              </button>
                            )}
                            {hub.status === 'scheduled' && (
                              <button
                                type="button"
                                onClick={() => {
                                  onMarkCollected(hub.id);
                                  onNotify(
                                    `Marked ${hub.name} (${hub.area}) collected and logged EPR manifest.`,
                                  );
                                }}
                                className="px-3 py-1.5 rounded-md bg-surface text-secondary border border-secondary-border text-[12px] font-semibold hover:bg-secondary-soft cursor-pointer"
                              >
                                Mark Collected
                              </button>
                            )}
                            {hub.status === 'healthy' && (
                              <button
                                type="button"
                                onClick={() => setSchedulingHub(hub)}
                                className="px-3 py-1.5 rounded-md bg-surface text-on-surface border border-border text-[12px] font-semibold hover:bg-surface-subtle cursor-pointer"
                              >
                                Schedule
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </section>

          {/* RIGHT PANEL (~34%): EPR Analytics + Quick Sponsor Reward Publisher */}
          <aside className="lg:col-span-4 flex flex-col gap-4">
            {/* Top Card: Hazardous vs. Non-Hazardous EPR Split */}
            <section className="bg-surface border border-border rounded-xl p-5 flex flex-col gap-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-headline text-[15px] font-semibold text-on-surface">
                  Hazardous vs. Non-Hazardous EPR Split
                </h2>
                <span className="text-[12px] font-semibold text-on-surface-secondary tabular-nums shrink-0">
                  {metrics.totalKg.toFixed(1)} kg
                </span>
              </div>

              <div className="w-full h-3 rounded-full bg-surface-subtle overflow-hidden flex">
                <div
                  className="h-full bg-hazard transition-all"
                  style={{ width: `${metrics.redPct}%` }}
                />
                <div
                  className="h-full bg-safe transition-all"
                  style={{ width: `${metrics.greenPct}%` }}
                />
              </div>

              <div className="flex items-center gap-4">
                <svg
                  viewBox="0 0 80 80"
                  className="w-20 h-20 shrink-0"
                  aria-label={`${metrics.redPct}% Hazardous Red vs ${metrics.greenPct}% Non-Hazardous Green`}
                >
                  <circle cx="40" cy="40" r="30" fill="none" stroke="#16A34A" strokeWidth="12" />
                  <circle
                    cx="40"
                    cy="40"
                    r="30"
                    fill="none"
                    stroke="#DC2626"
                    strokeWidth="12"
                    strokeDasharray={`${donutRedDash} ${donutCircumference}`}
                    transform="rotate(-90 40 40)"
                  />
                </svg>

                <div className="flex-1 flex flex-col gap-1.5 min-w-0">
                  <div className="flex items-center justify-between text-[12px] gap-2">
                    <span className="text-hazard-text font-medium truncate">Batteries (Red)</span>
                    <span className="text-on-surface tabular-nums font-semibold shrink-0">
                      {metrics.batteriesKg.toFixed(1)} kg
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[12px] gap-2">
                    <span className="text-hazard-text font-medium truncate">
                      Phones &amp; Screens (Red)
                    </span>
                    <span className="text-on-surface tabular-nums font-semibold shrink-0">
                      {metrics.screensKg.toFixed(1)} kg
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[12px] gap-2">
                    <span className="text-safe-text font-medium truncate">
                      Cables &amp; Adapters (Green)
                    </span>
                    <span className="text-on-surface tabular-nums font-semibold shrink-0">
                      {metrics.cablesKg.toFixed(1)} kg
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[12px] gap-2">
                    <span className="text-safe-text font-medium truncate">Peripherals (Green)</span>
                    <span className="text-on-surface tabular-nums font-semibold shrink-0">
                      {metrics.peripheralsKg.toFixed(1)} kg
                    </span>
                  </div>
                </div>
              </div>
            </section>

            {/* Bottom Card: Quick Sponsor Reward Publisher */}
            <section className="bg-surface border border-border rounded-xl p-5 flex flex-col gap-3.5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-headline text-[15px] font-semibold text-on-surface">
                  Publish Sponsored Reward to User Store
                </h2>
                <span className="text-[12px] font-semibold text-primary-hover shrink-0">
                  Live Sync
                </span>
              </div>

              <form onSubmit={handleQuickPublish} className="flex flex-col gap-3">
                <div className="flex flex-col gap-1">
                  <label
                    htmlFor="reward-title"
                    className="text-[12px] font-medium text-on-surface-secondary"
                  >
                    Reward Title
                  </label>
                  <input
                    ref={rewardInputRef}
                    id="reward-title"
                    type="text"
                    required
                    value={rewardTitle}
                    onChange={(e) => setRewardTitle(e.target.value)}
                    placeholder="Enter reward title"
                    className="w-full px-3 py-2 rounded-md bg-canvas border border-border text-[13px] text-on-surface"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label
                    htmlFor="reward-cat"
                    className="text-[12px] font-medium text-on-surface-secondary"
                  >
                    Category
                  </label>
                  <select
                    id="reward-cat"
                    value={rewardCategory}
                    onChange={(e) => setRewardCategory(e.target.value as RewardCategory)}
                    className="w-full px-3 py-2 rounded-md bg-canvas border border-border text-[13px] text-on-surface"
                  >
                    <option value="Partner Voucher">Partner Voucher</option>
                    <option value="EV Credits">EV Credits</option>
                    <option value="Eco Swag">Eco Swag</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="flex flex-col gap-1">
                    <label
                      htmlFor="reward-pts"
                      className="text-[12px] font-medium text-on-surface-secondary"
                    >
                      Points Cost
                    </label>
                    <input
                      id="reward-pts"
                      type="number"
                      min={10}
                      required
                      value={rewardPts}
                      onChange={(e) => setRewardPts(e.target.value)}
                      className="w-full px-3 py-2 rounded-md bg-canvas border border-border text-[13px] text-on-surface tabular-nums"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label
                      htmlFor="reward-qty"
                      className="text-[12px] font-medium text-on-surface-secondary"
                    >
                      Stock Qty
                    </label>
                    <input
                      id="reward-qty"
                      type="number"
                      min={1}
                      required
                      value={rewardQty}
                      onChange={(e) => setRewardQty(e.target.value)}
                      className="w-full px-3 py-2 rounded-md bg-canvas border border-border text-[13px] text-on-surface tabular-nums"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 px-4 rounded-md bg-primary-btn text-on-primary text-[13px] font-semibold hover:bg-primary-hover cursor-pointer"
                >
                  Publish Live to Store
                </button>
              </form>

              <button
                type="button"
                onClick={() => setActiveTab('directory')}
                className="text-[12px] font-semibold text-secondary hover:underline text-center pt-1 cursor-pointer"
              >
                New recycler or EV network? Open Partner Onboarding Form →
              </button>
            </section>
          </aside>
        </div>
      )}

      {activeTab === 'analytics' && (
        <EprAnalyticsTab hubs={hubs} logs={logs} onExportCsv={handleExportCsv} />
      )}

      {activeTab === 'rewards' && (
        <SponsorRewardsTab
          rewards={rewards}
          onPublish={(payload) => {
            onPublishReward(payload);
            onNotify(`"${payload.title}" published live to My Impact & Store.`);
          }}
          onToggleActive={onToggleRewardActive}
          onAdjustStock={onAdjustRewardStock}
          onDelete={(id) => {
            onDeleteReward(id);
            onNotify('Reward removed from catalog.');
          }}
          onPreviewStore={onOpenStorePreview}
        />
      )}

      {activeTab === 'directory' && (
        <PartnerDirectoryTab
          partners={partners}
          onRegisterPartner={(payload) => {
            onRegisterPartner(payload);
            onNotify(`${payload.name} submitted for CPCB/EPR verification.`);
          }}
        />
      )}

      <PickupModal
        hub={schedulingHub}
        onClose={() => setSchedulingHub(null)}
        onConfirm={(hubId, slot) => {
          onSchedulePickup(hubId, slot);
          const hub = hubs.find((h) => h.id === hubId);
          onNotify(`Pickup scheduled at ${hub?.name ?? 'hub'} for ${slot}.`);
        }}
      />
    </main>
  );
}
