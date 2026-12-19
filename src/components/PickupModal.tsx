import { CalendarClock, Truck, X } from 'lucide-react';
import { useState } from 'react';
import { PICKUP_SLOTS } from '../data/seed';
import type { EvHub } from '../types';

interface PickupModalProps {
  hub: EvHub | null;
  onClose: () => void;
  onConfirm: (hubId: string, slot: string) => void;
}

export function PickupModal({ hub, onClose, onConfirm }: PickupModalProps) {
  const [selectedSlot, setSelectedSlot] = useState(PICKUP_SLOTS[1]);

  if (!hub) return null;

  const redPct = Math.round((hub.redKg / hub.redCapacityKg) * 100);
  const greenPct = Math.round((hub.greenKg / hub.greenCapacityKg) * 100);
  const totalKg = (hub.redKg + hub.greenKg).toFixed(1);

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-[1px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pickup-modal-title"
    >
      <div className="w-full max-w-md bg-surface border border-border rounded-xl shadow-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-border flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Truck className="w-4 h-4 text-primary" aria-hidden="true" />
            <h2 id="pickup-modal-title" className="font-headline text-[16px] font-semibold text-on-surface">
              Schedule Certified Pickup
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-8 h-8 rounded-md flex items-center justify-center text-on-surface-secondary hover:bg-surface-subtle hover:text-on-surface cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 flex flex-col gap-4">
          <div className="pb-4 border-b border-border">
            <p className="font-title text-[15px] font-semibold text-on-surface">
              {hub.name} — {hub.area}
            </p>
            <p className="text-[12px] text-on-surface-secondary mt-0.5">{hub.address}</p>
            <div className="mt-3 flex items-center gap-4 text-[12px] tabular-nums">
              <span className="text-hazard-text font-medium">
                Red Bin: {hub.redKg.toFixed(1)} kg ({redPct}%)
              </span>
              <span className="text-safe-text font-medium">
                Green Bin: {hub.greenKg.toFixed(1)} kg ({greenPct}%)
              </span>
              <span className="text-on-surface font-semibold">Total: {totalKg} kg</span>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-[12px] font-semibold text-on-surface-secondary flex items-center gap-1.5">
              <CalendarClock className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Select EcoMetal Dispatch Window</span>
            </label>
            <div className="grid grid-cols-1 gap-2">
              {PICKUP_SLOTS.map((slot) => {
                const active = selectedSlot === slot;
                return (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => setSelectedSlot(slot)}
                    className={`w-full px-3.5 py-2.5 rounded-md border text-left text-[13px] font-medium flex items-center justify-between cursor-pointer ${
                      active
                        ? 'bg-secondary-soft border-secondary text-secondary'
                        : 'bg-canvas border-border text-on-surface hover:bg-surface-subtle'
                    }`}
                  >
                    <span>{slot}</span>
                    {active && <span className="text-[12px] font-semibold">Selected</span>}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="px-5 py-3.5 bg-surface-subtle border-t border-border flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-md border border-border bg-surface text-on-surface text-[13px] font-semibold hover:bg-canvas cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              onConfirm(hub.id, selectedSlot);
              onClose();
            }}
            className="px-4 py-2 rounded-md bg-primary-btn hover:bg-primary-hover text-on-primary text-[13px] font-semibold cursor-pointer"
          >
            Confirm Pickup
          </button>
        </div>
      </div>
    </div>
  );
}
