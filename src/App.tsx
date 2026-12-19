/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { CheckCircle2, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { BrandHeader } from './components/BrandHeader';
import { EvHubMapView } from './components/EvHubMapView';
import { ImpactStoreView } from './components/ImpactStoreView';
import { PartnerPortal } from './components/PartnerPortal';
import { ScanDropOffView } from './components/ScanDropOffView';
import { useEwostaState } from './hooks/useEwostaState';
import type { NavRoute, UserRole } from './types';

export default function App() {
  const {
    state,
    schedulePickup,
    markCollected,
    publishReward,
    toggleRewardActive,
    updateRewardStock,
    deleteReward,
    redeemReward,
    recordDropOff,
    registerPartner,
    resetDemoState,
  } = useEwostaState();

  const [route, setRoute] = useState<NavRoute>('portal');
  const [role, setRole] = useState<UserRole>('partner');
  const [preselectedHubId, setPreselectedHubId] = useState<string | undefined>(undefined);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 4200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const handleNavigate = (nextRoute: NavRoute) => {
    setRoute(nextRoute);
    setRole(nextRoute === 'portal' ? 'partner' : 'citizen');
  };

  const handleRoleChange = (nextRole: UserRole) => {
    setRole(nextRole);
    setRoute(nextRole === 'partner' ? 'portal' : 'map');
  };

  const handleDropOffFromMap = (hubId: string) => {
    setPreselectedHubId(hubId);
    setRoute('scan');
    setRole('citizen');
  };

  const handleRedeem = (rewardId: string) => {
    const res = redeemReward(rewardId);
    if (res.ok) {
      setToast(`Reward redeemed! Voucher code ${res.code} added to My Vouchers.`);
    } else if (res.reason) {
      setToast(res.reason);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-canvas text-on-surface">
      <BrandHeader
        route={route}
        role={role}
        points={state.points}
        onNavigate={handleNavigate}
        onRoleChange={handleRoleChange}
        onResetDemo={() => {
          if (!window.confirm('Reset all EWOSTA demo data to its starting state?')) return;
          resetDemoState();
          setRoute('portal');
          setRole('partner');
          setPreselectedHubId(undefined);
          setToast('Demo data reset to its starting state.');
        }}
      />

      <div className="flex-1">
        {route === 'portal' && (
          <PartnerPortal
            hubs={state.hubs}
            rewards={state.rewards}
            logs={state.collectionLogs}
            partners={state.partners}
            onSchedulePickup={schedulePickup}
            onMarkCollected={markCollected}
            onPublishReward={publishReward}
            onToggleRewardActive={toggleRewardActive}
            onAdjustRewardStock={updateRewardStock}
            onDeleteReward={deleteReward}
            onRegisterPartner={registerPartner}
            onOpenStorePreview={() => handleNavigate('impact')}
            onNotify={setToast}
          />
        )}

        {route === 'map' && (
          <EvHubMapView hubs={state.hubs} onDropOffAtHub={handleDropOffFromMap} />
        )}

        {route === 'scan' && (
          <ScanDropOffView
            key={preselectedHubId ?? 'default'}
            hubs={state.hubs}
            initialHubId={preselectedHubId}
            onConfirmDropOff={(payload) => {
              recordDropOff(payload);
              setToast(`Drop-off logged! +${payload.pointsEarned} pts credited.`);
            }}
            onGoToImpact={() => handleNavigate('impact')}
          />
        )}

        {route === 'impact' && (
          <ImpactStoreView
            points={state.points}
            rewards={state.rewards}
            redemptions={state.redemptions}
            dropOffs={state.dropOffs}
            onRedeem={handleRedeem}
          />
        )}
      </div>

      {/* Quiet Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 max-w-sm bg-on-surface text-white px-4 py-3 rounded-lg shadow-lg flex items-center gap-2.5 text-[13px] font-medium"
        >
          <CheckCircle2 className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
          <span className="flex-1">{toast}</span>
          <button
            type="button"
            aria-label="Dismiss notification"
            onClick={() => setToast(null)}
            className="text-slate-300 hover:text-white cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
