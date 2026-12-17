import React, { useEffect, useState } from 'react';
import { BookOpen, Database, ShieldCheck, X } from 'lucide-react';
import type { SystemStateSnapshot } from '../../types/qshield';
import { fetchCollectionRecords } from '../../services/api';

interface CollectionsDocsModalProps {
  open: boolean;
  snapshot: SystemStateSnapshot;
  onClose: () => void;
}

const COLLECTION_NAMES = [
  'cryptographic_assets',
  'quantum_risk_assessments',
  'pqc_migration_plans',
  'crypto_change_history',
  'security_audit_logs',
  'transactions',
  'transaction_tokens',
  'crypto_sessions',
  'captured_demo_traffic',
  'quantum_experiments',
  'security_events',
  'users',
] as const;

const RESEARCH_PRINCIPLES = [
  'Time-limited transaction tokens reduce replay and authorization window risks.',
  'Token expiration does NOT delete captured encrypted transaction data.',
  'Temporary session keys reduce exposure periods, though forward secrecy depends on generating fresh ephemeral ML-KEM keys per session.',
  'ML-KEM-768 provides quantum-resistant key establishment under Module-LWE security assumptions.',
  'AES-256-GCM continues to provide authenticated symmetric encryption of the actual transaction payload.',
  'Shor’s algorithm demonstrates the theoretical threat to RSA and ECC on fault-tolerant quantum computers.',
  'The N = 15 quantum simulation is a toy educational experiment, not proof of breaking real banking cryptography.',
  'PQC defense operations and quantum threat simulations are cleanly separated architectural components.',
];

export const CollectionsDocsModal: React.FC<CollectionsDocsModalProps> = ({
  open,
  snapshot,
  onClose,
}) => {
  const [activeCollection, setActiveCollection] =
    useState<(typeof COLLECTION_NAMES)[number]>('transaction_tokens');
  const [records, setRecords] = useState<unknown[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    setLoading(true);
    fetchCollectionRecords(activeCollection)
      .then((res) => {
        if (!cancelled) setRecords(res.records ?? []);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [open, activeCollection, snapshot.serverTimeMs]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Data Collections and Scientific Research Boundaries"
      className="fixed inset-0 z-50 bg-[#0F172A]/45 flex items-center justify-center p-4"
    >
      <div className="bg-white border border-[#E2E8F0] rounded-2xl w-full max-w-4xl max-h-[88vh] flex flex-col overflow-hidden shadow-xl">
        <div className="px-5 py-4 border-b border-[#E2E8F0] flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <Database className="w-5 h-5 text-[#2563EB]" aria-hidden="true" />
            <div>
              <h2 className="font-display text-base font-semibold text-[#172554]">
                Structured Collections &amp; Scientific Accuracy Framework
              </h2>
              <p className="text-xs text-[#64748B]">
                Live backend records (token hashes stored, private keys excluded) &amp; research guardrails
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-8 h-8 rounded-lg border border-[#E2E8F0] flex items-center justify-center text-[#64748B] hover:text-[#172554] cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-5 qshield-scroll">
          {/* Collection Tabs */}
          <div>
            <div className="flex flex-wrap gap-1.5 pb-3">
              {COLLECTION_NAMES.map((name) => {
                const count = snapshot.collectionCounts[name];
                return (
                  <button
                    key={name}
                    type="button"
                    onClick={() => setActiveCollection(name)}
                    className={`px-2.5 py-1.5 text-xs font-mono rounded-lg border transition-colors cursor-pointer tabular-nums ${
                      activeCollection === name
                        ? 'bg-[#2563EB] text-white border-[#2563EB]'
                        : 'bg-[#F8FAFC] text-[#172554] border-[#E2E8F0] hover:bg-[#EFF6FF]'
                    }`}
                  >
                    {name} ({count})
                  </button>
                );
              })}
            </div>

            <div className="p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] font-mono text-[11px] text-[#172554] max-h-56 overflow-y-auto qshield-scroll">
              {loading ? (
                <span className="text-[#64748B]">Loading collection records…</span>
              ) : records.length === 0 ? (
                <span className="text-[#64748B]">
                  Collection &ldquo;{activeCollection}&rdquo; is empty. Trigger a transaction or quantum experiment to populate it.
                </span>
              ) : (
                <pre className="whitespace-pre-wrap break-all">
                  {JSON.stringify(records, null, 2)}
                </pre>
              )}
            </div>
          </div>

          {/* Scientific Accuracy Principles */}
          <div className="space-y-2.5">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#172554]">
              <BookOpen className="w-4 h-4 text-[#0D9488]" aria-hidden="true" />
              <span>Scientific Accuracy &amp; Architectural Limitations</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {RESEARCH_PRINCIPLES.map((item, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] flex items-start gap-2 text-xs text-[#172554]"
                >
                  <ShieldCheck
                    className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
