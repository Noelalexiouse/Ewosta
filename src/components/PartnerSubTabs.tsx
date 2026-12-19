import {
  CheckCircle2,
  Download,
  Gift,
  Minus,
  Plus,
  Trash2,
  Building2,
} from 'lucide-react';
import { useState, type FormEvent } from 'react';
import type {
  CollectionLog,
  EvHub,
  PartnerOrg,
  RewardCategory,
  RewardItem,
} from '../types';

/* ------------------- 1. EPR ANALYTICS TAB ------------------- */

interface EprAnalyticsTabProps {
  hubs: EvHub[];
  logs: CollectionLog[];
  onExportCsv: () => void;
}

export function EprAnalyticsTab({ hubs, logs, onExportCsv }: EprAnalyticsTabProps) {
  const totalCollectedRed = logs.reduce((acc, l) => acc + l.redCollectedKg, 0);
  const totalCollectedGreen = logs.reduce((acc, l) => acc + l.greenCollectedKg, 0);
  const totalCollected = totalCollectedRed + totalCollectedGreen;

  const waitingRed = hubs.reduce((acc, h) => acc + h.redKg, 0);
  const waitingGreen = hubs.reduce((acc, h) => acc + h.greenKg, 0);

  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <article className="bg-surface border border-border rounded-xl p-5 flex flex-col gap-1">
          <span className="text-[12px] font-semibold text-on-surface-secondary">
            Total Collected &amp; Manifested
          </span>
          <span className="font-headline text-[26px] font-bold text-on-surface tabular-nums">
            {totalCollected.toFixed(1)} kg
          </span>
          <span className="text-[12px] text-on-surface-secondary">
            {logs.length} certified manifests issued
          </span>
        </article>
        <article className="bg-surface border border-border rounded-xl p-5 flex flex-col gap-1">
          <span className="text-[12px] font-semibold text-on-surface-secondary">
            Recovered Hazardous Fraction
          </span>
          <span className="font-headline text-[26px] font-bold text-hazard-text tabular-nums">
            {totalCollectedRed.toFixed(1)} kg
          </span>
          <span className="text-[12px] text-on-surface-secondary">
            Waiting in network: {waitingRed.toFixed(1)} kg
          </span>
        </article>
        <article className="bg-surface border border-border rounded-xl p-5 flex flex-col gap-1">
          <span className="text-[12px] font-semibold text-on-surface-secondary">
            Recovered Non-Hazardous Fraction
          </span>
          <span className="font-headline text-[26px] font-bold text-safe-text tabular-nums">
            {totalCollectedGreen.toFixed(1)} kg
          </span>
          <span className="text-[12px] text-on-surface-secondary">
            Waiting in network: {waitingGreen.toFixed(1)} kg
          </span>
        </article>
      </div>

      {/* Hub Fill-Rate Comparison */}
      <section className="bg-surface border border-border rounded-xl p-5 flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-headline text-[16px] font-semibold text-on-surface">
              Station Bin Fill-Rate Comparison
            </h2>
            <p className="text-[12px] text-on-surface-secondary mt-0.5">
              Live percentage utilization across Red (50 kg cap) and Green (80 kg cap) bins
            </p>
          </div>
          <button
            type="button"
            onClick={onExportCsv}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-border bg-surface text-on-surface text-[12px] font-semibold hover:bg-surface-subtle cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Download Compliance CSV</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
          {hubs.map((hub) => {
            const redPct = Math.round((hub.redKg / hub.redCapacityKg) * 100);
            const greenPct = Math.round((hub.greenKg / hub.greenCapacityKg) * 100);
            return (
              <div key={hub.id} className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between gap-2 text-[13px]">
                  <span className="font-semibold text-on-surface truncate">
                    {hub.name} — {hub.area}
                  </span>
                  <span className="text-[12px] text-on-surface-secondary tabular-nums whitespace-nowrap">
                    Red {redPct}% · Green {greenPct}%
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="h-2 rounded-full bg-surface-subtle overflow-hidden">
                    <div
                      className="h-full bg-hazard rounded-full transition-all"
                      style={{ width: `${Math.min(100, redPct)}%` }}
                    />
                  </div>
                  <div className="h-2 rounded-full bg-surface-subtle overflow-hidden">
                    <div
                      className="h-full bg-safe rounded-full transition-all"
                      style={{ width: `${Math.min(100, greenPct)}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Manifest Collection Ledger */}
      <section className="bg-surface border border-border rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-border flex items-center justify-between">
          <h2 className="font-headline text-[16px] font-semibold text-on-surface">
            Certified EPR Collection Manifests
          </h2>
          <span className="text-[12px] text-on-surface-secondary tabular-nums">
            {logs.length} records
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-surface-subtle border-b border-border">
              <tr>
                <th className="px-4 py-3 text-[12px] font-semibold text-on-surface-secondary">
                  Manifest ID
                </th>
                <th className="px-4 py-3 text-[12px] font-semibold text-on-surface-secondary">
                  EV Hub &amp; Area
                </th>
                <th className="px-4 py-3 text-[12px] font-semibold text-on-surface-secondary text-right">
                  Red (kg)
                </th>
                <th className="px-4 py-3 text-[12px] font-semibold text-on-surface-secondary text-right">
                  Green (kg)
                </th>
                <th className="px-4 py-3 text-[12px] font-semibold text-on-surface-secondary text-right">
                  Total (kg)
                </th>
                <th className="px-4 py-3 text-[12px] font-semibold text-on-surface-secondary">
                  Carrier
                </th>
                <th className="px-4 py-3 text-[12px] font-semibold text-on-surface-secondary text-right">
                  Timestamp
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {logs.map((log) => (
                <tr key={log.id} className="hover:bg-canvas">
                  <td className="px-4 py-3 font-mono text-[12px] font-medium text-secondary whitespace-nowrap">
                    {log.manifestCode}
                  </td>
                  <td className="px-4 py-3 text-[13px] font-semibold text-on-surface whitespace-nowrap">
                    {log.hubName} — {log.area}
                  </td>
                  <td className="px-4 py-3 text-[13px] text-hazard-text tabular-nums text-right">
                    {log.redCollectedKg.toFixed(1)}
                  </td>
                  <td className="px-4 py-3 text-[13px] text-safe-text tabular-nums text-right">
                    {log.greenCollectedKg.toFixed(1)}
                  </td>
                  <td className="px-4 py-3 text-[13px] font-semibold text-on-surface tabular-nums text-right">
                    {log.totalCollectedKg.toFixed(1)}
                  </td>
                  <td className="px-4 py-3 text-[12px] text-on-surface-secondary whitespace-nowrap">
                    {log.collectedBy}
                  </td>
                  <td className="px-4 py-3 text-[12px] text-on-surface-secondary tabular-nums text-right whitespace-nowrap">
                    {log.timestamp}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

/* ------------------- 2. SPONSOR SWAG & VOUCHERS TAB ------------------- */

interface SponsorRewardsTabProps {
  rewards: RewardItem[];
  onPublish: (payload: {
    title: string;
    category: RewardCategory;
    pointsCost: number;
    stockQty: number;
    description: string;
  }) => void;
  onToggleActive: (id: string) => void;
  onAdjustStock: (id: string, delta: number) => void;
  onDelete: (id: string) => void;
  onPreviewStore: () => void;
}

export function SponsorRewardsTab({
  rewards,
  onPublish,
  onToggleActive,
  onAdjustStock,
  onDelete,
  onPreviewStore,
}: SponsorRewardsTabProps) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<RewardCategory>('Partner Voucher');
  const [pointsCost, setPointsCost] = useState('400');
  const [stockQty, setStockQty] = useState('20');
  const [description, setDescription] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onPublish({
      title,
      category,
      pointsCost: Number(pointsCost) || 400,
      stockQty: Number(stockQty) || 20,
      description,
    });
    setTitle('');
    setDescription('');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      <section className="lg:col-span-8 bg-surface border border-border rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-border flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-headline text-[16px] font-semibold text-on-surface">
              Sponsored Store Catalog
            </h2>
            <p className="text-[12px] text-on-surface-secondary">
              Changes sync immediately with the Citizen Impact &amp; Store catalog
            </p>
          </div>
          <button
            type="button"
            onClick={onPreviewStore}
            className="text-[12px] font-semibold text-secondary hover:underline cursor-pointer"
          >
            Preview in Citizen Store →
          </button>
        </div>

        <div className="divide-y divide-border">
          {rewards.map((reward) => (
            <div
              key={reward.id}
              className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-canvas"
            >
              <div className="flex items-start gap-3.5 min-w-0">
                {reward.imageUrl ? (
                  <img
                    src={reward.imageUrl}
                    alt={reward.title}
                    referrerPolicy="no-referrer"
                    className="w-16 h-12 rounded-md object-cover border border-border shrink-0"
                  />
                ) : (
                  <div className="w-16 h-12 rounded-md bg-primary-soft border border-primary-border flex items-center justify-center shrink-0">
                    <Gift className="w-5 h-5 text-primary" aria-hidden="true" />
                  </div>
                )}
                <div className="min-w-0">
                  <p className="text-[14px] font-semibold text-on-surface truncate">
                    {reward.title}
                  </p>
                  <p className="text-[12px] text-on-surface-secondary mt-0.5 tabular-nums">
                    {reward.category} · {reward.pointsCost} pts · {reward.redeemedCount} redeemed ·{' '}
                    {reward.active ? 'Live in Store' : 'Paused'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <div className="inline-flex items-center border border-border rounded-md bg-surface">
                  <button
                    type="button"
                    aria-label={`Decrease stock for ${reward.title}`}
                    onClick={() => onAdjustStock(reward.id, -1)}
                    className="w-7 h-7 flex items-center justify-center text-on-surface-secondary hover:text-on-surface hover:bg-surface-subtle cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="px-2.5 text-[12px] font-semibold tabular-nums text-on-surface">
                    {reward.stockQty} left
                  </span>
                  <button
                    type="button"
                    aria-label={`Increase stock for ${reward.title}`}
                    onClick={() => onAdjustStock(reward.id, 1)}
                    className="w-7 h-7 flex items-center justify-center text-on-surface-secondary hover:text-on-surface hover:bg-surface-subtle cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => onToggleActive(reward.id)}
                  className={`px-3 py-1.5 rounded-md border text-[12px] font-semibold cursor-pointer ${
                    reward.active
                      ? 'border-border text-on-surface-secondary hover:bg-surface-subtle'
                      : 'border-primary-border bg-primary-soft text-primary-hover'
                  }`}
                >
                  {reward.active ? 'Pause' : 'Resume'}
                </button>

                <button
                  type="button"
                  aria-label={`Remove ${reward.title}`}
                  onClick={() => onDelete(reward.id)}
                  className="w-8 h-8 rounded-md border border-border text-on-surface-secondary hover:text-hazard-text hover:border-hazard-border hover:bg-hazard-soft flex items-center justify-center cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <aside className="lg:col-span-4 bg-surface border border-border rounded-xl p-5 flex flex-col gap-4">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-headline text-[15px] font-semibold text-on-surface">
            Add Sponsored Reward
          </h3>
          <span className="text-[12px] font-semibold text-primary-hover">Live Sync</span>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <div className="flex flex-col gap-1">
            <label htmlFor="tab-reward-title" className="text-[12px] font-medium text-on-surface-secondary">
              Reward Title
            </label>
            <input
              id="tab-reward-title"
              type="text"
              required
              placeholder="e.g. ₹150 Coffee & EV Perk"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3 py-2 rounded-md bg-canvas border border-border text-[13px] text-on-surface"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="tab-reward-category" className="text-[12px] font-medium text-on-surface-secondary">
              Category
            </label>
            <select
              id="tab-reward-category"
              value={category}
              onChange={(e) => setCategory(e.target.value as RewardCategory)}
              className="w-full px-3 py-2 rounded-md bg-canvas border border-border text-[13px] text-on-surface"
            >
              <option value="Partner Voucher">Partner Voucher</option>
              <option value="EV Credits">EV Credits</option>
              <option value="Eco Swag">Eco Swag</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1">
              <label htmlFor="tab-reward-pts" className="text-[12px] font-medium text-on-surface-secondary">
                Points Cost
              </label>
              <input
                id="tab-reward-pts"
                type="number"
                min={50}
                value={pointsCost}
                onChange={(e) => setPointsCost(e.target.value)}
                className="w-full px-3 py-2 rounded-md bg-canvas border border-border text-[13px] text-on-surface tabular-nums"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="tab-reward-stock" className="text-[12px] font-medium text-on-surface-secondary">
                Stock Qty
              </label>
              <input
                id="tab-reward-stock"
                type="number"
                min={1}
                value={stockQty}
                onChange={(e) => setStockQty(e.target.value)}
                className="w-full px-3 py-2 rounded-md bg-canvas border border-border text-[13px] text-on-surface tabular-nums"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="tab-reward-desc" className="text-[12px] font-medium text-on-surface-secondary">
              Short Redemption Note
            </label>
            <textarea
              id="tab-reward-desc"
              rows={2}
              placeholder="Redemption instructions shown to citizens"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3 py-2 rounded-md bg-canvas border border-border text-[13px] text-on-surface resize-none"
            />
          </div>

          <button
            type="submit"
            className="w-full py-2.5 px-4 rounded-md bg-primary-btn hover:bg-primary-hover text-on-primary text-[13px] font-semibold cursor-pointer"
          >
            Publish Live to Store
          </button>
        </form>
      </aside>
    </div>
  );
}

/* ------------------- 3. PARTNER ONBOARDING & DIRECTORY TAB ------------------- */

interface PartnerDirectoryTabProps {
  partners: PartnerOrg[];
  onRegisterPartner: (payload: {
    name: string;
    cpcbId: string;
    type: PartnerOrg['type'];
    hubsCovered: number;
    contactEmail: string;
    specializations: string[];
  }) => void;
}

const SPEC_OPTIONS = [
  'Li-Ion Batteries',
  'PCBs & Screens',
  'Copper Cables',
  'Fast Charging Hubs',
  'Hazardous Transport',
];

export function PartnerDirectoryTab({
  partners,
  onRegisterPartner,
}: PartnerDirectoryTabProps) {
  const [name, setName] = useState('');
  const [cpcbId, setCpcbId] = useState('');
  const [type, setType] = useState<PartnerOrg['type']>('EPR Recycler');
  const [hubsCovered, setHubsCovered] = useState('2');
  const [contactEmail, setContactEmail] = useState('');
  const [specs, setSpecs] = useState<string[]>(['Li-Ion Batteries', 'Copper Cables']);

  const toggleSpec = (spec: string) => {
    setSpecs((prev) =>
      prev.includes(spec) ? prev.filter((item) => item !== spec) : [...prev, spec],
    );
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !cpcbId.trim() || !contactEmail.trim()) return;
    onRegisterPartner({
      name,
      cpcbId,
      type,
      hubsCovered: Number(hubsCovered) || 1,
      contactEmail,
      specializations: specs.length > 0 ? specs : ['General E-Waste'],
    });
    setName('');
    setCpcbId('');
    setContactEmail('');
    setHubsCovered('2');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      <section className="lg:col-span-7 bg-surface border border-border rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-border flex items-center justify-between">
          <div>
            <h2 className="font-headline text-[16px] font-semibold text-on-surface">
              Certified Network Directory
            </h2>
            <p className="text-[12px] text-on-surface-secondary">
              {partners.length} active recycling and EV hub partner organizations
            </p>
          </div>
          <Building2 className="w-4 h-4 text-on-surface-secondary" aria-hidden="true" />
        </div>

        <div className="divide-y divide-border">
          {partners.map((p) => (
            <div key={p.id} className="p-5 flex flex-col gap-2 hover:bg-canvas">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-[14px] font-semibold text-on-surface">{p.name}</h3>
                <span
                  className={`text-[12px] font-semibold inline-flex items-center gap-1 ${
                    p.status === 'Certified' ? 'text-safe-text' : 'text-urgent-text'
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                  {p.status}
                </span>
              </div>
              <p className="text-[12px] text-on-surface-secondary font-mono">
                {p.cpcbId} · {p.type} · {p.hubsCovered} hubs
              </p>
              <p className="text-[12px] text-on-surface-secondary">
                {p.specializations.join(' · ')} — {p.contactEmail} · Joined {p.joinedAt}
              </p>
            </div>
          ))}
        </div>
      </section>

      <aside className="lg:col-span-5 bg-surface border border-border rounded-xl p-5 flex flex-col gap-4">
        <div>
          <h3 className="font-headline text-[16px] font-semibold text-on-surface">
            Partner Onboarding Form
          </h3>
          <p className="text-[12px] text-on-surface-secondary mt-0.5">
            Register a new CPCB-authorized recycler, transporter, or EV charging operator.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <div className="flex flex-col gap-1">
            <label htmlFor="partner-name" className="text-[12px] font-medium text-on-surface-secondary">
              Organization Name
            </label>
            <input
              id="partner-name"
              type="text"
              required
              placeholder="e.g. Kerala Circular Metals Pvt. Ltd."
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 rounded-md bg-canvas border border-border text-[13px] text-on-surface"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="flex flex-col gap-1">
              <label htmlFor="partner-cpcb" className="text-[12px] font-medium text-on-surface-secondary">
                CPCB / EPR ID
              </label>
              <input
                id="partner-cpcb"
                type="text"
                required
                placeholder="CPCB/EPR/KL/2026-0842"
                value={cpcbId}
                onChange={(e) => setCpcbId(e.target.value)}
                className="w-full px-3 py-2 rounded-md bg-canvas border border-border text-[13px] text-on-surface font-mono"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor="partner-type" className="text-[12px] font-medium text-on-surface-secondary">
                Partner Type
              </label>
              <select
                id="partner-type"
                value={type}
                onChange={(e) => setType(e.target.value as PartnerOrg['type'])}
                className="w-full px-3 py-2 rounded-md bg-canvas border border-border text-[13px] text-on-surface"
              >
                <option value="EPR Recycler">EPR Recycler</option>
                <option value="EV Network Operator">EV Network Operator</option>
                <option value="Corporate Sponsor">Corporate Sponsor</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="flex flex-col gap-1">
              <label htmlFor="partner-email" className="text-[12px] font-medium text-on-surface-secondary">
                Dispatch Email
              </label>
              <input
                id="partner-email"
                type="email"
                required
                placeholder="ops@partner.in"
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
                className="w-full px-3 py-2 rounded-md bg-canvas border border-border text-[13px] text-on-surface"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor="partner-hubs" className="text-[12px] font-medium text-on-surface-secondary">
                Target Hubs
              </label>
              <input
                id="partner-hubs"
                type="number"
                min={1}
                max={24}
                value={hubsCovered}
                onChange={(e) => setHubsCovered(e.target.value)}
                className="w-full px-3 py-2 rounded-md bg-canvas border border-border text-[13px] text-on-surface tabular-nums"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="text-[12px] font-medium text-on-surface-secondary">
              Handling Specializations
            </span>
            <div className="flex flex-wrap gap-2">
              {SPEC_OPTIONS.map((spec) => {
                const active = specs.includes(spec);
                return (
                  <button
                    key={spec}
                    type="button"
                    onClick={() => toggleSpec(spec)}
                    className={`px-2.5 py-1.5 rounded-md border text-[12px] font-medium cursor-pointer ${
                      active
                        ? 'bg-primary-soft border-primary-border text-primary-hover font-semibold'
                        : 'bg-canvas border-border text-on-surface-secondary hover:text-on-surface'
                    }`}
                  >
                    {spec}
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-2.5 px-4 rounded-md bg-primary-btn hover:bg-primary-hover text-on-primary text-[13px] font-semibold cursor-pointer mt-1"
          >
            Submit Onboarding Application
          </button>
        </form>
      </aside>
    </div>
  );
}
