import React from 'react';
import {
  ShieldCheck,
  Database,
  RotateCcw,
  Maximize2,
  Minimize2,
  Bell,
  UserCog,
} from 'lucide-react';
import type { UserRole } from '../../types/qshield';

interface TopHeaderProps {
  pqcReady: boolean;
  qiskitAvailable: boolean;
  eventCount: number;
  currentRole: UserRole;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
  onOpenDocs: () => void;
  onResetDemo: () => void;
  onFocusEvents: () => void;
  onOpenRoleSettings: () => void;
}

export const TopHeader: React.FC<TopHeaderProps> = ({
  pqcReady,
  qiskitAvailable,
  eventCount,
  currentRole,
  isFullscreen,
  onToggleFullscreen,
  onOpenDocs,
  onResetDemo,
  onFocusEvents,
  onOpenRoleSettings,
}) => {
  return (
    <header className="h-14 shrink-0 bg-white border-b border-[#E2E8F0] px-3 sm:px-4 lg:px-5 flex items-center justify-between gap-2 sm:gap-3">
      {/* Left: Brand Identity */}
      <div className="flex items-center gap-2 min-w-0">
        <div className="w-8 h-8 rounded-lg bg-[#172554] text-white flex items-center justify-center shrink-0">
          <ShieldCheck className="w-4.5 h-4.5" aria-hidden="true" />
        </div>
        <div className="flex items-baseline gap-2 min-w-0">
          <span className="font-display text-sm sm:text-base font-bold tracking-tight text-[#172554] whitespace-nowrap shrink-0">
            Q-SHIELD AI
          </span>
          <span className="hidden xl:inline text-xs text-[#64748B] whitespace-nowrap">
            Quantum Risk &amp; Transaction Security
          </span>
        </div>
      </div>

      {/* Center: Organization & Role Context */}
      <div className="hidden md:flex items-center gap-2 text-xs text-[#64748B] whitespace-nowrap shrink-0">
        <span className="font-medium text-[#172554]">ABC National Bank</span>
        <span aria-hidden="true">·</span>
        <span>Demo Mode</span>
      </div>

      {/* Right: Engine States & Essential Controls */}
      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
        <div className="hidden lg:flex items-center gap-2.5 pr-2 border-r border-[#E2E8F0] text-xs whitespace-nowrap">
          <span className="text-[#16A34A] font-medium">
            {pqcReady ? 'PQC: ML-KEM-768' : 'PQC: Demo Sim'}
          </span>
          <span className="text-[#CBD5E1]" aria-hidden="true">|</span>
          <span className="text-[#7C3AED] font-medium">
            {qiskitAvailable ? 'Quantum: Qiskit Aer' : 'Quantum: Statevector Sim'}
          </span>
        </div>

        <button
          type="button"
          onClick={onOpenRoleSettings}
          aria-label={`Active role: ${currentRole}. Open RBAC settings`}
          className="inline-flex items-center gap-1 px-2 sm:px-2.5 py-1.5 text-[11px] sm:text-xs font-semibold text-[#172554] bg-[#EFF6FF] hover:bg-[#DBEAFE] border border-[#BFDBFE] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <UserCog className="w-3.5 h-3.5 text-[#2563EB]" aria-hidden="true" />
          <span>{currentRole}</span>
        </button>

        <button
          type="button"
          onClick={onFocusEvents}
          aria-label={`Security notifications (${eventCount} events)`}
          className="relative inline-flex items-center gap-1 px-2 sm:px-2.5 py-1.5 text-xs font-medium text-[#172554] bg-[#F8FAFC] hover:bg-[#EFF6FF] border border-[#E2E8F0] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Bell className="w-3.5 h-3.5 text-[#2563EB]" aria-hidden="true" />
          <span className="tabular-nums">{eventCount}</span>
        </button>

        <button
          type="button"
          onClick={onOpenDocs}
          aria-label="Schema and Research"
          className="inline-flex items-center gap-1.5 px-2 sm:px-2.5 py-1.5 text-xs font-medium text-[#172554] bg-[#F8FAFC] hover:bg-[#EFF6FF] border border-[#E2E8F0] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Database className="w-3.5 h-3.5 text-[#0D9488]" aria-hidden="true" />
          <span className="hidden sm:inline">Schema</span>
        </button>

        <button
          type="button"
          onClick={onResetDemo}
          aria-label="Reset demo workspace"
          className="inline-flex items-center gap-1.5 px-2 sm:px-2.5 py-1.5 text-xs font-medium text-[#64748B] hover:text-[#172554] bg-white hover:bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          <span className="hidden xl:inline">Reset</span>
        </button>

        <button
          type="button"
          onClick={onToggleFullscreen}
          aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
          className="hidden sm:inline-flex items-center justify-center w-8 h-8 text-[#172554] bg-[#F8FAFC] hover:bg-[#EFF6FF] border border-[#E2E8F0] rounded-lg transition-colors shrink-0 cursor-pointer"
        >
          {isFullscreen ? (
            <Minimize2 className="w-3.5 h-3.5" aria-hidden="true" />
          ) : (
            <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
          )}
        </button>
      </div>
    </header>
  );
};
