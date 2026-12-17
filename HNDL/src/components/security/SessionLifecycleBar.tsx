import React from 'react';
import { Check, Eraser } from 'lucide-react';
import type {
  CryptoSessionRecord,
  SessionLifecycleStatus,
} from '../../types/qshield';

interface SessionLifecycleBarProps {
  session: CryptoSessionRecord | null;
}

const SESSION_STAGES: Array<{ key: SessionLifecycleStatus; label: string }> = [
  { key: 'SESSION_CREATED', label: 'Session Created' },
  { key: 'KEY_ESTABLISHED', label: 'Key Established' },
  { key: 'TRANSACTION_PROTECTED', label: 'Protected' },
  { key: 'TRANSACTION_COMPLETED', label: 'Completed' },
  { key: 'SESSION_CLOSED', label: 'Closed' },
  { key: 'KEY_MATERIAL_ERASED', label: 'Keys Zeroized' },
];

export const SessionLifecycleBar: React.FC<SessionLifecycleBarProps> = ({
  session,
}) => {
  const currentStatus = session?.status ?? 'IDLE';
  const currentIdx = SESSION_STAGES.findIndex((s) => s.key === currentStatus);

  return (
    <section
      aria-label="Cryptographic Session Lifecycle"
      className="bg-white border border-[#E2E8F0] rounded-xl p-3.5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#E2E8F0]">
        <div>
          <h2 className="font-display text-sm font-semibold text-[#172554]">
            Cryptographic Session Lifecycle
          </h2>
          <p className="text-[11px] text-[#64748B]">
            Per-transaction ephemeral session · separate from token expiration
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs font-mono text-[#64748B] tabular-nums">
          <span>{session ? session.sessionId : 'SES-STANDBY'}</span>
          {session?.ephemeralKeysErased && (
            <span className="inline-flex items-center gap-1 text-[#0D9488] font-sans font-medium">
              <Eraser className="w-3.5 h-3.5" aria-hidden="true" />
              Memory Zeroized
            </span>
          )}
        </div>
      </div>

      <div className="pt-2.5 grid grid-cols-3 sm:grid-cols-6 gap-1.5">
        {SESSION_STAGES.map((stage, idx) => {
          const done = currentIdx >= idx;
          return (
            <div
              key={stage.key}
              className={`px-2 py-1.5 rounded-lg border text-xs transition-colors ${
                done
                  ? 'bg-[#EFF6FF] border-[#BFDBFE] text-[#172554]'
                  : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#64748B]'
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <span className="font-mono text-[10px] tabular-nums">
                  0{idx + 1}
                </span>
                {done && (
                  <Check
                    className="w-3 h-3 text-[#2563EB] shrink-0"
                    aria-hidden="true"
                  />
                )}
              </div>
              <div className="mt-0.5 font-medium text-[11px] leading-tight">
                {stage.label}
              </div>
            </div>
          );
        })}
      </div>

      <p className="mt-2 text-[11px] text-[#64748B] leading-snug">
        {session?.erasureNote ??
          'Ephemeral ML-KEM-768 and AES-256-GCM keys are scoped per transaction and zeroized in memory on close.'}
      </p>
    </section>
  );
};
