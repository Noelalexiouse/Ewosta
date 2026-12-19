import { Coins, Menu, RotateCcw, X } from 'lucide-react';
import { useState } from 'react';
import { AVATAR_ARJUN_URL } from '../data/seed';
import type { NavRoute, UserRole } from '../types';

interface BrandHeaderProps {
  route: NavRoute;
  role: UserRole;
  points: number;
  onNavigate: (route: NavRoute) => void;
  onRoleChange: (role: UserRole) => void;
  onResetDemo: () => void;
}

const NAV_ITEMS: { id: NavRoute; label: string }[] = [
  { id: 'map', label: 'EV Hub Map' },
  { id: 'scan', label: 'Drop-Off & Sorting' },
  { id: 'impact', label: 'My Impact & Store' },
  { id: 'portal', label: 'Partner Portal' },
];

export function BrandHeader({
  route,
  role,
  points,
  onNavigate,
  onRoleChange,
  onResetDemo,
}: BrandHeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [avatarError, setAvatarError] = useState(false);

  const handleNavClick = (id: NavRoute) => {
    onNavigate(id);
    setMobileOpen(false);
  };

  return (
    <header className="w-full h-16 bg-surface border-b border-border px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 shrink-0 sticky top-0 z-30">
      {/* Zone 1: Brand mark & wordmark */}
      <button
        type="button"
        onClick={() => handleNavClick(role === 'partner' ? 'portal' : 'map')}
        className="flex items-center gap-2 shrink-0 whitespace-nowrap focus-visible:outline-primary rounded-md py-1"
      >
        <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true">
          <circle
            cx="14"
            cy="14"
            r="11.5"
            stroke="#059669"
            strokeWidth="2.2"
            strokeDasharray="52 14"
            strokeLinecap="round"
          />
          <path
            d="M15.5 7.5L10.5 14.5H14.5L12.5 20.5L17.5 13.5H13.5L15.5 7.5Z"
            fill="#059669"
          />
        </svg>
        <span className="font-headline text-[18px] font-bold leading-6 tracking-tight text-on-surface">
          EWOSTA
        </span>
      </button>

      {/* Zone 2: Primary navigation tabs (Desktop) */}
      <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-7 h-full">
        {NAV_ITEMS.map((item) => {
          const active = route === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavClick(item.id)}
              aria-current={active ? 'page' : undefined}
              className={`h-full inline-flex items-center px-1 border-b-2 text-[13px] font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'border-primary text-on-surface'
                  : 'border-transparent text-on-surface-secondary hover:text-on-surface'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>

      {/* Zone 3: Points, Role switcher, Profile */}
      <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
        <button
          type="button"
          onClick={() => handleNavClick('impact')}
          title="View your impact and rewards balance"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-primary-soft text-primary-hover border border-primary-border text-[12px] font-semibold tabular-nums whitespace-nowrap shrink-0 hover:bg-[#d1fae5] cursor-pointer"
        >
          <Coins className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
          <span>{points.toLocaleString()} pts</span>
        </button>

        <button
          type="button"
          onClick={onResetDemo}
          aria-label="Reset demo data"
          title="Reset demo data"
          className="inline-flex items-center justify-center w-9 h-9 rounded-md border border-border text-on-surface-secondary hover:bg-surface-subtle hover:text-on-surface cursor-pointer shrink-0"
        >
          <RotateCcw className="w-4 h-4" aria-hidden="true" />
        </button>

        <div
          className="hidden sm:inline-flex items-center bg-surface-subtle p-1 rounded-md border border-border"
          role="group"
          aria-label="Role switcher"
        >
          <button
            type="button"
            onClick={() => onRoleChange('citizen')}
            className={`px-3 py-1 rounded-sm text-[12px] font-medium whitespace-nowrap shrink-0 cursor-pointer ${
              role === 'citizen'
                ? 'bg-surface text-on-surface shadow-xs font-semibold'
                : 'text-on-surface-secondary hover:text-on-surface'
            }`}
          >
            Citizen
          </button>
          <button
            type="button"
            onClick={() => onRoleChange('partner')}
            className={`px-3 py-1 rounded-sm text-[12px] font-medium whitespace-nowrap shrink-0 cursor-pointer ${
              role === 'partner'
                ? 'bg-surface text-on-surface shadow-xs font-semibold'
                : 'text-on-surface-secondary hover:text-on-surface'
            }`}
          >
            Partner
          </button>
        </div>

        <button
          type="button"
          onClick={() => handleNavClick('impact')}
          className="hidden md:inline-flex items-center gap-2 pl-1 pr-3 py-1 rounded-md bg-surface border border-border hover:bg-surface-subtle cursor-pointer shrink-0"
        >
          {!avatarError ? (
            <img
              src={AVATAR_ARJUN_URL}
              alt="Arjun M. profile portrait"
              referrerPolicy="no-referrer"
              onError={() => setAvatarError(true)}
              className="w-7 h-7 rounded-full object-cover shrink-0"
            />
          ) : (
            <span className="w-7 h-7 rounded-full bg-primary-soft text-primary-hover text-[11px] font-bold flex items-center justify-center shrink-0">
              AM
            </span>
          )}
          <span className="text-[12px] font-semibold text-on-surface whitespace-nowrap">
            Arjun M.
          </span>
        </button>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
          aria-expanded={mobileOpen}
          className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-md border border-border text-on-surface hover:bg-surface-subtle cursor-pointer"
        >
          {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
        </button>
      </div>

      {/* Mobile navigation panel */}
      {mobileOpen && (
        <div className="lg:hidden absolute left-0 right-0 top-16 bg-surface border-b border-border shadow-md px-4 py-3 flex flex-col gap-2 z-40">
          {NAV_ITEMS.map((item) => {
            const active = route === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`w-full text-left px-3 py-2.5 rounded-md text-[14px] font-semibold ${
                  active
                    ? 'bg-primary-soft text-primary-hover'
                    : 'text-on-surface-secondary hover:bg-surface-subtle hover:text-on-surface'
                }`}
              >
                {item.label}
              </button>
            );
          })}
          <div className="pt-2 border-t border-border flex items-center justify-between gap-2">
            <span className="text-[12px] text-on-surface-secondary font-medium">View mode</span>
            <div className="inline-flex items-center bg-surface-subtle p-1 rounded-md border border-border">
              <button
                type="button"
                onClick={() => {
                  onRoleChange('citizen');
                  setMobileOpen(false);
                }}
                className={`px-3 py-1 rounded-sm text-[12px] font-medium ${
                  role === 'citizen'
                    ? 'bg-surface text-on-surface shadow-xs font-semibold'
                    : 'text-on-surface-secondary'
                }`}
              >
                Citizen
              </button>
              <button
                type="button"
                onClick={() => {
                  onRoleChange('partner');
                  setMobileOpen(false);
                }}
                className={`px-3 py-1 rounded-sm text-[12px] font-medium ${
                  role === 'partner'
                    ? 'bg-surface text-on-surface shadow-xs font-semibold'
                    : 'text-on-surface-secondary'
                }`}
              >
                Partner
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
