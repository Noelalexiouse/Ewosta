import { ArrowRight, Clock, MapPin, Search, Zap } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { EvHub } from '../types';

interface EvHubMapViewProps {
  hubs: EvHub[];
  onDropOffAtHub: (hubId: string) => void;
}

type HubFilter = 'all' | 'healthy' | 'urgent';

export function EvHubMapView({ hubs, onDropOffAtHub }: EvHubMapViewProps) {
  const [selectedId, setSelectedId] = useState<string>(hubs[0]?.id ?? '');
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<HubFilter>('all');

  const filteredHubs = useMemo(() => {
    const q = query.trim().toLowerCase();
    return hubs.filter((hub) => {
      const redPct = (hub.redKg / hub.redCapacityKg) * 100;
      const greenPct = (hub.greenKg / hub.greenCapacityKg) * 100;
      const isUrgent = redPct >= 75 || greenPct >= 75;
      if (filter === 'urgent' && !isUrgent) return false;
      if (filter === 'healthy' && isUrgent) return false;
      if (!q) return true;
      return (
        hub.name.toLowerCase().includes(q) ||
        hub.area.toLowerCase().includes(q) ||
        hub.operator.toLowerCase().includes(q)
      );
    });
  }, [hubs, query, filter]);

  const selectedHub =
    hubs.find((h) => h.id === selectedId) ?? filteredHubs[0] ?? hubs[0];

  const selRedPct = selectedHub
    ? Math.round((selectedHub.redKg / selectedHub.redCapacityKg) * 100)
    : 0;
  const selGreenPct = selectedHub
    ? Math.round((selectedHub.greenKg / selectedHub.greenCapacityKg) * 100)
    : 0;

  return (
    <main className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col gap-5">
      <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="font-headline text-[22px] font-bold tracking-tight text-on-surface">
            Kochi EV Charging &amp; E-Waste Drop-Off Hubs
          </h1>
          <p className="text-[13px] text-on-surface-secondary mt-0.5">
            Select any station to inspect live Red (hazardous) and Green (non-hazardous) bin capacity before visiting.
          </p>
        </div>
        <div
          className="inline-flex items-center bg-surface-subtle p-1 rounded-md border border-border self-start sm:self-auto"
          role="group"
          aria-label="Filter stations"
        >
          {(
            [
              { id: 'all', label: `All (${hubs.length})` },
              { id: 'healthy', label: 'Open Capacity' },
              { id: 'urgent', label: 'Near Full' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setFilter(item.id)}
              className={`px-3 py-1.5 rounded-sm text-[12px] font-semibold whitespace-nowrap cursor-pointer ${
                filter === item.id
                  ? 'bg-surface text-on-surface shadow-xs'
                  : 'text-on-surface-secondary hover:text-on-surface'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Station List */}
        <section className="lg:col-span-4 bg-surface border border-border rounded-xl overflow-hidden flex flex-col">
          <div className="p-3.5 border-b border-border">
            <div className="relative">
              <Search
                className="w-4 h-4 text-on-surface-secondary absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search area or station..."
                aria-label="Search area or station"
                className="w-full pl-9 pr-3 py-2 rounded-md bg-canvas border border-border text-[13px] text-on-surface"
              />
            </div>
          </div>

          <div className="divide-y divide-border max-h-[520px] overflow-y-auto">
            {filteredHubs.length === 0 ? (
              <div className="p-6 text-center text-[13px] text-on-surface-secondary">
                No matching stations found.
              </div>
            ) : (
              filteredHubs.map((hub) => {
                const active = selectedHub?.id === hub.id;
                const redPct = Math.round((hub.redKg / hub.redCapacityKg) * 100);
                const greenPct = Math.round((hub.greenKg / hub.greenCapacityKg) * 100);
                return (
                  <button
                    key={hub.id}
                    type="button"
                    onClick={() => setSelectedId(hub.id)}
                    className={`w-full text-left p-4 flex flex-col gap-2 cursor-pointer ${
                      active ? 'bg-primary-soft/60' : 'hover:bg-canvas'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-[13px] font-semibold text-on-surface truncate">
                          {hub.name}
                        </p>
                        <p className="text-[12px] text-on-surface-secondary truncate">
                          {hub.area} · {hub.chargers} fast chargers
                        </p>
                      </div>
                      <span
                        className={`text-[12px] font-semibold shrink-0 ${
                          redPct >= 75
                            ? 'text-urgent-text'
                            : hub.status === 'scheduled'
                              ? 'text-secondary'
                              : 'text-safe-text'
                        }`}
                      >
                        {redPct >= 75 ? 'High' : 'Available'}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-3 text-[11px] tabular-nums">
                      <div className="flex flex-col gap-1">
                        <span className="text-hazard-text font-medium">Red {redPct}%</span>
                        <div className="h-1.5 rounded-full bg-surface-subtle overflow-hidden">
                          <div
                            className="h-full bg-hazard rounded-full"
                            style={{ width: `${Math.min(100, redPct)}%` }}
                          />
                        </div>
                      </div>
                      <div className="flex flex-col gap-1">
                        <span className="text-safe-text font-medium">Green {greenPct}%</span>
                        <div className="h-1.5 rounded-full bg-surface-subtle overflow-hidden">
                          <div
                            className="h-full bg-safe rounded-full"
                            style={{ width: `${Math.min(100, greenPct)}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </section>

        {/* Interactive Kochi Map + Selected Hub Detail */}
        <section className="lg:col-span-8 flex flex-col gap-4">
          <div className="bg-surface border border-border rounded-xl overflow-hidden relative h-[360px] sm:h-[400px]">
            {/* Clean SVG Geographic Canvas of Kochi Corridor */}
            <svg
              viewBox="0 0 800 420"
              className="w-full h-full object-cover"
              preserveAspectRatio="xMidYMid slice"
              aria-label="Interactive Kochi EV hub network map"
            >
              <rect width="800" height="420" fill="#F1F5F9" />
              {/* Vembanad Backwaters */}
              <path
                d="M0 245 Q90 225 145 270 Q180 315 245 335 Q295 350 280 420 L0 420 Z"
                fill="#DBEAFE"
              />
              <path
                d="M110 0 Q135 85 165 155 Q195 215 145 270 Q105 235 80 165 Q50 90 40 0 Z"
                fill="#DBEAFE"
              />
              <path
                d="M250 420 Q300 370 390 385 Q460 398 525 420 Z"
                fill="#DBEAFE"
              />
              {/* Subtle city blocks / park patches */}
              <rect x="330" y="95" width="90" height="58" rx="6" fill="#E2E8F0" opacity="0.55" />
              <rect x="520" y="130" width="120" height="75" rx="6" fill="#E2E8F0" opacity="0.45" />
              <rect x="285" y="210" width="110" height="65" rx="6" fill="#E2E8F0" opacity="0.5" />
              <rect x="440" y="240" width="135" height="80" rx="6" fill="#E2E8F0" opacity="0.4" />
              <rect x="615" y="210" width="90" height="55" rx="6" fill="#DCFCE7" opacity="0.65" />

              {/* Major Corridors (NH-66 / Metro / Infopark Expwy) */}
              <path
                d="M540 20 Q495 95 405 125 Q360 190 370 250 Q425 275 495 290 Q570 305 645 335"
                stroke="#FFFFFF"
                strokeWidth="9"
                fill="none"
                strokeLinecap="round"
              />
              <path
                d="M540 20 Q495 95 405 125 Q360 190 370 250 Q425 275 495 290 Q570 305 645 335"
                stroke="#CBD5E1"
                strokeWidth="2"
                fill="none"
                strokeDasharray="6 6"
              />
              <path
                d="M270 155 Q410 175 565 182 Q665 186 735 190"
                stroke="#FFFFFF"
                strokeWidth="7"
                fill="none"
                strokeLinecap="round"
              />
              <path
                d="M315 245 Q310 310 325 390"
                stroke="#FFFFFF"
                strokeWidth="6"
                fill="none"
              />
              <path
                d="M150 310 Q235 280 305 262"
                stroke="#FFFFFF"
                strokeWidth="5"
                fill="none"
              />

              {/* Area labels */}
              <text x="58" y="360" fill="#3B82F6" fontSize="11" fontWeight="600" opacity="0.8">
                Vembanad Lake
              </text>
              <text x="515" y="42" fill="#64748B" fontSize="11" fontWeight="600">
                Aluva
              </text>
              <text x="360" y="90" fill="#64748B" fontSize="11" fontWeight="600">
                Edappally
              </text>
              <text x="612" y="155" fill="#64748B" fontSize="11" fontWeight="600">
                Kakkanad Infopark
              </text>
              <text x="275" y="295" fill="#64748B" fontSize="11" fontWeight="600">
                Ernakulam South
              </text>
              <text x="115" y="340" fill="#64748B" fontSize="11" fontWeight="600">
                Fort Kochi
              </text>
              <text x="485" y="320" fill="#64748B" fontSize="11" fontWeight="600">
                Vyttila Hub
              </text>
            </svg>

            {/* Interactive Hub Pins */}
            {hubs.map((hub) => {
              const active = selectedHub?.id === hub.id;
              const redPct = Math.round((hub.redKg / hub.redCapacityKg) * 100);
              const isHigh = redPct >= 75;
              return (
                <button
                  key={hub.id}
                  type="button"
                  onClick={() => setSelectedId(hub.id)}
                  style={{ left: `${hub.mapX}%`, top: `${hub.mapY}%` }}
                  aria-label={`${hub.name} in ${hub.area}, Red bin ${redPct}% full`}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 flex items-center gap-1.5 px-2.5 py-1.5 rounded-full border shadow-sm transition-transform cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-on-surface text-white border-on-surface scale-110 z-20'
                      : isHigh
                        ? 'bg-surface text-urgent-text border-urgent hover:scale-105 z-10'
                        : 'bg-surface text-on-surface border-border-strong hover:scale-105 z-10'
                  }`}
                >
                  <span
                    className={`w-2 h-2 rounded-full shrink-0 ${
                      isHigh ? 'bg-urgent' : 'bg-primary'
                    }`}
                  />
                  <span className="text-[11px] font-semibold">
                    {hub.area.split(' ')[0]}
                  </span>
                </button>
              );
            })}

            {/* Map Legend */}
            <div className="absolute bottom-3 left-3 bg-surface/95 backdrop-blur-xs border border-border rounded-lg px-3 py-2 flex items-center gap-4 text-[11px] font-medium text-on-surface-secondary">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-primary" />
                Normal capacity
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-urgent" />
                &gt;75% pickup queued
              </span>
            </div>
          </div>

          {/* Selected Station Detail Card */}
          {selectedHub && (
            <div className="bg-surface border border-border rounded-xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-5">
              <div className="flex flex-col gap-2 min-w-0 flex-1">
                <div className="flex items-center gap-2 text-[12px] text-on-surface-secondary">
                  <span className="font-semibold text-primary-hover">{selectedHub.operator}</span>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1">
                    <Zap className="w-3.5 h-3.5" aria-hidden="true" />
                    {selectedHub.chargers} EV bays
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                    {selectedHub.hours}
                  </span>
                </div>
                <h2 className="font-headline text-[18px] font-semibold text-on-surface">
                  {selectedHub.name} — {selectedHub.area}
                </h2>
                <p className="text-[13px] text-on-surface-secondary flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{selectedHub.address}</span>
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-2">
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center justify-between text-[12px] tabular-nums">
                      <span className="font-semibold text-hazard-text">Red Hazardous Bin</span>
                      <span className="text-on-surface font-semibold">
                        {selectedHub.redKg.toFixed(1)}/{selectedHub.redCapacityKg} kg ({selRedPct}%)
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-surface-subtle overflow-hidden">
                      <div
                        className="h-full bg-hazard rounded-full"
                        style={{ width: `${Math.min(100, selRedPct)}%` }}
                      />
                    </div>
                  </div>
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center justify-between text-[12px] tabular-nums">
                      <span className="font-semibold text-safe-text">Green Non-Hazardous Bin</span>
                      <span className="text-on-surface font-semibold">
                        {selectedHub.greenKg.toFixed(1)}/{selectedHub.greenCapacityKg} kg ({selGreenPct}%)
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-surface-subtle overflow-hidden">
                      <div
                        className="h-full bg-safe rounded-full"
                        style={{ width: `${Math.min(100, selGreenPct)}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="shrink-0 flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => onDropOffAtHub(selectedHub.id)}
                  className="px-5 py-2.5 rounded-md bg-primary-btn hover:bg-primary-hover text-on-primary text-[13px] font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
                >
                  <span>Drop Off Here</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
                <span className="text-[11px] text-on-surface-secondary text-center">
                  Last pickup: {selectedHub.lastCollectedAt}
                </span>
              </div>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
