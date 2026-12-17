import React, { useState } from 'react';
import {
  AlertTriangle,
  Archive,
  Ban,
  Eye,
  FileWarning,
  ShieldAlert,
  ShieldCheck,
  Swords,
} from 'lucide-react';
import type {
  CapturedTrafficRecord,
  TamperSimulationResult,
} from '../../types/qshield';

interface HndlAttackerLabProps {
  capturedTraffic: CapturedTrafficRecord[];
  lastTamperTest?: TamperSimulationResult | null;
  onAttemptReplay: (captureId?: string) => void;
  onSimulateTampering?: (originalAmountInr?: number, tamperedAmountInr?: number) => void;
}

const TIMELINE_STEPS = [
  'Transaction Created',
  'Token Issued',
  'PQC + AES Encrypted',
  'Traffic Harvested',
  'Token Expired / Used',
  'Replay / Tamper Blocked',
  'Ciphertext Retained',
];

export const HndlAttackerLab: React.FC<HndlAttackerLabProps> = ({
  capturedTraffic,
  lastTamperTest,
  onAttemptReplay,
  onSimulateTampering,
}) => {
  const [showCiphertext, setShowCiphertext] = useState(true);
  const [tamperAmount, setTamperAmount] = useState(50000);
  const latest = capturedTraffic[0] ?? null;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E2E8F0]">
        <div>
          <h3 className="font-display text-sm font-semibold text-[#172554]">
            HNDL Attacker Lab — Scenarios A, B &amp; C (Simulation)
          </h3>
          <p className="text-xs text-[#64748B]">
            Demonstrates ciphertext harvesting (A), one-time token replay rejection (B), and AES-256-GCM AAD tamper detection (C).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowCiphertext((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#172554] bg-white hover:bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
          >
            <Eye className="w-3.5 h-3.5" aria-hidden="true" />
            {showCiphertext ? 'Hide Ciphertext' : 'Inspect Ciphertext'}
          </button>

          <button
            type="button"
            disabled={!latest}
            onClick={() => onAttemptReplay(latest?.captureId)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#DC2626] hover:bg-[#B91C1C] disabled:opacity-50 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
          >
            <Swords className="w-3.5 h-3.5" aria-hidden="true" />
            Scenario B: Attempt Replay
          </button>

          {onSimulateTampering && (
            <button
              type="button"
              onClick={() => onSimulateTampering(5000, tamperAmount)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#D97706] hover:bg-[#B45309] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
            >
              <FileWarning className="w-3.5 h-3.5" aria-hidden="true" />
              Scenario C: Tamper ₹5,000 → ₹{tamperAmount.toLocaleString('en-IN')}
            </button>
          )}
        </div>
      </div>

      {/* HNDL Timeline */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-1.5">
        {TIMELINE_STEPS.map((label, idx) => {
          const active =
            latest &&
            (idx < 5 ||
              (idx === 5 &&
                (latest.replayAttempts.length > 0 || Boolean(lastTamperTest))) ||
              idx === 6);
          const isAlert =
            idx === 5 &&
            ((latest?.replayAttempts.length ?? 0) > 0 || Boolean(lastTamperTest));
          const isWarning = idx === 6 && Boolean(latest);
          return (
            <div
              key={label}
              className={`p-2 rounded-lg border text-[11px] leading-tight transition-colors ${
                isAlert
                  ? 'bg-[#FEF2F2] border-[#FECACA] text-[#991B1B]'
                  : isWarning
                    ? 'bg-[#FFFBEB] border-[#FDE68A] text-[#92400E]'
                    : active
                      ? 'bg-[#EFF6FF] border-[#BFDBFE] text-[#172554]'
                      : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#64748B]'
              }`}
            >
              <div className="font-mono text-[10px] opacity-75">0{idx + 1}</div>
              <div className="mt-1 font-medium">{label}</div>
            </div>
          );
        })}
      </div>

      {/* Scenarios A, B, and C */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
        {/* Scenario A: HNDL Retained Ciphertext */}
        <div className="p-3 rounded-lg bg-white border border-[#E2E8F0] space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#172554]">
              <Archive className="w-3.5 h-3.5 text-[#D97706]" aria-hidden="true" />
              Scenario A: Harvest Now, Decrypt Later
            </span>
          </div>
          {!latest ? (
            <p className="text-xs text-[#64748B]">
              Execute a transaction in Rahul&apos;s Mobile Banking app to capture wire traffic.
            </p>
          ) : (
            <>
              <p className="text-[11px] text-[#64748B]">
                Token expiration does not erase captured packets. ML-KEM-768 defends stored ciphertext against future Shor attacks.
              </p>
              {showCiphertext && (
                <div className="p-2 rounded bg-[#F8FAFC] border border-[#E2E8F0] font-mono text-[10px] text-[#172554] break-all max-h-20 overflow-y-auto qshield-scroll">
                  <div>PK: {latest.serverPublicKeyPreview}</div>
                  <div>KEM-CT: {latest.kemCiphertextPreview}</div>
                  <div>AES-CT: {latest.capturedCiphertextBase64}</div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Scenario B: Replay Attack */}
        <div className="p-3 rounded-lg bg-white border border-[#E2E8F0] space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#172554]">
              <Ban className="w-3.5 h-3.5 text-[#DC2626]" aria-hidden="true" />
              Scenario B: Token Replay Attack
            </span>
            {latest && (
              <span className="font-mono text-[11px] font-semibold text-[#172554]">
                {latest.capturedTokenDisplay}
              </span>
            )}
          </div>
          <p className="text-[11px] text-[#64748B]">
            Re-submitting a captured token after consumption or TTL expiry is rejected by server verification.
          </p>
          {latest && latest.replayAttempts.length > 0 ? (
            <div className="p-2 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-[11px] text-[#991B1B] space-y-0.5">
              <div className="font-semibold flex items-center gap-1">
                <ShieldAlert className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                REJECTED ({latest.replayAttempts[0].attemptId})
              </div>
              <div>{latest.replayAttempts[0].reason}</div>
            </div>
          ) : (
            <div className="p-2 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-[11px] text-[#64748B]">
              Use &ldquo;Scenario B: Attempt Replay&rdquo; once traffic is captured.
            </div>
          )}
        </div>

        {/* Scenario C: Transaction Tampering */}
        <div className="p-3 rounded-lg bg-white border border-[#E2E8F0] space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#172554]">
              <FileWarning className="w-3.5 h-3.5 text-[#D97706]" aria-hidden="true" />
              Scenario C: Transaction Tampering
            </span>
            <select
              aria-label="Tampered amount test value"
              value={tamperAmount}
              onChange={(e) => setTamperAmount(Number(e.target.value))}
              className="px-1.5 py-0.5 text-[11px] bg-[#F8FAFC] border border-[#E2E8F0] rounded font-mono"
            >
              <option value={50000}>₹50,000</option>
              <option value={125000}>₹1,25,000</option>
            </select>
          </div>
          <p className="text-[11px] text-[#64748B]">
            Altering ₹5,000 to ₹{tamperAmount.toLocaleString('en-IN')} in transit invalidates the SHA-256 binding digest and AES-256-GCM AAD tag.
          </p>
          {lastTamperTest ? (
            <div className="p-2 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-[11px] text-[#991B1B] space-y-0.5">
              <div className="font-semibold flex items-center gap-1">
                <ShieldAlert className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                TAMPERING REJECTED ({lastTamperTest.testId})
              </div>
              <div className="font-mono text-[10px] truncate">
                Orig: {lastTamperTest.originalBindingDigest.slice(0, 14)}… ≠ Tampered:{' '}
                {lastTamperTest.tamperedBindingDigest.slice(0, 14)}…
              </div>
              <div>{lastTamperTest.reason}</div>
            </div>
          ) : (
            <div className="p-2 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-[11px] text-[#64748B]">
              Click &ldquo;Scenario C: Tamper&rdquo; above to test real AES-256-GCM authentication tag failure.
            </div>
          )}
        </div>
      </div>

      {/* Classical RSA/ECDH vs ML-KEM-768 Comparison */}
      <div className="rounded-lg border border-[#E2E8F0] overflow-hidden">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#64748B]">
            <tr>
              <th className="py-2 px-3 font-medium">Dimension</th>
              <th className="py-2 px-3 font-medium">Classical RSA / ECDH</th>
              <th className="py-2 px-3 font-medium">Q-SHIELD (ML-KEM-768 + Token)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E8F0] bg-white">
            <tr>
              <td className="py-2 px-3 font-medium text-[#172554]">Mathematical Hardness</td>
              <td className="py-2 px-3 text-[#64748B]">Integer factoring / Discrete log</td>
              <td className="py-2 px-3 text-[#172554]">Module-LWE lattice problem (FIPS 203)</td>
            </tr>
            <tr>
              <td className="py-2 px-3 font-medium text-[#172554]">Future Shor&apos;s Risk</td>
              <td className="py-2 px-3 text-[#DC2626] font-medium">
                <span className="inline-flex items-center gap-1">
                  <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                  Vulnerable to fault-tolerant quantum computers
                </span>
              </td>
              <td className="py-2 px-3 text-[#16A34A] font-medium">
                <span className="inline-flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                  Designed to resist known quantum attacks
                </span>
              </td>
            </tr>
            <tr>
              <td className="py-2 px-3 font-medium text-[#172554]">HNDL &amp; Tamper Defence</td>
              <td className="py-2 px-3 text-[#64748B]">Harvested traffic decryptable once CRQC exists</td>
              <td className="py-2 px-3 text-[#172554]">
                Token stops replay; AES-GCM AAD blocks tampering; ML-KEM protects ciphertext
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
};
