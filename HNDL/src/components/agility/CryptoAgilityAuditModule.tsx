import React from 'react';
import {
  CheckCircle2,
  GitCommitHorizontal,
  History,
  Link2,
  ShieldAlert,
} from 'lucide-react';
import type {
  CryptoChangeHistoryRecord,
  TamperEvidentAuditEntry,
} from '../../types/qshield';

interface CryptoAgilityAuditModuleProps {
  changeHistory: CryptoChangeHistoryRecord[];
  auditLogs: TamperEvidentAuditEntry[];
  auditChainValid: boolean;
}

export const CryptoAgilityAuditModule: React.FC<CryptoAgilityAuditModuleProps> = ({
  changeHistory,
  auditLogs,
  auditChainValid,
}) => {
  return (
    <div className="p-4 lg:p-6 space-y-4 max-w-[1440px] mx-auto">
      {/* Header */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-xs">
            <span className="font-semibold text-[#2563EB]">
              Module 4 · Crypto-Agility &amp; Audit Center
            </span>
            <span className="text-[#CBD5E1]" aria-hidden="true">·</span>
            <span className="text-[#0D9488] font-medium">
              REAL IMPLEMENTATION · SHA-256 Hash-Chained Audit Trail
            </span>
          </div>
          <h1 className="font-display text-lg font-bold text-[#172554] mt-0.5">
            Cryptographic Change History &amp; Tamper-Evident Audit Logs
          </h1>
          <p className="text-xs text-[#64748B]">
            Tracks every algorithm transition, approval decision, transaction authorization, and security action with cryptographic chain links.
          </p>
        </div>

        <div
          className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-semibold ${
            auditChainValid
              ? 'bg-[#F0FDF4] border-[#BBF7D0] text-[#166534]'
              : 'bg-[#FEF2F2] border-[#FECACA] text-[#991B1B]'
          }`}
        >
          {auditChainValid ? (
            <CheckCircle2 className="w-4 h-4 text-[#16A34A]" aria-hidden="true" />
          ) : (
            <ShieldAlert className="w-4 h-4 text-[#DC2626]" aria-hidden="true" />
          )}
          <span>
            {auditChainValid
              ? `SHA-256 Hash Chain Verified (${auditLogs.length} entries)`
              : 'Audit Hash Chain Verification Failed'}
          </span>
        </div>
      </div>

      {/* Cryptographic Change History + Timeline */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-8 bg-white border border-[#E2E8F0] rounded-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-[#E2E8F0] flex items-center justify-between">
            <h2 className="font-display text-sm font-semibold text-[#172554] flex items-center gap-1.5">
              <History className="w-4 h-4 text-[#2563EB]" aria-hidden="true" />
              Cryptographic Algorithm Change History
            </h2>
            <span className="text-[11px] text-[#64748B] tabular-nums">
              {changeHistory.length} transitions
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#64748B]">
                <tr>
                  <th className="py-2 px-3 font-medium">System</th>
                  <th className="py-2 px-3 font-medium">Previous → Replacement</th>
                  <th className="py-2 px-3 font-medium">User &amp; Approval</th>
                  <th className="py-2 px-3 font-medium">Reason &amp; Verification</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {changeHistory.map((ch) => (
                  <tr key={ch.changeId} className="hover:bg-[#F8FAFC]">
                    <td className="py-2.5 px-3">
                      <div className="font-semibold text-[#172554]">{ch.systemName}</div>
                      <div className="text-[10.5px] font-mono text-[#64748B] tabular-nums">
                        {ch.changeId} · {new Date(ch.changedAtMs).toLocaleString()}
                      </div>
                    </td>
                    <td className="py-2.5 px-3">
                      <div className="font-mono text-[#DC2626] text-[11px]">
                        {ch.previousAlgorithm}
                      </div>
                      <div className="font-mono font-semibold text-[#16A34A] text-[11px]">
                        → {ch.replacementAlgorithm}
                      </div>
                    </td>
                    <td className="py-2.5 px-3">
                      <div className="text-[#172554] font-medium">{ch.responsibleUser}</div>
                      <div className="text-[11px] text-[#0D9488] font-medium">
                        {ch.approvalStatus}
                      </div>
                    </td>
                    <td className="py-2.5 px-3 max-w-[260px]">
                      <div className="text-[#172554]">{ch.migrationReason}</div>
                      <div className="text-[11px] text-[#64748B]">{ch.verificationResult}</div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Interactive Crypto-Agility Timeline */}
        <div className="lg:col-span-4 bg-white border border-[#E2E8F0] rounded-xl p-4 space-y-3">
          <h2 className="font-display text-sm font-semibold text-[#172554] flex items-center gap-1.5">
            <GitCommitHorizontal className="w-4 h-4 text-[#7C3AED]" aria-hidden="true" />
            Crypto-Agility Transition Timeline
          </h2>
          <div className="space-y-3 max-h-80 overflow-y-auto pr-1 qshield-scroll">
            {changeHistory.map((ch) => (
              <div
                key={ch.changeId}
                className="p-2.5 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] space-y-1"
              >
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-semibold text-[#172554]">{ch.systemName}</span>
                  <span className="font-mono text-[#64748B] tabular-nums">
                    {new Date(ch.changedAtMs).toLocaleDateString()}
                  </span>
                </div>
                <div className="text-[11px] font-mono text-[#2563EB]">
                  {ch.previousAlgorithm} → {ch.replacementAlgorithm}
                </div>
                <div className="text-[11px] text-[#64748B]">{ch.verificationResult}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Tamper-Evident Hash-Chained Audit Log */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden">
        <div className="px-4 py-3 border-b border-[#E2E8F0] flex items-center justify-between">
          <h2 className="font-display text-sm font-semibold text-[#172554] flex items-center gap-1.5">
            <Link2 className="w-4 h-4 text-[#0D9488]" aria-hidden="true" />
            Tamper-Evident Security Audit Logs (SHA-256 Chain)
          </h2>
          <span className="text-[11px] text-[#64748B] tabular-nums">
            Showing latest {auditLogs.length} entries
          </span>
        </div>
        <div className="overflow-x-auto max-h-80">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#64748B] sticky top-0">
              <tr>
                <th className="py-2 px-3 font-medium">Seq</th>
                <th className="py-2 px-3 font-medium">Action &amp; Actor</th>
                <th className="py-2 px-3 font-medium">Outcome</th>
                <th className="py-2 px-3 font-medium">Detail</th>
                <th className="py-2 px-3 font-medium">Prev Hash → Entry Hash (SHA-256)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {auditLogs.map((entry) => (
                <tr key={entry.auditId} className="hover:bg-[#F8FAFC]">
                  <td className="py-2 px-3 font-mono text-[#64748B] tabular-nums">
                    #{entry.sequence}
                  </td>
                  <td className="py-2 px-3">
                    <div className="font-mono font-semibold text-[#172554] text-[11px]">
                      {entry.action}
                    </div>
                    <div className="text-[11px] text-[#64748B]">
                      {entry.actor} ({entry.actorRole})
                    </div>
                  </td>
                  <td className="py-2 px-3">
                    <span
                      className={`text-[11px] font-semibold ${
                        entry.outcome === 'SUCCESS'
                          ? 'text-[#16A34A]'
                          : entry.outcome === 'REJECTED'
                            ? 'text-[#DC2626]'
                            : 'text-[#2563EB]'
                      }`}
                    >
                      {entry.outcome}
                    </span>
                  </td>
                  <td className="py-2 px-3 max-w-[280px] text-[#172554]">
                    {entry.detail}
                  </td>
                  <td className="py-2 px-3 font-mono text-[10.5px] text-[#64748B] tabular-nums">
                    <div>prev: {entry.prevHashSha256.slice(0, 14)}…</div>
                    <div className="text-[#172554]">hash: {entry.entryHashSha256.slice(0, 14)}…</div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
