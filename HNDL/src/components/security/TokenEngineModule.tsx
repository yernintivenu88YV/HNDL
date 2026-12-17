import React from 'react';
import { Clock, KeyRound, Lock, TimerOff } from 'lucide-react';
import type {
  TokenLifecycleStatus,
  TokenValiditySeconds,
  TransactionTokenRecord,
} from '../../types/qshield';
import { ALLOWED_TOKEN_VALIDITIES } from '../../lib/tokenRules';

interface TokenEngineModuleProps {
  token: TransactionTokenRecord | null;
  validitySeconds: TokenValiditySeconds;
  nowMs: number;
  onChangeValidity: (sec: TokenValiditySeconds) => void;
  onFastForwardExpiry: () => void;
}

const LIFECYCLE_STEPS: Array<{ key: TokenLifecycleStatus; label: string }> = [
  { key: 'GENERATED', label: 'Generated' },
  { key: 'ACTIVE', label: 'Active' },
  { key: 'AUTHORIZED', label: 'Authorized' },
  { key: 'INVALIDATED', label: 'Invalidated' },
];

export const TokenEngineModule: React.FC<TokenEngineModuleProps> = ({
  token,
  validitySeconds,
  nowMs,
  onChangeValidity,
  onFastForwardExpiry,
}) => {
  const status: TokenLifecycleStatus = token?.status ?? 'IDLE';
  const totalSec = token?.validitySeconds ?? validitySeconds;
  const remainingMs =
    token && (status === 'ACTIVE' || status === 'GENERATED')
      ? Math.max(0, token.expiresAtMs - nowMs)
      : 0;
  const remainingSec = Math.ceil(remainingMs / 1000);
  const progress =
    token && (status === 'ACTIVE' || status === 'GENERATED')
      ? Math.max(0, Math.min(1, remainingMs / (totalSec * 1000)))
      : 0;

  const radius = 28;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - progress);

  const ringColor =
    status === 'EXPIRED'
      ? '#DC2626'
      : status === 'INVALIDATED'
        ? '#0D9488'
        : remainingSec <= 10 && status === 'ACTIVE'
          ? '#D97706'
          : '#2563EB';

  const activeStageIndex =
    status === 'IDLE'
      ? -1
      : status === 'GENERATED'
        ? 0
        : status === 'ACTIVE'
          ? 1
          : status === 'AUTHORIZED'
            ? 2
            : 3;

  return (
    <section
      aria-label="Unique Temporary Token Engine"
      className="bg-white border border-[#E2E8F0] rounded-xl p-3.5 flex flex-col justify-between h-full"
    >
      <div className="flex items-start justify-between gap-2 pb-2 border-b border-[#E2E8F0]">
        <div>
          <h2 className="font-display text-sm font-semibold text-[#172554]">
            Unique Temporary Token Engine
          </h2>
          <p className="text-[11px] text-[#64748B]">
            CSPRNG demo credential · bound to amount, beneficiary &amp; TTL
          </p>
        </div>

        {/* Validity Selector */}
        <div
          role="group"
          aria-label="Token validity window"
          className="flex items-center gap-0.5 p-0.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg shrink-0"
        >
          {ALLOWED_TOKEN_VALIDITIES.map((sec) => (
            <button
              key={sec}
              type="button"
              onClick={() => onChangeValidity(sec)}
              className={`px-2 py-1 text-[11px] font-medium rounded-md transition-colors tabular-nums cursor-pointer whitespace-nowrap ${
                validitySeconds === sec
                  ? 'bg-[#2563EB] text-white'
                  : 'text-[#64748B] hover:text-[#172554]'
              }`}
            >
              {sec}s
            </button>
          ))}
        </div>
      </div>

      {/* Main Countdown & Token Display */}
      <div className="py-2.5 flex items-center gap-3.5">
        <div className="relative w-[68px] h-[68px] shrink-0 flex items-center justify-center">
          <svg
            width="68"
            height="68"
            viewBox="0 0 72 72"
            className="-rotate-90"
            aria-hidden="true"
          >
            <circle
              cx="36"
              cy="36"
              r={radius}
              fill="none"
              stroke="#E2E8F0"
              strokeWidth="5"
            />
            <circle
              cx="36"
              cy="36"
              r={radius}
              fill="none"
              stroke={ringColor}
              strokeWidth="5"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              style={{ transition: 'stroke-dashoffset 250ms linear, stroke 200ms ease' }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="font-mono text-sm font-semibold text-[#172554] tabular-nums">
              {status === 'ACTIVE' || status === 'GENERATED'
                ? `${remainingSec}s`
                : status === 'EXPIRED'
                  ? '0s'
                  : status === 'INVALIDATED'
                    ? 'USED'
                    : `${validitySeconds}s`}
            </span>
          </div>
        </div>

        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs text-[#64748B]">Demo Credential</span>
            <span className="text-[11px] font-medium text-[#64748B] tabular-nums">
              TTL {totalSec}s
            </span>
          </div>
          <div className="flex items-center gap-2">
            <KeyRound className="w-4 h-4 text-[#2563EB] shrink-0" aria-hidden="true" />
            <span
              data-testid="active-token-display"
              className="font-mono text-base font-semibold tracking-wider text-[#172554] tabular-nums"
            >
              {token ? token.displayToken : '---- ----'}
            </span>
            <span
              className={`ml-auto text-xs font-semibold ${
                status === 'EXPIRED'
                  ? 'text-[#DC2626]'
                  : status === 'INVALIDATED'
                    ? 'text-[#0D9488]'
                    : status === 'ACTIVE'
                      ? 'text-[#2563EB]'
                      : 'text-[#64748B]'
              }`}
            >
              {status}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2 text-[11px] text-[#64748B]">
            <span className="font-mono truncate">
              {token
                ? `SHA-256: ${token.tokenHashSha256.slice(0, 14)}…`
                : 'Awaiting transaction binding'}
            </span>
            {status === 'ACTIVE' && (
              <button
                type="button"
                onClick={onFastForwardExpiry}
                className="inline-flex items-center gap-1 text-[#D97706] hover:text-[#B45309] font-medium whitespace-nowrap cursor-pointer"
              >
                <TimerOff className="w-3 h-3" aria-hidden="true" />
                Expire Now
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Lifecycle Stepper */}
      <div className="pt-2 border-t border-[#E2E8F0]">
        <div className="grid grid-cols-4 gap-1.5">
          {LIFECYCLE_STEPS.map((step, idx) => {
            const isExpiredTerminal = status === 'EXPIRED' && idx === 3;
            const isReached = activeStageIndex >= idx;
            return (
              <div key={step.key} className="space-y-1">
                <div
                  className={`h-1.5 rounded-full transition-colors ${
                    isExpiredTerminal
                      ? 'bg-[#DC2626]'
                      : isReached
                        ? status === 'INVALIDATED'
                          ? 'bg-[#0D9488]'
                          : 'bg-[#2563EB]'
                        : 'bg-[#E2E8F0]'
                  }`}
                />
                <div
                  className={`text-[10px] font-medium truncate ${
                    isExpiredTerminal
                      ? 'text-[#DC2626]'
                      : isReached
                        ? 'text-[#172554]'
                        : 'text-[#94A3B8]'
                  }`}
                >
                  {isExpiredTerminal ? 'Expired' : step.label}
                </div>
              </div>
            );
          })}
        </div>
        <div className="mt-1.5 flex items-center gap-1.5 text-[11px] text-[#64748B]">
          <Lock className="w-3 h-3 text-[#64748B] shrink-0" aria-hidden="true" />
          <span>
            Server enforces expiry &amp; one-time use; ciphertext stays intact.
          </span>
        </div>
      </div>
    </section>
  );
};
