import type { CollectionLog, EvHub } from '../types';

function escapeCsvCell(value: string | number): string {
  const str = String(value);
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function downloadEprCsv(hubs: EvHub[], logs: CollectionLog[]): void {
  const header = [
    'Record Type',
    'EV Hub',
    'Area',
    'Red Bin / Hazardous (kg)',
    'Green Bin / Non-Hazardous (kg)',
    'Total Weight (kg)',
    'Red Capacity %',
    'Green Capacity %',
    'Status / Manifest',
    'Timestamp / Slot',
  ];

  const hubRows = hubs.map((h) => [
    'Live Hub Snapshot',
    h.name,
    h.area,
    h.redKg.toFixed(1),
    h.greenKg.toFixed(1),
    (h.redKg + h.greenKg).toFixed(1),
    `${Math.round((h.redKg / h.redCapacityKg) * 100)}%`,
    `${Math.round((h.greenKg / h.greenCapacityKg) * 100)}%`,
    h.status === 'needs-pickup'
      ? 'Needs Pickup'
      : h.status === 'scheduled'
        ? 'Scheduled'
        : 'Healthy',
    h.scheduledSlot ?? h.lastCollectedAt,
  ]);

  const logRows = logs.map((l) => [
    'Collected Manifest',
    l.hubName,
    l.area,
    l.redCollectedKg.toFixed(1),
    l.greenCollectedKg.toFixed(1),
    l.totalCollectedKg.toFixed(1),
    '—',
    '—',
    l.manifestCode,
    l.timestamp,
  ]);

  const csvLines = [header, ...hubRows, ...logRows]
    .map((row) => row.map(escapeCsvCell).join(','))
    .join('\n');

  const blob = new Blob([csvLines], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `ewosta-epr-report-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
