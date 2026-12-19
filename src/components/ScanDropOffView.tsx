import { AlertTriangle, Camera, CheckCircle2, Leaf, Upload } from 'lucide-react';
import { useRef, useState, type ChangeEvent } from 'react';
import { SCAN_PRESETS, type ScanPreset } from '../data/seed';
import type { BinStream, EvHub } from '../types';

interface ScanDropOffViewProps {
  hubs: EvHub[];
  initialHubId?: string;
  onConfirmDropOff: (payload: {
    hubId: string;
    itemName: string;
    subCategory: 'batteries' | 'screens' | 'cables' | 'peripherals';
    stream: BinStream;
    weightKg: number;
    pointsEarned: number;
    photoLabel?: string;
  }) => void;
  onGoToImpact: () => void;
}

export function ScanDropOffView({
  hubs,
  initialHubId,
  onConfirmDropOff,
  onGoToImpact,
}: ScanDropOffViewProps) {
  const [selectedPreset, setSelectedPreset] = useState<ScanPreset>(SCAN_PRESETS[0]);
  const [hubId, setHubId] = useState(initialHubId ?? hubs[2]?.id ?? hubs[0]?.id ?? '');
  const [uploadedPreview, setUploadedPreview] = useState<string | null>(null);
  const [photoLabel, setPhotoLabel] = useState<string | undefined>(undefined);
  const [submitted, setSubmitted] = useState(false);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const activeHub = hubs.find((h) => h.id === hubId) ?? hubs[0];
  const isHazard = selectedPreset.stream === 'hazardous';

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoLabel(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setUploadedPreview(reader.result);
      }
    };
    reader.readAsDataURL(file);
    setSubmitted(false);
  };

  const handleConfirm = () => {
    if (!activeHub) return;
    onConfirmDropOff({
      hubId: activeHub.id,
      itemName: selectedPreset.name,
      subCategory: selectedPreset.subCategory,
      stream: selectedPreset.stream,
      weightKg: selectedPreset.weightKg,
      pointsEarned: selectedPreset.points,
      photoLabel,
    });
    setSubmitted(true);
  };

  return (
    <main className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col gap-5">
      <div>
        <h1 className="font-headline text-[22px] font-bold tracking-tight text-on-surface">
          Log E-Waste Drop-Off
        </h1>
        <p className="text-[13px] text-on-surface-secondary mt-0.5">
          Choose an item type for bin guidance, optionally attach a photo to your log, and record your drop-off at an EV hub.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Item Identification */}
        <section className="lg:col-span-7 bg-surface border border-border rounded-xl p-5 flex flex-col gap-5">
          {/* Upload Photo Area */}
          <div className="flex flex-col gap-2">
            <span className="text-[12px] font-semibold text-on-surface-secondary">
              Step 1 · Optional photo for your drop-off log
            </span>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleFileChange}
            />
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="w-full border border-dashed border-border-strong bg-canvas hover:bg-surface-subtle rounded-lg p-5 flex flex-col sm:flex-row items-center gap-4 text-left cursor-pointer"
            >
              {uploadedPreview ? (
                <img
                  src={uploadedPreview}
                  alt="Uploaded e-waste item preview"
                  className="w-20 h-16 rounded-md object-cover border border-border shrink-0"
                />
              ) : (
                <div className="w-12 h-12 rounded-lg bg-primary-soft border border-primary-border flex items-center justify-center shrink-0">
                  <Camera className="w-5 h-5 text-primary" aria-hidden="true" />
                </div>
              )}
              <div className="flex-1 min-w-0 text-center sm:text-left">
                <p className="text-[13px] font-semibold text-on-surface">
                  {photoLabel ? `Attached: ${photoLabel}` : 'Upload or capture item photo'}
                </p>
                <p className="text-[12px] text-on-surface-secondary mt-0.5">
                  Photos are saved with this browser session's demo record; choose an item category below for sorting guidance.
                </p>
              </div>
              <Upload className="w-4 h-4 text-on-surface-secondary shrink-0" aria-hidden="true" />
            </button>
          </div>

          {/* Item Classification Presets */}
          <div className="flex flex-col gap-2.5">
            <span className="text-[12px] font-semibold text-on-surface-secondary">
              Step 2 · Choose matching e-waste item
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {SCAN_PRESETS.map((preset) => {
                const active = selectedPreset.id === preset.id;
                const hazard = preset.stream === 'hazardous';
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => {
                      setSelectedPreset(preset);
                      setSubmitted(false);
                    }}
                    className={`p-3.5 rounded-lg border text-left flex flex-col gap-1.5 cursor-pointer ${
                      active
                        ? hazard
                          ? 'bg-hazard-soft border-hazard'
                          : 'bg-safe-soft border-safe'
                        : 'bg-canvas border-border hover:bg-surface-subtle'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-[13px] font-semibold text-on-surface">
                        {preset.name}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-[12px] tabular-nums">
                      <span
                        className={`font-semibold ${
                          hazard ? 'text-hazard-text' : 'text-safe-text'
                        }`}
                      >
                        {hazard ? 'Red Bin · Hazardous' : 'Green Bin · Safe'}
                      </span>
                      <span className="text-on-surface-secondary font-medium">
                        +{preset.points} pts · {preset.weightKg} kg
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Right: Routing Result & Drop-Off Confirmation */}
        <aside className="lg:col-span-5 bg-surface border border-border rounded-xl p-5 flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-headline text-[16px] font-semibold text-on-surface">
              Bin Routing Confirmation
            </h2>
            <span className="text-[13px] font-bold text-primary-hover tabular-nums">
              +{selectedPreset.points} pts
            </span>
          </div>

          <div
            className={`p-4 rounded-lg border flex items-start gap-3 ${
              isHazard
                ? 'bg-hazard-soft border-hazard-border'
                : 'bg-safe-soft border-safe-border'
            }`}
          >
            {isHazard ? (
              <AlertTriangle className="w-5 h-5 text-hazard-text shrink-0 mt-0.5" aria-hidden="true" />
            ) : (
              <Leaf className="w-5 h-5 text-safe-text shrink-0 mt-0.5" aria-hidden="true" />
            )}
            <div>
              <p
                className={`text-[14px] font-semibold ${
                  isHazard ? 'text-hazard-text' : 'text-safe-text'
                }`}
              >
                {isHazard
                  ? 'Deposit in Red Hazardous Bin'
                  : 'Deposit in Green Non-Hazardous Bin'}
              </p>
              <p className="text-[12px] text-on-surface mt-1 leading-relaxed">
                {selectedPreset.guidance}
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="dropoff-hub" className="text-[12px] font-semibold text-on-surface-secondary">
              Step 3 · Select EV hub station
            </label>
            <select
              id="dropoff-hub"
              value={hubId}
              onChange={(e) => {
                setHubId(e.target.value);
                setSubmitted(false);
              }}
              className="w-full px-3 py-2.5 rounded-md bg-canvas border border-border text-[13px] text-on-surface"
            >
              {hubs.map((hub) => {
                const fill = Math.round(
                  isHazard
                    ? (hub.redKg / hub.redCapacityKg) * 100
                    : (hub.greenKg / hub.greenCapacityKg) * 100,
                );
                return (
                  <option key={hub.id} value={hub.id}>
                    {hub.name} — {hub.area} ({isHazard ? 'Red' : 'Green'} bin {fill}% full)
                  </option>
                );
              })}
            </select>
          </div>

          {activeHub && (
            <div className="pt-2 pb-3 border-y border-border flex items-center justify-between text-[12px] tabular-nums">
              <span className="text-on-surface-secondary">
                Estimated drop-off weight
              </span>
              <span className="font-semibold text-on-surface">
                {selectedPreset.weightKg.toFixed(2)} kg added to{' '}
                {isHazard ? 'Red' : 'Green'} bin
              </span>
            </div>
          )}

          {submitted ? (
            <div className="p-4 rounded-lg bg-primary-soft border border-primary-border flex flex-col gap-2.5">
              <div className="flex items-center gap-2 text-primary-hover font-semibold text-[14px]">
                <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                <span>Drop-off recorded · +{selectedPreset.points} pts credited</span>
              </div>
              <p className="text-[12px] text-on-surface-secondary">
                {activeHub?.name} bin weight has synced live to the Partner Portal monitor.
              </p>
              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={onGoToImpact}
                  className="px-4 py-2 rounded-md bg-primary-btn hover:bg-primary-hover text-on-primary text-[12px] font-semibold cursor-pointer"
                >
                  Spend Points in Store
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setUploadedPreview(null);
                    setPhotoLabel(undefined);
                  }}
                  className="px-3 py-2 rounded-md border border-border bg-surface text-on-surface text-[12px] font-semibold hover:bg-surface-subtle cursor-pointer"
                >
                  Log Another
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleConfirm}
              className="w-full py-2.5 px-4 rounded-md bg-primary-btn hover:bg-primary-hover text-on-primary text-[13px] font-semibold cursor-pointer"
            >
              Confirm Drop-Off &amp; Earn {selectedPreset.points} pts
            </button>
          )}
        </aside>
      </div>
    </main>
  );
}
