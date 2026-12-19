import { Check, Gift, Ticket } from 'lucide-react';
import { useMemo, useState } from 'react';
import type {
  DropOffRecord,
  RedemptionRecord,
  RewardCategory,
  RewardItem,
} from '../types';

interface ImpactStoreViewProps {
  points: number;
  rewards: RewardItem[];
  redemptions: RedemptionRecord[];
  dropOffs: DropOffRecord[];
  onRedeem: (rewardId: string) => void;
}

type StoreFilter = 'All' | RewardCategory;

export function ImpactStoreView({
  points,
  rewards,
  redemptions,
  dropOffs,
  onRedeem,
}: ImpactStoreViewProps) {
  const [filter, setFilter] = useState<StoreFilter>('All');

  const totalWeightKg = useMemo(
    () => dropOffs.reduce((sum, d) => sum + d.weightKg, 0),
    [dropOffs],
  );
  const co2SavedKg = totalWeightKg * 2.4;

  const visibleRewards = useMemo(() => {
    return rewards.filter((r) => {
      if (!r.active) return false;
      if (filter === 'All') return true;
      return r.category === filter;
    });
  }, [rewards, filter]);

  return (
    <main className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="font-headline text-[22px] font-bold tracking-tight text-on-surface">
            My Impact &amp; Partner Rewards Store
          </h1>
          <p className="text-[13px] text-on-surface-secondary mt-0.5">
            Redeem points earned from verified EV hub drop-offs for live partner-sponsored vouchers, charging credits, and eco gear.
          </p>
        </div>
      </div>

      {/* Personal Impact Metrics */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <article className="bg-surface border border-border rounded-xl p-5 flex flex-col gap-1">
          <span className="text-[12px] font-semibold text-on-surface-secondary">
            Available Balance
          </span>
          <span className="font-headline text-[26px] font-bold text-primary-hover tabular-nums">
            {points.toLocaleString()} pts
          </span>
          <span className="text-[12px] text-on-surface-secondary">
            Ready to redeem in store
          </span>
        </article>
        <article className="bg-surface border border-border rounded-xl p-5 flex flex-col gap-1">
          <span className="text-[12px] font-semibold text-on-surface-secondary">
            E-Waste Diverted
          </span>
          <span className="font-headline text-[26px] font-bold text-on-surface tabular-nums">
            {totalWeightKg.toFixed(2)} kg
          </span>
          <span className="text-[12px] text-on-surface-secondary">
            Across {dropOffs.length} verified hub drop-offs
          </span>
        </article>
        <article className="bg-surface border border-border rounded-xl p-5 flex flex-col gap-1">
          <span className="text-[12px] font-semibold text-on-surface-secondary">
            Estimated CO₂ Avoided
          </span>
          <span className="font-headline text-[26px] font-bold text-safe-text tabular-nums">
            {co2SavedKg.toFixed(1)} kg
          </span>
          <span className="text-[12px] text-on-surface-secondary">
            Through certified material recovery
          </span>
        </article>
      </section>

      {/* Rewards Store Catalog */}
      <section className="flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="font-headline text-[18px] font-semibold text-on-surface">
            Sponsored Rewards Catalog
          </h2>
          <div
            className="inline-flex items-center bg-surface-subtle p-1 rounded-md border border-border self-start sm:self-auto overflow-x-auto max-w-full"
            role="group"
            aria-label="Filter rewards"
          >
            {(['All', 'Partner Voucher', 'EV Credits', 'Eco Swag'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setFilter(tab)}
                className={`px-3 py-1.5 rounded-sm text-[12px] font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                  filter === tab
                    ? 'bg-surface text-on-surface shadow-xs'
                    : 'text-on-surface-secondary hover:text-on-surface'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
          {visibleRewards.map((reward) => {
            const canAfford = points >= reward.pointsCost;
            const inStock = reward.stockQty > 0;
            const disabled = !canAfford || !inStock;

            return (
              <article
                key={reward.id}
                className="bg-surface border border-border rounded-xl overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div className="aspect-[4/3] w-full bg-surface-subtle overflow-hidden border-b border-border flex items-center justify-center">
                    {reward.imageUrl ? (
                      <img
                        src={reward.imageUrl}
                        alt={reward.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-primary-soft to-surface-subtle flex flex-col items-center justify-center gap-2 p-4 text-center">
                        <Gift className="w-8 h-8 text-primary" aria-hidden="true" />
                        <span className="text-[12px] font-semibold text-primary-hover">
                          {reward.category}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="p-4 flex flex-col gap-1.5">
                    <span className="text-[11px] font-medium text-on-surface-secondary">
                      {reward.category} · {reward.sponsor}
                    </span>
                    <h3 className="font-title text-[14px] font-semibold text-on-surface leading-snug">
                      {reward.title}
                    </h3>
                    <p className="text-[12px] text-on-surface-secondary leading-relaxed">
                      {reward.description}
                    </p>
                  </div>
                </div>

                <div className="px-4 pb-4 pt-2 flex items-center justify-between gap-2 border-t border-border/60">
                  <div className="flex flex-col tabular-nums">
                    <span className="text-[14px] font-bold text-on-surface">
                      {reward.pointsCost} pts
                    </span>
                    <span className="text-[11px] text-on-surface-secondary">
                      {inStock ? `${reward.stockQty} left` : 'Out of stock'}
                    </span>
                  </div>
                  <button
                    type="button"
                    disabled={disabled}
                    onClick={() => onRedeem(reward.id)}
                    className={`px-3.5 py-2 rounded-md text-[12px] font-semibold whitespace-nowrap ${
                      disabled
                        ? 'bg-surface-subtle text-on-surface-muted border border-border cursor-not-allowed'
                        : 'bg-primary-btn hover:bg-primary-hover text-on-primary cursor-pointer'
                    }`}
                  >
                    {!inStock ? 'Sold Out' : !canAfford ? 'Need More Pts' : 'Redeem'}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Bottom Split: My Vouchers + Drop-Off History */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <section className="lg:col-span-5 bg-surface border border-border rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-border flex items-center justify-between">
            <h2 className="font-headline text-[15px] font-semibold text-on-surface">
              My Redeemed Vouchers
            </h2>
            <Ticket className="w-4 h-4 text-on-surface-secondary" aria-hidden="true" />
          </div>
          {redemptions.length === 0 ? (
            <div className="p-6 text-center text-[13px] text-on-surface-secondary">
              Redeem a reward above to receive your instant voucher code.
            </div>
          ) : (
            <div className="divide-y divide-border">
              {redemptions.map((rdm) => (
                <div key={rdm.id} className="p-4 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-[13px] font-semibold text-on-surface truncate">
                      {rdm.title}
                    </p>
                    <p className="text-[12px] text-on-surface-secondary mt-0.5 tabular-nums">
                      {rdm.pointsCost} pts · {rdm.redeemedAt}
                    </p>
                  </div>
                  <span className="font-mono text-[12px] font-semibold text-primary-hover bg-primary-soft border border-primary-border px-2.5 py-1 rounded-md shrink-0">
                    {rdm.code}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="lg:col-span-7 bg-surface border border-border rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-border flex items-center justify-between">
            <h2 className="font-headline text-[15px] font-semibold text-on-surface">
              Verified Drop-Off History
            </h2>
            <span className="text-[12px] text-on-surface-secondary tabular-nums">
              {dropOffs.length} logs
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-surface-subtle border-b border-border">
                <tr>
                  <th className="px-4 py-2.5 text-[12px] font-semibold text-on-surface-secondary">
                    Item
                  </th>
                  <th className="px-4 py-2.5 text-[12px] font-semibold text-on-surface-secondary">
                    EV Hub
                  </th>
                  <th className="px-4 py-2.5 text-[12px] font-semibold text-on-surface-secondary">
                    Bin
                  </th>
                  <th className="px-4 py-2.5 text-[12px] font-semibold text-on-surface-secondary text-right">
                    Points
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {dropOffs.map((d) => (
                  <tr key={d.id} className="hover:bg-canvas">
                    <td className="px-4 py-3 text-[13px] font-semibold text-on-surface">
                      {d.itemName}
                      <span className="block text-[11px] font-normal text-on-surface-secondary">
                        {d.weightKg.toFixed(2)} kg · {d.timestamp}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-[12px] text-on-surface-secondary">
                      {d.hubName}
                    </td>
                    <td className="px-4 py-3 text-[12px] font-semibold whitespace-nowrap">
                      <span
                        className={
                          d.stream === 'hazardous' ? 'text-hazard-text' : 'text-safe-text'
                        }
                      >
                        {d.stream === 'hazardous' ? 'Red Bin' : 'Green Bin'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-[13px] font-semibold text-primary-hover tabular-nums text-right whitespace-nowrap">
                      <span className="inline-flex items-center gap-1">
                        <Check className="w-3.5 h-3.5" aria-hidden="true" />+{d.pointsEarned}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </main>
  );
}
