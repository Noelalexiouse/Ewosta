import { useEffect, useState } from 'react';
import { INITIAL_STATE } from '../data/seed';
import type {
  BinStream,
  CollectionLog,
  DropOffRecord,
  EwostaState,
  PartnerOrg,
  RewardCategory,
  RewardItem,
} from '../types';

const STORAGE_KEY = 'ewosta_portal_state_v1';

function loadInitialState(): EwostaState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_STATE;
    const parsed = JSON.parse(raw) as EwostaState;
    if (!parsed || !Array.isArray(parsed.hubs) || !Array.isArray(parsed.rewards)) {
      return INITIAL_STATE;
    }
    return parsed;
  } catch {
    return INITIAL_STATE;
  }
}

export function useEwostaState() {
  const [state, setState] = useState<EwostaState>(loadInitialState);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const schedulePickup = (hubId: string, slot: string) => {
    setState((prev) => ({
      ...prev,
      hubs: prev.hubs.map((hub) =>
        hub.id === hubId
          ? { ...hub, status: 'scheduled', scheduledSlot: slot }
          : hub,
      ),
    }));
  };

  const markCollected = (hubId: string) => {
    let collectedSummary: CollectionLog | null = null;

    setState((prev) => {
      const target = prev.hubs.find((h) => h.id === hubId);
      if (!target) return prev;

      const totalCollectedKg = Number((target.redKg + target.greenKg).toFixed(1));
      const log: CollectionLog = {
        id: `col-${Date.now()}`,
        hubId: target.id,
        hubName: target.name,
        area: target.area,
        redCollectedKg: Number(target.redKg.toFixed(1)),
        greenCollectedKg: Number(target.greenKg.toFixed(1)),
        totalCollectedKg,
        collectedBy: 'EcoMetal Van KL-07-CT-4812',
        manifestCode: `EPR-2026-${Math.floor(1200 + Math.random() * 800)}`,
        timestamp: 'Just now',
      };
      collectedSummary = log;

      return {
        ...prev,
        hubs: prev.hubs.map((hub) =>
          hub.id === hubId
            ? {
                ...hub,
                redKg: 2.5,
                greenKg: 4.0,
                batteriesKg: 1.4,
                screensKg: 1.1,
                cablesKg: 2.2,
                peripheralsKg: 1.8,
                status: 'healthy',
                scheduledSlot: undefined,
                lastCollectedAt: 'Just now',
              }
            : hub,
        ),
        collectionLogs: [log, ...prev.collectionLogs],
      };
    });

    return collectedSummary;
  };

  const publishReward = (payload: {
    title: string;
    category: RewardCategory;
    pointsCost: number;
    stockQty: number;
    sponsor?: string;
    description?: string;
  }): RewardItem => {
    const newReward: RewardItem = {
      id: `rew-${Date.now()}`,
      title: payload.title.trim(),
      sponsor: payload.sponsor?.trim() || 'EcoMetal Recyclers Pvt. Ltd.',
      category: payload.category,
      pointsCost: Math.max(10, Math.round(payload.pointsCost)),
      stockQty: Math.max(1, Math.round(payload.stockQty)),
      description:
        payload.description?.trim() ||
        'Sponsored partner reward synced live from the EWOSTA Partner Portal.',
      active: true,
      publishedAt: 'Just published',
      redeemedCount: 0,
    };

    setState((prev) => ({
      ...prev,
      rewards: [newReward, ...prev.rewards],
    }));

    return newReward;
  };

  const toggleRewardActive = (rewardId: string) => {
    setState((prev) => ({
      ...prev,
      rewards: prev.rewards.map((r) =>
        r.id === rewardId ? { ...r, active: !r.active } : r,
      ),
    }));
  };

  const updateRewardStock = (rewardId: string, delta: number) => {
    setState((prev) => ({
      ...prev,
      rewards: prev.rewards.map((r) =>
        r.id === rewardId ? { ...r, stockQty: Math.max(0, r.stockQty + delta) } : r,
      ),
    }));
  };

  const deleteReward = (rewardId: string) => {
    setState((prev) => ({
      ...prev,
      rewards: prev.rewards.filter((r) => r.id !== rewardId),
    }));
  };

  const redeemReward = (rewardId: string): { ok: boolean; reason?: string; code?: string } => {
    const reward = state.rewards.find((r) => r.id === rewardId);
    if (!reward) return { ok: false, reason: 'Reward not found.' };
    if (!reward.active || reward.stockQty <= 0) {
      return { ok: false, reason: 'This reward is currently out of stock.' };
    }
    if (state.points < reward.pointsCost) {
      return {
        ok: false,
        reason: `You need ${reward.pointsCost - state.points} more points.`,
      };
    }

    const prefix =
      reward.category === 'EV Credits'
        ? 'EV'
        : reward.category === 'Eco Swag'
          ? 'ECO'
          : 'VCH';
    const code = `EWO-${prefix}-${Math.floor(1000 + Math.random() * 8999)}`;

    setState((prev) => ({
      ...prev,
      points: prev.points - reward.pointsCost,
      rewards: prev.rewards.map((r) =>
        r.id === rewardId
          ? { ...r, stockQty: r.stockQty - 1, redeemedCount: r.redeemedCount + 1 }
          : r,
      ),
      redemptions: [
        {
          id: `rdm-${Date.now()}`,
          rewardId: reward.id,
          title: reward.title,
          category: reward.category,
          pointsCost: reward.pointsCost,
          code,
          redeemedAt: 'Just now',
        },
        ...prev.redemptions,
      ],
    }));

    return { ok: true, code };
  };

  const recordDropOff = (payload: {
    hubId: string;
    itemName: string;
    subCategory: 'batteries' | 'screens' | 'cables' | 'peripherals';
    stream: BinStream;
    weightKg: number;
    pointsEarned: number;
    photoLabel?: string;
  }) => {
    const hub = state.hubs.find((h) => h.id === payload.hubId);
    if (!hub) return;

    const record: DropOffRecord = {
      id: `drop-${Date.now()}`,
      hubId: hub.id,
      hubName: `${hub.name} — ${hub.area}`,
      itemName: payload.itemName,
      subCategory: payload.subCategory,
      stream: payload.stream,
      weightKg: payload.weightKg,
      pointsEarned: payload.pointsEarned,
      timestamp: 'Just now',
      photoLabel: payload.photoLabel,
    };

    setState((prev) => ({
      ...prev,
      points: prev.points + payload.pointsEarned,
      dropOffs: [record, ...prev.dropOffs],
      hubs: prev.hubs.map((h) => {
        if (h.id !== payload.hubId) return h;
        const nextRed =
          payload.stream === 'hazardous'
            ? Math.min(h.redCapacityKg, Number((h.redKg + payload.weightKg).toFixed(2)))
            : h.redKg;
        const nextGreen =
          payload.stream === 'non-hazardous'
            ? Math.min(h.greenCapacityKg, Number((h.greenKg + payload.weightKg).toFixed(2)))
            : h.greenKg;
        const redPct = (nextRed / h.redCapacityKg) * 100;
        const greenPct = (nextGreen / h.greenCapacityKg) * 100;
        const nextStatus =
          h.status === 'scheduled'
            ? 'scheduled'
            : redPct >= 75 || greenPct >= 75
              ? 'needs-pickup'
              : 'healthy';

        return {
          ...h,
          redKg: nextRed,
          greenKg: nextGreen,
          batteriesKg:
            payload.subCategory === 'batteries'
              ? Number((h.batteriesKg + payload.weightKg).toFixed(2))
              : h.batteriesKg,
          screensKg:
            payload.subCategory === 'screens'
              ? Number((h.screensKg + payload.weightKg).toFixed(2))
              : h.screensKg,
          cablesKg:
            payload.subCategory === 'cables'
              ? Number((h.cablesKg + payload.weightKg).toFixed(2))
              : h.cablesKg,
          peripheralsKg:
            payload.subCategory === 'peripherals'
              ? Number((h.peripheralsKg + payload.weightKg).toFixed(2))
              : h.peripheralsKg,
          status: nextStatus,
        };
      }),
    }));
  };

  const registerPartner = (payload: {
    name: string;
    cpcbId: string;
    type: PartnerOrg['type'];
    hubsCovered: number;
    contactEmail: string;
    specializations: string[];
  }): PartnerOrg => {
    const partner: PartnerOrg = {
      id: `prt-${Date.now()}`,
      name: payload.name.trim(),
      cpcbId: payload.cpcbId.trim().toUpperCase(),
      type: payload.type,
      hubsCovered: Math.max(1, payload.hubsCovered),
      contactEmail: payload.contactEmail.trim(),
      specializations: payload.specializations,
      status: 'Verification Pending',
      joinedAt: 'Just now',
    };

    setState((prev) => ({
      ...prev,
      partners: [partner, ...prev.partners],
    }));

    return partner;
  };

  const resetDemoState = () => {
    setState(INITIAL_STATE);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  return {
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
  };
}
